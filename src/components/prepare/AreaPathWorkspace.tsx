"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, ChevronDown, Clock } from "lucide-react";
import { AreaHeader } from "@/components/prepare/AreaHeader";
import { useAreaDetail } from "@/hooks/useAreaDetail";
import { buildLearningPath, studyQueue, type Importance, type PathSection, type PathTopic } from "@/lib/learningPath";

/**
 * One preparation area as a learning path: every section in order (lessons and coming soon topics),
 * and a right column with progress and the next lesson.
 * The time-budgeted page (Must do / If time allows / Skip for now) is AreaDetailWorkspace; AREA_BUCKETS_ENABLED in
 * src/lib/features.ts picks which of the two opens.
 */

const card = "rounded-3xl border border-[#f0e8de] bg-white shadow-[0_8px_24px_rgba(64,38,25,0.06)]";

const IMPORTANCE: Record<Importance, { label: string; cls: string; meaning: string }> = {
  core: { label: "Core", cls: "bg-[#ffe9e1] text-[#a83a1a]", meaning: "asked in almost every interview" },
  recommended: { label: "Recommended", cls: "bg-[#e6effe] text-[#1e4fae]", meaning: "expected at most levels" },
  extra: { label: "Extra", cls: "bg-[#f0eeea] text-[#5c5752]", meaning: "more depth for senior roles" },
};
const LEVELS: Importance[] = ["core", "recommended", "extra"];

type StatusFilter = "all" | "in-progress" | "done" | "not-started";
const STATUS_FILTERS: { key: StatusFilter; label: string; empty: string }[] = [
  { key: "all", label: "All", empty: "No topics here yet." },
  { key: "in-progress", label: "In progress", empty: "No lesson in progress. Start one and it will show up here." },
  { key: "done", label: "Completed", empty: "Finish your first lesson and it will show up here." },
  { key: "not-started", label: "Not started", empty: "You have started every topic here. Well done!" },
];

/** Coming soon topics shown before the list is opened. */
const SOON_PREVIEW = 3;

function fmtTime(min: number) {
  if (min < 60) return `${Math.round(min)} min`;
  return `${Math.round(min / 60)} h`;
}

