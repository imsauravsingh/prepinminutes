import type { SimSpec } from "./types";

/** Returns a list of problems; empty means the spec is safe to render. */
export function validateSim(s: SimSpec): string[] {
  const e: string[] = [];
  if (!s || s.v !== 1) return ["unsupported spec version"];
  if (!s.title) e.push("title is required");
  if (s.kind === "trace") {
    if (!s.vars.length) e.push("trace needs vars");
    if (!s.frames.length) e.push("trace needs frames");
    const ids = new Set(s.vars.map((v) => v.id));
    s.frames.forEach((f, i) => {
      for (const k of Object.keys(f.vars)) if (!ids.has(k)) e.push(`frame ${i + 1}: unknown var "${k}"`);
      if (f.hot && !ids.has(f.hot)) e.push(`frame ${i + 1}: unknown hot var "${f.hot}"`);
      if (f.tapeHot !== undefined && (!f.tape || f.tapeHot >= f.tape.length)) e.push(`frame ${i + 1}: tapeHot out of range`);
    });
  } else if (s.kind === "live") {
    const ids = new Set(s.nodes.map((n) => n.id));
    const paths = new Set(s.paths.map((p) => p.id));
    if (s.nodes.length < 2) e.push("live needs at least 2 nodes");
    s.paths.forEach((p) => {
      if (p.hops.length < 2) e.push(`path "${p.id}" needs 2+ hops`);
      p.hops.forEach((h) => !ids.has(h) && e.push(`path "${p.id}": unknown node "${h}"`));
      if (p.weight < 0 || p.ms <= 0) e.push(`path "${p.id}": bad weight or ms`);
    });
    s.counters.forEach((c) => {
      if (typeof c.value !== "object") return;
      for (const id of ([] as string[]).concat(c.value.path))
        if (!paths.has(id)) e.push(`counter "${c.label}": unknown path "${id}"`);
    });
    s.switches?.forEach((w) => {
      Object.keys({ ...w.weights, ...w.ms }).forEach((k) => !paths.has(k) && e.push(`switch "${w.id}": unknown path "${k}"`));
      w.down?.forEach((d) => !ids.has(d) && e.push(`switch "${w.id}": unknown node "${d}"`));
    });
  } else e.push("unknown kind");
  return e;
}
