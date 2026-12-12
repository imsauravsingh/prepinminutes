"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { AccountMenu, PREP_NAV } from "@/components/dashboard/room/StudyRoom";
import styles from "@/components/dashboard/room/StudyRoom.module.css";
import { AreaNavMobile } from "@/components/prepare/AreaNavMobile";
import { ContextRail, type RailArea } from "@/components/nav/ContextRail";
import { useAreaDetail } from "@/hooks/useAreaDetail";
import { HIERARCHY_CACHE_PREFIX } from "@/hooks/useCurriculum";
import { backendApi } from "@/lib/api-client";

/**
 * App chrome for every page except the dashboard, the home page and the area pages:
 * - desktop (1024px and up): the left rail (ContextRail): main menu, then the area's own
 *   navigation while learning a topic (Overview + sections/categories + topics), and the
 *   profile at the bottom. It opens on hover over the page and can be pinned.
 *   The area comes from ?domain=, or is looked up from ?topic= when the link doesn't say;
 * - below 1024px: the top bar (logo, main menu, signed-in user), and the area's
 *   navigation opens from a menu button before the logo;
 * - phones: the bottom tab bar.
 *
 * Pages render it as the first child of their row (`<Sidebar /><main>…`).
 * globals.css offsets the sibling content for the top bar and the phone tab bar.
 */
export function Sidebar() {
  return (
    <Suspense fallback={<Chrome />}>
      <ChromeForPage />
    </Suspense>
  );
}

/** Top bar, the topic rail on the left (1024px and up, area pages only) and phone tab bar. */
function Chrome({ menu, area }: { menu?: ReactNode; area?: RailArea }) {
  const pathname = usePathname() ?? "";
  // Same as My Plan: at the top only the menus show; the bar's glass card appears once the page scrolls,
  // and the bar stays at the top of the screen.
  const [scrolled, setScrolled] = useState(false);
  // Practice sessions: the bar stays where it is at the top and scrolls away with the page.
  const inSession = pathname.startsWith("/practice/session");
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={`${styles.dockWrap} ${styles.dockWrapFixed}`} style={inSession ? { position: "absolute" } : undefined}>
        <div className={`${styles.dock} ${scrolled && !inSession ? "" : styles.dockBare}`}>
          <div className="flex min-w-0 items-center gap-2">
            {menu}
            <Link href="/" className={styles.brand} aria-label="PrepInMinutes home">
              <BrandMark className="size-8" />
              <span className={styles.brandName}>PrepInMinutes</span>
            </Link>
          </div>
          <nav aria-label="Main menu" className={styles.nav}>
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
          <AccountMenu phase="prepare" showDashboardLink />
        </div>
      </header>

      {/* Desktop: the left rail holds the main menu, the area's menu (while learning a topic) and the profile. */}
      <aside data-app-rail="" className="shrink-0 self-stretch">
        {area && <ContextRail area={area} />}
      </aside>

      <nav aria-label="Main menu" className={styles.tabbar}>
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
    </>
  );
}

/** Practice workspace path → area, used only when neither the link nor the topic tells us. */
const WORKSPACE_AREA: Record<string, string> = {
  "system-design": "system-design",
  cloud: "cloud-devops",
  behavioral: "behavioral-leadership",
  behavioural: "behavioral-leadership",
  coding: "dsa",
};

/** Area whose cached curriculum contains this topic (instant, no request). */
function areaFromCache(topic: string): string | null {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key?.startsWith(HIERARCHY_CACHE_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (raw && raw.includes(`"slug":"${topic}"`)) return key.slice(HIERARCHY_CACHE_PREFIX.length);
    }
  } catch {}
  return null;
}

/** Chrome for the current page; on a practice session page, with the topic's area navigation. */
function ChromeForPage() {
  const pathname = usePathname() ?? "";
  const params = useSearchParams();
  const onSession = pathname.startsWith("/practice/session");
  const fromLink = onSession ? (params.get("domain") ?? "").trim().toLowerCase() : "";
  const topic = onSession ? (params.get("topic") ?? "").trim().toLowerCase() : "";
  const workspace = pathname.split("/")[3] ?? "";

  // Link without ?domain=: find the topic's area (cached curriculum, then the topic API,
  // then the workspace type as a last resort).
  const [lookedUp, setLookedUp] = useState<{ key: string; area: string } | null>(null);
  const lookupKey = `${workspace}|${topic}`;
  useEffect(() => {
    if (!onSession || fromLink || (!topic && !WORKSPACE_AREA[workspace])) return;
    let alive = true;
    const fallback = WORKSPACE_AREA[workspace] ?? "";
    Promise.resolve(topic ? areaFromCache(topic) : null)
      .then(async (cached) => {
        if (cached) return cached;
        if (!topic) return fallback;
        try {
          const res = await backendApi.getCurriculumTopicDetail(topic);
          return res?.domain?.slug || fallback;
        } catch {
          return fallback;
        }
      })
      .then((area) => alive && area && setLookedUp({ key: lookupKey, area }));
    return () => {
      alive = false;
    };
  }, [onSession, fromLink, topic, workspace, lookupKey]);

  const domain = fromLink || (lookedUp?.key === lookupKey ? lookedUp.area : "");
  if (!domain) return <Chrome />;
  return <TopicChrome domain={domain} topic={topic} />;
}

function TopicChrome({ domain, topic }: { domain: string; topic: string }) {
  const router = useRouter();
  const { detail } = useAreaDetail(domain);
  if (!detail) return <Chrome />;
  const nav = {
    detail,
    currentTopic: topic,
    overviewHref: `/prepare/${domain}`,
    onPickCategory: (cat: string) => router.push(`/prepare/${domain}#cat-${cat}`),
  };
  return (
    <Chrome
      // Below 1024px there is no rail, so the menu button before the logo opens the area menu instead.
      menu={<AreaNavMobile {...nav} compact className="lg:hidden" />}
      area={nav}
    />
  );
}
