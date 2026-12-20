"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarRange,
  CheckSquare,
  ChevronDown,
  ClipboardCheck,
  Home,
  LogOut,
  ArrowRight,
  Briefcase,
  Building2,
  Clock,
  Sparkles,
  SquarePen,
  Target,
  UserCog,
  type LucideIcon,
} from "lucide-react";
import { useAppAuth } from "@/components/providers/AuthProvider";
import { useSetupStatus } from "@/hooks/useSetupStatus";
import { BrandMark } from "@/components/BrandMark";
import { toTitleCase } from "@/lib/format";
import styles from "./StudyRoom.module.css";
import { ALL_AREAS_ENABLED, INTERVIEWS_ENABLED, PLAN_ENABLED, RESULTS_ENABLED } from "@/lib/features";

export type RoomPhase = "setup" | "prepare";

type NavItem = { icon: LucideIcon; label: string; short: string; href: string; match: (p: string) => boolean };

/** Learning menus, shown once setup is done (Start Preparing phase). */
const ALL_NAV: NavItem[] = [
  {
    icon: Home,
    label: "My Focus",
    short: "Focus",
    href: "/dashboard",
    match: (p) => p === "/dashboard" || p.startsWith("/dashboard/") || p.startsWith("/prepare/"),
  },
  {
    icon: CalendarRange,
    label: "My Plan",
    short: "Plan",
    href: "/preparation-plan",
    // While Practice is "coming soon", lessons belong to My Plan.
    match: (p) => p.startsWith("/preparation-plan") || (!ALL_AREAS_ENABLED && p.startsWith("/practice/")),
  },
  {
    icon: Target,
    label: "Practice",
    short: "Practice",
    href: "/practice",
    match: (p) => p === "/practice" || (ALL_AREAS_ENABLED && p.startsWith("/practice")) || p.startsWith("/session/"),
  },
  {
    icon: SquarePen,
    label: "Mock Interview",
    short: "Mock",
    href: "/mock-interview",
    match: (p) => p.startsWith("/mock-interview"),
  },
  { icon: ClipboardCheck, label: "Evaluation", short: "Results", href: "/evaluation", match: (p) => p.startsWith("/evaluation") },
  { icon: CheckSquare, label: "Revision", short: "Revise", href: "/revision", match: (p) => p.startsWith("/revision") },
];
/** Menus whose feature is switched off (see src/lib/features.ts). They stay visible, marked "Soon", and open a preview. */
const SOON_MENUS = new Set([
  ...(PLAN_ENABLED ? [] : ["/preparation-plan"]),
  ...(INTERVIEWS_ENABLED ? [] : ["/mock-interview"]),
  ...(ALL_AREAS_ENABLED ? [] : ["/practice"]),
  ...(RESULTS_ENABLED ? [] : ["/evaluation", "/revision"]),
]);
export const PREP_NAV = ALL_NAV.map((item) => ({ ...item, soon: SOON_MENUS.has(item.href) }));

/**
 * Avatar button with a dropdown (profile, sign out). Shared by the dashboard
 * dock and the landing page header so both look and behave the same.
 */
