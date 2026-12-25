"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Check, ChevronDown, ChevronRight, Home, Star } from "lucide-react";
import { categoryIcon } from "@/components/prepare/categoryIcon";
import type { AreaDetail, AreaTopic } from "@/hooks/useAreaDetail";
import type { CurriculumProblem } from "@/types/curriculum";

/**
 * Left navigation for an area: Overview, then every category in the area.
 * A category expands to its topics; clicking its name jumps to it in the plan.
 * Built from the area's curriculum, so it works the same for System Design, DSA,
 * Backend, and every other area.
 *
 * Used on the area page itself, and while learning a topic (then Overview links
 * back to the area page and the current topic is highlighted).
 *
 * Areas with a learning layout (System Design) show sections instead: Fundamentals,
 * Intermediate, Advanced, Practice. One section is open at a time, its topics in
 * learning order; categories marked showLabel (Practice levels) appear as plain labels.
 *
 * Topics with coding problems (DSA) open in place to list their problems, easy to hard.
 * One topic is open at a time, and a "Must solve" filter narrows every list to the ★ problems.
 */
export function AreaNav({
  detail,
  onPickCategory,
  currentTopic,
  overviewHref,
  variant = "rail",
  onNavigate,
}: {
  detail: AreaDetail;
  onPickCategory: (slug: string) => void;
  /** Topic being learned right now (practice page). */
  currentTopic?: string;
  /** When set, Overview is a link to the area page instead of "scroll to top". */
  overviewHref?: string;
  /** "rail" = sticky left column on large screens; "drawer" = inside the mobile menu. */
  variant?: "rail" | "drawer";
  /** Called after any navigation (closes the mobile menu). */
  onNavigate?: () => void;
}) {
  // While learning a topic, its category starts open.
  const [expanded, setExpanded] = useState<Record<string, boolean>>(() => {
    const cat = currentTopic ? detail.categories.find((c) => c.topics.some((t) => t.slug === currentTopic)) : null;
    return cat ? { [cat.slug]: true } : {};
  });
  // Must do | All toggle for non-sectioned domains too — defaults to "must" to match profiling.
  const catModeKey = `pim.nav.mode.v2.${detail.slug}`;
  const [catMode, setCatMode] = useState<"must" | "all">("must");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(catModeKey);
      if (saved === "all" || saved === "must") setCatMode(saved);
    } catch {}
  }, [catModeKey]);
  const switchCatMode = (next: "must" | "all") => {
    setCatMode(next);
    try {
      sessionStorage.setItem(catModeKey, next);
    } catch {}
  };
  const visibleCategories =
    catMode === "must"
      ? detail.categories
          .map((c) => ({ ...c, topics: c.topics.filter((t) => t.bucket === "must") }))
          .filter((c) => c.topics.length > 0)
      : detail.categories;
  const overviewCls = "mb-1 flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors";

  return (
    <aside className={variant === "rail" ? "hidden lg:block" : ""}>
      <nav
        aria-label={`${detail.name} sections`}
        className={
          variant === "rail"
            ? "sticky top-4 flex max-h-[calc(100vh-2rem)] flex-col gap-1 overflow-y-auto rounded-[26px] border border-white/70 bg-white/55 p-3 shadow-[0_12px_30px_rgba(64,38,25,0.12)] backdrop-blur-xl"
            : "flex flex-col gap-1"
        }
      >
        {overviewHref ? (
          // Same "Overview" item on the area page and on topic pages; here it goes back to the area page.
          <Link
            href={overviewHref}
            onClick={onNavigate}
            className={`${overviewCls} bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.32)]`}
          >
            <Home className="size-4" aria-hidden="true" />
            Overview
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: "smooth" });
              onNavigate?.();
            }}
            aria-current="page"
            className={`${overviewCls} bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.32)]`}
          >
            <Home className="size-4" aria-hidden="true" />
            Overview
          </button>
        )}

        {detail.sections.length > 0 ? (
          <SectionList detail={detail} currentTopic={currentTopic} onNavigate={onNavigate} />
        ) : (
          <>
            <div
              role="group"
              aria-label="Topic menu view"
              className="mb-1.5 mt-1 grid grid-cols-2 gap-1 rounded-full bg-[#f4ede6] p-1 text-[11.5px] font-semibold"
            >
              <button
                type="button"
                aria-pressed={catMode === "must"}
                onClick={() => switchCatMode("must")}
                className={`rounded-full px-2.5 py-1.5 transition-colors ${
                  catMode === "must" ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                Must do ({detail.counts.must})
              </button>
              <button
                type="button"
                aria-pressed={catMode === "all"}
                onClick={() => switchCatMode("all")}
                className={`rounded-full px-2.5 py-1.5 transition-colors ${
                  catMode === "all" ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
                }`}
              >
                All
              </button>
            </div>
            <ul className="flex flex-col gap-0.5">
              {visibleCategories.map((c) => {
              const Icon = categoryIcon(c.name);
              const open = expanded[c.slug] === true;
              const done = c.topics.filter((t) => t.status === "done").length;
              return (
                <li key={c.slug}>
                  <div className="flex items-center rounded-xl hover:bg-white/80">
                    <button
                      type="button"
                      onClick={() => {
                        onPickCategory(c.slug);
                        onNavigate?.();
                      }}
                      title={c.name}
                      className="flex min-w-0 flex-1 items-center gap-2.5 px-2 py-2 text-left"
                    >
                      <Icon className="size-[18px] shrink-0 text-brand" aria-hidden="true" />
                      <span className="line-clamp-2 text-[13px] font-semibold leading-snug text-ink">{c.name}</span>
                    </button>
                    {done > 0 && (
                      <span
                        className="mr-1 text-[11px] font-semibold text-emerald-600"
                        title={`${done} of ${c.topics.length} done`}
                      >
                        {done}/{c.topics.length}
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`${open ? "Hide" : "Show"} ${c.name} topics`}
                      aria-expanded={open}
                      onClick={() => setExpanded((p) => ({ ...p, [c.slug]: !open }))}
                      className="rounded-lg p-1.5 text-ink-muted hover:text-ink"
                    >
                      <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                  </div>
                  {open && (
                    <ul className="mb-1 ml-[18px] flex flex-col border-l border-[#efe5da] pl-3">
                      {c.topics.map((t) => (
                        <li key={t.slug}>
                          <TopicLink topic={t} current={t.slug === currentTopic} onNavigate={onNavigate} />
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
              })}
            </ul>
          </>
        )}
      </nav>
    </aside>
  );
}

/** One topic row: status dot, title, and a "Must" tag when it's in the must-do list and not done yet. */
function TopicLink({ topic: t, current, onNavigate }: { topic: AreaTopic; current: boolean; onNavigate?: () => void }) {
  return (
    <Link
      href={t.href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      className={`flex items-start gap-2 rounded-lg px-1.5 py-1.5 text-[12.5px] leading-snug hover:bg-white/80 hover:text-ink ${
        current ? "bg-[#fff1ea] font-semibold text-brand" : "text-ink-muted"
      }`}
    >
      {t.status === "done" ? (
        <span className="mt-0.5 flex size-3.5 shrink-0 items-center justify-center rounded-full bg-emerald-500">
          <Check className="size-2.5 text-white" strokeWidth={3} aria-hidden="true" />
        </span>
      ) : (
        <span
          className={`mt-0.5 size-3.5 shrink-0 rounded-full border-2 ${
            "border-[#d9d3cb]"
          }`}
          aria-hidden="true"
        />
      )}
      <span className="min-w-0 flex-1">{t.title}</span>
    </Link>
  );
}

/** A topic without a lesson yet: shown in its place, not a link. */
function SoonRow({ title }: { title: string }) {
  return (
    <li className="flex items-start gap-2 px-1.5 py-1.5 text-[12.5px] leading-snug text-ink-muted/70">
      <span className="mt-0.5 size-3.5 shrink-0 rounded-full border-2 border-dashed border-[#d9d3cb]" aria-hidden="true" />
      <span className="min-w-0 flex-1">{title}</span>
      <span className="mt-px shrink-0 rounded-full bg-[#f4ede6] px-1.5 py-px text-[9.5px] font-bold uppercase tracking-wide text-ink-muted">
        Soon
      </span>
    </li>
  );
}

/** Section menu: one open at a time; the section holding the current topic starts open. */
function SectionList({
  detail,
  currentTopic,
  onNavigate,
}: {
  detail: AreaDetail;
  currentTopic?: string;
  onNavigate?: () => void;
}) {
  // Every topic of the section, lessons and coming soon ones (same list as the learning path page).
  type Row = { slug: string; ready: boolean; topic?: AreaTopic; title: string };
  type Cat = { slug: string; name: string; showLabel: boolean; rows: Row[] };
  const readyBySlug = new Map(detail.categories.flatMap((c) => c.topics).map((t) => [t.slug, t]));
  const groups: { slug: string; name: string; categories: Cat[] }[] = detail.navSections
    ? detail.navSections.map((s) => ({
        slug: s.slug,
        name: s.name,
        categories: s.categories.map((c) => ({
          slug: c.slug,
          name: c.name,
          showLabel: c.showLabel,
          rows: c.topics.map((t) => ({ slug: t.slug, ready: t.ready && readyBySlug.has(t.slug), topic: readyBySlug.get(t.slug), title: t.title })),
        })),
      }))
    : detail.sections
        .map((s) => ({ ...s, categories: detail.categories.filter((c) => c.section?.slug === s.slug) }))
        .map((g) => ({
          slug: g.slug,
          name: g.name,
          categories: g.categories.map((c) => ({
            slug: c.slug,
            name: c.name,
            showLabel: Boolean(c.showLabel),
            rows: c.topics.map((t) => ({ slug: t.slug, ready: true, topic: t, title: t.title })),
          })),
        }))
        .filter((g) => g.categories.some((c) => c.rows.length > 0));
  const sectionStorageKey = `pim.nav.openSection.${detail.slug}`;
  // Default sidebar view shows Must do topics from profiling; switch to All to browse every topic.
  const SHOW_PRIORITY_FILTER = true;
  const modeStorageKey = `pim.nav.mode.v2.${detail.slug}`;
  const [navMode, setNavMode] = useState<"priority" | "all">("priority");
  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(modeStorageKey);
      if (saved === "all" || saved === "priority") setNavMode(saved);
    } catch {}
  }, [modeStorageKey]);
  const switchMode = (next: "priority" | "all") => {
    setNavMode(next);
    try {
      sessionStorage.setItem(modeStorageKey, next);
    } catch {}
  };
  const priorityTopics = detail.categories
    .flatMap((c) => c.topics)
    .filter((t) => t.bucket === "must")
    .sort((a, b) => (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0));
  const maybeTopics = detail.categories
    .flatMap((c) => c.topics)
    .filter((t) => t.bucket === "maybe")
    .sort((a, b) => (a.status === "done" ? 1 : 0) - (b.status === "done" ? 1 : 0));
  const [showMaybe, setShowMaybe] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(() => {
    const currentGroup = currentTopic
      ? groups.find((x) => x.categories.some((c) => c.rows.some((t) => t.slug === currentTopic)))
      : null;
    if (currentGroup) return currentGroup.slug;
    if (typeof window !== "undefined") {
      try {
        const saved = sessionStorage.getItem(sectionStorageKey);
        if (saved && groups.some((x) => x.slug === saved)) return saved;
      } catch {}
    }
    return null;
  });
  const toggleSection = (slug: string) => {
    const next = openSlug === slug ? null : slug;
    setOpenSlug(next);
    try {
      if (next) sessionStorage.setItem(sectionStorageKey, next);
      else sessionStorage.removeItem(sectionStorageKey);
    } catch {}
  };
  // Problem filter hidden for now; flip to true to bring back "All problems | Must solve".
  const hasProblems = detail.categories.some((c) => c.topics.some((t) => t.problems.length > 0));
  const [openTopic, setOpenTopic] = useState<string | null>(currentTopic ?? null);
  const [mustOnly, setMustOnly] = useState(false);

  return (
    <>
      {SHOW_PRIORITY_FILTER && (
        <div
          role="group"
          aria-label="Topic menu view"
          className="mb-1.5 mt-1 grid grid-cols-2 gap-1 rounded-full bg-[#f4ede6] p-1 text-[11.5px] font-semibold"
        >
          <button
            type="button"
            aria-pressed={navMode === "priority"}
            onClick={() => switchMode("priority")}
            className={`rounded-full px-2.5 py-1.5 transition-colors ${
              navMode === "priority" ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
            }`}
          >
            Must do ({priorityTopics.length})
          </button>
          <button
            type="button"
            aria-pressed={navMode === "all"}
            onClick={() => switchMode("all")}
            className={`rounded-full px-2.5 py-1.5 transition-colors ${
              navMode === "all" ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
            }`}
          >
            All
          </button>
        </div>
      )}

      {SHOW_PRIORITY_FILTER && navMode === "priority" && (priorityTopics.length > 0 || maybeTopics.length > 0) ? (
        <div className="flex flex-col gap-1 px-0.5 pb-1">
          <div className="flex items-center justify-between px-2 pt-1 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted">
            <span>Must do first</span>
            <span className="text-emerald-700">
              {priorityTopics.filter((t) => t.status === "done").length}/{priorityTopics.length}
            </span>
          </div>
          <ul className="flex flex-col gap-0.5">
            {priorityTopics.map((t) => {
              const active = t.slug === currentTopic;
              return (
                <li key={t.slug}>
                  <Link
                    href={t.href}
                    onClick={onNavigate}
                    className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12.5px] leading-snug transition-colors ${
                      active ? "bg-brand/10 font-semibold text-ink" : "text-ink hover:bg-white/80"
                    }`}
                  >
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                        t.status === "done"
                          ? "border-emerald-500 bg-emerald-500 text-white"
                          : "border-[#d8cec2] bg-white"
                      }`}
                    >
                      {t.status === "done" && <Check className="size-2.5" strokeWidth={3} aria-hidden="true" />}
                    </span>
                    <span className="line-clamp-2 flex-1">{t.title}</span>
                    <span className="shrink-0 text-[10.5px] text-ink-muted">{t.durationMin}m</span>
                  </Link>
                </li>
              );
            })}
          </ul>
          {maybeTopics.length > 0 && (
            <div className="mt-1 border-t border-white/60 pt-1">
              <button
                type="button"
                onClick={() => setShowMaybe((v) => !v)}
                className="flex w-full items-center justify-between rounded-xl px-2 py-1.5 text-[11.5px] font-semibold text-ink-muted hover:bg-white/70 hover:text-ink"
              >
                <span>If time allows ({maybeTopics.length})</span>
                {showMaybe ? <ChevronDown className="size-3.5" /> : <ChevronRight className="size-3.5" />}
              </button>
              {showMaybe && (
                <ul className="mt-0.5 flex flex-col gap-0.5">
                  {maybeTopics.map((t) => (
                    <li key={t.slug}>
                      <Link
                        href={t.href}
                        onClick={onNavigate}
                        className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[12px] leading-snug transition-colors ${
                          t.slug === currentTopic ? "bg-brand/10 font-semibold text-ink" : "text-ink-muted hover:bg-white/80 hover:text-ink"
                        }`}
                      >
                        <span
                          className={`flex size-3.5 shrink-0 items-center justify-center rounded-full border ${
                            t.status === "done"
                              ? "border-emerald-500 bg-emerald-500 text-white"
                              : "border-[#d8cec2] bg-white"
                          }`}
                        >
                          {t.status === "done" && <Check className="size-2" strokeWidth={3} aria-hidden="true" />}
                        </span>
                        <span className="line-clamp-1 flex-1">{t.title}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      ) : (
        <>
          {SHOW_PROBLEM_FILTER && hasProblems && (
        <div
          role="group"
          aria-label="Problem filter"
          className="mb-1 mt-1 grid grid-cols-2 gap-1 rounded-full bg-[#f4ede6] p-1 text-[12px] font-semibold"
        >
          {[
            { v: false, label: "All problems" },
            { v: true, label: "Must solve" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={mustOnly === o.v}
              onClick={() => setMustOnly(o.v)}
              className={`flex items-center justify-center gap-1 rounded-full px-2 py-1.5 transition-colors ${
                mustOnly === o.v ? "bg-white text-ink shadow-sm" : "text-ink-muted hover:text-ink"
              }`}
            >
              {o.v && <Star className="size-3 fill-[#f5a524] text-[#f5a524]" aria-hidden="true" />}
              {o.label}
            </button>
          ))}
        </div>
      )}
      <ul className="flex flex-col gap-1">
        {groups.map((g) => {
          const topics = g.categories.flatMap((c) => c.rows);
          const done = topics.filter((t) => t.topic?.status === "done").length;
          const pct = topics.length ? Math.round((done / topics.length) * 100) : 0;
          const open = openSlug === g.slug;
          const id = `section-${g.slug}`;
          return (
            <li key={g.slug}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={id}
                onClick={() => toggleSection(g.slug)}
                className={`flex w-full flex-col gap-1.5 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-white/80 ${
                  open ? "bg-white/80" : ""
                }`}
              >
                <span className="flex w-full items-center gap-2">
                  <span className="min-w-0 flex-1 text-[14px] font-bold text-ink">{g.name}</span>
                  <span
                    className="text-[11.5px] font-semibold tabular-nums text-ink-muted"
                    title={`${done} of ${topics.length} done`}
                  >
                    {done}/{topics.length}
                  </span>
                  <ChevronDown
                    className={`size-4 shrink-0 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`}
                    aria-hidden="true"
                  />
                </span>
                <span className="h-1 w-full overflow-hidden rounded-full bg-[#f1e6dc]" aria-hidden="true">
                  <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${pct}%` }} />
                </span>
              </button>
              {open && (
                <ul id={id} className="mb-1 ml-3 flex flex-col border-l border-[#efe5da] pl-2.5 pt-1">
                  {g.categories.map((c) => (
                    <li key={c.slug}>
                      {c.showLabel && (
                        <p className="mb-0.5 mt-2 px-1.5 text-[10.5px] font-bold uppercase tracking-wider text-ink-muted/80">
                          {c.name}
                        </p>
                      )}
                      <ul className="flex flex-col">
                        {c.rows.map((r) => {
                          const t = r.topic;
                          if (!r.ready || !t) return <SoonRow key={r.slug} title={r.title} />;
                          return t.problems.length > 0 ? (
                            <TopicWithProblems
                              key={t.slug}
                              topic={t}
                              open={openTopic === t.slug}
                              onToggle={() => setOpenTopic(openTopic === t.slug ? null : t.slug)}
                              mustOnly={mustOnly}
                              current={t.slug === currentTopic}
                              onNavigate={onNavigate}
                            />
                          ) : (
                            <li key={t.slug}>
                              <TopicLink topic={t} current={t.slug === currentTopic} onNavigate={onNavigate} />
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
        </>
      )}
    </>
  );
}

const SHOW_PROBLEM_FILTER = false;

const LEVEL: Record<CurriculumProblem["difficulty"], { short: string; cls: string; name: string }> = {
  EASY: { short: "E", cls: "bg-emerald-50 text-emerald-700", name: "Easy" },
  MEDIUM: { short: "M", cls: "bg-amber-50 text-amber-700", name: "Medium" },
  HARD: { short: "H", cls: "bg-rose-50 text-rose-700", name: "Hard" },
};

/** A topic that opens in place to list its problems (easy to hard), with a count of what's shown. */
function TopicWithProblems({
  topic: t,
  open,
  onToggle,
  mustOnly,
  current,
  onNavigate,
}: {
  topic: AreaTopic;
  open: boolean;
  onToggle: () => void;
  mustOnly: boolean;
  current: boolean;
  onNavigate?: () => void;
}) {
  const list = mustOnly ? t.problems.filter((p) => p.mustSolve) : t.problems;
  const id = `problems-${t.slug}`;
  const sep = t.href.includes("?") ? "&" : "?";
  return (
    <li>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={onToggle}
        className={`flex w-full items-start gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-[12.5px] leading-snug hover:bg-white/80 hover:text-ink ${
          current || open ? "font-semibold text-ink" : "text-ink-muted"
        }`}
      >
        <ChevronRight
          className={`mt-0.5 size-3.5 shrink-0 text-ink-muted transition-transform ${open ? "rotate-90" : ""}`}
          aria-hidden="true"
        />
        <span className="min-w-0 flex-1">{t.title}</span>
        <span className="mt-px shrink-0 text-[11px] font-semibold tabular-nums text-ink-muted">{list.length}</span>
      </button>
      {open && (
        <ol id={id} className="mb-1 ml-[13px] flex flex-col border-l border-[#efe5da] py-0.5 pl-1.5">
          {list.length === 0 && <li className="px-1.5 py-1 text-[12px] text-ink-muted">No must-solve problems here.</li>}
          {list.map((p) => {
            const lv = LEVEL[p.difficulty];
            return (
              <li key={p.slug}>
                <Link
                  href={`${t.href}${sep}problem=${p.slug}`}
                  onClick={onNavigate}
                  title={p.companies.length ? `Asked at ${p.companies.join(", ")}` : p.title}
                  className="flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[12px] leading-snug text-ink-muted hover:bg-white/80 hover:text-ink"
                >
                  <span
                    className={`grid size-4 shrink-0 place-items-center rounded text-[9.5px] font-bold ${lv.cls}`}
                    aria-label={lv.name}
                  >
                    {lv.short}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{p.title}</span>
                  {p.mustSolve && <Star className="size-3 shrink-0 fill-[#f5a524] text-[#f5a524]" aria-label="Must solve" />}
                </Link>
              </li>
            );
          })}
        </ol>
      )}
    </li>
  );
}
