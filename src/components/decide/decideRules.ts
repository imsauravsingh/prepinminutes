/* PIM Decide: pure helpers (no React), so a node check can run them. */
import type { Beat, Phase, Story } from "./types";

export type IconName = "file" | "fanout" | "ratio" | "lock" | "clock" | "server";

export type DecideCase = {
  id: string;
  /** tab and phone heading */
  incident: string;
  icon: IconName;
  /** the tempting answer, shown in red in the figures strip */
  tempting: string;
  /** the better answer, shown in green */
  better: string;
  /** one rule to remember */
  verdict: string;
  /** names drawn in the picture; default Edge, Origin, Shield */
  labels?: { edge?: string; origin?: string; shield?: string };
  /** side-panel sentence for each phase: problem, why, fix */
  steps: [string, string, string];
  story: Story;
};

export const PHASE_ORDER: Phase[] = ["problem", "why", "fix"];
export const PHASE_LABEL: Record<Phase, string> = { problem: "The problem", why: "Why it happens", fix: "The fix" };

/** One continuous story: the problem, why it happens, then the fix. */
export function fullStory(s: Story): { beat: Beat; phase: Phase }[] {
  return PHASE_ORDER.flatMap((phase) => s[phase].map((beat) => ({ beat, phase })));
}

/** The lesson step's Back/Next points: incident by incident, phase by phase (3 per incident). */
export function decideMoments(cases: DecideCase[]): { label: string; text: string }[] {
  return cases.flatMap((c) => PHASE_ORDER.map((p, i) => ({ label: `${c.incident}: ${PHASE_LABEL[p]}`, text: c.steps[i] })));
}

/** Plain-words problems with a Decide spec, empty when it is fine. */
export function validateDecide(cases: DecideCase[]): string[] {
  const bad: string[] = [];
  for (const c of cases) {
    for (const p of PHASE_ORDER) {
      const beats = c.story[p];
      if (!beats.length) bad.push(`${c.id}: no beats in ${p}`);
      beats.forEach((b, n) => {
        const at = `${c.id}/${p}/${n + 1}`;
        if (b.cap.length > 220) bad.push(`${at}: caption longer than 220 characters`);
        if (!b.pops.length || b.pops.length > 3) bad.push(`${at}: use 1 to 3 edges`);
        if (b.pops.some((x) => x.chips.length > 5)) bad.push(`${at}: at most 5 chips in an edge`);
        if (b.users.length < 1 || b.users.length > 3) bad.push(`${at}: use 1 to 3 users`);
        for (const m of b.marks ?? []) {
          if (m.text && m.text.length > 34) bad.push(`${at}: mark label "${m.text}" is longer than 34 characters`);
          if (m.on === "chip") {
            const last = m.j ?? m.i ?? 0;
            if ((m.i ?? 0) >= (b.pops[0]?.chips.length ?? 0) || last >= (b.pops[0]?.chips.length ?? 0)) bad.push(`${at}: mark points at a chip that is not there`);
          }
          if (m.on === "pop" && (m.i ?? 0) >= b.pops.length) bad.push(`${at}: mark points at an edge that is not there`);
          if (m.on === "user" && (m.i ?? 0) >= b.users.length) bad.push(`${at}: mark points at a user that is not there`);
          if (m.on === "shield" && !b.shield) bad.push(`${at}: mark points at a shield that is not drawn`);
          if (m.on === "badge" && !b.badge) bad.push(`${at}: mark points at a badge that is not set`);
        }
      });
    }
    if (c.tempting.length > 70 || c.better.length > 70) bad.push(`${c.id}: tempting and better should be short`);
  }
  return bad;
}