export function AccountMenu({ phase, showDashboardLink = false }: { phase: RoomPhase; showDashboardLink?: boolean }) {
  const { user, signOut } = useAppAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const name = user?.fullName ? toTitleCase(user.fullName) : user?.email || "Candidate";
  const initial = name.charAt(0).toUpperCase();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const avatar = (size: number) =>
    user?.avatarUrl ? (
      <Image
        src={user.avatarUrl}
        alt=""
        width={size}
        height={size}
        className={styles.avatar}
        style={{ width: size, height: size }}
      />
    ) : (
      <span className={styles.avatarFallback} style={{ width: size, height: size, fontSize: size * 0.42 }}>
        {initial}
      </span>
    );

  return (
    <div ref={ref} className={styles.account}>
      <button
        type="button"
        className={styles.accountButton}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
      >
        {avatar(30)}
        <span className={styles.accountName}>{name.split(" ")[0]}</span>
        <ChevronDown className={`${styles.chevron} ${open ? styles.chevronOpen : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div role="menu" className={styles.accountPanel}>
          <div className={styles.accountHead}>
            {avatar(40)}
            <div className="min-w-0">
              <p className={styles.accountTitle}>{name}</p>
              {user?.email && <p className={styles.accountEmail}>{user.email}</p>}
            </div>
          </div>
          <span className={styles.planChip}>{phase === "setup" ? "Setting up" : "Free plan"}</span>
          {showDashboardLink && (
            <Link href="/dashboard" role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
              <Home className="size-4" aria-hidden="true" /> Go to dashboard
            </Link>
          )}
          <Link href="/dashboard?setup=true" role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
            <CalendarRange className="size-4" aria-hidden="true" /> Update setup
          </Link>
          <Link href="/profile" role="menuitem" className={styles.menuItem} onClick={() => setOpen(false)}>
            <UserCog className="size-4" aria-hidden="true" /> Edit profile
          </Link>
          <button
            type="button"
            role="menuitem"
            className={`${styles.menuItem} ${styles.signOut}`}
            onClick={() => {
              setOpen(false);
              signOut();
            }}
          >
            <LogOut className="size-4" strokeWidth={2.4} aria-hidden="true" /> Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * The candidate's study room: the dashboard without a sidebar, with a floating
 * glass dock instead: all learning menus, as a top dock on desktop and a
 * thumb-friendly tab bar on phones. The menus are always shown, also while
 * setting up; until the first-time setup is done, every learning page (all but
 * the dashboard itself) shows "Set up your plan first" with a link to setup.
 */
export function StudyRoom({
  phase,
  children,
  stickyDock = true,
}: {
  phase: RoomPhase;
  children: ReactNode;
  /** False on inner pages (e.g. an area page): the bar scrolls away with the page. */
  stickyDock?: boolean;
}) {
  const pathname = usePathname() ?? "/dashboard";
  // The dashboard is where setup happens; every other page needs it done first.
  const needsSetupCheck = pathname !== "/dashboard";
  const setup = useSetupStatus(needsSetupCheck);

  // Like the home page: the dock's glass bar only appears once the page scrolls.
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={styles.room}>
      <header className={`${styles.dockWrap} ${stickyDock ? "" : styles.dockWrapStatic}`}>
        <div className={`${styles.dock} ${scrolled || !stickyDock ? "" : styles.dockBare}`}>
          <Link href="/" className={styles.brand} aria-label="PrepInMinutes home">
            <BrandMark className="size-8" />
            <span className={styles.brandName}>PrepInMinutes</span>
          </Link>

          <nav aria-label="Study menu" className={styles.nav}>
            {PREP_NAV.map((item) => {
              const active = item.match(pathname);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`${styles.navItem} ${active ? styles.navActive : ""}`}
                >
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                  {item.soon && <span className={styles.soon}>Soon</span>}
                </Link>
              );
            })}
          </nav>

          <AccountMenu phase={phase} />
        </div>
      </header>

      <main className={`${styles.content} ${styles.contentWithTabs}`}>
        {setup === "needed" ? <SetUpFirst /> : setup === "checking" ? <RoomLoading /> : children}
      </main>

      <nav aria-label="Study menu" className={styles.tabbar}>
        {PREP_NAV.map((item) => {
          const active = item.match(pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`${styles.tab} ${active ? styles.tabActive : ""}`}
            >
              <item.icon className="size-5" aria-hidden="true" />
              <span>{item.short}</span>
              {item.soon && <span className={styles.soon}>Soon</span>}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

const SETUP_STEPS: { icon: LucideIcon; title: string; hint: string }[] = [
  { icon: Briefcase, title: "Target role", hint: "e.g. Senior Frontend Engineer" },
  { icon: CalendarRange, title: "Timeline", hint: "When your interviews start" },
  { icon: Building2, title: "Companies", hint: "Where you want to land" },
];

/** Shown on learning pages until the candidate has finished the first-time setup. */
function SetUpFirst() {
  return (
    <section className="relative mx-auto mt-6 w-full max-w-[640px] overflow-hidden rounded-[28px] border border-[#f6e2d6] bg-white shadow-[0_18px_48px_rgba(64,38,25,0.08)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/2 size-[360px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,108,71,0.18),transparent_65%)]"
      />
      <div className="relative flex flex-col items-center px-6 pb-8 pt-10 text-center sm:px-12">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffd9c9] bg-[#fff4ee] px-3 py-1 text-[12px] font-bold uppercase tracking-wide text-brand">
          <Sparkles className="size-3.5" aria-hidden="true" />
          One quick step
        </span>
        <h1 className="mt-4 font-display text-[26px] font-extrabold leading-tight text-ink sm:text-[32px]">
          Set up your plan first
        </h1>
        <p className="mt-3 max-w-[440px] text-[15px] leading-relaxed text-ink-muted">
          Tell us three things and we&rsquo;ll build a plan that shows you what to prepare first.
        </p>

        <ol className="mt-7 grid w-full gap-3 sm:grid-cols-3">
          {SETUP_STEPS.map((step, i) => (
            <li
              key={step.title}
              className="flex items-center gap-3 rounded-2xl border border-[#f3e6dd] bg-[#fffaf6] p-3 text-left sm:flex-col sm:items-start sm:p-4"
            >
              <span className="relative grid size-10 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm">
                <step.icon className="size-5" aria-hidden="true" />
                <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-brand text-[11px] font-bold text-white">
                  {i + 1}
                </span>
              </span>
              <span>
                <span className="block text-[14px] font-bold text-ink">{step.title}</span>
                <span className="block text-[12.5px] text-ink-muted">{step.hint}</span>
              </span>
            </li>
          ))}
        </ol>

        <Link
          href="/dashboard?setup=true"
          className="group mt-8 inline-flex items-center gap-2 rounded-full bg-brand px-7 py-3.5 text-[15px] font-bold text-white shadow-[0_10px_22px_rgba(255,108,71,0.35)] transition-transform hover:scale-[1.03] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        >
          Set up my plan
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
        <p className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-ink-muted">
          <Clock className="size-3.5" aria-hidden="true" />
          Takes about 2 minutes
        </p>
      </div>
    </section>
  );
}

/** Brief placeholder while we check whether setup is done (only on a first visit in this browser). */
function RoomLoading() {
  return (
    <div className="flex flex-1 items-center justify-center py-24 text-sm text-ink-muted" role="status">
      Loading your study room…
    </div>
  );
}
