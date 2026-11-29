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
  Settings2,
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

export type RoomPhase = "setup" | "prepare";

type NavItem = { icon: LucideIcon; label: string; short: string; href: string; match: (p: string) => boolean };

/** Learning menus, shown once setup is done (Start Preparing phase). */
export const PREP_NAV: NavItem[] = [
  { icon: Home, label: "My Focus", short: "Focus", href: "/dashboard", match: (p) => p === "/dashboard" || p.startsWith("/dashboard/") || p.startsWith("/prepare/") },
  { icon: CalendarRange, label: "My Plan", short: "Plan", href: "/preparation-plan", match: (p) => p.startsWith("/preparation-plan") },
  {
    icon: Target,
    label: "Practice",
    short: "Practice",
    href: "/practice",
    match: (p) => p.startsWith("/practice") || p.startsWith("/session/"),
  },
  { icon: SquarePen, label: "Mock Interview", short: "Mock", href: "/mock-interview", match: (p) => p.startsWith("/mock-interview") },
  { icon: ClipboardCheck, label: "Evaluation", short: "Results", href: "/evaluation", match: (p) => p.startsWith("/evaluation") },
  { icon: CheckSquare, label: "Revision", short: "Revise", href: "/revision", match: (p) => p.startsWith("/revision") },
];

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
      <Image src={user.avatarUrl} alt="" width={size} height={size} className={styles.avatar} style={{ width: size, height: size }} />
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
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

/** Shown on learning pages until the candidate has finished the first-time setup. */
function SetUpFirst() {
  return (
    <section className="mx-auto mt-6 flex w-full max-w-[560px] flex-col items-center gap-4 rounded-3xl border border-[#f6e2d6] bg-gradient-to-br from-[#fff1e8] via-[#fffaf6] to-[#fdf2ea] px-6 py-10 text-center shadow-[0_8px_24px_rgba(64,38,25,0.06)] sm:px-10">
      <span className="grid size-14 place-items-center rounded-2xl bg-white text-brand shadow-sm">
        <Settings2 className="size-7" aria-hidden="true" />
      </span>
      <h1 className="font-display text-[24px] font-extrabold leading-tight text-ink sm:text-[28px]">Set up your plan first</h1>
      <p className="max-w-[420px] text-[15px] text-ink-muted">
        Tell us your target role, timeline and companies. It takes about 2 minutes, and then we&rsquo;ll build a plan that
        shows you what to prepare first.
      </p>
      <Link
        href="/dashboard?setup=true"
        className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-[15px] font-bold text-white shadow-[0_8px_18px_rgba(255,108,71,0.35)] transition-transform hover:scale-[1.03]"
      >
        Set up my plan
      </Link>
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