export function AreaPathWorkspace({ slug }: { slug: string }) {
  const { loading, failed, detail, hierarchy, practiced } = useAreaDetail(slug);
  // "All" and "All categories" by default, so everything is shown.
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState("");

  const sections = useMemo(
    () =>
      detail && hierarchy
        ? buildLearningPath(
            hierarchy,
            detail.categories.flatMap((c) => c.topics),
            practiced,
          )
        : [],
    [detail, hierarchy, practiced],
  );

  // Topic pages link here with #cat-<category>: go to that category's first topic.
  const hasPath = sections.length > 0;
  useEffect(() => {
    if (!hasPath || !window.location.hash.startsWith("#cat-")) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const timer = window.setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "center" }), 100);
    return () => window.clearTimeout(timer);
  }, [hasPath]);

  // Chip counts follow the chosen category.
  const inCategory = useMemo(() => sections.filter((s) => !category || s.slug === category), [sections, category]);
  const counts = useMemo(() => {
    const all = inCategory.flatMap((s) => s.topics);
    return Object.fromEntries(STATUS_FILTERS.map((f) => [f.key, all.filter((t) => f.key === "all" || t.status === f.key).length])) as Record<
      StatusFilter,
      number
    >;
  }, [inCategory]);

  const groups: PathSection[] = useMemo(
    () =>
      inCategory
        .map((s) => ({ ...s, topics: status === "all" ? s.topics : s.topics.filter((t) => t.status === status) }))
        .filter((s) => s.topics.length > 0),
    [inCategory, status],
  );

  if (loading && !detail) {
    return <p className="py-20 text-center text-sm text-ink-muted">Loading your lessons…</p>;
  }
  if (failed || !detail) {
    return (
      <div className="flex flex-col items-center gap-3 py-20 text-center">
        <p className="text-sm text-ink-muted">We couldn&rsquo;t load this area right now. Please try again in a moment.</p>
        <Link href="/dashboard" className="text-sm font-semibold text-brand">
          Back to My Focus
        </Link>
      </div>
    );
  }

  const topics = sections.flatMap((s) => s.topics);
  const ready = topics.filter((t) => t.ready);
  const done = topics.filter((t) => t.status === "done").length;
  const minutesLeft = ready.filter((t) => t.status !== "done" && t.importance !== "extra").reduce((n, t) => n + t.durationMin, 0);
  const [next] = studyQueue(sections);
  const levels = LEVELS.filter((l) => topics.some((t) => t.importance === l));
  const shortOnTime = detail.minutesAvailable !== null && detail.minutesAvailable < minutesLeft;

  return (
    <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-5">
      <AreaHeader slug={slug} detail={detail} done={done} total={topics.length} progressLabel="Topics done" breadcrumb={false} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        {/* Right column; on phones it comes before the topic list. */}
        <aside className="flex flex-col gap-5 self-start lg:sticky lg:top-5 lg:col-start-2 lg:row-start-1">
          <ProgressCard sections={sections} minutesLeft={minutesLeft} shortOnTime={shortOnTime} />
          {next ? <NextLessonCard topic={next} started={done > 0} /> : ready.length > 0 && <AllDoneCard />}
        </aside>

        <div className="flex min-w-0 flex-col gap-5 lg:col-start-1 lg:row-start-1">
          {/* One panel: the filters on top, then every section. */}
          <div className={card}>
            <div className="flex flex-col gap-3 border-b border-[#f0e8de] p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
              <div
                role="group"
                aria-label="Filter by status"
                className="grid grid-cols-2 gap-1 rounded-2xl bg-[#f6f1ea] p-1 sm:flex sm:rounded-full"
              >
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={status === f.key}
                    onClick={() => setStatus(f.key)}
                    className={`cursor-pointer whitespace-nowrap rounded-full px-3.5 py-2 text-[13.5px] font-semibold transition-colors ${
                      status === f.key ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
                    }`}
                  >
                    {f.label} <span className={status === f.key ? "text-[#c2451f]" : ""}>{counts[f.key]}</span>
                  </button>
                ))}
              </div>
              {/* The browser's own arrow sits against the edge, so the chevron is drawn here. */}
              <div className="relative min-w-0 sm:max-w-[240px]">
                <select
                  aria-label="Category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full cursor-pointer appearance-none truncate rounded-full border border-[#ede6db] bg-white py-2 pl-4 pr-10 text-[13.5px] font-semibold text-ink hover:border-brand/50"
                >
                  <option value="">All categories</option>
                  {sections.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-ink-muted"
                  aria-hidden="true"
                />
              </div>
            </div>

            {groups.length === 0 && (
              <p className="p-6 text-[14px] text-ink-muted">{STATUS_FILTERS.find((f) => f.key === status)?.empty}</p>
            )}
            <div className="divide-y divide-[#f0e8de]">
              {groups.map((s) => (
                // Both filters are in the key so an opened "coming soon" list closes when a filter changes.
                <SectionBlock
                  key={`${status}-${category}-${s.slug}`}
                  section={s}
                  number={sections.findIndex((x) => x.slug === s.slug) + 1}
                  nextSlug={next?.slug}
                />
              ))}
            </div>
          </div>

          <p className="px-1 text-[13px] leading-relaxed text-ink-muted">
            {levels.map((l, i) => (
              <span key={l}>
                {i > 0 && " · "}
                <b className="font-semibold text-ink">{IMPORTANCE[l].label}</b> = {IMPORTANCE[l].meaning}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}

/** The one lesson to open now. */
function NextLessonCard({ topic: t, started }: { topic: PathTopic; started: boolean }) {
  const inProgress = t.status === "in-progress";
  return (
    <section className={`${card} flex flex-col items-start gap-1.5 p-5`} aria-label="Next lesson">
      <span className="text-[13px] text-ink-muted">
        {inProgress ? "Continue where you left off" : started ? "Your next lesson" : "Start here"}
      </span>
      <span className="font-display text-[19px] font-extrabold leading-snug text-ink">{t.title}</span>
      <span className="text-[13px] text-ink-muted">
        {t.sectionName} · {IMPORTANCE[t.importance].label} · {t.durationMin} min
      </span>
      <Link
        href={t.href}
        className="mt-2 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-[15px] font-bold text-white transition-transform hover:-translate-y-0.5"
      >
        {inProgress || started ? "Continue lesson" : "Start lesson"}
        <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </section>
  );
}

function AllDoneCard() {
  return (
    <section className="rounded-3xl bg-emerald-50 p-5 text-[14px] text-emerald-900" aria-label="All ready lessons done">
      <b className="block font-display text-[19px] font-extrabold">All ready lessons done</b>
      Open any lesson to revise it before your interview.
    </section>
  );
}

/** How many topics there are (with and without a lesson), how many are done, and the same for each section. */
function ProgressCard({
  sections,
  minutesLeft,
  shortOnTime,
}: {
  sections: PathSection[];
  /** Study time left in Core and Recommended lessons. */
  minutesLeft: number;
  /** Those lessons need more time than the candidate has before the interview. */
  shortOnTime: boolean;
}) {
  const rows = sections.map((s) => {
    return { slug: s.slug, name: s.name, total: s.topics.length, done: s.topics.filter((t) => t.status === "done").length };
  });
  const total = rows.reduce((n, r) => n + r.total, 0);
  const done = rows.reduce((n, r) => n + r.done, 0);
  const ready = sections.flatMap((s) => s.topics).filter((t) => t.ready).length;
  const soon = total - ready;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <section className={`${card} p-5`} aria-label="Your progress">
      <h2 className="font-display text-[17px] font-extrabold text-ink">Your progress</h2>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="font-display text-[34px] font-extrabold leading-none text-ink">{done}</span>
        <span className="text-[14px] text-ink-muted">of {total} topics done</span>
        <span className="ml-auto text-[14px] font-bold text-emerald-700">{pct}%</span>
      </p>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full bg-[#f1e6dc]"
        role="progressbar"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Topics done"
      >
        <div className="h-full rounded-full bg-emerald-500 transition-[width]" style={{ width: `${pct}%` }} />
      </div>
      <ul className="mt-4 flex flex-col gap-2 text-[13.5px]">
        {rows
          .filter((r) => r.total > 0)
          .map((r) => (
            <li key={r.slug} className="flex justify-between gap-3">
              <span className="text-ink">{r.name}</span>
              <span className="text-ink-muted">
                {r.done} / {r.total}
              </span>
            </li>
          ))}
      </ul>
      <div className="mt-3 flex flex-col gap-1 border-t border-[#f4efe8] pt-3 text-[13px] text-ink-muted">
        {minutesLeft > 0 && <p>About {fmtTime(minutesLeft)} left in Core + Recommended</p>}
        {shortOnTime && <p className="font-semibold text-ink">Time is short, so start with Core.</p>}
        {soon > 0 && (
          <p>
            {ready} lessons ready now · {soon} coming soon
          </p>
        )}
      </div>
    </section>
  );
}

function SectionBlock({ section, number, nextSlug }: { section: PathSection; number: number; nextSlug?: string }) {
  const [showAllSoon, setShowAllSoon] = useState(false);
  const ready = section.topics.filter((t) => t.ready);
  const soon = section.topics.filter((t) => !t.ready);
  const done = ready.filter((t) => t.status === "done").length;
  const shownSoon = showAllSoon ? soon : soon.slice(0, SOON_PREVIEW);
  const firstOfCategory = new Set(
    section.topics.filter((t, i, all) => all.findIndex((x) => x.categorySlug === t.categorySlug) === i),
  );
  const anchor = (t: PathTopic) => (firstOfCategory.has(t) ? `cat-${t.categorySlug}` : undefined);

  return (
    <section className="px-4 py-4 sm:px-6 sm:py-5" aria-label={section.name}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 pb-3">
        <h2 className="font-display text-[19px] font-extrabold text-ink">
          {number} · {section.name}
        </h2>
        <span className="text-[13.5px] text-ink-muted">
          {ready.length > 0 && `${ready.length} ${ready.length === 1 ? "lesson" : "lessons"} · ${done} done`}
          {ready.length > 0 && soon.length > 0 && " · "}
          {soon.length > 0 && `${soon.length} coming soon`}
        </span>
      </div>
      <ul className="divide-y divide-[#f4efe8] border-t border-[#f4efe8]">
        {ready.map((t) => (
          <ReadyRow key={t.slug} id={anchor(t)} topic={t} isNext={t.slug === nextSlug} />
        ))}
        {shownSoon.map((t) => (
          <li key={t.slug} id={anchor(t)} className="flex items-center gap-3 py-3 sm:gap-4">
            <span aria-hidden="true" className="size-5 shrink-0 rounded-full border-2 border-dashed border-[#d6cfc4]" />
            <span className="min-w-0 flex-1 text-[15px] font-medium text-ink-muted">{t.title}</span>
            <span className="hidden w-[120px] text-center text-[12.5px] text-ink-muted sm:block">
              {IMPORTANCE[t.importance].label}
            </span>
            <span className="w-auto shrink-0 text-right text-[13px] text-ink-muted sm:w-[150px]">Coming soon</span>
          </li>
        ))}
      </ul>
      {soon.length > SOON_PREVIEW && (
        <button
          type="button"
          aria-expanded={showAllSoon}
          onClick={() => setShowAllSoon((v) => !v)}
          className="mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-full py-1.5 text-[13.5px] font-semibold text-ink-muted hover:text-ink"
        >
          {showAllSoon ? "Show fewer" : `Show ${soon.length - SOON_PREVIEW} more coming soon`}
          <ChevronDown className={`size-4 transition-transform ${showAllSoon ? "rotate-180" : ""}`} aria-hidden="true" />
        </button>
      )}
    </section>
  );
}

function ReadyRow({ topic: t, id, isNext }: { topic: PathTopic; id?: string; isNext: boolean }) {
  const isDone = t.status === "done";
  const level = IMPORTANCE[t.importance];
  return (
    <li id={id}>
      <Link
        href={t.href}
        className="group flex items-center gap-3 py-3 sm:gap-4"
        aria-label={`${isDone ? "Revise" : t.status === "in-progress" ? "Continue" : "Start"} ${t.title}, ${level.label}, ${t.durationMin} min${isDone ? ", done" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`flex size-5 shrink-0 items-center justify-center rounded-full ${
            isDone
              ? "bg-emerald-500 text-white"
              : isNext || t.status === "in-progress"
                ? "border-2 border-brand ring-4 ring-brand/15"
                : "border-2 border-[#d6cfc4]"
          }`}
        >
          {isDone && <Check className="size-3.5" strokeWidth={3} />}
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
          <span className="min-w-0 flex-1 text-[15px] font-semibold text-ink group-hover:text-[#c2451f]">{t.title}</span>
          <span className="flex items-center gap-3">
            <span className={`rounded-full px-2.5 py-1 text-center text-[12.5px] font-semibold sm:w-[120px] ${level.cls}`}>
              {level.label}
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] text-ink-muted sm:w-[70px]">
              <Clock className="size-3.5" aria-hidden="true" />
              {t.durationMin} min
            </span>
          </span>
        </span>
        <span className="w-[68px] shrink-0 text-right text-[14px] font-bold text-[#c2451f] group-hover:underline">
          {isDone ? "Revise" : t.status === "in-progress" ? "Continue" : "Start"}
        </span>
      </Link>
    </li>
  );
}
