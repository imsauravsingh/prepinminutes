"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Circle,
  CircleCheck,
  CirclePlay,
  Clock,
  Filter,
  LayoutGrid,
  Layers,
  List,
  Play,
  Search,
  Bookmark,
  X,
  type LucideIcon,
} from "lucide-react";
import { usePlanOverview } from "@/hooks/usePlanOverview";
import { getStoredCandidateOverlays, setStoredCandidateOverlay } from "@/hooks/useCurriculum";
import type { AreaTopic, Bucket, TopicStatus } from "@/lib/prepPlan";
import { PlanMenu } from "@/components/preparation-plan/PlanMenu";
import { AREA_ICONS } from "@/components/preparation-plan/areaIcons";

/**
 * All Topics: every topic in the candidate's plan areas, with their real status
 * and score from the database, and what the plan says about each one
 * (Must Do / If Time / Optional). Filters, search, sort, list or grid, and paging.
 * Bookmarks are kept in this browser (as on Practice) until saving them is approved.
 * The Bookmarks page is the same list in "bookmarks" mode: only saved topics,
 * with Domain / Status / Tag filters.
 */

type Row = AreaTopic & { areaSlug: string; areaName: string; rank: number };
type Level = "Easy" | "Medium" | "Hard";
type StatusFilter = "all" | TopicStatus | "starred";
type TagFilter = "all" | Bucket | "company";
type SortKey = "recommended" | "short" | "easy" | "hard" | "az";

const card = "rounded-3xl border border-[#f0e8de] bg-white shadow-[0_8px_24px_rgba(64,38,25,0.06)]";
const MAX_MIN = 120;


const BUCKET: Record<Bucket, { label: string; cls: string }> = {
  must: { label: "Must Do", cls: "bg-[#fff1e3] text-[#c2570c]" },
  maybe: { label: "If Time", cls: "bg-[#eef4ff] text-[#3b63c9]" },
  skip: { label: "Optional", cls: "bg-[#f3f1ee] text-ink-muted" },
};

function levelOf(d: string): Level {
  const v = d.toUpperCase();
  if (v === "BEGINNER" || v === "EASY") return "Easy";
  if (v === "ADVANCED" || v === "EXPERT" || v === "HARD") return "Hard";
  return "Medium";
}
const LEVEL_RANK: Record<Level, number> = { Easy: 0, Medium: 1, Hard: 2 };

const param = (k: string) => (typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get(k));

