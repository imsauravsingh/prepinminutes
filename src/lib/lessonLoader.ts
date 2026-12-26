"use client";

import type { Lesson } from "@/components/lessons/types";
import { API_BASE_URL } from "@/lib/api-client";
import { getLesson } from "@/content/lessons";

/**
 * Dynamic lesson loader with 3-tier caching:
 *   L0: In-memory Map (0 ms repeat opens within tab)
 *   L1: localStorage (`pim_lesson_cache_v1:<slug>`) with ETag revalidation (`304 Not Modified`)
 *   L2/L3: Backend Redis (`lesson:live:{slug}`) -> Postgres `topic_lessons`
 * Falls back cleanly to static `getLesson(slug)` for topics not yet seeded into Postgres.
 */

interface CacheEntry {
  slug: string;
  version: number;
  etag: string | null;
  lesson: Lesson;
  cachedAt: number;
}

const STORAGE_PREFIX = "pim_lesson_cache_v2:";
const REVALIDATE_MS = process.env.NODE_ENV === "production" ? 5 * 60 * 1000 : 0; // Always revalidate in dev; 5 min TTL in prod
const memCache = new Map<string, CacheEntry>();
const inFlight = new Map<string, Promise<Lesson | null>>();

function readStored(slug: string): CacheEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_PREFIX + slug);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry;
    if (parsed?.lesson?.slug === slug) return parsed;
  } catch {}
  return null;
}

function writeStored(entry: CacheEntry): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_PREFIX + entry.slug, JSON.stringify(entry));
  } catch {}
}

/** Synchronous cache lookup (L0 -> L1 -> static fallback) for instant initial paint. */
export function getCachedLesson(slug: string | null | undefined): Lesson | null {
  if (!slug) return null;
  const mem = memCache.get(slug);
  if (mem) return mem.lesson;
  const stored = readStored(slug);
  if (stored) {
    memCache.set(slug, stored);
    return stored.lesson;
  }
  return getLesson(slug);
}

/** Fetch a lesson from the dynamic API (`lesson:live:{slug}`), revalidating with ETag. */
export async function fetchLesson(
  slug: string | null | undefined,
  opts?: { bypassCache?: boolean },
): Promise<{
  lesson: Lesson | null;
  source: "cache" | "api" | "static" | "missing";
  version: number | null;
}> {
  if (!slug) return { lesson: null, source: "missing", version: null };

  const bypass = Boolean(opts?.bypassCache);
  const existing = memCache.get(slug) ?? readStored(slug);
  if (!bypass && REVALIDATE_MS > 0 && existing && Date.now() - existing.cachedAt < REVALIDATE_MS) {
    memCache.set(slug, existing);
    return { lesson: existing.lesson, source: "cache", version: existing.version };
  }

  let promise = bypass ? undefined : inFlight.get(slug);
  if (!promise) {
    promise = (async () => {
      try {
        const headers: Record<string, string> = {};
        if (!bypass && existing?.etag) headers["If-None-Match"] = existing.etag;
        const res = await fetch(`${API_BASE_URL}/api/curriculum/topic/${encodeURIComponent(slug)}/lesson`, {
          method: "GET",
          headers,
          ...(bypass ? { cache: "no-store" as const } : {}),
        });
        if (res.status === 304 && existing) {
          const fresh = { ...existing, cachedAt: Date.now() };
          memCache.set(slug, fresh);
          writeStored(fresh);
          return fresh.lesson;
        }
        if (res.ok) {
          const data = (await res.json()) as { slug: string; version: number; lesson: Lesson };
          if (data?.lesson?.slug) {
            const entry: CacheEntry = {
              slug,
              version: data.version,
              etag: res.headers.get("etag"),
              lesson: data.lesson,
              cachedAt: Date.now(),
            };
            memCache.set(slug, entry);
            writeStored(entry);
            return data.lesson;
          }
        }
      } catch {
        // Network/API offline -> fall back gracefully below
      }
      if (existing) return existing.lesson;
      return getLesson(slug);
    })().finally(() => {
      inFlight.delete(slug);
    });
    inFlight.set(slug, promise);
  }

  const lesson = await promise;
  const cached = memCache.get(slug);
  if (lesson && cached) return { lesson, source: "api", version: cached.version };
  if (lesson) return { lesson, source: "static", version: null };
  return { lesson: null, source: "missing", version: null };
}

/** Silently prefetch upcoming recommended topic JSONs. */
export function prefetchLesson(slug: string | null | undefined): void {
  if (!slug || typeof window === "undefined") return;
  void fetchLesson(slug);
}

/** Clear client cache entry after Admin publishes/rolls back a topic. */
export function clearLessonCache(slug: string): void {
  memCache.delete(slug);
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_PREFIX + slug);
    } catch {}
  }
}
