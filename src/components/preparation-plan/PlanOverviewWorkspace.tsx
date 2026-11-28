"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  CalendarCheck2,
  CalendarDays,
  Check,
  Clock,
  FileText,
  Layers,
  Loader,
  Mic,
  PencilLine,
  Play,
  Settings,
  Sparkles,
  Target,
} from "lucide-react";
import { joinNames } from "@/hooks/useCompanyFocus";
import { usePlanOverview, type PlanOverview, type PlanWeek, type WeekTopic } from "@/hooks/usePlanOverview";
import { WeekDrawer } from "@/components/preparation-plan/WeekDrawer";
import { RoadmapScene, type Pace } from "@/components/preparation-plan/roadmap/RoadmapScene";

/**
 * My Plan: the candidate's time-boxed roadmap as a little journey. A snail crawls
 * along a road of weeks to where the candidate really is (speed follows their
 * pace); the right side shows the selected week's plan. By Domain shows how the
 * time is split across areas. Same numbers as the area pages (lib/prepPlan).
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
  const [selected, setSelected] = useState<number | null>(null);
  const [drawerWeek, setDrawerWeek] = useState<number | null>(null);
  const [showArt, setShowArt] = useState(true);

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

  const { currentIndex, pace, progressInWeek, allDone, weakAreas, color, tag } = derived;
  const selectedIndex = selected ?? (currentIndex >= 0 ? currentIndex : o.weeks.length ? o.weeks.length - 1 : 0);
  const week = o.weeks[selectedIndex] ?? null;
  const donePct = o.mustTotal ? Math.round((o.mustDone / o.mustTotal) * 100) : 0;
  const studyLeft = o.totalMinutes;

  return (
    <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-5 xl:grid-cols-[210px_minmax(0,1fr)]">
      <PlanMenu />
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
                <Stat
                  icon={Clock}
                  value={studyLeft !== null ? `${fmtHours(studyLeft)}` : "—"}
                  label="Study time remaining"
                />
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
              Your must-do topics need {fmtHours(o.overByMinutes)} more than your study time. Add hours in setup or
              follow the weeks in order.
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
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[22px] font-extrabold text-ink">Your Weekly Roadmap</h2>
                <p className={sub}>Follow the path, track your progress, and stay on target.</p>
              </div>
              <div
                role="tablist"
                aria-label="Plan view"
                className="flex rounded-full border border-[#ede6db] bg-white p-1"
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
                      view === k
                        ? "bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.3)]"
                        : "text-ink hover:bg-[#f6f1ea]"
                    }`}
                  >
                    {k === "week" && <CalendarDays className="size-4" aria-hidden="true" />}
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {view === "week" ? (
              o.weeks.length ? (
                <RoadmapScene
                  weeks={o.weeks}
                  currentIndex={currentIndex}
                  selectedIndex={selectedIndex}
                  onSelect={setSelected}
                  progressInWeek={progressInWeek}
                  pace={pace}
                  allDone={allDone}
                />
              ) : (
                <p className={sub}>Add your timeline in setup to see your weeks.</p>
              )
            ) : (
              <DomainView o={o} color={color} />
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
              <MiniStat
                icon={Target}
                title={
                  weakAreas.length ? `${weakAreas.length} Weak Area${weakAreas.length === 1 ? "" : "s"}` : "Weak Areas"
                }
                text={weakAreas.length ? weakAreas.join(", ") : "Shown once you have practice scores"}
              />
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

          {/* Selected week */}
          {week ? (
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

const PLAN_MENU = [
  { label: "My Plan", href: null, icon: CalendarDays },
  { label: "All Topics", href: "/practice/topics", icon: Layers },
  { label: "Bookmarks", href: "/practice/topics?status=starred", icon: Bookmark },
  { label: "Plan Settings", href: "/dashboard?setup=true", icon: Settings },
] as const;

/** My Plan's own menu: a glassy column on wide screens, a glassy row of pills above the page on smaller ones. */
function PlanMenu() {
  const item = "flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors";
  return (
    <nav aria-label="My Plan menu" className="xl:sticky xl:top-[92px] xl:self-start">
      <ul className="flex gap-1.5 overflow-x-auto rounded-[22px] border border-white/70 bg-white/55 p-2 shadow-[0_12px_30px_rgba(64,38,25,0.1)] backdrop-blur-xl xl:flex-col xl:overflow-visible xl:rounded-[26px] xl:p-3">
        {PLAN_MENU.map((m) => (
          <li key={m.label} className="shrink-0">
            {m.href ? (
              <Link href={m.href} className={`${item} text-ink hover:bg-white/85`}>
                <m.icon className="size-[18px] text-ink-muted" aria-hidden="true" />
                {m.label}
              </Link>
            ) : (
              <button
                type="button"
                aria-current="page"
                onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                className={`${item} w-full bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.32)]`}
              >
                <m.icon className="size-[18px]" aria-hidden="true" />
                {m.label}
              </button>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Values the page derives from the plan: where the snail is, how fast, weak areas, colours. */
function derive(o: PlanOverview) {
  const allDone = o.mustTotal > 0 && o.mustDone >= o.mustTotal;
  const currentIndex = o.currentWeek ? o.currentWeek.index : allDone ? o.weeks.length - 1 : -1;
  const cw = o.currentWeek;
  const progressInWeek = cw && cw.topics.length ? cw.done / cw.topics.length : 0;

  // Pace: how much of this week is done versus how much of the week has passed.
  let pace: Pace = "on-track";
  if (cw) {
    const daysLeftInWeek = cw.days.length || 1;
    const weekLen = cw.daysLabel.includes("–") ? 7 : 1;
    const expected = Math.max(0, Math.min(1, (weekLen - daysLeftInWeek) / weekLen));
    if (o.overByMinutes > 0 || progressInWeek < expected - 0.35) pace = "behind";
    else if (progressInWeek >= expected + 0.2 && progressInWeek > 0) pace = "ahead";
  }
  if (allDone) pace = "ahead";

  const weak = new Map<string, number>();
  for (const a of o.areas)
    for (const t of a.ranked)
      if (t.score !== null && t.score < 70) weak.set(a.name, Math.min(weak.get(a.name) ?? 100, t.score));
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

  return { allDone, currentIndex, progressInWeek, pace, weakAreas, color, tag };
}

function Stat({ icon: Icon, value, label }: { icon: typeof Clock; value: string; label: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5 px-3 py-2 sm:py-0">
      <Icon className="size-6 shrink-0 text-brand" aria-hidden="true" />
      <div className="min-w-0">
        <p className="truncate font-display text-[15px] font-extrabold leading-tight text-ink sm:text-[17px]">
          {value}
        </p>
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
    ? "No new topics this week: revise what you've covered, take mock interviews and practise your weak areas."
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
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#fff1ea] px-3.5 py-1.5 font-display text-[16px] font-extrabold text-brand">
          <CalendarDays className="size-4" aria-hidden="true" />
          Week {w.number}
        </span>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border bg-white px-3 py-1 text-[12.5px] font-semibold ${statusChip.cls}`}
        >
          <statusChip.icon className="size-3.5" aria-hidden="true" />
          {statusChip.label}
        </span>
      </div>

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
        <WeekStat icon={Mic} value={`${w.reserveDays}`} label="Mock & revision days" />
      </div>

      <div className="rounded-2xl border border-[#f3ede5]">
        <div className="flex items-center justify-between border-b border-[#f3ede5] px-4 py-3">
          <h3 className="font-display text-[17px] font-extrabold text-ink">
            {isCurrent ? "This Week's Plan" : `Week ${w.number} Plan`}
          </h3>
          <span className="rounded-full bg-[#fff1d6] px-2.5 py-0.5 text-[12px] font-semibold text-[#b7791f]">
            Must Do
          </span>
        </div>
        {w.topics.length ? (
          <ul className="max-h-[320px] overflow-y-auto">
            {w.topics.map((t) => {
              const [bg, fg] = tag(t.areaSlug);
              const tDone = t.status === "done";
              return (
                <li
                  key={t.slug}
                  className="flex items-center gap-3 border-b border-[#f6f1eb] px-4 py-2.5 last:border-b-0"
                >
                  {tDone ? (
                    <span
                      className="flex size-5 shrink-0 items-center justify-center rounded-md bg-emerald-500"
                      aria-label="Done"
                    >
                      <Check className="size-3.5 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="size-5 shrink-0 rounded-md border-2 border-[#d9d3cb]" aria-label="Not done" />
                  )}
                  <span
                    className={`min-w-0 flex-1 text-[13.5px] font-semibold leading-snug ${tDone ? "text-ink-muted" : "text-ink"}`}
                  >
                    {t.title}
                  </span>
                  <span
                    className="hidden shrink-0 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold sm:inline"
                    style={{ background: bg, color: fg }}
                  >
                    {t.areaName}
                  </span>
                  <span className="hidden w-14 shrink-0 items-center justify-end gap-1 text-[12px] text-ink-muted sm:inline-flex">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {t.durationMin}m
                  </span>
                  <Link
                    href={t.href}
                    aria-label={`${tDone ? "Review" : "Start"} ${t.title}`}
                    className="flex size-7 shrink-0 items-center justify-center rounded-full bg-brand text-white shadow-[0_4px_10px_rgba(255,108,71,0.3)] hover:bg-[#f2582f]"
                  >
                    <Play className="size-3.5 fill-white" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="px-4 py-4 text-[13px] text-ink-muted">
            {reserveOnly
              ? "Mock interviews and revision — no new topics."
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
            href="/mock-interview"
            className="flex items-center justify-center gap-2 rounded-full bg-brand py-3 text-[15px] font-semibold text-white"
          >
            <Mic className="size-4" aria-hidden="true" />
            Take a Mock Interview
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

function DomainView({ o, color }: { o: PlanOverview; color: (slug: string) => string }) {
  return (
    <div>
      <p className={sub}>
        {o.companies.length
          ? `Time split from your plan, blended with how ${joinNames(o.companies)} interview.`
          : "Time split from your plan and role."}
      </p>
      <div className="mt-3 flex h-3.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
        {o.areas.map((a) => (
          <div key={a.slug} style={{ width: `${a.sharePct}%`, background: color(a.slug) }} />
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {o.areas.map((a) => {
          const pct = a.counts.must ? Math.round((a.mustDone / a.counts.must) * 100) : 0;
          return (
            <li key={a.slug}>
              <Link
                href={`/prepare/${a.slug}`}
                className="group flex items-center gap-4 rounded-2xl border border-[#f3ede5] px-4 py-3 hover:border-brand/40 hover:bg-[#fffaf6]"
              >
                <span
                  className="size-3 shrink-0 rounded-full"
                  style={{ background: color(a.slug) }}
                  aria-hidden="true"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-bold text-ink">{a.name}</span>
                  <span className="block text-[12.5px] text-ink-muted">
                    {a.sharePct}% of your time{a.minutes !== null ? ` · ${fmtHours(a.minutes)}` : ""} ·{" "}
                    {a.counts.skip + a.counts.maybe} skipped
                  </span>
                </span>
                <span className="hidden w-32 sm:block">
                  <span className="block h-1.5 overflow-hidden rounded-full bg-[#eceae6]">
                    <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                  </span>
                </span>
                <span className="w-16 text-right text-[13px] font-bold text-ink">
                  {a.mustDone} / {a.counts.must}
                </span>
                <ArrowRight
                  className="size-4 text-ink-muted transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** First visit only (later visits render from saved data straight away): the page's shape, shimmering. */
function PlanSkeleton() {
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