export function AllTopicsWorkspace({ mode = "all" }: { mode?: "all" | "bookmarks" }) {
  const bm = mode === "bookmarks";
  const { loading, overview: o } = usePlanOverview();

  // Filters (?area=slug opens on one domain, e.g. from My Plan → By Domain)
  const [areas, setAreas] = useState<string[]>(() => (param("area") ? [param("area")!] : []));
  const [tag, setTag] = useState<TagFilter>("all");
  const [level, setLevel] = useState<"all" | Level>("all");
  const [status, setStatus] = useState<StatusFilter>(() => {
    const from = param("status");
    return !bm && (from === "starred" || from === "done") ? from : "all";
  });
  const [time, setTime] = useState<[number, number]>([0, MAX_MIN]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("recommended");
  const [view, setView] = useState<"list" | "grid">("list");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [starred, setStarred] = useState<Set<string>>(new Set());

  useEffect(() => {
    const ov = getStoredCandidateOverlays();
    const s = new Set(Object.keys(ov).filter((k) => ov[k]?.isStarred));
    requestAnimationFrame(() => setStarred(s));
  }, []);

  const toggleStar = (slug: string) => {
    const on = !starred.has(slug);
    setStoredCandidateOverlay(slug, { isStarred: on });
    setStarred((prev) => {
      const next = new Set(prev);
      if (on) next.add(slug);
      else next.delete(slug);
      return next;
    });
  };

  const allRows: Row[] = useMemo(() => {
    if (!o) return [];
    return o.areas.flatMap((a) => a.ranked.map((t, i) => ({ ...t, areaSlug: a.slug, areaName: a.name, rank: i })));
  }, [o]);
  // Bookmarks page: only saved topics.
  const rows = useMemo(() => (bm ? allRows.filter((r) => starred.has(r.slug)) : allRows), [bm, allRows, starred]);

  const areaStats = useMemo(
    () =>
      (o?.areas ?? [])
        .map((a) => {
          const list = rows.filter((r) => r.areaSlug === a.slug);
          const total = list.length;
          const done = list.filter((t) => t.status === "done").length;
          return { slug: a.slug, name: a.name, total, done, pct: total ? Math.round((done / total) * 100) : 0 };
        })
        .filter((a) => !bm || a.total > 0),
    [o, rows, bm],
  );

  const totals = useMemo(() => {
    const done = rows.filter((r) => r.status === "done").length;
    const inProg = rows.filter((r) => r.status === "in-progress").length;
    return { total: rows.length, done, inProg, notStarted: rows.length - done - inProg };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = rows.filter((r) => {
      if (areas.length && !areas.includes(r.areaSlug)) return false;
      if (level !== "all" && levelOf(r.difficulty) !== level) return false;
      if (status === "starred" ? !starred.has(r.slug) : status !== "all" && r.status !== status) return false;
      if (tag === "company" ? !r.companies?.length : tag !== "all" && r.bucket !== tag) return false;
      if (r.durationMin < time[0] || (time[1] < MAX_MIN && r.durationMin > time[1])) return false;
      if (q && !`${r.title} ${r.category} ${r.areaName}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const bucketRank: Record<Bucket, number> = { must: 0, maybe: 1, skip: 2 };
    const by: Record<SortKey, (a: Row, b: Row) => number> = {
      recommended: (a, b) => bucketRank[a.bucket] - bucketRank[b.bucket] || a.rank - b.rank,
      short: (a, b) => a.durationMin - b.durationMin,
      easy: (a, b) => LEVEL_RANK[levelOf(a.difficulty)] - LEVEL_RANK[levelOf(b.difficulty)],
      hard: (a, b) => LEVEL_RANK[levelOf(b.difficulty)] - LEVEL_RANK[levelOf(a.difficulty)],
      az: (a, b) => a.title.localeCompare(b.title),
    };
    return [...list].sort(by[sort]);
  }, [rows, areas, level, status, starred, tag, time, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const safePage = Math.min(page, pageCount - 1);
  const shown = filtered.slice(safePage * perPage, safePage * perPage + perPage);
  const reset = () => setPage(0);

  const clearAll = () => {
    setAreas([]);
    setLevel("all");
    setStatus("all");
    setTag("all");
    setTime([0, MAX_MIN]);
    setQuery("");
    reset();
  };
  const filterCount =
    areas.length +
    (level !== "all" ? 1 : 0) +
    (status !== "all" ? 1 : 0) +
    (tag !== "all" ? 1 : 0) +
    (time[0] > 0 || time[1] < MAX_MIN ? 1 : 0);

  const onlyArea = areas.length === 1 ? areaStats.find((a) => a.slug === areas[0]) : null;
  const heading = bm
    ? "Your Bookmarks"
    : status === "starred"
      ? "Bookmarked Topics"
      : onlyArea
        ? `${onlyArea.name} Topics`
        : "All Topics";

  return (
    <div className="mx-auto grid w-full max-w-[1600px] grid-cols-1 gap-5 xl:grid-cols-[210px_minmax(0,1fr)]">
      <PlanMenu active={bm ? "bookmarks" : "topics"} />

      <div className="flex min-w-0 flex-col gap-5">
        {/* Header */}
        <section className="rise-in relative overflow-hidden rounded-3xl border border-[#f6e2d6] bg-gradient-to-br from-[#fff1e8] via-[#fffaf6] to-[#fdf2ea] p-4 sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-brand shadow-sm">
                {bm ? (
                  <Bookmark className="size-8" strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <Layers className="size-8" strokeWidth={2.2} aria-hidden="true" />
                )}
              </span>
              <div>
                <h1 className="font-display text-[26px] font-extrabold leading-tight text-ink sm:text-[30px]">
                  {bm ? "Bookmarks" : "All Topics"}
                </h1>
                <p className="text-[14px] text-ink-muted sm:text-[15px]">
                  {bm
                    ? "Your saved topics, for quick access."
                    : "Explore, learn, and practice every topic in your interview plan."}
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-y-2 rounded-2xl border border-[#f0e8de] bg-white px-2 py-2.5 shadow-sm sm:grid-cols-4 sm:divide-x sm:divide-[#f0e8de]">
              <Stat
                icon={bm ? Bookmark : Layers}
                tone="text-brand"
                value={totals.total}
                label={bm ? "Bookmarked" : "Total Topics"}
              />
              <Stat icon={CircleCheck} tone="text-emerald-500" value={totals.done} label="Completed" />
              <Stat icon={CirclePlay} tone="text-brand" value={totals.inProg} label="In Progress" />
              <Stat icon={Circle} tone="text-ink-muted" value={totals.notStarted} label="Not Started" />
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
          {/* Filters */}
          <aside className={`rise-in ${card} p-4 sm:p-5 lg:sticky lg:top-[92px]`} style={{ animationDelay: "60ms" }}>
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setFiltersOpen((v) => !v)}
                className="flex items-center gap-2 font-display text-[17px] font-extrabold text-ink lg:pointer-events-none"
                aria-expanded={filtersOpen}
              >
                <Filter className="size-[18px]" aria-hidden="true" />
                Filters
                {filterCount > 0 && <span className="rounded-full bg-brand px-2 text-[12px] text-white">{filterCount}</span>}
                <ChevronDown
                  className={`size-4 transition-transform lg:hidden ${filtersOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              <button
                type="button"
                onClick={clearAll}
                className="cursor-pointer text-[14px] font-bold text-brand hover:underline"
              >
                Clear All
              </button>
            </div>

            <div className={`${filtersOpen ? "block" : "hidden"} lg:block`}>
              <FilterGroup title="Domain">
                <div className="flex flex-col gap-2.5">
                  {areaStats.map((a) => {
                    const on = areas.includes(a.slug);
                    return (
                      <label key={a.slug} className="flex cursor-pointer items-center gap-2.5 text-[14px] text-ink">
                        <input
                          type="checkbox"
                          checked={on}
                          onChange={() => {
                            setAreas((cur) => (on ? cur.filter((s) => s !== a.slug) : [...cur, a.slug]));
                            reset();
                          }}
                          className="size-[18px] cursor-pointer rounded accent-[#ff6c47]"
                        />
                        <span className="min-w-0 flex-1 truncate">{a.name}</span>
                        <span className="text-ink-muted">({a.total})</span>
                      </label>
                    );
                  })}
                </div>
              </FilterGroup>

              {!bm && (
                <FilterGroup title="Difficulty">
                  <Chips
                    value={level}
                    options={[
                      ["all", "All"],
                      ["Easy", "Easy"],
                      ["Medium", "Medium"],
                      ["Hard", "Hard"],
                    ]}
                    onChange={(v) => {
                      setLevel(v as "all" | Level);
                      reset();
                    }}
                  />
                </FilterGroup>
              )}

              <FilterGroup title="Status">
                <Chips
                  value={status}
                  options={[
                    ["all", "All"],
                    ["not-started", "Not Started"],
                    ["in-progress", "In Progress"],
                    ["done", "Completed"],
                    ...(bm ? [] : ([["starred", "Bookmarked"]] as [string, string][])),
                  ]}
                  onChange={(v) => {
                    setStatus(v as StatusFilter);
                    reset();
                  }}
                />
              </FilterGroup>

              <FilterGroup title="Tag">
                <Chips
                  value={tag}
                  options={[
                    ["all", "All"],
                    ["must", "Must Do"],
                    ["maybe", "If Time"],
                    ["skip", "Optional"],
                    ["company", "Company"],
                  ]}
                  onChange={(v) => {
                    setTag(v as TagFilter);
                    reset();
                  }}
                />
              </FilterGroup>

              {!bm && (
                <FilterGroup title="Time">
                  <TimeRange
                    value={time}
                    onChange={(v) => {
                      setTime(v);
                      reset();
                    }}
                  />
                </FilterGroup>
              )}
            </div>
          </aside>

          {/* Results */}
          <section className={`rise-in ${card} flex min-w-0 flex-col gap-4 p-4 sm:p-5`} style={{ animationDelay: "120ms" }}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <label className="flex flex-1 items-center gap-2.5 rounded-full border border-[#ece4da] bg-white px-4 py-2.5 focus-within:border-brand">
                <Search className="size-[18px] text-ink-muted" aria-hidden="true" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    reset();
                  }}
                  placeholder={
                    bm
                      ? "Search your bookmarks (e.g., caching, two pointers...)"
                      : "Search topics (e.g., caching, binary search, REST API...)"
                  }
                  className="min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-ink-muted"
                  aria-label="Search topics"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="cursor-pointer text-ink-muted hover:text-ink"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </label>
              <div
                className="flex shrink-0 self-end rounded-full border border-[#ece4da] bg-white p-1 sm:self-auto"
                role="group"
                aria-label="View"
              >
                {(
                  [
                    ["list", List, "List"],
                    ["grid", LayoutGrid, "Grid"],
                  ] as const
                ).map(([k, Icon, label]) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={view === k}
                    onClick={() => setView(k)}
                    className={`flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-1.5 text-[14px] font-bold transition-colors ${
                      view === k ? "bg-brand text-white shadow-[0_4px_10px_rgba(255,108,71,0.3)]" : "text-ink hover:bg-[#fbf6f1]"
                    }`}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Domain cards (All Topics only) */}
            {!bm && (
              <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-1">
                {areaStats.map((a) => {
                  const Icon = AREA_ICONS[a.slug] ?? BarChart3;
                  const on = areas.length === 1 && areas[0] === a.slug;
                  return (
                    <button
                      key={a.slug}
                      type="button"
                      aria-pressed={on}
                      onClick={() => {
                        setAreas(on ? [] : [a.slug]);
                        reset();
                      }}
                      className={`flex w-[168px] shrink-0 snap-start cursor-pointer flex-col gap-1 rounded-2xl border bg-white p-3.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-md ${
                        on ? "border-brand bg-[#fff8f4] ring-1 ring-brand" : "border-[#f0e8de]"
                      }`}
                    >
                      <Icon className="size-6 text-brand" aria-hidden="true" />
                      <span className="mt-1 truncate font-display text-[15px] font-extrabold text-ink">{a.name}</span>
                      <span className="text-[13px] text-ink-muted">
                        {a.total} Topics • {a.pct}%
                      </span>
                      <span className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#ece8e3]">
                        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${a.pct}%` }} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 font-display text-[19px] font-extrabold text-ink">
                <Layers className="size-5 text-brand" aria-hidden="true" />
                {heading} <span className="font-semibold text-ink-muted">({filtered.length})</span>
              </h2>
              <label className="flex items-center gap-2 text-[14px] text-ink-muted">
                Sort by:
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortKey)}
                  className="cursor-pointer rounded-full border border-[#ece4da] bg-white px-3 py-1.5 font-semibold text-ink outline-none focus:border-brand"
                >
                  <option value="recommended">Recommended</option>
                  <option value="short">Shortest first</option>
                  <option value="easy">Easiest first</option>
                  <option value="hard">Hardest first</option>
                  <option value="az">A to Z</option>
                </select>
              </label>
            </div>

            {loading && !o ? (
              <div className="flex flex-col gap-2">
                {Array.from({ length: 5 }, (_, i) => (
                  <div key={i} className="h-[68px] animate-pulse rounded-2xl bg-[#f6f1eb]" />
                ))}
              </div>
            ) : bm && rows.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#ece4da] py-12 text-center">
                <Bookmark className="size-8 text-brand" aria-hidden="true" />
                <p className="font-display text-[17px] font-extrabold text-ink">No bookmarks yet</p>
                <p className="max-w-sm text-[14px] text-ink-muted">
                  Tap the bookmark icon on any topic to save it here for quick access.
                </p>
                <Link href="/preparation-plan/topics" className="mt-1 text-[14px] font-bold text-brand hover:underline">
                  Browse All Topics
                </Link>
              </div>
            ) : shown.length === 0 ? (
              <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[#ece4da] py-12 text-center">
                <p className="font-display text-[17px] font-extrabold text-ink">{status === "done" && totals.done === 0 ? "No finished topics yet" : "No topics match these filters"}</p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="cursor-pointer text-[14px] font-bold text-brand hover:underline"
                >
                  Clear all filters
                </button>
              </div>
            ) : view === "list" ? (
              <ul className="flex flex-col divide-y divide-[#f3ede5] rounded-2xl border border-[#f3ede5]">
                {shown.map((t, i) => (
                  <TopicRow
                    key={`${t.areaSlug}-${t.slug}`}
                    bm={bm}
                    t={t}
                    n={safePage * perPage + i + 1}
                    starred={starred.has(t.slug)}
                    onStar={() => toggleStar(t.slug)}
                  />
                ))}
              </ul>
            ) : (
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-3">
                {shown.map((t, i) => (
                  <TopicCard
                    key={`${t.areaSlug}-${t.slug}`}
                    t={t}
                    n={safePage * perPage + i + 1}
                    starred={starred.has(t.slug)}
                    onStar={() => toggleStar(t.slug)}
                  />
                ))}
              </ul>
            )}

            {/* Paging */}
            {filtered.length > 0 && (
              <div className="flex flex-col items-center gap-3 border-t border-[#f3ede5] pt-4 md:flex-row md:justify-between">
                <p className="text-[14px] text-ink-muted">
                  Showing {safePage * perPage + 1} – {Math.min(filtered.length, (safePage + 1) * perPage)} of {filtered.length}{" "}
                  {bm ? "bookmarks" : "topics"}
                </p>
                <Pager page={safePage} count={pageCount} onPage={setPage} />
                <label className="flex items-center gap-2 text-[14px] text-ink-muted">
                  Rows per page:
                  <select
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(Number(e.target.value));
                      reset();
                    }}
                    className="cursor-pointer rounded-full border border-[#ece4da] bg-white px-3 py-1.5 font-semibold text-ink outline-none focus:border-brand"
                  >
                    {[5, 10, 20, 50].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

function Stat({ icon: Icon, tone, value, label }: { icon: LucideIcon; tone: string; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 px-4">
      <Icon className={`size-7 shrink-0 ${tone}`} aria-hidden="true" />
      <div className="leading-tight">
        <p className="font-display text-[20px] font-extrabold text-ink">{value}</p>
        <p className="whitespace-nowrap text-[13px] text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mt-4 border-t border-[#f3ede5] pt-4">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between text-[15px] font-bold text-ink"
      >
        {title}
        <ChevronUp className={`size-4 text-ink-muted transition-transform ${open ? "" : "rotate-180"}`} aria-hidden="true" />
      </button>
      {open && <div className="mt-3">{children}</div>}
    </div>
  );
}

function Chips({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(([v, label]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
            value === v ? "border-brand bg-[#fff4ef] text-brand" : "border-[#ece4da] bg-white text-ink hover:border-[#dccfc2]"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function TimeRange({ value, onChange }: { value: [number, number]; onChange: (v: [number, number]) => void }) {
  const [lo, hi] = value;
  const pos = (v: number) => `${(v / MAX_MIN) * 100}%`;
  const thumb =
    "pointer-events-none absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-brand [&::-webkit-slider-thumb]:bg-white [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-brand [&::-moz-range-thumb]:bg-white";
  return (
    <div>
      <div className="relative h-5">
        <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#ece8e3]" />
        <span
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand"
          style={{ left: pos(lo), right: `calc(100% - ${pos(hi)})` }}
        />
        <input
          type="range"
          min={0}
          max={MAX_MIN}
          step={5}
          value={lo}
          aria-label="Shortest time"
          onChange={(e) => onChange([Math.min(Number(e.target.value), hi - 5), hi])}
          className={thumb}
        />
        <input
          type="range"
          min={0}
          max={MAX_MIN}
          step={5}
          value={hi}
          aria-label="Longest time"
          onChange={(e) => onChange([lo, Math.max(Number(e.target.value), lo + 5)])}
          className={thumb}
        />
      </div>
      <div className="mt-2 flex justify-between text-[13px] text-ink-muted">
        <span>{lo} min</span>
        <span>{hi >= MAX_MIN ? `${MAX_MIN}+ min` : `${hi} min`}</span>
      </div>
    </div>
  );
}

function LevelBars({ level }: { level: Level }) {
  const n = LEVEL_RANK[level] + 1;
  const color = level === "Easy" ? "bg-emerald-500" : level === "Medium" ? "bg-orange-400" : "bg-rose-500";
  return (
    <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-ink">
      <span className="flex items-end gap-[2px]" aria-hidden="true">
        {[8, 12, 16].map((h, i) => (
          <span key={h} className={`w-[4px] rounded-sm ${i < n ? color : "bg-[#e5dfd8]"}`} style={{ height: h }} />
        ))}
      </span>
      {level}
    </span>
  );
}

function StatusCell({ t }: { t: Row }) {
  if (t.status === "done")
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-bold text-emerald-600">
        <Check className="size-4" strokeWidth={3} aria-hidden="true" />
        Completed
      </span>
    );
  const pct = t.status === "in-progress" ? (t.score ?? 0) : 0;
  return (
    <span className="flex items-center gap-2" title={t.status === "in-progress" ? "Readiness from your practice" : "Not started"}>
      <span className="h-2 w-[56px] overflow-hidden sm:w-[90px] rounded-full bg-[#ece8e3]">
        <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
      </span>
      <span className="w-9 text-right text-[13px] font-semibold text-ink">{pct}%</span>
    </span>
  );
}

function Tags({ t }: { t: Row }) {
  const b = BUCKET[t.bucket];
  return (
    <span className="flex flex-wrap gap-1.5">
      <span className={`rounded-md px-2 py-0.5 text-[12px] font-semibold ${b.cls}`}>{b.label}</span>
      {t.companies && t.companies.length > 0 && (
        <span
          className="rounded-md bg-[#f2ecff] px-2 py-0.5 text-[12px] font-semibold text-[#6d3fd1]"
          title={`Asked at ${t.companies.join(", ")}`}
        >
          Asked at {t.companies[0]}
          {t.companies.length > 1 ? ` +${t.companies.length - 1}` : ""}
        </span>
      )}
    </span>
  );
}

function StarButton({ on, onClick, title }: { on: boolean; onClick: () => void; title: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      aria-label={on ? `Remove ${title} from bookmarks` : `Bookmark ${title}`}
      title={on ? "Remove bookmark" : "Bookmark"}
      className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full text-ink-muted transition-colors hover:bg-[#fff4ef] hover:text-brand"
    >
      <Bookmark className={`size-[18px] ${on ? "fill-brand text-brand" : ""}`} aria-hidden="true" />
    </button>
  );
}

function PlayLink({ t }: { t: Row }) {
  return (
    <Link
      href={t.href}
      aria-label={`Practice ${t.title}`}
      title="Practice this topic"
      className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-brand shadow-[0_4px_12px_rgba(64,38,25,0.12)] transition-transform hover:scale-110"
    >
      <Play className="size-4 fill-current" aria-hidden="true" />
    </Link>
  );
}

function TopicRow({
  t,
  n,
  starred,
  onStar,
  bm = false,
}: {
  t: Row;
  n: number;
  starred: boolean;
  onStar: () => void;
  bm?: boolean;
}) {
  return (
    <li className="flex flex-col gap-3 p-3.5 transition-colors hover:bg-[#fffaf6] md:grid md:grid-cols-[44px_minmax(0,1fr)_auto] md:items-center md:gap-4 2xl:grid-cols-[44px_minmax(0,1.4fr)_minmax(0,1fr)_92px_80px_150px_auto]">
      {bm ? (
        <button
          type="button"
          onClick={onStar}
          aria-label={`Remove ${t.title} from bookmarks`}
          title="Remove bookmark"
          className="hidden size-11 cursor-pointer place-items-center rounded-xl bg-[#fff4ef] text-brand transition-colors hover:bg-[#ffe6da] md:grid"
        >
          <Bookmark className="size-5 fill-brand" aria-hidden="true" />
        </button>
      ) : (
        <span className="hidden size-11 place-items-center rounded-xl bg-[#fff4ef] font-display text-[16px] font-extrabold text-brand md:grid">
          {String(n).padStart(2, "0")}
        </span>
      )}
      <div className="min-w-0">
        <p className="font-display text-[15px] font-extrabold text-ink">{t.title}</p>
        <p className="flex min-w-0 items-center gap-1 truncate text-[13px] text-ink-muted">
          {t.areaName}
          <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">{t.category}</span>
        </p>
        <div className="mt-1.5 2xl:hidden">
          <Tags t={t} />
        </div>
      </div>
      <div className="hidden 2xl:block">
        <Tags t={t} />
      </div>
      <div className="hidden 2xl:block">
        <LevelBars level={levelOf(t.difficulty)} />
      </div>
      <span className="hidden items-center gap-1.5 text-[13px] font-semibold text-ink 2xl:flex">
        <Clock className="size-4 text-ink-muted" aria-hidden="true" />
        {t.durationMin} min
      </span>
      <div className="hidden 2xl:block">
        <StatusCell t={t} />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 md:justify-end">
        <span className="flex items-center gap-3 sm:gap-4 2xl:hidden">
          <LevelBars level={levelOf(t.difficulty)} />
          <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-ink">
            <Clock className="size-4 text-ink-muted" aria-hidden="true" />
            {t.durationMin} min
          </span>
          <StatusCell t={t} />
        </span>
        <span className="flex items-center gap-1">
          <span className={bm ? "md:hidden" : ""}>
            <StarButton on={starred} onClick={onStar} title={t.title} />
          </span>
          <PlayLink t={t} />
        </span>
      </div>
    </li>
  );
}

function TopicCard({ t, n, starred, onStar }: { t: Row; n: number; starred: boolean; onStar: () => void }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-[#f0e8de] bg-white p-4 transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-10 place-items-center rounded-xl bg-[#fff4ef] font-display text-[15px] font-extrabold text-brand">
          {String(n).padStart(2, "0")}
        </span>
        <StarButton on={starred} onClick={onStar} title={t.title} />
      </div>
      <div className="min-w-0">
        <p className="font-display text-[15px] font-extrabold text-ink">{t.title}</p>
        <p className="truncate text-[13px] text-ink-muted">
          {t.areaName} · {t.category}
        </p>
      </div>
      <Tags t={t} />
      <div className="flex items-center gap-4">
        <LevelBars level={levelOf(t.difficulty)} />
        <span className="flex items-center gap-1.5 whitespace-nowrap text-[13px] font-semibold text-ink">
          <Clock className="size-4 text-ink-muted" aria-hidden="true" />
          {t.durationMin} min
        </span>
      </div>
      <div className="mt-auto flex items-center justify-between gap-2 border-t border-[#f3ede5] pt-3">
        <StatusCell t={t} />
        <PlayLink t={t} />
      </div>
    </li>
  );
}

function Pager({ page, count, onPage }: { page: number; count: number; onPage: (n: number) => void }) {
  // Show at most 5 page numbers around the current one.
  const start = Math.max(0, Math.min(page - 2, count - 5));
  const nums = Array.from({ length: Math.min(5, count) }, (_, i) => start + i);
  const btn =
    "grid size-9 cursor-pointer place-items-center rounded-full text-[14px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <nav aria-label="Pages" className="flex items-center gap-1">
      <button
        type="button"
        className={`${btn} border border-[#ece4da] bg-white hover:bg-[#fbf6f1]`}
        disabled={page === 0}
        onClick={() => onPage(page - 1)}
        aria-label="Previous page"
      >
        <ChevronLeft className="size-4" />
      </button>
      {nums.map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? "page" : undefined}
          onClick={() => onPage(n)}
          className={`${btn} ${n === page ? "bg-brand text-white shadow-[0_4px_10px_rgba(255,108,71,0.3)]" : "text-ink hover:bg-[#fbf6f1]"}`}
        >
          {n + 1}
        </button>
      ))}
      <button
        type="button"
        className={`${btn} border border-[#ece4da] bg-white hover:bg-[#fbf6f1]`}
        disabled={page >= count - 1}
        onClick={() => onPage(page + 1)}
        aria-label="Next page"
      >
        <ChevronRight className="size-4" />
      </button>
    </nav>
  );
}
