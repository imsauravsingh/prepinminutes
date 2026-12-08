"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { setMotionPolicy, type MotionPolicy } from "./engine";
import { transitions, type TransitionName, type TransitionPreset } from "./presets";

type MotionContext = {
  reduced: boolean;
  speed: number;
  /** Look up a preset by name, honouring overrides passed to the provider. */
  preset(name: TransitionName | TransitionPreset): TransitionPreset;
};

const query = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mq = window.matchMedia(query);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};
const osReduced = () => (typeof window !== "undefined" && window.matchMedia ? window.matchMedia(query).matches : false);

const Ctx = createContext<MotionContext>({
  reduced: false,
  speed: 1,
  preset: (p) => (typeof p === "string" ? transitions[p] : p),
});

/**
 * Optional. Without it PrepMotion follows the OS reduced-motion setting at normal speed.
 * With it a page can force reduced motion, slow everything down (handy when reviewing timing),
 * or swap a preset for its whole subtree.
 */
export function MotionProvider({
  children,
  reduced = "auto",
  speed = 1,
  overrides,
}: {
  children: ReactNode;
  reduced?: MotionPolicy["reduced"];
  speed?: number;
  overrides?: Partial<Record<TransitionName, TransitionPreset>>;
}) {
  const os = useSyncExternalStore(subscribe, osReduced, () => false);
  useEffect(() => {
    setMotionPolicy({ reduced, speed });
    return () => setMotionPolicy({ reduced: "auto", speed: 1 });
  }, [reduced, speed]);

  const value = useMemo<MotionContext>(
    () => ({
      reduced: reduced === "auto" ? os : reduced === "reduce",
      speed,
      preset: (p) => (typeof p === "string" ? (overrides?.[p] ?? transitions[p]) : p),
    }),
    [os, reduced, speed, overrides],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useMotion = () => useContext(Ctx);
