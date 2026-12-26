"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  BadgeCheck,
  CalendarCheck2,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  LayoutGrid,
  RotateCcw,
  Check,
  Clock,
  FileText,
  Layers,
  Loader,
  CheckSquare,
  Mic,
  PencilLine,
  Play,
  Sparkles,
  Target,
} from "lucide-react";
import { joinNames } from "@/hooks/useCompanyFocus";
import { usePlanOverview, type PlanArea, type PlanOverview, type PlanWeek, type WeekTopic } from "@/hooks/usePlanOverview";
import { WeekDrawer } from "@/components/preparation-plan/WeekDrawer";
import { PlanMenu } from "@/components/preparation-plan/PlanMenu";
import { AREA_ICONS } from "@/components/preparation-plan/areaIcons";
import { RoadmapScene, type PageInfo } from "@/components/preparation-plan/roadmap/RoadmapScene";
import { INTERVIEWS_ENABLED, RESULTS_ENABLED, REVISE_HREF } from "@/lib/features";

/**
 * My Plan: the candidate's time-boxed roadmap as a little journey: a road of
 * weeks, 4 (one month) per page, each week ✓ once its topics are done; the
 * right side shows the selected week's plan. By Domain lists the areas with
 * their progress; the right side then shows the selected area's topics. Same numbers as the area pages (lib/prepPlan).
 */

const card = "rounded-3xl border border-[#f0e8de] bg-white shadow-[0_8px_24px_rgba(64,38,25,0.06)]";
const sub = "text-[13px] text-ink-muted";

/** One colour per area, in order of share. */
export const AREA_COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ec4899", "#06b6d4", "#64748b", "#ef4444"];

/** Soft tag colours per area (background, text). */
const TAG_COLORS = [
  ["#fff1ea", "#d9532c"],
  ["#fff6e0", "#b7791f"],
  ["#eef0ff", "#4338ca"],
  ["#e9f9f0", "#047857"],
  ["#fdeef6", "#be185d"],
  ["#e6f6fb", "#0e7490"],
  ["#f1f1ef", "#57534e"],
  ["#fdecec", "#b91c1c"],
];

export function fmtHours(min: number) {
  if (min < 60) return `${Math.round(min)}m`;
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  return m ? `${h}h ${m}m` : `${h}h`;
}

const enter = (ms: number) => ({ "--enter-delay": `${ms}ms` }) as React.CSSProperties;

