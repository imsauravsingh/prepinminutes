"use client";

import { useEffect, useMemo, useState } from "react";
import { backendApi } from "@/lib/api-client";
import type { CurriculumHierarchyResponse } from "@/types/curriculum";
import { HIERARCHY_CACHE_PREFIX, type CachedItem } from "@/hooks/useCurriculum";
import { SHORT_NAME, readJSON, todayKey, weekStartKey } from "@/hooks/usePrepDashboard";
import { targetCompanyNames, useCompanyFocus } from "@/hooks/useCompanyFocus";
import { readSnapshot, safePlan, safeProfile, writeSnapshot } from "@/lib/clientSnapshot";
import {
  areaShares,
  buildAreaPlan,
  candidateAreaSlugs,
  expandTopicToStudyItems,
  levelLabel,
  planTiming,
  planWeightsBySlug,
  yearsOf,
  type AreaPlan,
  type AreaTopic,
} from "@/lib/prepPlan";
import { ALL_AREAS_ENABLED, INTERVIEWS_ENABLED, USE_BACKEND_MILESTONES } from "@/lib/features";
import { READY_LESSON_SLUGS } from "@/content/lessons/ready";

/**
 * My Plan: the whole time-budgeted plan as a week-by-week roadmap, from the same
 * calculation as the area pages (lib/prepPlan), so the numbers always agree.
 *
 * Weeks are counted from the plan's start date:
 * - past weeks show the topics finished in them (by finish date);
 * - this week shows what's done so far plus what's planned for the days left;
 * - upcoming weeks get the remaining Must do topics, filled to the weekly hours,
 *   areas interleaved by their share of time;
 * - the last few days are kept for mocks and revision (no new topics).
 * Each week is named after its main topic families.
 */

export type PlanArea = AreaPlan & { slug: string; name: string; description: string; sharePct: number; minutes: number | null };

export type WeekTopic = AreaTopic & { areaSlug: string; areaName: string; isLive?: boolean };

export type WeekGroup = { name: string; areaName: string; topics: WeekTopic[]; done: number };

export type PlanWeek = {
  index: number;
  number: number;
  name: string;
  /** "Days 1 – 7" and "Nov 25 – Dec 1". */
  daysLabel: string;
  range: string;
  status: "done" | "current" | "upcoming";
  /** Study minutes planned for the week (weekly hours, minus mock/revision days). */
  plannedMin: number;
  topics: WeekTopic[];
  groups: WeekGroup[];
  done: number;
  pct: number;
  /** Days in this week kept for mocks and revision. */
  reserveDays: number;
  /** Concise domain-share & trending summary explaining why this week contains these topics. */
  whyThisWeek?: string;
  /** Count of active SURGING/RISING 2026 topics included in this week. */
  trendingCount?: number;
  /** Day-by-day split for the detail panel. */
  days: { label: string; topics: WeekTopic[]; reserve: boolean }[];
};

export type PlanOverview = {
  role: string;
  level: string;
  companies: string[];
  unmatchedCompanies: string[];
  daysRemaining: number | null;
  weeklyHours: number;
  totalPlanHours: number | null;
  totalMinutes: number | null;
  areas: PlanArea[];
  allTopics: number;
  mustTotal: number;
  mustDone: number;
  mustMinutesDone: number;
  mustMinutesLeft: number;
  skipped: number;
  overByMinutes: number;
  reserveMinutes: number;
  weeks: PlanWeek[];
  currentWeek: PlanWeek | null;
  next: WeekTopic | null;
  changes: string[];
  hasTimeline: boolean;
  snapshot: Snapshot;
};

type Snapshot = { must: string[]; companies: string[]; done: number };

const SNAPSHOT_KEY = "pim_plan_snapshot";
const DAY = 86_400_000;

const fmtDay = (d: Date) => d.toLocaleDateString(undefined, { month: "short", day: "numeric" });

