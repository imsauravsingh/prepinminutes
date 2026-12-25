"use client";

import { useEffect, useState } from "react";
import { backendApi, type CompanyFocusResponse } from "@/lib/api-client";

/**
 * Target-company interview intelligence, only when the candidate set target
 * companies in their dashboard setup. Without companies it returns null and
 * nothing in the plan changes.
 */

export type CompanyFocus = CompanyFocusResponse;

const CACHE_PREFIX = "pim_company_focus_";
const FOCUS_FRESH_MS = 10 * 60 * 1000;
const focusMemory = new Map<string, { data: CompanyFocus; fetchedAt: number }>();
const focusInflight = new Map<string, Promise<CompanyFocus | null>>();

function fetchCompanyFocusShared(key: string): Promise<CompanyFocus | null> {
  const existing = focusInflight.get(key);
  if (existing) return existing;
  const cacheKey = `${CACHE_PREFIX}${key.toLowerCase()}`;
  const req = backendApi
    .getCompanyFocus(key.split(","))
    .then((res) => {
      const valid = validFocus(res);
      if (!valid) return null;
      focusMemory.set(key, { data: valid, fetchedAt: Date.now() });
      try {
        localStorage.setItem(cacheKey, JSON.stringify(valid));
      } catch {}
      return valid;
    })
    .catch(() => null)
    .finally(() => {
      focusInflight.delete(key);
    });
  focusInflight.set(key, req);
  return req;
}

/** "Google", "Google and Amazon", "Google, Amazon and Stripe". */
export function joinNames(names: string[]) {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

export function targetCompanyNames(profile: Record<string, unknown> | null): string[] {
  const raw = profile?.targetCompanies;
  return Array.isArray(raw) ? raw.map((c) => String(c).trim()).filter(Boolean) : [];
}

/** Only a real answer (with its matched companies) is used or saved; an empty or error body is ignored. */
function validFocus(v: unknown): CompanyFocus | null {
  return v && typeof v === "object" && Array.isArray((v as CompanyFocus).matched) ? (v as CompanyFocus) : null;
}

function readCachedFocus(key: string): CompanyFocus | null {
  if (!key || typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key.toLowerCase()}`);
    return raw ? validFocus(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function useCompanyFocus(names: string[]) {
  const key = names.join(",");
  const mem = key ? focusMemory.get(key) : undefined;
  // Saved answer for these companies, read straight away so pages don't wait.
  const [initial] = useState(() => mem?.data ?? readCachedFocus(key));
  const [focus, setFocus] = useState<CompanyFocus | null>(initial);
  const [loadedKey, setLoadedKey] = useState<string | null>(initial ? key : null);

  useEffect(() => {
    if (!key) return;
    let alive = true;
    const cacheKey = `${CACHE_PREFIX}${key.toLowerCase()}`;
    const memEntry = focusMemory.get(key);
    if (memEntry && Date.now() - memEntry.fetchedAt < FOCUS_FRESH_MS) {
      Promise.resolve().then(() => {
        if (!alive) return;
        setFocus(memEntry.data);
        setLoadedKey(key);
      });
      return () => {
        alive = false;
      };
    }

    // Show the saved answer straight away, then refresh once in the background (deduplicated).
    let hadCache = false;
    try {
      const raw = localStorage.getItem(cacheKey);
      const cached = raw ? validFocus(JSON.parse(raw)) : null;
      if (raw && !cached) localStorage.removeItem(cacheKey); // drop a broken saved answer
      if (cached) {
        hadCache = true;
        Promise.resolve().then(() => {
          if (!alive) return;
          setFocus(cached);
          setLoadedKey(key);
        });
      }
    } catch {}
    fetchCompanyFocusShared(key)
      .then((valid) => {
        if (!alive) return;
        if (valid) setFocus(valid);
        else if (!hadCache) setFocus(null);
      })
      .finally(() => alive && setLoadedKey(key));
    return () => {
      alive = false;
    };
  }, [key]);

  // No companies set: company personalisation is off.
  if (!key) return { focus: null, ready: true };
  return { focus: loadedKey === key ? focus : null, ready: loadedKey === key };
}

/**
 * Each area's share of the company's interview (0-1), spread over the areas the
 * candidate is preparing. A round that tests several areas is split between the
 * ones they have; rounds for areas they don't prepare are ignored.
 */
export function companyAreaShares(focus: CompanyFocus | null, areaSlugs: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  if (!focus?.matched.length) return out;
  const have = new Set(areaSlugs);
  let total = 0;
  for (const r of focus.rounds) {
    const ds = r.domains.filter((d) => have.has(d));
    if (!ds.length) continue;
    for (const d of ds) out[d] = (out[d] ?? 0) + r.weight / ds.length;
    total += r.weight;
  }
  if (!total) return {};
  for (const d of Object.keys(out)) out[d] = out[d] / total;
  return out;
}
