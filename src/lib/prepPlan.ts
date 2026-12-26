/**
 * PrepInMinutes time-budgeted plan: one calculation shared by the area pages and
 * My Plan, so every screen shows the same numbers.
 *
 *   study time left = weekly hours × (days left − mock/revision days at the end)
 *   area time       = study time left × the area's share of the plan
 *   area share      = plan weights (from plan generation), blended 50/50 with the
 *                     target companies' interview format when one is set
 *
 * Inside an area, topics are ranked for the candidate (company topics that suit
 * their level, then priority for their experience, then difficulty fit, then
 * curriculum order) and split into Must do / If time allows / Skip for now.
 * Stacks the candidate doesn't use (e.g. PHP for a Spring Boot developer) stay
 * out of Must do once they've picked their technologies.
 */

import { evaluateCandidateProfileDomains } from "@/components/dashboard/InteractiveRoadmap";
import { companyAreaShares, type CompanyFocus } from "@/hooks/useCompanyFocus";
import { KEY_TO_SLUG, WEIGHT_TO_SLUG, daysSince, priorityAllowed } from "@/hooks/usePrepDashboard";
import { ALL_AREAS_ENABLED } from "@/lib/features";
import { launchHierarchy, openAreas } from "@/lib/launch";
import { getPracticeSessionUrl } from "@/lib/practice-router";
import { deprioritisedCategory, withLanguageDomains } from "@/lib/techStack";
import type { CurriculumHierarchyResponse, CurriculumProblem } from "@/types/curriculum";

export type TopicStatus = "done" | "in-progress" | "not-started";
export type Bucket = "must" | "maybe" | "skip";

export type AreaTopic = {
  slug: string;
  title: string;
  /** Curriculum category (topic family) name, e.g. "Scalability & Performance Principles". */
  category: string;
  durationMin: number;
  priority: string;
  difficulty: string;
  href: string;
  bucket: Bucket;
  status: TopicStatus;
  /** Readiness from practice, 0-100, when known. */
  score: number | null;
  /** Target companies that ask this topic often (only when set in setup). */
  companies: string[] | null;
  /** Coding problems under this topic, easy to hard (DSA); empty when it has none. */
  problems: CurriculumProblem[];
};

export type AtomicStudyItem = {
  /** Unique key per atomic item (topic slug, or "<topicSlug>::<problemSlug>" for DSA problems). */
  key: string;
  /** Parent curriculum_topics.slug for DB foreign-key lookup. */
  parentSlug: string;
  title: string;
  subtitle: string;
  durationMin: number;
  href: string;
  source: AreaTopic;
};

const DIFF_LABEL: Record<string, string> = { EASY: "Easy", MEDIUM: "Medium", HARD: "Hard" };
const DIFF_MIN: Record<string, number> = { EASY: 15, MEDIUM: 25, HARD: 35 };

/**
 * Expands a curriculum topic into atomic daily study items (NO category labels).
 * - Topics with coding problems (e.g. DSA "Arrays & Hashing Basics") expand to individual problems
 *   in exact learning order: "Two Sum", "Contains Duplicate", "Majority Element", "Move Zeroes", ...
 * - Concept/design topics (e.g. "Big-O & Complexity", "Intro to System Design") stay as 1 item.
 */
export function expandTopicToStudyItems(t: AreaTopic, areaName: string): AtomicStudyItem[] {
  if (t.problems && t.problems.length > 0) {
    const sep = t.href.includes("?") ? "&" : "?";
    return t.problems.map((p) => ({
      key: `${t.slug}::${p.slug}`,
      parentSlug: t.slug,
      title: p.title,
      subtitle: DIFF_LABEL[p.difficulty] ? `${areaName} · ${DIFF_LABEL[p.difficulty]}` : areaName,
      durationMin: DIFF_MIN[p.difficulty] ?? 20,
      href: `${t.href}${sep}problem=${p.slug}`,
      source: t,
    }));
  }
  return [
    {
      key: t.slug,
      parentSlug: t.slug,
      title: t.title,
      subtitle: areaName,
      durationMin: t.durationMin,
      href: t.href,
      source: t,
    },
  ];
}

