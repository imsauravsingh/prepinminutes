"use client";

import { useEffect, useMemo, useState } from "react";
import { backendApi } from "@/lib/api-client";
import type { CurriculumHierarchyResponse } from "@/types/curriculum";
import {
  HIERARCHY_CACHE_PREFIX,
  TOPIC_PROGRESS_EVENT,
  type CachedItem,
  type TopicProgressEventDetail,
} from "@/hooks/useCurriculum";
import { KEY_TO_SLUG, SHORT_NAME, WEIGHT_TO_SLUG, readJSON, todayKey, weekStartKey } from "@/hooks/usePrepDashboard";
import { targetCompanyNames, useCompanyFocus } from "@/hooks/useCompanyFocus";
import {
  areaShares,
  buildAreaPlan,
  candidateAreaSlugs,
  levelLabel,
  planTiming,
  planWeightsBySlug,
  yearsOf,
  type AreaCategory,
  type AreaTopic,
  type Bucket,
} from "@/lib/prepPlan";
import { ALL_AREAS_ENABLED } from "@/lib/features";
import { launchHierarchy } from "@/lib/launch";
import { MENU_SOON, withMenuLabels } from "@/lib/menuLabels";
import { READY_LESSON_SLUGS } from "@/content/lessons/ready";

export type { AreaCategory, AreaTopic, Bucket, TopicStatus } from "@/lib/prepPlan";

/**
 * Data for one preparation area page (/prepare/[area]): a time-budgeted plan.
 *
 * The core PrepInMinutes promise: tell the candidate exactly which topics to do
 * in the time they have left. Every topic in the area is ranked for this
 * candidate, then split into three buckets by their remaining study time:
 *   - Must do         : fits the time this area gets before the interview
 *   - If time allows  : next in line, worth doing if they get ahead
 *   - Skip for now    : lower priority for this timeline (shown, not hidden)
 *
 * Sources (all existing, nothing new is stored):
 * - profile + active plan       → experience, plan weight, this week's focus, days left
 * - curriculum hierarchy        → categories and topics (shared local cache)
 * - dashboard progress (Postgres) → topics marked practiced
 * - topic progress (Postgres)   → "in progress" and scores from practice sessions
 */

export type NavSection = {
  slug: string;
  name: string;
  categories: { slug: string; name: string; showLabel: boolean; topics: { slug: string; title: string; ready: boolean }[] }[];
};

function buildNavSections(h: CurriculumHierarchyResponse): NavSection[] | undefined {
  const cats = h.categories
    .filter((c) => c.slug !== "hidden-topics" && c.section && c.topics.length > 0)
    .sort((a, b) => (a.section?.order ?? 0) - (b.section?.order ?? 0) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  if (!cats.length) return undefined;
  const out = new Map<string, NavSection>();
  for (const c of cats) {
    const { slug, name } = c.section!;
    const sec = out.get(slug) ?? { slug, name, categories: [] };
    out.set(slug, sec);
    sec.categories.push({
      slug: c.slug,
      name: c.name,
      showLabel: Boolean(c.showLabel),
      topics: c.topics.map((t) => ({ slug: t.slug, title: t.title, ready: (ALL_AREAS_ENABLED || READY_LESSON_SLUGS.has(t.slug)) && !MENU_SOON.has(t.slug) })),
    });
  }
  return Array.from(out.values());
}

export type AreaDetail = {
  slug: string;
  name: string;
  description: string;
  /** This area's share of study time, 0-100 (plan weights, blended with target companies). */
  weightPct: number;
  isWeekFocus: boolean;
  categories: AreaCategory[];
  /** Learning sections in order (Fundamentals → … → Practice); empty for areas without them. */
  sections: { slug: string; name: string }[];
  /**
   * Every section with every topic, lesson or not, for the left menu (same list as the learning path page).
   * Only set for areas with sections; `ready` is false while a topic has no lesson.
   */
  navSections?: NavSection[];
  counts: Record<Bucket, number>;
  mustDone: number;
  /** Minutes of Must do work left / total Must do minutes. */
  mustMinutesLeft: number;
  mustMinutesTotal: number;
  /** Study minutes this area gets before the interview; null when the plan has no timeline or hours. */
  minutesAvailable: number | null;
  daysRemaining: number | null;
  next: AreaTopic | null;
  /** Context for "Why these topics?". */
  why: { level: string; role: string; company: string; hours: number | null };
  /**
   * Target-company personalisation; null when no target company is set in setup.
   * matched = companies we have interview data for; unmatched = names we don't know yet.
   */
  company: {
    matched: string[];
    unmatched: string[];
    /** Topics in this area the matched companies ask often (that fit the candidate's level). */
    topicCount: number;
    /** This area's share of the matched companies' interviews, 0-100; null if no matched data. */
    interviewSharePct: number | null;
  } | null;
};

const PROGRESS_CACHE_KEY = "pim_dashboard_progress_cache_v1";
/** How long shared area + progress data stays fresh without re-fetching on route/topic clicks. */
const AREA_FRESH_MS = 5 * 60 * 1000;

type ProgressRow = { status: string; score: number | null };
type CachedProgress = { practiced: string[]; progressMap: Record<string, ProgressRow>; timestamp: number };

type AreaSnapshot = {
  profile: Record<string, unknown> | null;
  plan: Record<string, unknown> | null;
  hierarchy: CurriculumHierarchyResponse | null;
  practiced: Set<string>;
  progressMap: Record<string, ProgressRow>;
  loaded: boolean;
  failed: boolean;
  fetchedAt: number;
};

const areaStore = new Map<string, AreaSnapshot>();
const areaInflight = new Map<string, Promise<void>>();
const areaListeners = new Map<string, Set<() => void>>();

let sharedAuthData: {
  profile: Record<string, unknown> | null;
  plan: Record<string, unknown> | null;
  practiced: Set<string>;
  progressMap: Record<string, ProgressRow>;
  fetchedAt: number;
} | null = null;
let sharedProgressListenerAttached = false;

function readProgressCache(): CachedProgress | null {
  if (typeof window === "undefined") return null;
  return readJSON<CachedProgress>(PROGRESS_CACHE_KEY);
}

function writeProgressCache(practiced: Set<string>, progressMap: Record<string, ProgressRow>): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      PROGRESS_CACHE_KEY,
      JSON.stringify({ practiced: Array.from(practiced), progressMap, timestamp: Date.now() })
    );
  } catch {}
}