/** Short label for a topic family: "Scalability & Performance Principles" → "Scalability". */
function shortFamily(name: string) {
  return name.split(/\s*(?:&|,|:|\(|-)\s*/)[0].trim() || name;
}

function nameWeek(topics: WeekTopic[], isFirst: boolean) {
  const byArea = new Map<string, number>();
  for (const t of topics) byArea.set(t.areaName, (byArea.get(t.areaName) ?? 0) + t.durationMin);
  const top = [...byArea.entries()].sort((a, b) => b[1] - a[1]).map(([n]) => n);
  if (!top.length) return isFirst ? "Getting started" : "Catch-up and buffer";
  if (top.length === 1) return top[0];
  return `${shortFamily(top[0])} & ${shortFamily(top[1])}`;
}

function groupTopics(topics: WeekTopic[]): WeekGroup[] {
  const map = new Map<string, WeekGroup>();
  for (const t of topics) {
    const key = `${t.areaSlug}|${t.category}`;
    const g = map.get(key) ?? { name: t.category, areaName: t.areaName, topics: [], done: 0 };
    g.topics.push(t);
    if (t.status === "done") g.done++;
    map.set(key, g);
  }
  return [...map.values()];
}

/**
 * Small snapshot of the last plan inputs, to open My Plan instantly (see lib/clientSnapshot:
 * no resume, JD or personal details; expires after 7 days; cleared on sign-out).
 */
const INPUTS_KEY = "pim_plan_inputs";
type InputsCache = {
  profile: Record<string, unknown> | null;
  plan: Record<string, unknown> | null;
  practiced: string[];
  doneAt: Record<string, string>;
  progress?: Record<string, { status: string; score: number | null }>;
};

function readInputsCache(): InputsCache | null {
  if (typeof window === "undefined") return null;
  const c = readSnapshot<InputsCache>(INPUTS_KEY);
  return c && (c.profile || c.plan) ? c : null;
}

function cachedHierarchies(slugs: string[]) {
  const out: Record<string, CurriculumHierarchyResponse> = {};
  for (const slug of slugs) {
    const c = readJSON<CachedItem<CurriculumHierarchyResponse>>(`${HIERARCHY_CACHE_PREFIX}${slug}`);
    if (c?.data?.categories) out[slug] = c.data;
  }
  return out;
}

export function usePlanOverview() {
  // Like My Focus: start from what this browser saw last time (instant page), then refresh.
  const [cached] = useState(() => readInputsCache());
  const [profile, setProfile] = useState<Record<string, unknown> | null>(cached?.profile ?? null);
  const [plan, setPlan] = useState<Record<string, unknown> | null>(cached?.plan ?? null);
  const [practiced, setPracticed] = useState<Set<string>>(() => new Set(cached?.practiced ?? []));
  const [doneAt, setDoneAt] = useState<Record<string, string>>(cached?.doneAt ?? {});
  const [progressMap, setProgressMap] = useState<Record<string, { status: string; score: number | null }>>(
    cached?.progress ?? {},
  );
  const [hierarchies, setHierarchies] = useState<Record<string, CurriculumHierarchyResponse>>(() =>
    cached ? cachedHierarchies(candidateAreaSlugs(cached.profile, cached.plan)) : {},
  );
  const [loading, setLoading] = useState(!cached);
  const companyNames = useMemo(() => targetCompanyNames(profile), [profile]);
  const { focus, ready: companyReady } = useCompanyFocus(companyNames);
  // The plan as this browser last saw it (read once on load).
  const [prev] = useState<Snapshot | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      return JSON.parse(localStorage.getItem(SNAPSHOT_KEY) ?? "null") as Snapshot | null;
    } catch {
      return null;
    }
  });

  // 1. Profile, plan and progress; then every area's curriculum (shared cache).
  useEffect(() => {
    let alive = true;
    Promise.all([
      backendApi.getProfile().catch(() => null),
      backendApi.getDashboardProgress(todayKey(), weekStartKey()).catch(() => null),
    ]).then(async ([prof, progress]) => {
      if (!alive) return;
      const p = prof?.profile ?? null;
      const ap = prof?.activePlan ?? null;
      const slugs = candidateAreaSlugs(p, ap);
      const rows = await Promise.all(
        slugs.map(async (slug) => {
          const cacheKey = `${HIERARCHY_CACHE_PREFIX}${slug}`;
          const cached = readJSON<CachedItem<CurriculumHierarchyResponse>>(cacheKey);
          try {
            const res = await backendApi.getCurriculumHierarchy(slug, cached?.etag ?? undefined);
            if (res.notModified && cached?.data) return [slug, cached.data] as const;
            if (!res.categories) return cached?.data ? ([slug, cached.data] as const) : null;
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
            return [slug, data] as const;
          } catch {
            return cached?.data ? ([slug, cached.data] as const) : null;
          }
        }),
      );
      if (!alive) return;
      const next: Record<string, CurriculumHierarchyResponse> = {};
      for (const r of rows) if (r) next[r[0]] = r[1];
      setProfile(p);
      setPlan(ap);
      setPracticed(new Set(progress?.practicedTopicSlugs ?? []));
      const pmap = Object.fromEntries(
        (progress?.topicProgress ?? []).map((r) => [r.slug, { status: r.status, score: r.score }]),
      );
      setProgressMap(pmap);
      const dates: Record<string, string> = {};
      for (const t of progress?.practicedTopics ?? []) if (t.at) dates[t.slug] = t.at;
      setDoneAt(dates);
      setHierarchies(next);
      setLoading(false);
      writeSnapshot<InputsCache>(INPUTS_KEY, {
        profile: safeProfile(p),
        plan: safePlan(ap),
        practiced: progress?.practicedTopicSlugs ?? [],
        doneAt: dates,
        progress: pmap,
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  // 2. The plan.
  const overview: PlanOverview | null = useMemo(() => {
    if (loading || !companyReady) return null;
    const experience = String(profile?.experienceLevel ?? "");
    const slugs = candidateAreaSlugs(profile, plan).filter((s) => hierarchies[s]);
    const matched = focus?.matched.length ? focus : null;
    const { share } = areaShares(slugs, planWeightsBySlug(plan), matched);
    const timing = planTiming(profile, plan);

    const areas: PlanArea[] = slugs
      .map((slug) => {
        const minutes = timing.totalMinutes !== null ? Math.round(timing.totalMinutes * (share[slug] ?? 0)) : null;
        const a = buildAreaPlan({
          slug,
          hierarchy: hierarchies[slug],
          experience,
          practiced,
          progress: progressMap,
          minutesAvailable: minutes,
          focus: matched,
          technologies: Array.isArray(profile?.languages) ? (profile.languages as unknown[]).map(String) : [],
          role: String(profile?.targetRole ?? plan?.targetRole ?? ""),
        });
        return { ...a, slug, name: SHORT_NAME[slug] ?? hierarchies[slug].domainName, description: hierarchies[slug].description ?? "", sharePct: Math.round((share[slug] ?? 0) * 100), minutes };
      })
      .sort((a, b) => b.sharePct - a.sharePct);

    const tag = (a: PlanArea, t: AreaTopic): WeekTopic => ({
      ...t,
      areaSlug: a.slug,
      areaName: a.name,
      isLive: READY_LESSON_SLUGS.has(t.slug),
    });
    const mustAll = areas.flatMap((a) => a.ranked.filter((t) => t.bucket === "must").map((t) => tag(a, t)));
    const doneTopics = mustAll.filter((t) => t.status === "done");
    const mustTotal = mustAll.length;
    const mustDone = doneTopics.length;
    const mustMinutesDone = doneTopics.reduce((s, t) => s + t.durationMin, 0);
    const mustMinutesLeft = areas.reduce((s, a) => s + a.mustMinutesLeft, 0);
    const allTopics = areas.reduce((s, a) => s + a.counts.must + a.counts.maybe + a.counts.skip, 0);
    const skipped = areas.reduce((s, a) => s + a.counts.maybe + a.counts.skip, 0);
    const perDay = timing.studyDays > 0 ? Math.max(30, Math.round(mustMinutesLeft / timing.studyDays)) : 60;

    // 3. Weeks, counted from the plan start.
    // When USE_BACKEND_MILESTONES is ON and backend saved real `weeklyMilestones`, render those
    // directly so My Plan stays in sync with the backend/AI plan. Otherwise use static week splitting.
    const totalDays = timing.totalWeeks * 7;
    const weeks: PlanWeek[] = [];
    const backendMilestones = USE_BACKEND_MILESTONES && Array.isArray(plan?.weeklyMilestones)
      ? (plan.weeklyMilestones as Array<{
          weekNumber?: number;
          title?: string;
          focusDomain?: string;
          targetHours?: number;
          goals?: string[];
          recommendedTopics?: string[];
        }>).filter((m) => m && typeof m === "object")
      : [];

    const topicBySlug = new Map<string, WeekTopic>();
    for (const a of areas) {
      for (const t of a.ranked) topicBySlug.set(t.slug, tag(a, t));
    }
    const hasRealBackendTopics =
      backendMilestones.length > 0 &&
      backendMilestones.some((m) => {
        const rec = Array.isArray(m.recommendedTopics) ? m.recommendedTopics : [];
        if (rec.some((sl) => topicBySlug.has(String(sl)))) return true;
        const daily = Array.isArray((m as any).dailySchedule) ? ((m as any).dailySchedule as Array<{ topicSlugs?: string[] }>) : [];
        return daily.some((ds) => Array.isArray(ds?.topicSlugs) && ds.topicSlugs.some((sl) => topicBySlug.has(String(sl))));
      });

    // Helper to build a concise "Why this week?" line (area shares + trending count).
    const summarizeWhy = (list: WeekTopic[], backendTrending?: number): { whyThisWeek: string; trendingCount: number } => {
      const byArea = new Map<string, number>();
      for (const t of list) byArea.set(t.areaName, (byArea.get(t.areaName) ?? 0) + t.durationMin);
      const total = [...byArea.values()].reduce((s, n) => s + n, 0) || 1;
      const top = [...byArea.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name, min]) => `${name} ${Math.round((min / total) * 100)}%`)
        .join(" · ");
      const trendingCount = Number.isFinite(backendTrending) ? Number(backendTrending) : 0;
      const trendSuffix = trendingCount > 0 ? ` · ${trendingCount} trending 2026 topic${trendingCount === 1 ? "" : "s"}` : "";
      return {
        whyThisWeek: top ? `${top}${trendSuffix}` : "Revision & weak-area recap across your plan",
        trendingCount,
      };
    };

    if (hasRealBackendTopics && totalDays > 0) {
      const elapsed = Math.min(timing.elapsedDays, totalDays - 1);
      const startDate = new Date(new Date().setHours(0, 0, 0, 0) - elapsed * DAY);
      const seenSlugs = new Set<string>();
      const sortedMilestones = backendMilestones
        .slice()
        .sort((a, b) => Number(a.weekNumber ?? 0) - Number(b.weekNumber ?? 0));

      // Per-week fallback queue: if ANY non-revision week has 0 matching slugs (e.g., an older plan
      // referenced a domain not loaded in domainWeights), fill it cleanly instead of rendering blank.
      const fallbackQueue = areas.map((a) => ({
        a,
        left: a.ranked.filter((t) => t.bucket === "must").slice(),
        used: 0,
      }));
      const pullFallback = (count: number): WeekTopic[] => {
        const picked: WeekTopic[] = [];
        for (let k = 0; k < count; k++) {
          const open = fallbackQueue.filter((q) => q.left.length > 0);
          if (!open.length) break;
          open.sort((x, y) => x.used / Math.max(x.a.sharePct, 1) - y.used / Math.max(y.a.sharePct, 1));
          const q = open[0];
          const t = q.left.shift()!;
          q.used += t.durationMin;
          if (!seenSlugs.has(t.slug)) {
            seenSlugs.add(t.slug);
            picked.push(tag(q.a, t));
          }
        }
        return picked;
      };

      sortedMilestones.forEach((m, i) => {
        const startDay = i * 7;
        const endDay = Math.min(totalDays, startDay + 7);
        const status: PlanWeek["status"] = endDay <= elapsed ? "done" : startDay <= elapsed ? "current" : "upcoming";
        const daysInWeek = Math.max(1, endDay - startDay);
        const from = new Date(startDate.getTime() + startDay * DAY);
        const to = new Date(startDate.getTime() + Math.max(0, endDay - 1) * DAY);
        const recSlugs = Array.isArray(m.recommendedTopics) ? m.recommendedTopics.map(String) : [];
        let topics: WeekTopic[] = [];
        for (const slug of recSlugs) {
          if (seenSlugs.has(slug)) continue;
          const found = topicBySlug.get(slug);
          if (!found) continue;
          seenSlugs.add(slug);
          topics.push(found);
        }
        const rawDaily = Array.isArray((m as any).dailySchedule)
          ? ((m as any).dailySchedule as Array<{ label?: string; topicSlugs?: string[]; reserve?: boolean }>)
          : [];
        const isRevisionWeek = i === sortedMilestones.length - 1 && recSlugs.length === 0;
        // Per-week guard: NEVER leave a non-revision week blank!
        if (topics.length === 0 && !isRevisionWeek) {
          topics = pullFallback(6);
        }
        const expandWeekTopic = (t: WeekTopic): WeekTopic[] =>
          expandTopicToStudyItems(t, t.areaName).map((item) => ({
            ...t,
            slug: item.key,
            title: item.title,
            durationMin: item.durationMin,
            href: item.href,
            // Preserve the real DB curriculum category for collapsible category-wise day cards.
            category: t.category,
          }));
        const expandedTopics = topics.flatMap(expandWeekTopic);
        const done = expandedTopics.filter((t) => t.status === "done").length;
        const reserveDays = isRevisionWeek ? Math.min(daysInWeek, Math.max(1, timing.reserveDays)) : daysInWeek === 7 ? 1 : 0;
        const plannedMin = expandedTopics.length
          ? expandedTopics.reduce((sum, t) => sum + t.durationMin, 0)
          : Math.round((Number(m.targetHours) || timing.weeklyHours) * 60);

        const days = rawDaily.length > 0 && topics.some((t) => rawDaily.some((ds) => (ds.topicSlugs ?? []).includes(t.slug)))
          ? rawDaily.map((ds, di) => {
              const dayItems = (Array.isArray(ds.topicSlugs) ? ds.topicSlugs : [])
                .map((slug) => topicBySlug.get(String(slug)))
                .filter((x): x is WeekTopic => Boolean(x))
                .flatMap(expandWeekTopic);
              return {
                label: String(ds.label || `Day ${startDay + di + 1}`),
                topics: dayItems,
                reserve: Boolean(ds.reserve) || (di === 6 && dayItems.length === 0) || isRevisionWeek,
              };
            })
          : (() => {
              const studyCount = Math.min(6, Math.max(1, daysInWeek - (daysInWeek === 7 ? 1 : 0)));
              const dayBucket: WeekTopic[][] = Array.from({ length: studyCount }, () => []);
              expandedTopics.forEach((t, ti) => dayBucket[ti % dayBucket.length].push(t));
              const out = dayBucket.map((list, di) => ({
                label: `Day ${startDay + di + 1}`,
                topics: list,
                reserve: isRevisionWeek,
              }));
              if (daysInWeek === 7) {
                out.push({ label: `Day ${startDay + 7}`, topics: [], reserve: true });
              }
              return out;
            })();

        const meta = summarizeWhy(expandedTopics, Number((m as any).trendingCount));
        weeks.push({
          index: i,
          number: Number(m.weekNumber) || i + 1,
          name: String(m.title || nameWeek(expandedTopics, i === 0)),
          daysLabel: daysInWeek > 1 ? `Days ${startDay + 1} – ${endDay}` : `Day ${endDay}`,
          range: daysInWeek > 1 ? `${fmtDay(from)} – ${fmtDay(to)}` : fmtDay(from),
          status,
          plannedMin,
          topics: expandedTopics,
          groups: groupTopics(expandedTopics),
          done,
          pct: expandedTopics.length ? Math.round((done / expandedTopics.length) * 100) : status === "done" ? 100 : 0,
          reserveDays,
          whyThisWeek: String((m as any).whyThisWeek || meta.whyThisWeek),
          trendingCount: meta.trendingCount,
          days,
        });
      });
    } else if (totalDays > 0) {
      // If the saved plan window has already expired (elapsed >= reserveStart) while topics remain,
      // restart the visible week schedule cleanly from Week 1 Day 1 so My Plan is never blank.
      const reserveStart = totalDays - timing.reserveDays;
      const elapsed = timing.elapsedDays >= reserveStart && mustDone < mustTotal ? 0 : Math.min(timing.elapsedDays, totalDays - 1);
      const startDate = new Date(new Date().setHours(0, 0, 0, 0) - elapsed * DAY);
      const dayOf = (iso: string) => Math.floor((new Date(iso).getTime() - startDate.getTime()) / DAY);

      // Finished topics → the week they were finished in (undated ones count as this week).
      const doneByWeek = new Map<number, WeekTopic[]>();
      for (const t of doneTopics) {
        const d = doneAt[t.slug] ? Math.max(0, Math.min(elapsed, dayOf(doneAt[t.slug]))) : elapsed;
        const w = Math.floor(d / 7);
        doneByWeek.set(w, [...(doneByWeek.get(w) ?? []), t]);
      }

      // Remaining Must do atomic items (expands DSA topics into individual problems like Two Sum,
      // Contains Duplicate, Majority Element, Move Zeroes), interleaved by area share.
      const queues = areas.map((a) => ({
        a,
        left: a.ranked
          .filter((t) => t.bucket === "must" && t.status !== "done")
          .flatMap((t) => expandTopicToStudyItems(t, a.name)),
        used: 0,
      }));
      const nextTopic = (): WeekTopic | null => {
        const open = queues.filter((q) => q.left.length);
        if (!open.length) return null;
        open.sort((x, y) => x.used / Math.max(x.a.sharePct, 1) - y.used / Math.max(y.a.sharePct, 1));
        const q = open[0];
        const item = q.left.shift()!;
        q.used += item.durationMin;
        return {
          ...tag(q.a, item.source),
          slug: item.key,
          title: item.title,
          durationMin: item.durationMin,
          href: item.href,
          // Keep the real DB curriculum category for clean category-wise grouping inside My Plan.
          category: item.source.category,
        };
      };
      let carry: WeekTopic | null = nextTopic();

      // MVP 1: split the topics left evenly over the weeks that still have study days (no time budget).
      const weekHasStudy = (i: number) => {
        let n = 0;
        for (let d = i * 7; d < Math.min(totalDays, i * 7 + 7); d++) if (d < reserveStart && d >= elapsed) n++;
        return n;
      };
      let leftCount = queues.reduce((s, q) => s + q.left.length, 0) + (carry ? 1 : 0);
      let studyWeeksLeft = 0;
      for (let i = 0; i * 7 < totalDays; i++) if (weekHasStudy(i) > 0) studyWeeksLeft++;

      const weekCount = Math.ceil(totalDays / 7);
      for (let i = 0; i < weekCount; i++) {
        const startDay = i * 7;
        const endDay = Math.min(totalDays, startDay + 7);
        const status: PlanWeek["status"] = endDay <= elapsed ? "done" : startDay <= elapsed ? "current" : "upcoming";
        const studyDays: number[] = [];
        let reserveDays = 0;
        for (let d = startDay; d < endDay; d++) {
          const isWeeklyRevision = endDay - startDay === 7 && d === startDay + 6;
          if (d >= reserveStart || isWeeklyRevision) reserveDays++;
          else if (d >= elapsed) studyDays.push(d);
        }
        const done = doneByWeek.get(i) ?? [];

        // Fill the remaining study days of this week, day by day.
        const dayTopics = new Map<number, WeekTopic[]>();
        let weekQuota = 0;
        if (!ALL_AREAS_ENABLED && studyDays.length) {
          weekQuota = Math.ceil(leftCount / Math.max(1, studyWeeksLeft));
          leftCount -= Math.min(weekQuota, leftCount);
          studyWeeksLeft--;
        }
        let daysLeftInWeek = studyDays.length;
        for (const d of studyDays) {
          let used = 0;
          const list: WeekTopic[] = [];
          if (!ALL_AREAS_ENABLED) {
            const take = Math.ceil(weekQuota / Math.max(1, daysLeftInWeek));
            for (let k = 0; k < take && carry; k++) {
              list.push(carry);
              carry = nextTopic();
            }
            weekQuota -= list.length;
            daysLeftInWeek--;
            dayTopics.set(d, list);
            continue;
          }
          while (carry && (used + carry.durationMin <= perDay || list.length === 0)) {
            list.push(carry);
            used += carry.durationMin;
            carry = nextTopic();
            if (used >= perDay) break;
          }
          dayTopics.set(d, list);
        }
        const scheduled = studyDays.flatMap((d) => dayTopics.get(d) ?? []);
        const topics = [...done, ...scheduled];
        const daysInWeek = endDay - startDay;
        const from = new Date(startDate.getTime() + startDay * DAY);
        const to = new Date(startDate.getTime() + (endDay - 1) * DAY);
        const studyDaysInWeek = daysInWeek - reserveDays;
        const days = [];
        for (let d = Math.max(startDay, status === "done" ? startDay : elapsed); d < endDay; d++) {
          const date = new Date(startDate.getTime() + d * DAY);
          const finished = done.filter((t) => (doneAt[t.slug] ? dayOf(doneAt[t.slug]) : elapsed) === d);
          days.push({
            label: d === elapsed ? `Today · ${fmtDay(date)}` : date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }),
            topics: [...finished, ...(dayTopics.get(d) ?? [])],
            reserve: d >= reserveStart || (endDay - startDay === 7 && d === startDay + 6),
          });
        }

        const meta = summarizeWhy(topics);
        weeks.push({
          index: i,
          number: i + 1,
          name:
            studyDaysInWeek <= 0
              ? INTERVIEWS_ENABLED
                ? "Practice, revision and mock interviews"
                : "Practice and revision"
              : nameWeek(topics, i === 0),
          daysLabel: daysInWeek > 1 ? `Days ${startDay + 1} – ${endDay}` : `Day ${endDay}`,
          range: daysInWeek > 1 ? `${fmtDay(from)} – ${fmtDay(to)}` : fmtDay(from),
          status,
          // This week: what's done plus the study days still ahead; other weeks: their full study time.
          plannedMin:
            status === "current"
              ? Math.round(done.reduce((m, t) => m + t.durationMin, 0) + perDay * studyDays.length)
              : Math.round(perDay * studyDaysInWeek),
          topics,
          groups: groupTopics(topics),
          done: done.length,
          pct: topics.length ? Math.round((done.length / topics.length) * 100) : status === "done" ? 100 : 0,
          reserveDays,
          whyThisWeek: meta.whyThisWeek,
          trendingCount: meta.trendingCount,
          days,
        });
      }
    }
    const currentWeek = weeks.find((w) => w.status === "current") ?? null;
    const next =
      currentWeek?.topics.find((t) => t.status === "in-progress") ??
      weeks.flatMap((w) => (w.status === "done" ? [] : w.topics)).find((t) => t.status !== "done") ??
      null;

    // 4. What changed since this browser last saw the plan.
    const mustSet = mustAll.map((t) => t.slug);
    const companiesNow = matched?.matched.map((m) => m.name) ?? [];
    const changes: string[] = [];
    if (prev) {
      const added = companiesNow.filter((c) => !prev.companies.includes(c));
      const removed = prev.companies.filter((c) => !companiesNow.includes(c));
      const before = new Set(prev.must);
      const now = new Set(mustSet);
      const movedIn = mustSet.filter((x) => !before.has(x)).length;
      const movedOut = prev.must.filter((x) => !now.has(x)).length;
      if (added.length) changes.push(`You added ${added.join(", ")} as a target, so their frequent topics moved up.`);
      if (removed.length) changes.push(`${removed.join(", ")} is no longer a target, so the plan went back to your experience and timeline.`);
      if (mustDone > prev.done) changes.push(`You finished ${mustDone - prev.done} topic${mustDone - prev.done === 1 ? "" : "s"} since your last visit.`);
      if (movedOut > 0) changes.push(`${movedOut} topic${movedOut === 1 ? "" : "s"} moved out of Must do to fit the time left.`);
      if (movedIn > 0 && !added.length) changes.push(`${movedIn} topic${movedIn === 1 ? "" : "s"} moved into Must do.`);
    }

    return {
      role: String(profile?.targetRole ?? plan?.targetRole ?? ""),
      level: levelLabel(yearsOf(experience)),
      companies: companiesNow,
      unmatchedCompanies: focus?.unmatched ?? [],
      daysRemaining: timing.daysRemaining,
      weeklyHours: timing.weeklyHours,
      totalPlanHours: totalDays && timing.weeklyHours ? Math.round((timing.weeklyHours * totalDays) / 7) : null,
      totalMinutes: timing.totalMinutes,
      areas,
      allTopics,
      mustTotal,
      mustDone,
      mustMinutesDone,
      mustMinutesLeft,
      skipped,
      overByMinutes: !ALL_AREAS_ENABLED ? 0 : timing.totalMinutes !== null ? Math.max(0, mustMinutesLeft - timing.totalMinutes) : 0,
      reserveMinutes: Math.round(perDay * timing.reserveDays),
      weeks,
      currentWeek,
      next,
      changes,
      hasTimeline: timing.totalMinutes !== null,
      snapshot: { must: mustSet, companies: companiesNow, done: mustDone },
    };
  }, [loading, companyReady, profile, plan, hierarchies, practiced, progressMap, doneAt, focus, prev]);

  useEffect(() => {
    if (!overview) return;
    try {
      localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(overview.snapshot));
    } catch {}
  }, [overview]);

  return { loading: loading || !companyReady, overview };
}