export type AreaCategory = {
  slug: string;
  name: string;
  topics: AreaTopic[];
  /** Learning section this category sits in (areas with a section layout only). */
  section?: { slug: string; name: string; order: number } | null;
  /** Show the name as a plain label inside its section. */
  showLabel?: boolean;
};

export type AreaPlan = {
  categories: AreaCategory[];
  /** Every topic, best first (the order Must do topics should be studied in). */
  ranked: AreaTopic[];
  counts: Record<Bucket, number>;
  mustDone: number;
  mustMinutesLeft: number;
  mustMinutesTotal: number;
  next: AreaTopic | null;
  /** Topics a matched target company asks often that suit the candidate's level. */
  companyTopicCount: number;
};

type Row = Record<string, unknown> | null;

/** "If time allows" covers roughly this much extra time beyond the budget. */
const MAYBE_EXTRA = 0.75;

export function yearsOf(experience: string) {
  const e = experience.toLowerCase();
  if (e.includes("fresher") || e.includes("student")) return 0;
  return Number(e.match(/\d+/)?.[0] ?? 0);
}

export function levelLabel(years: number) {
  if (years === 0) return "fresher";
  if (years < 2) return "entry / junior engineer";
  if (years < 5) return "mid-level engineer";
  if (years < 8) return "senior engineer";
  if (years < 12) return "staff / lead engineer";
  return "principal / architect";
}

/** Difficulty that's a poor fit for this level gets pushed down the ranking. */
export function difficultyPenalty(years: number, difficulty: string) {
  if (years < 2) return difficulty === "ADVANCED" || difficulty === "EXPERT" ? 1 : 0;
  if (years < 5) return difficulty === "EXPERT" ? 1 : 0;
  return 0;
}

/** Active market trend score (0 when missing, neutral, or expired). */
export function activeTrendScore(trend?: string | null, trendExpiresAt?: string | null): number {
  if (!trend) return 0;
  if (trendExpiresAt) {
    const exp = Date.parse(trendExpiresAt);
    if (!Number.isNaN(exp) && exp <= Date.now()) return 0;
  }
  const upper = trend.toUpperCase();
  if (upper === "SURGING") return 2;
  if (upper === "RISING" || upper === "HOT") return 1;
  return 0;
}

/**
 * Seniority-aware interview round sequence for ordering Daily Preparation & each day in My Plan.
 * Lower number = studied earlier in the day:
 *   - Fresher / Entry / Mid (0-5 yrs): DSA (R1) -> Core Stack / DB / LLD (R2) -> System Design (R3) -> AI (R4) -> Behavioral (Final)
 *   - Senior / Staff / Architect (5+ yrs): System Design (R1) -> Core Stack / DB / LLD (R2) -> DSA (R3) -> AI (R4) -> Behavioral (Final)
 *   - Engineering Manager: Behavioral (R1) -> System Design (R2) -> AI (R3)
 */
export function interviewStageOrder(domainSlug: string, experience: string, targetRole = ""): number {
  const d = (domainSlug || "").toLowerCase();
  const r = (targetRole || "").toLowerCase();
  const years = yearsOf(experience);
  const isFresher = /fresher|student/i.test(experience) || years === 0;
  const isSenior = !isFresher && years >= 5;

  if (/engineering manager/.test(r)) {
    if (d === "behavioral-leadership") return 1;
    if (d === "system-design") return 2;
    if (d === "ai-system-design") return 3;
    return 4;
  }
  if (isSenior) {
    if (d === "system-design") return 1;
    if (d === "behavioral-leadership") return 5;
    if (d === "ai-system-design") return 4;
    if (d === "dsa") return 3;
    return 2;
  }
  if (d === "dsa") return 1;
  if (d === "system-design") return 3;
  if (d === "ai-system-design") return 4;
  if (d === "behavioral-leadership") return 5;
  return 2;
}

/** Daily pace threshold above which we show a "Core first" pacing note. */
export const OVER_COMMIT_MIN_PER_DAY = 90;