function notifyArea(slug: string): void {
  const subs = areaListeners.get(slug);
  if (!subs) return;
  subs.forEach((fn) => fn());
}

function ensureSnapshot(slug: string): AreaSnapshot {
  const existing = areaStore.get(slug);
  if (existing) return existing;

  const cachedHierarchy =
    typeof window !== "undefined"
      ? readJSON<CachedItem<CurriculumHierarchyResponse>>(`${HIERARCHY_CACHE_PREFIX}${slug}`)?.data ?? null
      : null;
  const cachedProg = sharedAuthData ? null : readProgressCache();

  const snap: AreaSnapshot = {
    profile: sharedAuthData?.profile ?? null,
    plan: sharedAuthData?.plan ?? null,
    hierarchy: cachedHierarchy ? withMenuLabels(cachedHierarchy) : null,
    practiced: sharedAuthData
      ? new Set(sharedAuthData.practiced)
      : new Set(cachedProg?.practiced ?? []),
    progressMap: sharedAuthData
      ? { ...sharedAuthData.progressMap }
      : { ...(cachedProg?.progressMap ?? {}) },
    loaded: Boolean(cachedHierarchy && (sharedAuthData || cachedProg)),
    failed: false,
    fetchedAt: 0,
  };
  areaStore.set(slug, snap);
  return snap;
}

/** Patch only the single finished/started topic inside the shared store — zero full sidebar reload. */
function patchTopicProgressInStore(topicSlug: string, status?: string): void {
  if (!topicSlug || !status) return;
  const updateState = (practiced: Set<string>, progressMap: Record<string, ProgressRow>) => {
    let changed = false;
    let nextPracticed = practiced;
    let nextProgress = progressMap;
    if (status === "Practiced") {
      if (!practiced.has(topicSlug)) {
        nextPracticed = new Set(practiced);
        nextPracticed.add(topicSlug);
        changed = true;
      }
      if (progressMap[topicSlug]?.status !== "done") {
        nextProgress = {
          ...progressMap,
          [topicSlug]: { status: "done", score: progressMap[topicSlug]?.score ?? 100 },
        };
        changed = true;
      }
    } else if (status === "In Progress" && progressMap[topicSlug]?.status !== "done" && progressMap[topicSlug]?.status !== "in-progress") {
      nextProgress = {
        ...progressMap,
        [topicSlug]: { status: "in-progress", score: progressMap[topicSlug]?.score ?? null },
      };
      changed = true;
    }
    return { changed, nextPracticed, nextProgress };
  };

  if (sharedAuthData) {
    const res = updateState(sharedAuthData.practiced, sharedAuthData.progressMap);
    if (res.changed) {
      sharedAuthData = { ...sharedAuthData, practiced: res.nextPracticed, progressMap: res.nextProgress };
      writeProgressCache(res.nextPracticed, res.nextProgress);
    }
  } else {
    const cached = readProgressCache();
    const res = updateState(new Set(cached?.practiced ?? []), { ...(cached?.progressMap ?? {}) });
    if (res.changed) writeProgressCache(res.nextPracticed, res.nextProgress);
  }

  for (const [slug, snap] of areaStore.entries()) {
    const res = updateState(snap.practiced, snap.progressMap);
    if (res.changed) {
      areaStore.set(slug, { ...snap, practiced: res.nextPracticed, progressMap: res.nextProgress });
      notifyArea(slug);
    }
  }
}

