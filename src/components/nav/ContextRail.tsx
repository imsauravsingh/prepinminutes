"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { LayoutGrid, Pin, PinOff } from "lucide-react";
import { AreaNav } from "@/components/prepare/AreaNav";
import { categoryIcon } from "@/components/prepare/categoryIcon";
import type { AreaDetail } from "@/hooks/useAreaDetail";
import styles from "./ContextRail.module.css";

/** Hover intent: wait before opening (a passing cursor never opens it), and give a grace period before closing. */
const OPEN_DELAY = 150;
const CLOSE_DELAY = 300;
const PIN_KEY = "pim.rail.pinned";

export type RailArea = {
  detail: AreaDetail;
  currentTopic?: string;
  overviewHref: string;
  onPickCategory: (slug: string) => void;
};

/**
 * Topic rail (desktop, ≥1024px, area pages only): the area's own menu — Overview, sections/categories,
 * topics. The main menu and the profile stay in the top bar. Left rail for every page that uses the shared app chrome (desktop, ≥1024px):
 *  - top: logo, then the main menu (My Focus … Revision);
 *  - middle: the current area's own menu (Overview, sections/categories, topics), only on area pages;
 *  - bottom: the candidate's profile menu (the only place it appears on desktop).
 * Collapsed it is a column of icons. Hover or keyboard focus opens it over the page (the page never
 * moves, so lesson diagrams stay still); the pin keeps it open and then reserves its full width.
 */
export function ContextRail({ area }: { area: RailArea }) {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(true); // pinned unless the person unpinned it
  const timer = useRef<number | undefined>(undefined);
  const ref = useRef<HTMLElement>(null);
  const open = hovered || pinned;

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read the saved choice once, after hydration
      setPinned(localStorage.getItem(PIN_KEY) !== "0");
    } catch {}
    return () => window.clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    if (!hovered || pinned) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setHovered(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [hovered, pinned]);

  const schedule = (next: boolean, delay: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setHovered(next), delay);
  };
  const togglePin = () => {
    const next = !pinned;
    setPinned(next);
    if (!next) setHovered(false);
    try {
      localStorage.setItem(PIN_KEY, next ? "1" : "0");
    } catch {}
  };

  return (
    <div className={styles.slot} data-pinned={pinned || undefined}>
      <nav
        ref={ref}
        aria-label={`${area.detail.name} topics`}
        className={styles.rail}
        data-open={open || undefined}
        onMouseEnter={() => schedule(true, OPEN_DELAY)}
        onMouseLeave={() => schedule(false, CLOSE_DELAY)}
        onFocus={() => {
          window.clearTimeout(timer.current);
          setHovered(true);
        }}
        onBlur={(e) => {
          if (!ref.current?.contains(e.relatedTarget as Node)) schedule(false, 0);
        }}
      >
        <div className={styles.head}>
          <span className={`${styles.label} ${styles.areaName}`}>{area.detail.name}</span>
          <button
            type="button"
            className={styles.pin}
            onClick={togglePin}
            aria-pressed={pinned}
            aria-label={pinned ? "Unpin the menu" : "Keep the menu open"}
            title={pinned ? "Unpin" : "Keep open"}
            tabIndex={open ? 0 : -1}
          >
            {pinned ? <PinOff className="size-4" aria-hidden="true" /> : <Pin className="size-4" aria-hidden="true" />}
          </button>
        </div>
        {
          <div className={styles.area}>
            {open ? (
              <div className={styles.tree}>
                <AreaNav
                  detail={area.detail}
                  currentTopic={area.currentTopic}
                  overviewHref={area.overviewHref}
                  onPickCategory={area.onPickCategory}
                  variant="drawer"
                />
              </div>
            ) : (
              <CollapsedArea area={area} onOpen={() => setHovered(true)} />
            )}
          </div>
        }
      </nav>
    </div>
  );
}

/** Collapsed area menu: Overview, then one icon per section (or category) with a progress ring. */
function CollapsedArea({ area, onOpen }: { area: RailArea; onOpen: () => void }) {
  const { detail, currentTopic } = area;
  const groups = detail.navSections
    ? detail.navSections.map((s) => ({
        slug: s.slug,
        name: s.name,
        topics: s.categories.flatMap((c) => c.topics.map((t) => ({ slug: t.slug, status: detail.categories.flatMap((x) => x.topics).find((x) => x.slug === t.slug)?.status }))),
      }))
    : (detail.sections.length > 0
      ? detail.sections
          .map((s) => ({ slug: s.slug, name: s.name, cats: detail.categories.filter((c) => c.section?.slug === s.slug) }))
          .filter((g) => g.cats.some((c) => c.topics.length > 0))
      : detail.categories.map((c) => ({ slug: c.slug, name: c.name, cats: [c] }))
    ).map((g) => ({ slug: g.slug, name: g.name, topics: g.cats.flatMap((c) => c.topics) }));
  return (
    <ul className={styles.main}>
      <li>
        <Link href={area.overviewHref} aria-label={`${detail.name} overview`} className={styles.item}>
          <LayoutGrid className={styles.icon} aria-hidden="true" />
        </Link>
      </li>
      {groups.map((g) => {
        const topics = g.topics;
        const done = topics.filter((t) => t.status === "done").length;
        const pct = topics.length ? done / topics.length : 0;
        const here = !!currentTopic && topics.some((t) => t.slug === currentTopic);
        const Icon = categoryIcon(g.name);
        return (
          <li key={g.slug}>
            <button
              type="button"
              onClick={onOpen}
              aria-label={`${g.name}: ${done} of ${topics.length} done`}
              title={`${g.name} · ${done}/${topics.length}`}
              className={`${styles.item} ${here ? styles.here : ""}`}
            >
              <span className={styles.ring} style={{ "--p": pct } as CSSProperties}>
                <Icon className="size-[15px]" aria-hidden="true" />
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