/** Plan weights from plan generation, keyed by curriculum area slug. */
export function planWeightsBySlug(plan: Row): Record<string, number> {
  const raw = (plan?.domainWeights ?? {}) as Record<string, number>;
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(raw)) {
    const s = WEIGHT_TO_SLUG[k] ?? KEY_TO_SLUG[k];
    if (s) out[s] = (out[s] ?? 0) + Number(v || 0);
  }
  return out;
}

/** The candidate's areas, same rule as the dashboard: plan-weighted areas first, then the role's areas. */
export function candidateAreaSlugs(profile: Row, plan: Row): string[] {
  const weights = planWeightsBySlug(plan);
  const experience = String(profile?.experienceLevel ?? "");
  const isFresher = /0 years|fresher/i.test(experience);
  const role = String(profile?.targetRole ?? plan?.targetRole ?? "");
  const forte = typeof profile?.fresherForte === "string" ? profile.fresherForte : "";
  const companies = Array.isArray(profile?.targetCompanies) ? (profile.targetCompanies as unknown[]) : [];
  let roleKeys: string[] = [];
  if (role) {
    roleKeys = evaluateCandidateProfileDomains({
      targetRole: isFresher && forte ? `${role} • ${forte.split(" (")[0]}` : role,
      experienceLevel: experience || "0-1 years",
      isFresher,
      targetCompany: companies.length ? String(companies[0]) : "",
    }).identifiedKeys;
  }
  const fromRole = roleKeys.map((k) => KEY_TO_SLUG[k]).filter((s): s is string => Boolean(s));
  const all = Array.from(new Set([...Object.keys(weights), ...fromRole]));
  const sorted = all.sort((a, b) => (weights[b] ?? 0) - (weights[a] ?? 0) || fromRole.indexOf(a) - fromRole.indexOf(b));
  return openAreas(withLanguageDomains(sorted, profile));
}

/**
 * Each area's share of study time (sums to 1 over `slugs`).
 * Areas the plan didn't weight get half the smallest plan weight, so they still get some time.
 * `company` is each area's share of the matched companies' interviews (empty without company data).
 */
export function areaShares(
  slugs: string[],
  planWeights: Record<string, number>,
  focus: CompanyFocus | null,
): { share: Record<string, number>; company: Record<string, number> } {
  const share: Record<string, number> = {};
  if (!slugs.length) return { share, company: {} };
  const positive = slugs.map((s) => planWeights[s] ?? 0).filter((w) => w > 0);
  const filler = positive.length ? Math.min(...positive) / 2 : 1;
  const base: Record<string, number> = {};
  for (const s of slugs) base[s] = (planWeights[s] ?? 0) > 0 ? planWeights[s] : filler;
  normalise(base);
  const company = focus?.matched.length ? companyAreaShares(focus, slugs) : {};
  for (const s of slugs) share[s] = company[s] === undefined ? base[s] : 0.5 * base[s] + 0.5 * company[s];
  normalise(share);
  return { share, company };
}

function normalise(m: Record<string, number>) {
  const total = Object.values(m).reduce((a, b) => a + b, 0);
  if (total > 0) for (const k of Object.keys(m)) m[k] = m[k] / total;
}

/** Days kept free at the end for mocks and revision (no new topics). */
export function reserveDaysFor(daysRemaining: number) {
  return daysRemaining >= 10 ? 3 : daysRemaining >= 5 ? 1 : 0;
}

/**
 * Days left, weekly hours and the study minutes left for new topics
 * (null without a timeline or hours). The last few days are kept for mocks and revision.
 */
export function planTiming(profile: Row, plan: Row) {
  const totalWeeks = Number(plan?.timelineWeeks ?? profile?.timelineWeeks ?? 0) || 0;
  const elapsedDays = daysSince(plan?.createdAt);
  const daysRemaining = totalWeeks ? Math.max(0, totalWeeks * 7 - elapsedDays) : null;
  const budgetDays =
    daysRemaining === null ? null : daysRemaining > 0 ? daysRemaining : totalWeeks * 7;
  const reserveDays = budgetDays !== null ? reserveDaysFor(budgetDays) : 0;
  const studyDays = budgetDays !== null ? Math.max(0, budgetDays - reserveDays) : 0;
  // Must do is now deadline + role + seniority driven (no longer truncated by weeklyGoalHours).
  const weeklyHours = Number(profile?.weeklyGoalHours ?? 0) || 0;
  const totalMinutes: number | null = null;
  return { totalWeeks, elapsedDays, daysRemaining, reserveDays, studyDays, weeklyHours, totalMinutes };
}