function attachGlobalProgressListener(): void {
  if (sharedProgressListenerAttached || typeof window === "undefined") return;
  sharedProgressListenerAttached = true;
  window.addEventListener(TOPIC_PROGRESS_EVENT, (event: Event) => {
    const detail = (event as CustomEvent<TopicProgressEventDetail>).detail;
    if (!detail?.topicSlug) return;
    patchTopicProgressInStore(detail.topicSlug, detail.overlay.status);
  });
}

function fetchAreaIntoStore(slug: string, force = false): Promise<void> {
  const existing = areaInflight.get(slug);
  if (existing) return existing;

  const snap = ensureSnapshot(slug);
  const now = Date.now();
  if (!force && snap.fetchedAt > 0 && now - snap.fetchedAt < AREA_FRESH_MS) {
    return Promise.resolve();
  }

  const cacheKey = `${HIERARCHY_CACHE_PREFIX}${slug}`;
  const cached = readJSON<CachedItem<CurriculumHierarchyResponse>>(cacheKey);

  const loadHierarchy = backendApi
    .getCurriculumHierarchy(slug, cached?.etag ?? undefined)
    .then((res) => {
      if (res.notModified && cached?.data) return cached.data;
      if (!res.categories) return cached?.data ?? null;
      const data: CurriculumHierarchyResponse = {
        domainSlug: res.domainSlug,
        domainName: res.domainName,
        description: res.description,
        version: res.version,
        totalCategories: res.totalCategories,
        totalTopics: res.totalTopics,
        totalQuestions: res.totalQuestions,
        categories: res.categories,
        sections: res.sections ?? [],
      };
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ data, etag: res.etag ?? null, timestamp: Date.now() }));
      } catch {}
      return data;
    })
    .catch(() => cached?.data ?? null)
    .then((h) => (h ? withMenuLabels(h) : h));

  // Reuse profile/plan/progress if freshly fetched within this session (clicking between topics triggers 0 extra calls).
  const authFresh = Boolean(!force && sharedAuthData && now - sharedAuthData.fetchedAt < AREA_FRESH_MS);

  const task = Promise.all([
    loadHierarchy,
    authFresh
      ? Promise.resolve({ profile: sharedAuthData!.profile, activePlan: sharedAuthData!.plan })
      : backendApi.getProfile().catch(() => null),
    authFresh
      ? Promise.resolve(null)
      : backendApi.getDashboardProgress(todayKey(), weekStartKey()).catch(() => null),
  ])
    .then(([h, prof, progress]) => {
      const latest = ensureSnapshot(slug);
      let nextPracticed = latest.practiced;
      let nextProgressMap = latest.progressMap;
      let nextProfile = latest.profile;
      let nextPlan = latest.plan;

      if (!authFresh) {
        nextProfile = prof?.profile ?? latest.profile;
        nextPlan = prof?.activePlan ?? latest.plan;
        if (progress) {
          nextPracticed = new Set(progress.practicedTopicSlugs ?? []);
          nextProgressMap = Object.fromEntries((progress.topicProgress ?? []).map((r) => [r.slug, r]));
          writeProgressCache(nextPracticed, nextProgressMap);
        }
        sharedAuthData = {
          profile: nextProfile,
          plan: nextPlan,
          practiced: nextPracticed,
          progressMap: nextProgressMap,
          fetchedAt: Date.now(),
        };
      }

      areaStore.set(slug, {
        hierarchy: h ?? latest.hierarchy,
        profile: nextProfile,
        plan: nextPlan,
        practiced: nextPracticed,
        progressMap: nextProgressMap,
        loaded: true,
        failed: !(h ?? latest.hierarchy),
        fetchedAt: Date.now(),
      });
      notifyArea(slug);
    })
    .finally(() => {
      areaInflight.delete(slug);
    });

  areaInflight.set(slug, task);
  return task;
}

