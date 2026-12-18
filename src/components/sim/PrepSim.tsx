"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import { prefersReduced } from "@/components/motion";
import { usePosition, type Reveal } from "@/components/lessons/reveal";
import type { LiveSim, SimSpec, SimTone, TraceSim } from "./types";
import { validateSim } from "./validate";
import styles from "./PrepSim.module.css";

/**
 * PrepSim: state that changes over time, drawn inside the lesson stage.
 * Same look as PrepFlow (cream stage, ink borders, amber highlight, 3D blocks).
 * Pauses with the lesson's Pause button, when scrolled off-screen, and honours reduced motion.
 */
export function PrepSim({
  sim,
  paused,
  playbackSpeed,
  control,
}: {
  sim: SimSpec;
  paused: boolean;
  playbackSpeed?: number;
  /** Lets the lesson's Back and Next move through a trace's frames. */
  control?: Reveal;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [localSpeed, setSpeed] = useState(1);
  const speed = playbackSpeed ?? localSpeed;
  const [reduced, setReduced] = useState(false);
  const errors = useMemo(() => validateSim(sim), [sim]);

  useEffect(() => setReduced(prefersReduced()), []);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const running = !paused && visible;
  return (
    <div ref={ref} className={styles.sim} role="group" aria-label={sim.title}>
      <div className={styles.head} style={playbackSpeed === undefined ? undefined : { paddingRight: 0 }}>
        <b>{sim.title}</b>
        {playbackSpeed === undefined && <div className={styles.speed} role="radiogroup" aria-label="Speed">
          {[0.5, 1, 2].map((v) => (
            <button key={v} type="button" role="radio" aria-checked={speed === v} onClick={() => setSpeed(v)}>
              {v}×
            </button>
          ))}
        </div>}
      </div>
      {errors.length ? (
        <div className={styles.err}>This simulation can&apos;t be shown: {errors.join("; ")}</div>
      ) : sim.kind === "trace" ? (
        <Trace sim={sim} running={running && !reduced} speed={speed} control={control} />
      ) : (
        <Live sim={sim} running={running} speed={speed} reduced={reduced} />
      )}
    </div>
  );
}

/* ---------- trace: one value changing frame by frame ---------- */

function Trace({ sim, running, speed, control }: { sim: TraceSim; running: boolean; speed: number; control?: Reveal }) {
  const [position, setI] = usePosition(control);
  const last = sim.frames.length - 1;
  const i = Math.min(last, Math.max(0, position));
  const f = sim.frames[i];
  useEffect(() => {
    if (!running || i >= last) return;
    const id = window.setTimeout(() => setI(Math.min(last, i + 1)), ((sim.pace ?? 2.6) * 1000) / speed);
    return () => window.clearTimeout(id);
  }, [running, i, last, speed, sim.pace]);

  return (
    <div className={styles.trace}>
      <div className={styles.vars}>
        {sim.vars.map((v) => (
          <div key={v.id} className={`${styles.var} ${v.text ? styles.varText : ""} ${f.hot === v.id ? styles.hot : ""}`}>
            <small>{v.label}</small>
            <b key={`${i}-${f.vars[v.id]}`}>{f.vars[v.id] ?? "—"}</b>
          </div>
        ))}
      </div>
      {f.tape && (
        <div className={styles.tapeWrap}>
          {sim.tapeLabel && <small>{sim.tapeLabel}</small>}
          <div className={`${styles.tape} ${sim.tapeWide ? styles.tapeWide : ""}`}>
            {f.tape.map((c, k) => (
              <span key={k} className={`${c ? styles.filled : ""} ${k === f.tapeHot ? styles.hot : ""}`}>
                {c || "·"}
              </span>
            ))}
          </div>
        </div>
      )}
      <p key={i} className={`${styles.note} ${f.tone ? styles[f.tone] : ""}`} dangerouslySetInnerHTML={{ __html: f.note }} />
      <div className={styles.frameNav}>
        {!control && (
          <button type="button" onClick={() => setI(Math.max(0, i - 1))} disabled={i === 0} aria-label="Previous frame">
            <ChevronLeft size={14} />
          </button>
        )}
        <span>
          {i + 1} / {sim.frames.length}
        </span>
        {i < last ? (
          !control && (
            <button type="button" onClick={() => setI(i + 1)} aria-label="Next frame">
              <ChevronRight size={14} />
            </button>
          )
        ) : (
          <button type="button" onClick={() => setI(0)} aria-label="Play again">
            <RotateCcw size={13} />
            Again
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------- live: requests through a few parts, with counters ---------- */

const TOP: Record<string, [string, string]> = {
  client: ["#dfebf9", "#a9c5e8"],
  server: ["#dfebf9", "#a9c5e8"],
  lb: ["#fee6cc", "#f3b47f"],
  cdn: ["#e2f2d7", "#b3d79f"],
  dns: ["#fff3d6", "#f6cd82"],
  db: ["#f2eaf9", "#cbbae6"],
  cache: ["#fde9ef", "#eab0c1"],
  down: ["#ebe8e3", "#bfb9b1"],
};
const DOT: Record<SimTone | "base", string> = { base: "#efa45f", good: "#76c070", warn: "#e6bf4f", bad: "#dd4f44" };

interface Dot {
  id: number;
  path: string;
  hops: string[];
  born: number;
  dur: number;
  ms: number;
}

/** Small seeded random so every replay shows the same traffic. */
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function Live({ sim, running, speed, reduced }: { sim: LiveSim; running: boolean; speed: number; reduced: boolean }) {
  const [on, setOn] = useState<string | null>(null);
  const sw = sim.switches?.find((s) => s.id === on);
  const paths = useMemo(
    () => sim.paths.map((p) => ({ ...p, weight: sw?.weights?.[p.id] ?? p.weight, ms: sw?.ms?.[p.id] ?? p.ms })),
    [sim.paths, sw],
  );
  const down = new Set(sw?.down ?? []);
  const track = useRef<HTMLDivElement>(null);
  const [xs, setXs] = useState<Record<string, number>>({});
  const [view, setView] = useState<{ dots: Dot[]; clock: number }>({ dots: [], clock: 0 });
  const dotsRef = useRef<Dot[]>([]);
  const clockRef = useRef(0);
  // kept across pause/speed changes: restarting it would reuse the keys of dots still on screen
  const seqRef = useRef(0);
  const [tally, setTally] = useState({ total: 0, ms: 0, by: {} as Record<string, number> });

  useLayoutEffect(() => {
    const el = track.current;
    if (!el) return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      const next: Record<string, number> = {};
      el.querySelectorAll<HTMLElement>("[data-node]").forEach((n) => {
        const r = n.getBoundingClientRect();
        next[n.dataset.node!] = ((r.left + r.width / 2 - box.left) / box.width) * 100;
      });
      setXs(next);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [sim.nodes]);

  // a new switch starts the counters again so its effect is easy to see
  useEffect(() => {
    dotsRef.current = [];
    setView((v) => ({ dots: [], clock: v.clock }));
    setTally({ total: 0, ms: 0, by: {} });
  }, [on]);

  useEffect(() => {
    if (!running) return;
    const rand = rng(7 + (on ? on.length * 13 : 0));
    const sum = paths.reduce((a, p) => a + p.weight, 0) || 1;
    let raf = 0;
    let last = performance.now();
    let clock = clockRef.current;
    let carry = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      clock += dt;
      carry += dt * (sim.rate ?? 2.2);
      const born: Dot[] = [];
      while (carry >= 1) {
        carry -= 1;
        let r = rand() * sum;
        const p = paths.find((x) => (r -= x.weight) < 0) ?? paths[0];
        if (p.weight <= 0) continue;
        const legs = p.hops.length - 1;
        born.push({ id: ++seqRef.current, path: p.id, hops: p.hops, born: clock, dur: Math.min(5, 0.55 * legs * 2 + p.ms / 60), ms: p.ms });
      }
      const keep: Dot[] = [];
      const done: Dot[] = [];
      for (const d of dotsRef.current) (clock - d.born >= d.dur ? done : keep).push(d);
      dotsRef.current = [...keep, ...born];
      clockRef.current = clock;
      setView({ dots: dotsRef.current, clock });
      if (done.length)
        setTally((t) => {
          const by = { ...t.by };
          let ms = t.ms;
          for (const d of done) {
            by[d.path] = (by[d.path] ?? 0) + 1;
            ms += d.ms;
          }
          return { total: t.total + done.length, ms, by };
        });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running, speed, paths, sim.rate, on]);

  const value = (c: LiveSim["counters"][number]): [string, number] => {
    if (c.value === "total") return [tally.total.toLocaleString(), tally.total];
    if (c.value === "avg") {
      const v = tally.total ? tally.ms / tally.total : 0;
      return [tally.total ? `${v.toFixed(v < 10 ? 1 : 0)} ms` : "—", v];
    }
    const n = ([] as string[]).concat(c.value.path).reduce((a, id) => a + (tally.by[id] ?? 0), 0);
    if (c.value.as === "count") return [n.toLocaleString(), n];
    const pct = tally.total ? (n / tally.total) * 100 : 0;
    return [tally.total ? `${Math.round(pct)}%` : "—", pct];
  };

  return (
    <div className={styles.live}>
      <div className={styles.counters}>
        {sim.counters.map((c, k) => {
          const [text, n] = value(c);
          const tone = c.warnAbove === undefined || !tally.total ? "" : n > c.warnAbove ? styles.bad : styles.good;
          return (
            <div key={k} className={`${styles.counter} ${tone}`}>
              <small>{c.label}</small>
              <b>{text}</b>
            </div>
          );
        })}
      </div>
      <div className={styles.track} ref={track}>
        <div className={styles.wire} aria-hidden />
        {sim.nodes.map((n) => {
          const [top, side] = TOP[down.has(n.id) ? "down" : (n.color ?? "server")] ?? TOP.server;
          return (
            <div
              key={n.id}
              data-node={n.id}
              className={`${styles.block} ${down.has(n.id) ? styles.down : ""}`}
              style={{ "--top": top, "--side": side } as CSSProperties}
            >
              <b>{n.label}</b>
              {n.sub && <small>{n.sub}</small>}
              {down.has(n.id) && <i aria-label="down">✕</i>}
            </div>
          );
        })}
        {!reduced &&
          view.dots.map((d) => {
            const age = view.clock - d.born;
            const route = [...d.hops, ...d.hops.slice(0, -1).reverse()];
            const legs = route.length - 1;
            const p = Math.min(0.999, age / d.dur) * legs;
            const k = Math.floor(p);
            const a = xs[route[k]] ?? 0;
            const b = xs[route[k + 1]] ?? a;
            const back = k >= d.hops.length - 1;
            const tone = paths.find((x) => x.id === d.path)?.tone;
            return (
              <span
                key={d.id}
                className={styles.dot}
                style={{ left: `${a + (b - a) * (p - k)}%`, top: back ? "64%" : "36%", background: DOT[tone ?? "base"] }}
              />
            );
          })}
      </div>
      <div className={styles.legend}>
        {paths
          .filter((p) => p.weight > 0)
          .map((p) => (
            <span key={p.id}>
              <i style={{ background: DOT[p.tone ?? "base"] }} />
              {p.label} · {p.ms} ms
            </span>
          ))}
        {sim.scale && <em>{sim.scale} · illustrative simulation</em>}
      </div>
      {sim.switches && (
        <div className={styles.switches}>
          {sim.switches.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={on === w.id}
              className={on === w.id ? styles.swOn : ""}
              onClick={() => setOn((cur) => (cur === w.id ? null : w.id))}
              title={w.help}
            >
              <span className={styles.knob} aria-hidden />
              {w.label}
            </button>
          ))}
          <p key={on ?? "none"}>{sw?.note ?? sim.switches[0].help ?? ""}</p>
        </div>
      )}
    </div>
  );
}
