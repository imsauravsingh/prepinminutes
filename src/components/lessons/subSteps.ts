import { orderedPage } from "@/components/database/orderedPage";
import type { DatabaseLesson } from "@/components/database/types";
import { firstIds } from "./reveal";
import type { LessonStep } from "./types";

/**
 * Sub-steps: the things a reader can tap through inside one step. The panel's Back and Next walk through them before
 * moving to another step.
 */
export interface SubPoint {
  id: string;
  label: string;
  /** Short "name: value" lines, e.g. the cells of a table row. */
  facts?: [string, string][];
  /** The explanation shown for this point. */
  detail?: string;
  /** `detail` is simple HTML. */
  html?: boolean;
  /** A query or command, shown in a code block under the explanation, headed `codeLabel`. */
  code?: string;
  codeLabel?: string;
}

export interface SubSteps {
  points: SubPoint[];
  /** Ids already open when the step is first shown. */
  initial: string[];
}

/** Points read in order, with ids "0", "1", … */
function inOrder(list: Omit<SubPoint, "id">[], open: number): SubSteps {
  return { points: list.map((point, i) => ({ ...point, id: String(i) })), initial: firstIds(open) };
}

function databasePoints(db: DatabaseLesson): Omit<SubPoint, "id">[] {
  const scenarios = [...(db.page ? [orderedPage(db.page, false, 0)] : []), ...(db.scenarios ?? [])];
  const query = db.plain?.query;
  if (query !== undefined) {
    // Database-type scenes: the section name, then the note and explanation, then the query that goes with this frame.
    const stages = db.plain?.stages ?? [];
    return scenarios.flatMap((s) =>
      s.frames.map((f, i) => ({
        label: f.label,
        facts: stages.length < 2 ? undefined : ([["Section", (stages.filter((st) => st.from <= i).at(-1)?.label ?? "").replace(/^\d+\s*·\s*/, "")]] as [string, string][]),
        detail: [f.note, f.explain].filter(Boolean).join("\n\n").split("\n\n").map((t) => `<p>${t}</p>`).join(""),
        html: true,
        ...(f.sql && query ? { code: f.sql, codeLabel: query } : {}),
      })),
    );
  }
  return scenarios.flatMap((s) => s.frames.map((f) => ({ label: f.label, facts: [["Scenario", s.title]], detail: f.note })));
}

function simPoints(sim: AnySim): Omit<SubPoint, "id">[] {
  if (sim.kind === "database") return databasePoints(sim);
  if (sim.kind === "trace") return sim.frames.map((f, i) => ({ label: `${sim.title} · ${i + 1}`, detail: f.note, html: true }));
  return [{ label: sim.title }];
}

type AnySim = NonNullable<LessonStep["simChapters"]>[number]["sim"];

/** How many positions a simulation takes in a walkthrough. */
export const frameCount = (sim: AnySim) => simPoints(sim).length;

function boardSteps(board: NonNullable<LessonStep["board"]>): SubSteps | null {
  if (board.mode === "columns" && board.compare?.reveal) {
    const { rows, notes } = board.compare;
    const byCol = board.columns.map((col) => board.cards.filter((c) => c.col === col.id));
    const total = Math.max(rows?.length ?? 0, ...byCol.map((list) => list.length));
    // a table always shows its first row
    return inOrder(
      Array.from({ length: total }, (_, r) => ({
        label: rows?.[r] ?? byCol[0][r]?.text ?? `Point ${r + 1}`,
        facts: board.columns.flatMap((col, i): [string, string][] => (byCol[i][r] ? [[col.label, byCol[i][r].text]] : [])),
        detail: notes?.[r],
        html: true,
      })),
      1,
    );
  }
  if (board.mode === "flip") {
    return { points: board.cards.map((c) => ({ id: c.id, label: c.text, detail: c.back })), initial: [] };
  }
  if (board.mode === "sort") {
    return {
      points: board.cards.map((c) => ({
        id: c.id,
        label: c.text,
        facts: [["Answer", board.columns.find((col) => col.id === c.col)?.label ?? ""]],
        detail: c.why,
      })),
      initial: [],
    };
  }
  if (board.mode === "pick") {
    const start = board.start === null ? -1 : board.options.findIndex((o) => o.id === (board.start ?? board.options[0].id));
    return inOrder(
      board.options.map((o) => ({ label: o.label, facts: o.rows.map(([k, v]): [string, string] => [k, v]), detail: o.verdict })),
      start + 1,
    );
  }
  if (board.mode === "brief") {
    return {
      points: board.cards.map((c) => ({ id: c.id, label: c.topic, facts: [["Ask", c.ask]], detail: c.answer })),
      initial: [],
    };
  }
  return null;
}

function contentSteps(step: LessonStep): SubSteps | null {
  if (step.overview?.drill) return inOrder(databasePoints(step.overview.drill), 1);
  if (step.board) return boardSteps(step.board);
  if (step.simChapters) {
    const points = step.simChapters.flatMap((c) => simPoints(c.sim).map((p) => ({ ...p, label: `${c.label}: ${p.label}` })));
    return inOrder(points, 1);
  }
  if (step.explain) {
    return inOrder(
      step.explain.map((c) => ({ label: c.label, detail: c.question })),
      1,
    );
  }
  if (step.compare) {
    if ("promoteCompare" in step && step.promoteCompare) {
      return inOrder(
        step.compare.cases.map((c) => ({
          label: `${c.title}`,
          detail:
            `<span class="rp-pill" data-tone="ok">${c.bestFit}</span>` +
            `<div class="rp-flow"><code>${c.signal}</code><span aria-hidden="true">→</span><code class="rp-out-ok">${c.bestFit}</code></div>` +
            `<div class="rp-card" data-kind="what"><small>Scenario</small>${c.situation}</div>` +
            `<div class="rp-card" data-kind="good"><small>Why it fits</small>${c.rationale}</div>` +
            `<div class="rp-card" data-kind="tip"><small>Reconsider when</small>${c.reconsider}</div>`,
          html: true,
        })),
        1,
      );
    }
    return inOrder(
      step.compare.cases.map((c) => ({
        label: c.title,
        facts: [
          ["Signal", c.signal],
          ["Best fit", c.bestFit],
        ],
        detail: c.rationale,
      })),
      1,
    );
  }
  if (step.database) return inOrder(databasePoints(step.database), 1);
  if (step.scene)
    return inOrder(
      step.scene.moments.map((m) => ({ label: m.label, detail: m.text, ...("html" in m && m.html ? { html: true } : {}) })),
      1,
    );
  if (step.sim?.kind === "trace") return inOrder(simPoints(step.sim), 1);
  if (step.focus) {
    return inOrder(
      step.focus.map((f) => ({ label: f.title ?? f.label, detail: f.text, ...(f.html ? { html: true } : {}) })),
      1,
    );
  }
  return null;
}

/** The tappable points of a step, or null when there is nothing to walk through. */
export function subStepsOf(step: LessonStep | undefined): SubSteps | null {
  if (!step) return null;
  const found = contentSteps(step);
  if (!found || found.points.length < 2) return null;
  // With message diagrams the content sits behind a second tab: the first Next opens it.
  return step.exchanges ? { ...found, initial: [] } : found;
}