export function useAreaDetail(slug: string) {
  attachGlobalProgressListener();

  const [snapshot, setSnapshot] = useState<AreaSnapshot>(() => ensureSnapshot(slug));

  useEffect(() => {
    attachGlobalProgressListener();
    // Sync immediately from the shared in-memory store (zero flash/reset when switching topics).
    setSnapshot(ensureSnapshot(slug));

    let subs = areaListeners.get(slug);
    if (!subs) {
      subs = new Set();
      areaListeners.set(slug, subs);
    }
    const listener = () => setSnapshot(ensureSnapshot(slug));
    subs.add(listener);

    // Only hits the network if missing or older than AREA_FRESH_MS (deduplicated across Sidebar + TopicTabs!).
    void fetchAreaIntoStore(slug);

    return () => {
      subs?.delete(listener);
    };
  }, [slug]);

  const { profile, plan, hierarchy, practiced, progressMap, loaded, failed } = snapshot;
  const loading = !loaded;
  const companyNames = useMemo(() => targetCompanyNames(profile), [profile]);
  const { focus: companyFocus } = useCompanyFocus(companyNames);

  const detail: AreaDetail | null = useMemo(() => {
    if (!hierarchy) return null;
    const experience = String(profile?.experienceLevel ?? "");
    const years = yearsOf(experience);

    // Same split as My Plan: this area's share of the candidate's study time.
    const slugs = Array.from(new Set([...candidateAreaSlugs(profile, plan), slug]));
    const matched = companyFocus?.matched.length ? companyFocus : null;
    const { share, company } = areaShares(slugs, planWeightsBySlug(plan), matched);
    const timing = planTiming(profile, plan);
    const minutesAvailable = timing.totalMinutes !== null ? Math.round(timing.totalMinutes * (share[slug] ?? 0)) : null;

    const area = buildAreaPlan({
      slug,
      hierarchy,
      experience,
      practiced,
      progress: progressMap,
      minutesAvailable,
      focus: matched,
      technologies: Array.isArray(profile?.languages) ? (profile.languages as unknown[]).map(String) : [],
      role: String(profile?.targetRole ?? plan?.targetRole ?? ""),
    });

    // This week's focus (from the plan's weekly milestones).
    const milestones = (Array.isArray(plan?.weeklyMilestones) ? plan.weeklyMilestones : []) as Record<string, unknown>[];
    const m = milestones[Math.min(Math.floor(timing.elapsedDays / 7), Math.max(0, milestones.length - 1))];
    const focus = String(m?.focusDomain ?? "").toLowerCase();
    const isWeekFocus = Boolean(focus) && ((WEIGHT_TO_SLUG[focus] ?? KEY_TO_SLUG[focus]) === slug || focus === slug);
    const companies = (Array.isArray(profile?.targetCompanies) ? profile.targetCompanies : []) as unknown[];

    return {
      slug,
      name: SHORT_NAME[slug] ?? hierarchy.domainName,
      description: hierarchy.description ?? "",
      weightPct: Math.round((share[slug] ?? 0) * 100),
      isWeekFocus,
      categories: area.categories,
      sections: (launchHierarchy(hierarchy).sections ?? []).map((s) => ({ slug: s.slug, name: s.name })),
      navSections: buildNavSections(hierarchy),
      counts: area.counts,
      mustDone: area.mustDone,
      mustMinutesLeft: area.mustMinutesLeft,
      mustMinutesTotal: area.mustMinutesTotal,
      minutesAvailable,
      daysRemaining: timing.daysRemaining,
      next: area.next,
      why: {
        level: levelLabel(years),
        role: String(profile?.targetRole ?? plan?.targetRole ?? ""),
        company: companies.length ? String(companies[0]) : "",
        hours: minutesAvailable !== null ? Math.round(minutesAvailable / 60) : null,
      },
      company: companyNames.length
        ? {
            matched: matched?.matched.map((x) => x.name) ?? [],
            unmatched: companyFocus?.unmatched ?? [],
            topicCount: area.companyTopicCount,
            // With one area open the share is always 100%, which says nothing about the real interview.
            interviewSharePct: ALL_AREAS_ENABLED && company[slug] !== undefined ? Math.round(company[slug] * 100) : null,
          }
        : null,
    };
  }, [hierarchy, profile, plan, practiced, progressMap, slug, companyFocus, companyNames]);

  return { loading, failed, detail, hierarchy, practiced };
}
