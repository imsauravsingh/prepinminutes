"use client";

import { useEffect, useState } from "react";
import { BrandMark } from "@/components/BrandMark";
import styles from "./LoadingSplash.module.css";

/** Shows the animated PrepInMinutes logo while the page loads, then fades away. The page itself is already in the DOM. */
export function LoadingSplash() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const hide = () => window.setTimeout(() => setLeaving(true), 500);
    let timer: number | undefined;
    if (document.readyState === "complete") timer = hide();
    else {
      const onLoad = () => (timer = hide());
      window.addEventListener("load", onLoad, { once: true });
      return () => window.removeEventListener("load", onLoad);
    }
    return () => window.clearTimeout(timer);
  }, []);

  if (gone) return null;
  return (
    <div
      className={`${styles.splash} ${leaving ? styles.leaving : ""}`}
      role="status"
      aria-label="Loading PrepInMinutes"
      onTransitionEnd={() => leaving && setGone(true)}
    >
      <div className={styles.logo}>
        <i className={styles.ring} aria-hidden />
        <BrandMark className="size-16" />
      </div>
      <p className={styles.name}>PrepInMinutes</p>
    </div>
  );
}