export function PlanOverviewWorkspace() {
  const { loading, overview: o } = usePlanOverview();
  const [view, setView] = useState<"week" | "domain">("week");
  const [pageInfo, setPageInfo] = useState<PageInfo | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [drawerWeek, setDrawerWeek] = useState<number | null>(null);
  const [showArt, setShowArt] = useState(true);
  const [areaSlug, setAreaSlug] = useState<string | null>(null);

  const derived = useMemo(() => (o ? derive(o) : null), [o]);

  if (loading || !o || !derived) return <PlanSkeleton />;
  if (!o.areas.length) {
    return (
      <div className={`${card} mx-auto max-w-xl p-8 text-center`}>
        <p className="font-display text-[18px] font-extrabold text-ink">Your plan isn&rsquo;t ready yet</p>
        <p className={`mt-2 ${sub}`}>Finish your setup so we can build a plan for your role and timeline.</p>
        <Link
          href="/dashboard?setup=true"
          className="mt-4 inline-flex rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white"
        >
          Finish setup
        </Link>
      </div>
    );
  }

  const { currentIndex, allDone, weakAreas, color, tag } = derived;
  const selectedIndex = selected ?? (currentIndex >= 0 ? currentIndex : o.weeks.length ? o.weeks.length - 1 : 0);
  const week = o.weeks[selectedIndex] ?? null;
  const donePct = o.mustTotal ? Math.round((o.mustDone / o.mustTotal) * 100) : 0;
  const studyLeft = o.totalMinutes;
  const area = o.areas.find((a) => a.slug === areaSlug) ?? o.areas[0] ?? null;

  return (
    <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-5 xl:grid-cols-[210px_minmax(0,1fr)]">
      <PlanMenu active="plan" onActiveClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} />
      <div className="flex min-w-0 flex-col gap-5">
        {/* Header */}
        <section className="rise-in relative overflow-hidden rounded-3xl border border-[#f6e2d6] bg-gradient-to-br from-[#fff1e8] via-[#fffaf6] to-[#fdf2ea] p-4 sm:p-5">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              {showArt && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/images/roadmap/snail-header.webp?v=1"
                  alt=""
                  aria-hidden="true"
                  onError={() => setShowArt(false)}
                  className="hidden w-[110px] shrink-0 drop-shadow-[0_10px_14px_rgba(64,38,25,0.16)] sm:block"
                />
              )}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h1 className="font-display text-[26px] font-extrabold leading-tight text-ink sm:text-[32px]">
                    My Interview Plan
                  </h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e9f9f0] px-3 py-1 text-[12.5px] font-semibold text-emerald-700">
                    <BadgeCheck className="size-4" aria-hidden="true" />
                    Personalized
                  </span>
                </div>
                <p className="mt-1 text-[14px] text-ink-muted">
                  Your personalized roadmap to crack your next interview
                  {o.companies.length ? ` at ${joinNames(o.companies)}` : ""}.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-stretch gap-3">
              <div className="grid w-full grid-cols-1 divide-y divide-[#f0e8de] rounded-2xl border border-[#f0e8de] bg-white px-2 py-1 shadow-sm sm:w-auto sm:flex-none sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:py-2.5">
                <Stat
                  icon={CalendarDays}
                  value={o.daysRemaining !== null ? `${o.daysRemaining} Days Left` : "—"}
                  label="Until interview"
                />
                <Stat icon={Clock} value={studyLeft !== null ? `${fmtHours(studyLeft)}` : "—"} label="Study time remaining" />
                <Stat icon={Target} value={`${o.mustDone} / ${o.mustTotal}`} label="Must-do topics done" />
              </div>
              <Link
                href="/dashboard?setup=true"
                className="inline-flex items-center justify-center gap-1.5 self-center rounded-2xl border border-[#ffd3c2] bg-white px-4 py-2.5 text-[14px] font-semibold text-brand hover:bg-[#fff6f1]"
              >
                <PencilLine className="size-4" aria-hidden="true" />
                Edit Plan
              </Link>
            </div>
          </div>
          {o.overByMinutes > 0 && (
            <p className="mt-3 flex items-start gap-2 text-[13px] text-[#b45309]">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Your must-do topics need {fmtHours(o.overByMinutes)} more than your study time. Add hours in setup or follow the
              weeks in order.
            </p>
          )}
          {!o.hasTimeline && (
            <p className="mt-3 rounded-2xl bg-white/70 px-4 py-3 text-[13px] text-ink-muted">
              Add your interview timeline and weekly study hours in{" "}
              <Link href="/dashboard?setup=true" className="font-semibold text-brand">
                setup
              </Link>{" "}
              to see your weekly roadmap.
            </p>
          )}
        </section>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] xl:items-start">
          {/* Roadmap */}
          <section className={`rise-in ${card} flex min-w-0 flex-col gap-4 p-4 sm:p-6`} style={enter(80)}>
            {/* Title on the left, By Week / By Domain fixed on the right (never wraps below) */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[22px] font-extrabold text-ink">
                  {view === "week" ? "Your Weekly Roadmap" : "Explore by Domain"}
                </h2>
                <p className={sub}>
                  {view === "week"
                    ? "Follow the path, track your progress, and stay on target."
                    : "Track progress, cover key topics, and focus on the areas that matter most for your interview."}
                </p>
                {view === "week" && pageInfo && pageInfo.pageCount > 1 && (
                  <p className="mt-2 flex items-center gap-2 text-[13px] font-bold text-ink">
                    <span className="rounded-full bg-[#fff1ea] px-3 py-1 text-brand">
                      Month {pageInfo.page + 1} of {pageInfo.pageCount}
                    </span>
                    {pageInfo.isHome && (
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[12px] text-emerald-600">This month</span>
                    )}
                  </p>
                )}
              </div>
              <div
                role="tablist"
                aria-label="Plan view"
                className="flex shrink-0 rounded-full border border-[#ede6db] bg-white p-1"
              >
                {(
                  [
                    ["week", "By Week"],
                    ["domain", "By Domain"],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={view === k}
                    onClick={() => setView(k)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13.5px] font-semibold transition-colors ${
                      view === k ? "bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.3)]" : "text-ink hover:bg-[#f6f1ea]"
                    }`}
                  >
                    {k === "week" ? (
                      <CalendarDays className="size-4" aria-hidden="true" />
                    ) : (
                      <LayoutGrid className="size-4" aria-hidden="true" />
                    )}
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {view === "week" ? (
              o.weeks.length ? (
                <RoadmapScene
                  weeks={o.weeks}
                  selectedIndex={selectedIndex}
                  onSelect={setSelected}
                  onPageInfo={setPageInfo}
                  allDone={allDone}
                />
              ) : (
                <p className={sub}>Add your timeline in setup to see your weeks.</p>
              )
            ) : (
              <DomainList areas={o.areas} selected={area?.slug ?? null} onSelect={setAreaSlug} />
            )}

            {/* Progress strip */}
            <div className="grid grid-cols-1 gap-3 border-t border-[#f3ede5] pt-4 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,1fr)] sm:items-center">
              <div>
                <div className="flex items-baseline justify-between gap-2 text-[13px]">
                  <span className="font-bold text-ink">Overall Progress</span>
                  <span className="text-ink-muted">
                    <b className="text-ink">{donePct}%</b> ({o.mustDone} / {o.mustTotal} topics)
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eceae6]">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-[width] duration-700"
                    style={{ width: `${donePct}%` }}
                  />
                </div>
              </div>
              {(RESULTS_ENABLED || weakAreas.length > 0) && (
                <MiniStat
                  icon={Target}
                  title={weakAreas.length ? `${weakAreas.length} Weak Area${weakAreas.length === 1 ? "" : "s"}` : "Weak Areas"}
                  text={weakAreas.length ? weakAreas.join(", ") : "Shown once you have practice scores"}
                />
              )}
              <MiniStat
                icon={CalendarCheck2}
                title="Next Milestone"
                text={
                  allDone
                    ? "You've finished your plan 🎉"
                    : currentIndex >= 0
                      ? `Complete Week ${o.weeks[currentIndex].number}`
                      : "Start Week 1"
                }
              />
            </div>
          </section>

          {/* Right side: the selected area (By Domain) or the selected week */}
          {view === "domain" && area ? (
            <DomainPanel key={area.slug} area={area} />
          ) : week ? (
            <WeekPanel
              key={week.index}
              week={week}
              isCurrent={week.index === currentIndex}
              next={o.next}
              tag={tag}
              onDetails={() => setDrawerWeek(week.index)}
            />
          ) : (
            <section className={`rise-in ${card} p-6`} style={enter(140)}>
              <p className={sub}>Your weeks appear here once your timeline is set.</p>
            </section>
          )}
        </div>

        {drawerWeek !== null && o.weeks[drawerWeek] && (
          <WeekDrawer week={o.weeks[drawerWeek]} color={color} onClose={() => setDrawerWeek(null)} />
        )}
      </div>
    </div>
  );
}

/** Values the page derives from the plan: current week, weak areas, colours. */
function derive(o: PlanOverview) {
  const allDone = o.mustTotal > 0 && o.mustDone >= o.mustTotal;
  const currentIndex = o.currentWeek ? o.currentWeek.index : allDone ? o.weeks.length - 1 : -1;

  const weak = new Map<string, number>();
  for (const a of o.areas)
    for (const t of a.ranked) if (t.score !== null && t.score < 70) weak.set(a.name, Math.min(weak.get(a.name) ?? 100, t.score));
  const weakAreas = [...weak.entries()]
    .sort((x, y) => x[1] - y[1])
    .slice(0, 3)
    .map(([n]) => n);

  const idx = (slug: string) =>
    Math.max(
      0,
      o.areas.findIndex((a) => a.slug === slug),
    );
  const color = (slug: string) => AREA_COLORS[idx(slug) % AREA_COLORS.length];
  const tag = (slug: string) => TAG_COLORS[idx(slug) % TAG_COLORS.length];

  return { allDone, currentIndex, weakAreas, color, tag };
}

function Stat({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 px-3 py-2 sm:py-0">
      <Icon className="size-6 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate font-display text-[15px] font-extrabold leading-tight text-ink sm:text-[17px]">{value}</p>
        <p className="truncate text-[11.5px] text-ink-muted sm:text-[12.5px]">{label}</p>
      </div>
    </div>
  );
}

function MiniStat({ icon: Icon, title, text }: { icon: typeof Clock; title: string; text: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:border-l sm:border-[#f3ede5] sm:pl-4">
      <Icon className="size-6 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="text-[13px] font-bold text-ink">{title}</p>
        <p className="truncate text-[12px] text-ink-muted" title={text}>
          {text}
        </p>
      </div>
    </div>
  );
}

function WeekPanel({
  week: w,
  isCurrent,
  next,
  tag,
  onDetails,
}: {
  week: PlanWeek;
  isCurrent: boolean;
  next: WeekTopic | null;
  tag: (slug: string) => string[];
  onDetails: () => void;
}) {
  const done = w.status === "done";
  const [listMode, setListMode] = useState<"all" | "daily">("daily");
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const toggleGroup = (key: string) => setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  const groupDayTopics = (list: WeekTopic[]) => {
    const map = new Map<string, { key: string; name: string; areaSlug: string; areaName: string; totalMin: number; done: number; topics: WeekTopic[] }>();
    for (const t of list) {
      const cat = t.category || t.areaName;
      const k = `${t.areaSlug}|${cat}`;
      const g = map.get(k) ?? { key: k, name: cat, areaSlug: t.areaSlug, areaName: t.areaName, totalMin: 0, done: 0, topics: [] };
      g.topics.push(t);
      g.totalMin += t.durationMin;
      if (t.status === "done") g.done++;
      map.set(k, g);
    }
    return [...map.values()];
  };
  const areas = Array.from(new Set(w.topics.map((t) => t.areaName)));
  const companies = Array.from(new Set(w.topics.flatMap((t) => t.companies ?? [])));
  const families = w.groups.slice(0, 3).map((g) => g.name);
  const reserveOnly = w.plannedMin === 0 && w.reserveDays > 0;
  const continueTopic = (isCurrent && next) || w.topics.find((t) => t.status !== "done") || null;
  const statusChip = done
    ? { label: "Completed", cls: "border-emerald-200 text-emerald-700", icon: Check }
    : isCurrent
      ? { label: "In Progress", cls: "border-[#ffc9b5] text-brand", icon: Loader }
      : { label: "Upcoming", cls: "border-[#e6dfd6] text-ink-muted", icon: CalendarDays };

  const description = reserveOnly
    ? INTERVIEWS_ENABLED
      ? "No new topics this week: revise what you've covered, take mock interviews and practise your weak areas."
      : "No new topics this week: revise what you've covered and practise your weak areas."
    : families.length
      ? `Build key concepts in ${families.join(", ")}${w.groups.length > 3 ? " and more" : ""}, practise them, and strengthen the topics your interview needs.`
      : "Buffer time to catch up on anything left from earlier weeks.";
  const outcome = reserveOnly
    ? "You'll walk into your interview rehearsed, with your weak spots tightened up."
    : `By the end of this week, you'll understand ${families.length ? families.slice(0, 2).join(" and ") : "these topics"}, apply them in practice, and feel more confident answering related interview questions${
        companies.length ? ` (asked often at ${joinNames(companies)})` : ""
      }.`;

  return (
    <section className={`rise-in ${card} flex min-w-0 flex-col gap-4 p-4 sm:p-6`} style={enter(140)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1ea] px-3.5 py-1.5 font-display text-[16px] font-extrabold text-brand">
          <CalendarDays className="size-4" aria-hidden="true" />
          Week {w.number}
        </span>
        <div className="flex items-center gap-2">
          {(w.trendingCount ?? 0) > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#fff2e5] px-2.5 py-1 text-[11.5px] font-bold text-[#c2410c]">
              <Sparkles className="size-3" aria-hidden="true" />
              {w.trendingCount} Trending
            </span>
          )}
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-[12.5px] font-semibold ${statusChip.cls}`}
          >
            <statusChip.icon className="size-3.5" aria-hidden="true" />
            {statusChip.label}
          </span>
        </div>
      </div>

      {w.whyThisWeek && (
        <div className="rounded-xl border border-[#efe6da] bg-[#fcfaf7] px-3 py-2 text-[12px] text-ink-muted">
          <span className="font-bold text-ink">Why this week?</span> {w.whyThisWeek}
        </div>
      )}

      <div>
        <h2 className="font-display text-[22px] font-extrabold leading-tight text-ink sm:text-[24px]">
          Week {w.number}: {w.name}
        </h2>
        <p className="mt-1 text-[13.5px] leading-relaxed text-ink-muted">{description}</p>
        <p className="mt-1 text-[12px] text-ink-muted">
          {w.daysLabel} · {w.range}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#f3ede5] bg-[#fcfaf7] p-3 sm:grid-cols-4">
        <WeekStat icon={Clock} value={w.plannedMin ? fmtHours(w.plannedMin) : "—"} label="Planned" />
        <WeekStat icon={CalendarCheck2} value={`${w.done} of ${w.topics.length}`} label="Tasks completed" />
        <WeekStat icon={Layers} value={`${areas.length}`} label={areas.length === 1 ? "Area" : "Areas"} />
        <WeekStat
          icon={INTERVIEWS_ENABLED ? Mic : CheckSquare}
          value={`${w.reserveDays}`}
          label={INTERVIEWS_ENABLED ? "Mock & revision days" : "Revision days"}
        />
      </div>

      <div className="rounded-2xl border border-[#f3ede5]">
        <div className="flex items-center justify-between border-b border-[#f3ede5] px-4 py-3">
          <h3 className="font-display text-[17px] font-extrabold text-ink">
            {isCurrent ? "This Week's Plan" : `Week ${w.number} Plan`}
          </h3>
          <div className="flex items-center gap-1 rounded-full bg-[#f4ede6] p-0.5 text-[11.5px] font-semibold">
            <button
              type="button"
              onClick={() => setListMode("daily")}
              className={`rounded-full px-2.5 py-1 transition-colors ${listMode === "daily" ? "bg-white text-ink shadow-xs" : "text-ink-muted hover:text-ink"}`}
            >
              Day by Day
            </button>
            <button
              type="button"
              onClick={() => setListMode("all")}
              className={`rounded-full px-2.5 py-1 transition-colors ${listMode === "all" ? "bg-white text-ink shadow-xs" : "text-ink-muted hover:text-ink"}`}
            >
              List
            </button>
          </div>
        </div>
        {w.topics.length ? (
          listMode === "daily" && w.days.length > 0 ? (
            <div className="max-h-[420px] divide-y divide-[#f3ede5] overflow-y-auto">
              {w.days.map((day) => {
                const cats = groupDayTopics(day.topics);
                return (
                  <div key={day.label} className="px-4 py-2.5">
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <p className="text-[11.5px] font-bold uppercase tracking-wide text-brand">{day.label}</p>
                      {day.topics.length > 0 ? (
                        <span className="text-[11px] font-semibold text-ink-muted">
                          {cats.length} {cats.length === 1 ? "category" : "categories"} · {day.topics.length} {day.topics.length === 1 ? "topic" : "topics"}
                        </span>
                      ) : day.reserve ? (
                        <span className="rounded-full bg-[#eef6ff] px-2 py-0.5 text-[10px] font-bold text-[#1d4ed8]">
                          Revision Day
                        </span>
                      ) : null}
                    </div>
                    {cats.length > 0 ? (
                      <ul className="flex flex-col gap-1.5">
                        {cats.map((g) => {
                          const [bg, fg] = tag(g.areaSlug);
                          const gKey = `${day.label}|${g.key}`;
                          const isOpen = Boolean(openGroups[gKey]);
                          return (
                            <li key={gKey} className="rounded-xl border border-[#f0e8de] bg-[#fcfaf7]">
                              <button
                                type="button"
                                onClick={() => toggleGroup(gKey)}
                                aria-expanded={isOpen}
                                className="flex w-full items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-[#f7f1e8]"
                              >
                                <ChevronDown
                                  className={`size-4 shrink-0 text-ink-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
                                  aria-hidden="true"
                                />
                                <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{g.name}</span>
                                <span
                                  className="hidden shrink-0 rounded-full px-2 py-0.5 text-[10.5px] font-semibold sm:inline"
                                  style={{ background: bg, color: fg }}
                                >
                                  {g.areaName}
                                </span>
                                <span className="shrink-0 text-[11px] font-semibold tabular-nums text-ink-muted">
                                  {g.done > 0 ? `${g.done}/` : ""}{g.topics.length} · {g.totalMin}m
                                </span>
                              </button>
                              {isOpen && (
                                <ul className="flex flex-col gap-1 border-t border-[#efe6da] px-3 py-2">
                                  {g.topics.map((t) => {
                                    const tDone = t.status === "done";
                                    return (
                                      <li key={`${gKey}-${t.slug}`} className="flex items-center gap-2.5 py-0.5">
                                        {tDone ? (
                                          <span className="flex size-4 shrink-0 items-center justify-center rounded bg-emerald-500" aria-label="Done">
                                            <Check className="size-3 text-white" strokeWidth={3} />
                                          </span>
                                        ) : (
                                          <span className="size-4 shrink-0 rounded border-2 border-[#d9d3cb]" aria-label="Not done" />
                                        )}
                                        <span className={`min-w-0 flex-1 truncate text-[12.5px] font-semibold ${tDone ? "text-ink-muted" : "text-ink"}`}>
                                          {t.title}
                                        </span>
                                        {t.isLive === false && !tDone && (
                                          <span className="shrink-0 rounded-full bg-[#fff6e0] px-2 py-0.5 text-[10px] font-bold text-[#b7791f]">
                                            In Progress
                                          </span>
                                        )}
                                        <span className="shrink-0 text-[11px] tabular-nums text-ink-muted">{t.durationMin}m</span>
                                        <Link
                                          href={t.href}
                                          aria-label={`${tDone ? "Review" : "Open"} ${t.title}`}
                                          className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-[#f2582f]"
                                        >
                                          <Play className="size-3 fill-white" aria-hidden="true" />
                                        </Link>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-[12px] text-ink-muted">
                        {day.reserve
                          ? "Revision & recap weak areas (finish early? jump straight to the next topic)."
                          : "Catch-up / review day"}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
          <ul className="max-h-[420px] divide-y divide-[#f3ede5] overflow-y-auto">
            {groupDayTopics(w.topics).map((g) => {
              const [bg, fg] = tag(g.areaSlug);
              const gKey = `all|${w.number}|${g.key}`;
              const isOpen = Boolean(openGroups[gKey]);
              return (
                <li key={gKey}>
                  <button
                    type="button"
                    onClick={() => toggleGroup(gKey)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left transition-colors hover:bg-[#fcfaf7]"
                  >
                    <ChevronDown
                      className={`size-4 shrink-0 text-ink-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-[13.5px] font-bold text-ink">{g.name}</span>
                    <span
                      className="hidden shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold sm:inline"
                      style={{ background: bg, color: fg }}
                    >
                      {g.areaName}
                    </span>
                    <span className="shrink-0 text-[12px] font-semibold tabular-nums text-ink-muted">
                      {g.done}/{g.topics.length} · {g.totalMin}m
                    </span>
                  </button>
                  {isOpen && (
                    <ul className="flex flex-col gap-1 border-t border-[#f3ede5] bg-[#fcfaf7] px-6 py-2">
                      {g.topics.map((t) => {
                        const tDone = t.status === "done";
                        return (
                          <li key={t.slug} className="flex items-center gap-3 py-1">
                            {tDone ? (
                              <span className="flex size-4 shrink-0 items-center justify-center rounded bg-emerald-500" aria-label="Done">
                                <Check className="size-3 text-white" strokeWidth={3} />
                              </span>
                            ) : (
                              <span className="size-4 shrink-0 rounded border-2 border-[#d9d3cb]" aria-label="Not done" />
                            )}
                            <span className={`min-w-0 flex-1 text-[13px] font-semibold leading-snug ${tDone ? "text-ink-muted" : "text-ink"}`}>
                              {t.title}
                            </span>
                            {t.isLive === false && !tDone && (
                              <span className="hidden shrink-0 rounded-full bg-[#fff6e0] px-2 py-0.5 text-[10px] font-bold text-[#b7791f] sm:inline">
                                In Progress
                              </span>
                            )}
                            <span className="hidden w-12 shrink-0 items-center justify-end gap-1 text-[11.5px] tabular-nums text-ink-muted sm:inline-flex">
                              {t.durationMin}m
                            </span>
                            <Link
                              href={t.href}
                              aria-label={`${tDone ? "Review" : "Start"} ${t.title}`}
                              className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:bg-[#f2582f]"
                            >
                              <Play className="size-3 fill-white" aria-hidden="true" />
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
          )
        ) : (
          <p className="px-4 py-4 text-[13px] text-ink-muted">
            {reserveOnly
              ? INTERVIEWS_ENABLED
                ? "Mock interviews and revision — no new topics."
                : "Revision — no new topics."
              : done
                ? "No topics were finished this week."
                : "Nothing planned yet."}
          </p>
        )}
      </div>

      <div className="flex gap-3 rounded-2xl border border-[#fde3c7] bg-[#fff6ee] p-4">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-brand" aria-hidden="true" />
        <div>
          <p className="text-[14px] font-bold text-brand">Week {w.number} Outcome</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink">{outcome}</p>
        </div>
      </div>

      <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
        {continueTopic ? (
          <Link
            href={continueTopic.href}
            className="flex items-center justify-center gap-2 rounded-full bg-brand py-3 text-[15px] font-semibold text-white shadow-[0_8px_18px_rgba(255,108,71,0.3)] transition-transform hover:-translate-y-0.5"
          >
            <Play className="size-4 fill-white" aria-hidden="true" />
            {done ? "Review" : "Continue Learning"}
          </Link>
        ) : (
          <Link
            href={INTERVIEWS_ENABLED ? "/mock-interview" : REVISE_HREF}
            className="flex items-center justify-center gap-2 rounded-full bg-brand py-3 text-[15px] font-semibold text-white"
          >
            {INTERVIEWS_ENABLED ? <Mic className="size-4" aria-hidden="true" /> : <CheckSquare className="size-4" aria-hidden="true" />}
            {INTERVIEWS_ENABLED ? "Take a Mock Interview" : "Start Revision"}
          </Link>
        )}
        <button
          type="button"
          onClick={onDetails}
          className="flex items-center justify-center gap-2 rounded-full border border-[#e6dfd6] bg-white py-3 text-[14.5px] font-semibold text-ink hover:border-brand/50"
        >
          <FileText className="size-4" aria-hidden="true" />
          View Full Week Details
        </button>
      </div>
    </section>
  );
}

function WeekStat({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <Icon className="size-5 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate text-[14px] font-bold text-ink">{value}</p>
        <p className="truncate text-[11px] text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

/** Must-do numbers for an area: what the plan asks for and how much is done. */
function areaNumbers(a: PlanArea) {
  const must = a.ranked.filter((t) => t.bucket === "must");
  const done = must.filter((t) => t.status === "done").length;
  const minutes = must.reduce((m, t) => m + t.durationMin, 0);
  return { must, done, minutes, pct: must.length ? Math.round((done / must.length) * 100) : 0 };
}

/** By Domain, left side: one row per area with its must-do progress; clicking shows it on the right. */
function DomainList({
  areas,
  selected,
  onSelect,
}: {
  areas: PlanArea[];
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  return (
    <ul className="flex flex-col gap-2.5">
      {areas.map((a, i) => {
        const n = areaNumbers(a);
        const Icon = AREA_ICONS[a.slug] ?? Layers;
        const on = selected ? selected === a.slug : i === 0;
        return (
          <li key={a.slug}>
            <button
              type="button"
              onClick={() => onSelect(a.slug)}
              aria-pressed={on}
              className={`group flex w-full cursor-pointer items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                on ? "border-brand bg-[#fff8f4] shadow-[0_6px_18px_rgba(255,108,71,0.12)]" : "border-[#f0e8de] bg-white"
              }`}
            >
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff1ea] text-brand">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="truncate font-display text-[16px] font-extrabold text-ink">{a.name}</span>
                  {a.sharePct > 0 && a.sharePct < 100 && (
                    <span
                      title={`${a.name} is ${a.sharePct}% of your overall plan`}
                      className="shrink-0 whitespace-nowrap rounded-full border border-[#f0e1d4] bg-[#fff8f2] px-2 py-0.5 text-[10.5px] font-bold tabular-nums text-[#8a4f23]"
                    >
                      {a.sharePct}% of plan
                    </span>
                  )}
                </span>
                <span className="block text-[13px] text-ink-muted">
                  {n.must.length} Topics <span className="mx-1 text-[#e2d9cf]">|</span> ~{fmtHours(n.minutes)}
                </span>
              </span>
              <span className="hidden w-40 sm:block">
                <span className="block h-2 overflow-hidden rounded-full bg-[#eceae6]">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${n.pct}%` }} />
                </span>
              </span>
              <span className="w-11 text-right text-[14px] font-bold text-ink">{n.pct}%</span>
              <ChevronRight
                className={`size-5 shrink-0 transition-transform group-hover:translate-x-0.5 ${on ? "text-brand" : "text-ink-muted"}`}
                aria-hidden="true"
              />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** By Domain, right side: the selected area's numbers, its must-do topics, and topics worth revising. */
function DomainPanel({ area }: { area: PlanArea }) {
  const [tab, setTab] = useState<"topics" | "revise">("topics");
  const n = areaNumbers(area);
  const Icon = AREA_ICONS[area.slug] ?? Layers;
  // Worth revising: finished topics whose practice score is under 70.
  const revise = area.ranked.filter((t) => t.status === "done" && t.score !== null && t.score < 70);
  const list = tab === "topics" ? n.must : revise;
  const SHOW = 6;
  const allHref = `/preparation-plan/topics?area=${encodeURIComponent(area.slug)}`;

  return (
    <section className={`rise-in ${card} flex min-w-0 flex-col gap-4 p-4 sm:p-6`} style={enter(140)}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#fff1ea] text-brand">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <h2 className="font-display text-[22px] font-extrabold leading-tight text-ink">{area.name}</h2>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-bold text-emerald-600">
          {n.pct}% Completed
        </span>
      </div>
      {area.description && <p className="text-[14px] text-ink-muted">{area.description}</p>}

      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-[#f3ede5] bg-[#fcfaf7] p-3 sm:grid-cols-4">
        <WeekStat icon={Layers} value={String(n.must.length)} label="Topics" />
        <WeekStat icon={Clock} value={`~${fmtHours(n.minutes)}`} label="Total time" />
        <WeekStat icon={BadgeCheck} value={String(n.done)} label="Completed" />
        <WeekStat icon={Target} value={String(n.must.length - n.done)} label="Remaining" />
      </div>

      <div role="tablist" aria-label={`${area.name} lists`} className="flex border-b border-[#f0e8de]">
        {(
          [
            ["topics", Layers, `Topics (${n.must.length})`],
            ["revise", RotateCcw, `Revise (${revise.length})`],
          ] as const
        ).map(([k, TabIcon, label]) => (
          <button
            key={k}
            type="button"
            role="tab"
            aria-selected={tab === k}
            onClick={() => setTab(k)}
            className={`-mb-px flex flex-1 cursor-pointer items-center justify-center gap-2 border-b-2 px-3 py-2.5 text-[14px] font-bold transition-colors ${
              tab === k ? "border-brand text-brand" : "border-transparent text-ink-muted hover:text-ink"
            }`}
          >
            <TabIcon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[#ece4da] px-4 py-6 text-center text-[13.5px] text-ink-muted">
          {tab === "topics"
            ? "No must-do topics in this area for your plan."
            : "Nothing to revise yet. Topics you finish with a practice score under 70% show up here."}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-[#f3ede5] rounded-2xl border border-[#f3ede5]">
          {list.slice(0, SHOW).map((t) => {
            const done = t.status === "done";
            return (
              <li key={t.slug} className="flex items-center gap-3 px-3 py-2.5">
                <span
                  className={`grid size-5 shrink-0 place-items-center rounded-md border-2 ${
                    done ? "border-emerald-500 bg-emerald-500 text-white" : "border-[#d9d2c9]"
                  }`}
                  aria-label={done ? "Done" : "Not done"}
                >
                  {done && <Check className="size-3.5" strokeWidth={3.5} aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-ink">{t.title}</span>
                {tab === "revise" ? (
                  <span className="shrink-0 rounded-md bg-[#fdecec] px-2 py-0.5 text-[12px] font-semibold text-[#b91c1c]">
                    Score {t.score}%
                  </span>
                ) : t.companies?.length ? (
                  <span className="hidden shrink-0 rounded-md bg-[#f2ecff] px-2 py-0.5 text-[12px] font-semibold text-[#6d3fd1] sm:inline">
                    {t.companies[0]}
                  </span>
                ) : (
                  <span className="hidden shrink-0 rounded-md bg-[#fff1e3] px-2 py-0.5 text-[12px] font-semibold text-[#c2570c] sm:inline">
                    Must Do
                  </span>
                )}
                <span className="flex w-16 shrink-0 items-center justify-end gap-1 text-[13px] text-ink-muted">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {t.durationMin}m
                </span>
                <Link
                  href={t.href}
                  aria-label={`Practice ${t.title}`}
                  className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-brand shadow-[0_4px_12px_rgba(64,38,25,0.12)] transition-transform hover:scale-110"
                >
                  <Play className="size-3.5 fill-current" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
          {list.length > SHOW && (
            <li className="px-3 py-2.5 text-center text-[13px]">
              <Link href={allHref} className="font-bold text-brand hover:underline">
                + {list.length - SHOW} more in All Topics
              </Link>
            </li>
          )}
        </ul>
      )}

      <div className="mt-auto grid grid-cols-1 gap-3 sm:grid-cols-2">
        {area.next ? (
          <Link
            href={area.next.href}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand px-5 py-3 text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(255,108,71,0.35)] transition-transform hover:scale-[1.02]"
          >
            <Play className="size-4 fill-current" aria-hidden="true" />
            Continue Learning
          </Link>
        ) : (
          <span className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-50 px-5 py-3 text-[15px] font-bold text-emerald-600">
            <Check className="size-4" strokeWidth={3} aria-hidden="true" />
            All must-do topics done
          </span>
        )}
        <Link
          href={allHref}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#ece4da] bg-white px-5 py-3 text-[15px] font-bold text-ink transition-colors hover:bg-[#fbf6f1]"
        >
          <FileText className="size-4" aria-hidden="true" />
          View All Topics
        </Link>
      </div>
    </section>
  );
}

/** First visit only (later visits render from saved data straight away): the page's shape, shimmering. */
export function PlanSkeleton() {
  const bar = "animate-pulse rounded-full bg-[#efe7dd]";
  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-5" aria-busy="true" aria-label="Loading your plan">
      <div className="flex items-center gap-4 rounded-3xl border border-[#f6e2d6] bg-gradient-to-br from-[#fff1e8] via-[#fffaf6] to-[#fdf2ea] p-5">
        <div className="hidden size-[96px] animate-pulse rounded-[28px] bg-white/70 sm:block" />
        <div className="flex flex-1 flex-col gap-3">
          <div className={`h-8 w-1/2 ${bar}`} />
          <div className={`h-4 w-1/3 ${bar}`} />
        </div>
        <div className="hidden h-14 w-[420px] animate-pulse rounded-2xl bg-white/80 xl:block" />
      </div>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <div className={`${card} flex flex-col gap-4 p-6`}>
          <div className={`h-6 w-56 ${bar}`} />
          <div className="aspect-[1000/560] w-full animate-pulse rounded-3xl bg-[#f6efe6]" />
          <div className={`h-3 w-full ${bar}`} />
        </div>
        <div className={`${card} flex flex-col gap-4 p-6`}>
          <div className={`h-6 w-28 ${bar}`} />
          <div className={`h-7 w-3/4 ${bar}`} />
          <div className="h-16 w-full animate-pulse rounded-2xl bg-[#f6efe6]" />
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className={`h-5 w-full ${bar}`} />
          ))}
        </div>
      </div>
    </div>
  );
}
