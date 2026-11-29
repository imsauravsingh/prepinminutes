"use client";

import Link from "next/link";
import { Bookmark, CalendarDays, Layers, Settings, type LucideIcon } from "lucide-react";

export type PlanMenuKey = "plan" | "topics" | "bookmarks";

const ITEMS: { key: PlanMenuKey | "settings"; label: string; href: string; icon: LucideIcon }[] = [
  { key: "plan", label: "My Plan", href: "/preparation-plan", icon: CalendarDays },
  { key: "topics", label: "All Topics", href: "/preparation-plan/topics", icon: Layers },
  { key: "bookmarks", label: "Bookmarks", href: "/preparation-plan/bookmarks", icon: Bookmark },
  { key: "settings", label: "Plan Settings", href: "/dashboard?setup=true", icon: Settings },
];

/** My Plan's own menu: a glassy column on wide screens, a glassy row of pills above the page on smaller ones. */
export function PlanMenu({ active, onActiveClick }: { active: PlanMenuKey; onActiveClick?: () => void }) {
  const item = "flex items-center gap-2.5 rounded-full px-4 py-2.5 text-[14px] font-semibold transition-colors";
  return (
    <nav aria-label="My Plan menu" className="xl:sticky xl:top-[92px] xl:self-start">
      <ul className="flex gap-1.5 overflow-x-auto rounded-[22px] border border-white/70 bg-white/55 p-2 shadow-[0_12px_30px_rgba(64,38,25,0.1)] backdrop-blur-xl xl:flex-col xl:overflow-visible xl:rounded-[26px] xl:p-3">
        {ITEMS.map((m) => {
          const on = m.key === active;
          const cls = on
            ? `${item} w-full bg-brand text-white shadow-[0_6px_14px_rgba(255,108,71,0.32)]`
            : `${item} text-ink hover:bg-white/85`;
          const icon = <m.icon className={`size-[18px] ${on ? "" : "text-ink-muted"}`} aria-hidden="true" />;
          return (
            <li key={m.key} className="shrink-0">
              {on && onActiveClick ? (
                <button type="button" aria-current="page" onClick={onActiveClick} className={cls}>
                  {icon}
                  {m.label}
                </button>
              ) : (
                <Link
                  href={m.href}
                  aria-current={on ? "page" : undefined}
                  className={cls}
                  onClick={on ? onActiveClick : undefined}
                >
                  {icon}
                  {m.label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
