"use client";

import { useEffect, useState } from "react";
import styles from "./LaunchRibbon.module.css";

// Launch moment: Sunday 20 December 2026, 12:00 PM IST.
const LAUNCH_AT = new Date("2026-12-20T12:00:00+05:30").getTime();

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    d: Math.floor(s / 86400),
    h: Math.floor((s % 86400) / 3600),
    m: Math.floor((s % 3600) / 60),
    s: s % 60,
  };
}

export function LaunchRibbon() {
  // null until mounted, so server and first client render match (nothing shown).
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(LAUNCH_AT - Date.now());
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  const visible = left !== null && left > 0;

  useEffect(() => {
    if (!visible) return;
    document.body.classList.add("has-launch-ribbon");
    return () => document.body.classList.remove("has-launch-ribbon");
  }, [visible]);

  if (!visible) return null;
  const t = parts(left);
  const cells: [number, string][] = [
    [t.d, "Days"],
    [t.h, "Hrs"],
    [t.m, "Min"],
    [t.s, "Sec"],
  ];

  return (
    <div className={styles.ribbon} role="timer" aria-label="Time left until PrepInMinutes launches">
      <span className={styles.label}>
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.full}>Launching Sunday, 20 Dec · 12:00 PM IST</span>
        <span className={styles.short}>Launch in</span>
      </span>
      <span className={styles.cells}>
        {cells.map(([v, l]) => (
          <span key={l} className={styles.cell}>
            <b>{String(v).padStart(2, "0")}</b>
            <i>{l}</i>
          </span>
        ))}
      </span>
    </div>
  );
}
