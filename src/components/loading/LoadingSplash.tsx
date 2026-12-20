"use client";

import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import styles from "./LoadingSplash.module.css";

/** Shows the animated PrepInMinutes logo while the page loads, then fades away. The page itself is already in the DOM. */
export function LoadingSplash() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  // The page is already in the DOM, so once React has started (this effect runs) the content is ready: fade out after a
  // short beat. Never wait for the window "load" event: a slow image or a dev-server request would keep the splash up.
  useEffect(() => {
    const fade = window.setTimeout(() => setLeaving(true), 450);
    const remove = window.setTimeout(() => setGone(true), 450 + 600); // does not rely on transitionend
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(remove);
    };
  }, []);

  if (gone) return null;
  return (
    <div
      className={`${styles.splash} ${leaving ? styles.leaving : ""}`}
      role="status"
      aria-label="Loading PrepInMinutes"
    >
      <div className={styles.logo}>
        <i className={styles.ring} aria-hidden />
        <BrandMark className="size-16" />
      </div>
      <p className={styles.name}>PrepInMinutes</p>
    </div>
  );
}
