"use client";

import { useEffect, useState, type ReactNode } from "react";
import { BrandMark } from "@/components/BrandMark";
import styles from "./LaunchGate.module.css";

// Launch moment: Sunday 20 December 2026, 12:00 PM IST.
const LAUNCH_AT = new Date("2026-12-20T12:00:00+05:30").getTime();
// Where the progress bar starts (when the countdown was added).
const START_AT = new Date("2026-12-18T00:00:00+05:30").getTime();
// On by default. NEXT_PUBLIC_LAUNCH_COUNTDOWN="false" turns it off (needs a rebuild).
const ENABLED = process.env.NEXT_PUBLIC_LAUNCH_COUNTDOWN !== "false";
const BYPASS_KEY = "pim-launch-preview";

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    { v: Math.floor(s / 86400), l: "Days" },
    { v: Math.floor((s % 86400) / 3600), l: "Hours" },
    { v: Math.floor((s % 3600) / 60), l: "Minutes" },
    { v: s % 60, l: "Seconds" },
  ];
}

/**
 * While the launch countdown runs, this shows ONLY the countdown: no menu, no links, no app. When the time is up
 * (or the flag is off, or a tester opened any URL with ?preview=1) it renders the real site, and never shows again.
 */
export function LaunchGate({ children }: { children: ReactNode }) {
  const [left, setLeft] = useState<number | null>(null);
  const [bypass, setBypass] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("preview");
    try {
      if (q === "1") localStorage.setItem(BYPASS_KEY, "1");
      if (q === "0") localStorage.removeItem(BYPASS_KEY);
      setBypass(localStorage.getItem(BYPASS_KEY) === "1");
    } catch {
      setBypass(q === "1");
    }
    setReady(true);
    const tick = () => setLeft(LAUNCH_AT - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const live = !ENABLED || bypass || (left !== null && left <= 0);
  if (live && ready) return <>{children}</>;

  // Before the first client check we show the bare backdrop, so the site never flashes.
  if (!ready || left === null) return <div className={styles.stage} />;

  const total = LAUNCH_AT - START_AT;
  const pct = Math.min(100, Math.max(0, ((total - left) / total) * 100));
  const t = parts(left);
  const sec = t[3].v;

  return (
    <main className={styles.stage} role="timer" aria-label="Time left until PrepInMinutes goes live">
      <div className={styles.rings} aria-hidden="true">
        <i /><i /><i />
      </div>
      <div className={styles.stars} aria-hidden="true" />
      <div className={styles.content}>
        <div className={styles.brand}>
          <BrandMark className="size-10" />
          <span>PrepInMinutes</span>
        </div>
        <p className={styles.kicker}>
          <span className={styles.dot} aria-hidden="true" /> Lift-off in
        </p>
        <div className={styles.digits}>
          {t.map((c, i) => (
            <div key={c.l} className={styles.tile}>
              <span key={c.v} className={styles.num}>
                {String(c.v).padStart(2, "0")}
              </span>
              <span className={styles.unit}>{c.l}</span>
              {i === 3 && (
                <svg className={styles.sweep} viewBox="0 0 100 100" aria-hidden="true">
                  <circle cx="50" cy="50" r="46" pathLength="60" strokeDasharray="60" strokeDashoffset={60 - sec - 1} />
                </svg>
              )}
            </div>
          ))}
        </div>
        <p className={styles.when}>
          We go live <b>Sunday, 20 December · 12:00 PM IST</b>
        </p>
        <div className={styles.track} aria-hidden="true">
          <div className={styles.fill} style={{ width: `${pct}%` }}>
            <span className={styles.rocket}>🚀</span>
          </div>
        </div>
        <p className={styles.note}>The countdown disappears on its own when we are live.</p>
      </div>
    </main>
  );
}