/** Rank one area's topics for the candidate and split them by the area's study time. */
export function buildAreaPlan({
  slug,
  hierarchy: fullHierarchy,
  experience,
  practiced,
  progress,
  minutesAvailable,
  focus,
  technologies = [],
  role = "",
}: {
  slug: string;
  hierarchy: CurriculumHierarchyResponse;
  experience: string;
  practiced: Set<string>;
  /** Practice status and score per topic slug, from the database. */
  progress: Record<string, { status: string; score: number | null }>;
  minutesAvailable: number | null;
  focus: CompanyFocus | null;
  /** Technologies from setup; categories of stacks they don't use drop out of Must do. */
  technologies?: string[];
  /** Candidate target role (used to scope non-AI Freshers to BEGINNER P0 in ai-system-design). */
  role?: string;
}): AreaPlan {
  const hierarchy = launchHierarchy(fullHierarchy);
  const otherStack = deprioritisedCategory(technologies);
  const allowed = priorityAllowed(experience);
  const years = yearsOf(experience);
  const isFresher = /fresher|student/i.test(experience) || years === 0;
  const isEntry = !isFresher && years < 2;
  const isAiRole = /\b(ai|ml|machine learning|genai|llm)\b/i.test(role);
  // Non-AI Freshers get the lightweight 10-topic BEGINNER P0 AI literacy track (~2.5 hrs) —
  // never HNSW indexing, GPU serving, or ADVANCED agentic MCP loops.
  const restrictAiToBeginner = slug === "ai-system-design" && isFresher && !isAiRole;
  const matched = focus?.matched.length ? focus : null;
  // 13 of 23 domains (all languages & databases) have zero P0-tagged topics in DB.
  // When a domain has no P0 topics, allow BEGINNER topics as eligible foundations so
  // Freshers/Entry-Level never get wiped down to 0 topics and vanish from My Focus.
  const domainHasP0 = hierarchy.categories.some((c) => c.topics.some((t) => String(t.priority) === "P0"));
  const isEligiblePriority = (priority: string, difficulty: string) => {
    if (restrictAiToBeginner) return priority === "P0" && difficulty === "BEGINNER";
    return (
      allowed(priority) ||
      (!domainHasP0 && difficulty === "BEGINNER") ||
      (slug === "system-design" && difficulty === "BEGINNER")
    );
  };

  type Raw = AreaTopic & {
    order: number;
    eligible: boolean;
    penalty: number;
    boost: number;
    trendScore: number;
    frequency: number;
  };
  // Section first (categories restart their numbering in each section), then the category's own order.
  const cats = hierarchy.categories
    .slice()
    .sort((a, b) => (a.section?.order ?? 0) - (b.section?.order ?? 0) || (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  let order = 0;
  const raw: Raw[] = cats.flatMap((c) =>
    c.topics.map((t) => {
      const priority = String(t.priority);
      const ov = progress[t.slug];
      const done = practiced.has(t.slug) || ov?.status === "PRACTICED" || ov?.status === "MASTERED";
      const penalty = difficultyPenalty(years, String(t.difficulty ?? ""));
      const asked = matched?.topics[t.slug];
      // Company topics are boosted only when they suit the candidate's level.
      const boost = asked && penalty === 0 ? asked.frequency : 0;
      const trendScore = activeTrendScore(t.trend, t.trendExpiresAt);
      const frequency = Number(t.frequency) || 0;
      return {
        slug: t.slug,
        title: t.title,
        category: c.name,
        durationMin: Number(t.durationMin) || 15,
        priority,
        difficulty: String(t.difficulty ?? ""),
        href: t.practiceHref || getPracticeSessionUrl(slug, t.slug),
        bucket: "skip" as Bucket,
        status: (done ? "done" : ov ? "in-progress" : "not-started") as TopicStatus,
        score: ov?.score ?? null,
        companies: asked ? asked.companies : null,
        problems: t.problems ?? [],
        order: order++,
        eligible:
          !otherStack(c.name) &&
          (restrictAiToBeginner
            ? isEligiblePriority(priority, String(t.difficulty ?? ""))
            : isEligiblePriority(priority, String(t.difficulty ?? "")) || boost > 0),
        penalty,
        boost,
        trendScore,
        frequency,
      };
    }),
  );

  // Entry / Junior (<2 yrs) approved rule: strictly P0 + top 40% of INTERMEDIATE P1 topics
  // (keeping Fresher strictly P0 and never pulling EXPERT topics downward).
  if (isEntry) {
    const intP1 = raw
      .filter((r) => !r.eligible && r.priority === "P1" && r.difficulty === "INTERMEDIATE" && !otherStack(r.category))
      .sort((a, b) => b.boost - a.boost || b.trendScore - a.trendScore || b.frequency - a.frequency || a.order - b.order);
    const takeCount = Math.max(intP1.length ? 1 : 0, Math.ceil(intP1.length * 0.4));
    for (const pick of intP1.slice(0, takeCount)) {
      pick.eligible = true;
    }
  }

  // Keep the exact domain hierarchy order returned by the API (section.order -> category.order -> topic.sortOrder ASC).
  // Priority/eligibility decides WHICH topics are included in Must do first; trend is a display badge and never
  // re-sorts sections, categories, or topics across the curriculum sequence.
  const rankedRaw = raw.slice().sort((a, b) => a.order - b.order);

  // Finished topics always count as Must do (time already spent); the rest fill the budget in rank order.
  // Guarantee at least 1 foundational eligible topic per domain so tight budgets never hide an entire domain.
  let left = minutesAvailable ?? Infinity;
  let maybeLeft = minutesAvailable !== null ? minutesAvailable * MAYBE_EXTRA : 0;
  let mustCount = 0;
  for (const t of rankedRaw) {
    if (t.status === "done" || !ALL_AREAS_ENABLED) {
      t.bucket = "must";
      mustCount++;
    } else if (minutesAvailable === null) {
      t.bucket = t.eligible ? "must" : "skip";
      if (t.bucket === "must") mustCount++;
    } else if (t.eligible && (t.durationMin <= left || mustCount === 0)) {
      t.bucket = "must";
      mustCount++;
      left = Math.max(0, left - t.durationMin);
    } else if (t.durationMin <= maybeLeft) {
      t.bucket = "maybe";
      maybeLeft -= t.durationMin;
    } else t.bucket = "skip";
  }

  const strip = (r: Raw): AreaTopic => ({
    slug: r.slug,
    title: r.title,
    category: r.category,
    durationMin: r.durationMin,
    priority: r.priority,
    difficulty: r.difficulty,
    href: r.href,
    bucket: r.bucket,
    status: r.status,
    score: r.score,
    companies: r.companies,
    problems: r.problems,
  });
  const bySlug = new Map(raw.map((r) => [r.slug, strip(r)]));
  const ranked = rankedRaw.map((r) => bySlug.get(r.slug)!);
  const categories: AreaCategory[] = cats
    .map((c) => ({
      slug: c.slug,
      name: c.name,
      section: c.section ?? null,
      showLabel: Boolean(c.showLabel),
      topics: c.topics.map((t) => bySlug.get(t.slug)!).filter(Boolean),
    }))
    .filter((c) => c.topics.length > 0);

  const must = ranked.filter((t) => t.bucket === "must");
  const mustLeft = must.filter((t) => t.status !== "done");
  return {
    categories,
    ranked,
    counts: {
      must: must.length,
      maybe: ranked.filter((t) => t.bucket === "maybe").length,
      skip: ranked.filter((t) => t.bucket === "skip").length,
    },
    mustDone: must.length - mustLeft.length,
    mustMinutesLeft: mustLeft.reduce((s, t) => s + t.durationMin, 0),
    mustMinutesTotal: must.reduce((s, t) => s + t.durationMin, 0),
    next: mustLeft.find((t) => t.status === "in-progress") ?? mustLeft[0] ?? null,
    companyTopicCount: raw.filter((r) => r.boost > 0).length,
  };
}
