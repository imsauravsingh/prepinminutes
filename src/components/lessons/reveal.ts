"use client";

import { useState } from "react";

/**
 * What the reader has opened inside a step (rows, cards, tabs, frames), oldest first. The player passes this in so its
 * Back and Next walk through the same things the reader can tap; without it a component keeps its own.
 */
export interface Reveal {
  opened: string[];
  setOpened: (ids: string[]) => void;
}

export function useReveal(reveal: Reveal | undefined, initial: string[]): Reveal {
  const [opened, setOpened] = useState(initial);
  return reveal ?? { opened, setOpened };
}

/** Ids of the first `n` points of a list that is read in order. */
export const firstIds = (n: number) => Array.from({ length: n }, (_, i) => String(i));

/** For things read in order (tabs, frames, chapters): where the reader is (-1 = nothing yet) and how to move. */
export function usePosition(reveal: Reveal | undefined, initial = 0): [number, (index: number) => void] {
  const [own, setOwn] = useState(initial);
  if (!reveal) return [own, setOwn];
  return [reveal.opened.length - 1, (index) => reveal.setOpened(firstIds(index + 1))];
}
