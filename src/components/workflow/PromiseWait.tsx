"use client";

/*
 * PromiseWait: one scene for each promise a system makes, each with its own picture. Availability is a shop door and a
 * downtime clock. Reliability is a receipt with a charge counter. Durability is copies on shelves in three zones.
 * The learner picks what breaks (the most revealing choice is already selected), then plays or steps through the stages.
 */
import { JetBrains_Mono } from "next/font/google";
import { Check, Pause, Play, RotateCcw, Smartphone } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { LinkToPanel } from "./PanelLink";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { After } from "./PrepWorkflow";
import { allowed, CHARGES, copiesAfter, kind, runPromise, span, type Pick, type PromiseWaitSpec } from "./promiseRules";
import frame from "./LiveScene.module.css";
import styles from "./PromiseWait.module.css";

const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["700"], variable: "--font-lesson-mono" });
/** Real seconds each stage stays. */
const STAY = 1.8;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function PromiseWait({ spec, before, after }: { spec: PromiseWaitSpec; before?: () => void; after?: After }) {
  const [pick, setPick] = useState<Pick>(() => Object.fromEntries(spec.choices.map((c) => [c.id, c.start])));
  const run = useMemo(() => runPromise(spec, pick), [spec, pick]);
  const last = run.stages.length - 1;
  const [now, setNow] = useState(0);
  const [playing, setPlaying] = useState(false);
  const at = Math.min(now, last);
  const stage = run.stages[at];
  const done = at === last;

  const start = useCallback(() => {
    setNow(calm() ? 99 : 0);
    setPlaying(!calm());
  }, []);
  // It plays by itself once; with less motion the finished picture is there from the start.
  useEffect(() => {
    const first = requestAnimationFrame(() => setNow(calm() ? 99 : 0)); // opens paused: Next, or Play, moves on
    return () => cancelAnimationFrame(first);
  }, [start]);
  useEffect(() => {
    if (!playing) return;
    if (at >= last) {
      const stop = requestAnimationFrame(() => setPlaying(false));
      return () => cancelAnimationFrame(stop);
    }
    const next = setTimeout(() => setNow(at + 1), STAY * 1000);
    return () => clearTimeout(next);
  }, [playing, at, last]);

  const choose = (id: string, value: string) => {
    setPick((p) => ({ ...p, [id]: value }));
    start();
  };
  const open = (i: number) => {
    setPlaying(false);
    setNow(i);
  };
  const toggle = () => (done && !playing ? start() : setPlaying((p) => !p));
  const back = at > 0 ? () => open(at - 1) : before;
  const forward = () => (!done ? open(at + 1) : after ? after.go() : start());
  const label = !done
    ? `Next: ${spec.say[run.stages[at + 1]].title}`
    : after
      ? `${after.part ? "Next part" : "Next"}: ${after.name}`
      : "Start again";

  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      const on = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || on.closest?.("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") forward();
      else if (e.key === "ArrowLeft") back?.();
      else if (e.key.toLowerCase() === "p") toggle();
    };
    addEventListener("keydown", keys);
    return () => removeEventListener("keydown", keys);
  });

  const said = spec.say[stage];
  const out = spec.out[run.outcome];
  const art =
    spec.topic === "availability" ? (
      <Door pick={pick} stage={stage} />
    ) : spec.topic === "reliability" ? (
      <Receipt pick={pick} stage={stage} />
    ) : (
      <Shelves pick={pick} stage={stage} />
    );

  return (
    <div
      className={`${frame.root} ${mono.variable}`}
      data-bubble-host=""
      // Space presses the focused button here; a lesson page would otherwise use it to pause.
      onKeyDown={(e) => e.key === " " && (e.target as HTMLElement).closest("button") && e.stopPropagation()}
    >
      <div className={frame.main}>
        <div className={frame.card}>
          <LessonBar back={{ onClick: () => back?.(), disabled: !back }} next={{ label, onClick: forward }}>
            <button type="button" title="Play" disabled={playing} onClick={toggle}>
              <Play size={14} />
              <span>Play</span>
            </button>
            <button type="button" title="Pause" disabled={!playing} onClick={toggle}>
              <Pause size={14} />
              <span>Pause</span>
            </button>
            <button type="button" title="Replay from the start" onClick={start}>
              <RotateCcw size={14} />
              <span>Replay</span>
            </button>
          </LessonBar>

          <div className={frame.choices}>
            {spec.choices.map((c) => (
              <fieldset key={c.id} className={frame.choice} disabled={!!c.off && pick[c.off.id] === c.off.is}>
                <legend>{c.label}</legend>
                <div>
                  {c.options.map(([value, name]) => (
                    <button key={value} type="button" aria-pressed={pick[c.id] === value} onClick={() => choose(c.id, value)}>
                      {name}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>

          <ol className={styles.stages} style={{ "--n": run.stages.length } as CSSProperties} aria-label="Stages">
            {run.stages.map((id, i) => (
              <li key={id}>
                <button
                  type="button"
                  aria-current={i === at ? "step" : undefined}
                  data-done={i < at || undefined}
                  onClick={() => open(i)}
                >
                  <small>{i < at ? <Check size={12} aria-hidden /> : i + 1}</small>
                  {spec.say[id].title}
                </button>
              </li>
            ))}
          </ol>

          {art}

          <dl className={`${frame.result} ${styles.strip}`} style={{ "--n": run.facts.length } as CSSProperties} data-ready={done || undefined}>
            {run.facts.map((f) => (
              <div key={f.name} data-tone={done && f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{done ? f.value : "…"}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <aside className={frame.panel} aria-label="What is happening" data-comic-panel="">
        <LinkToPanel over target='[aria-current="step"]' />
        <p className={frame.kicker}>{spec.heading}</p>
        <p className={frame.case}>{run.caseLine}</p>
        <div aria-live="polite">
          <h2>{said.title}</h2>
          <p>{said.text}</p>
        </div>
        {done && (
          <section>
            <h3>{out.title}</h3>
            {out.why.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p>
              <b>What it costs:</b> {out.cost}.
            </p>
          </section>
        )}
        <h3>In real systems</h3>
        <ul>
          {spec.tools.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

/** Availability: a shop door that is open or shut, and a clock that counts the time it was shut. */
function Door({ pick, stage }: { pick: Pick; stage: string }) {
  const standby = pick.servers === "standby";
  const open = ["up", "back", "switch"].includes(stage);
  const clock = standby
    ? { up: "00:00", kill: "00:00", notice: "00:10", switch: "00:30" }[stage]
    : { up: "00:00", kill: "00:00", wait: "30:00", back: "30:00" }[stage];
  const running = ["kill", "wait", "notice"].includes(stage);
  const main = { up: "Running", kill: "Killed", wait: "Down. Waiting for a person", back: "Restarted by a person", notice: "Down", switch: "Down, being fixed" }[stage];
  const spare = { up: "Waiting, ready", kill: "Waiting, ready", notice: "Health check: no answer from Order Service", switch: "Now taking orders" }[stage];
  const allow = allowed(Number(pick.nines));
  return (
    <div className={styles.art} data-art="door">
      <div className={styles.cust}>
        <Smartphone size={20} aria-hidden />
        <b>Customer</b>
        <span>{open ? "Place order: works" : stage === "up" ? "" : "Place order: no answer"}</span>
      </div>
      <div className={styles.shop} data-open={open || undefined}>
        <svg viewBox="0 0 120 120" role="img" aria-label={open ? "The door is open" : "The door is shut"}>
          <rect x="14" y="10" width="92" height="104" rx="6" className={styles.frame} />
          <rect x="20" y="16" width="80" height="92" className={styles.room} />
          <rect x="20" y="16" width="80" height="92" className={styles.leaf} />
          <circle cx="88" cy="64" r="4" className={styles.knob} />
          <rect x="34" y="30" width="52" height="20" rx="4" className={styles.sign} />
          <text x="60" y="44.5" textAnchor="middle" className={styles.signText}>
            {open ? "OPEN" : "CLOSED"}
          </text>
        </svg>
        <b>Order Service</b>
        <span>{main}</span>
      </div>
      {standby && (
        <div className={styles.spare} data-on={["switch"].includes(stage) || undefined}>
          <b>Standby Order Service</b>
          <span>{spare}</span>
        </div>
      )}
      <div className={styles.clock} data-run={running || undefined}>
        <b>Downtime clock</b>
        <output aria-label={`Downtime clock ${clock}`}>{clock}</output>
        <small>{running ? "counting" : stage === "up" ? "not started" : "stopped"}</small>
        <small>
          Allowed a year at {pick.nines}%: <b>{span(allow)}</b>
        </small>
      </div>
    </div>
  );
}

/** Reliability: a receipt that shows each charge, with a counter. The second charge is the mistake. */
function Receipt({ pick, stage }: { pick: Pick; stage: string }) {
  const key = pick.net === "lost" && pick.key === "key";
  const charges = CHARGES[stage];
  const order = {
    tap: "Sends: charge ₹300",
    charge: "Waiting for the answer",
    answer: "Got “paid”. Order placed.",
    lost: "No answer came. Did it work? Not sure.",
    retry: "Sends the same charge again",
    twice: "Thinks: paid",
    ignored: "Thinks: paid",
  }[stage];
  const payment = {
    tap: "Waiting",
    charge: "Charges ₹300",
    answer: "Replied: paid",
    lost: "Charged ₹300, but the reply was lost",
    retry: "Gets the second request",
    twice: "No key. Looks like a new order. Charges ₹300 again",
    ignored: "Same key seen. Sends back the first result. No new charge",
  }[stage];
  const hop = {
    tap: "charge ₹300 →",
    charge: "charge ₹300 →",
    answer: "← paid",
    lost: "← paid ✕ lost on the way",
    retry: "charge ₹300 again →",
    twice: "charge ₹300 again →",
    ignored: "charge ₹300 again →",
  }[stage];
  return (
    <div className={styles.art} data-art="receipt">
      <div className={styles.node}>
        <b>Order Service</b>
        <span>{order}</span>
        <code>{pick.net === "normal" ? "One try only" : key ? "Idempotency key: order-7" : "No idempotency key"}</code>
      </div>
      <p className={styles.hop} data-bad={stage === "lost" || undefined}>
        {hop}
      </p>
      <div className={styles.node}>
        <b>Payment Service</b>
        <span>{payment}</span>
      </div>
      <div className={styles.paper} aria-label={`Receipt, charged ${charges} time${charges === 1 ? "" : "s"}`}>
        <b>Receipt: pizza order</b>
        {charges === 0 && <p className={styles.line}>No charge yet</p>}
        {charges >= 1 && (
          <p className={styles.line} data-mark="ok">
            Charge ₹300 <i>✓</i>
          </p>
        )}
        {charges >= 2 && (
          <p className={styles.line} data-mark="bad">
            Charge ₹300 again <i>✕</i>
          </p>
        )}
        <p className={styles.count}>
          <span>Times charged</span>
          <output data-bad={charges >= 2 || undefined}>{String(charges).padStart(2, "0")}</output>
        </p>
      </div>
    </div>
  );
}

/** Durability: copies of the order history on shelves in three zones. */
function Shelves({ pick, stage }: { pick: Pick; stage: string }) {
  const copies = Number(pick.copies);
  const step = kind(stage);
  const zones = ["A", "B", "C"];
  const left = copiesAfter(copies, pick.fail);
  const state = (z: number) => {
    const has = copies === 3 || z === 0;
    if (!has && step !== "rebuild") return "none";
    if (step === "saved") return has ? "ok" : "none";
    if (pick.fail === "delete") return "lost";
    if (z === 0) return step === "rebuild" ? "new" : "lost";
    return step === "read" && z === 1 ? "serving" : "ok";
  };
  const zoneDown = pick.fail === "zone" && step !== "saved" && step !== "rebuild";
  const caption = {
    saved: copies === 3 ? "Every write is saved in 3 zones." : "Every write is saved in 1 place.",
    break: pick.fail === "disk" ? "One disk dies." : pick.fail === "zone" ? "All of Zone A goes dark." : "Someone deletes the order history by mistake.",
    read:
      pick.fail === "delete"
        ? "The delete was copied everywhere. Nothing to read."
        : left > 0
          ? "Read the order history: served from Zone B."
          : "Read the order history: no copy left.",
    rebuild: "A new copy is made from a survivor.",
  }[step];
  const word = { ok: "Copy", lost: pick.fail === "delete" ? "Deleted" : pick.fail === "zone" ? "Lost" : "Disk died", new: "New copy", serving: "Answering the read", none: "No copy here" };
  return (
    <div className={styles.art} data-art="shelves">
      {zones.map((z, i) => {
        const s = state(i);
        return (
          <div key={z} className={styles.zone} data-down={(zoneDown && i === 0) || undefined}>
            <b>Zone {z}</b>
            <div className={styles.shelf}>
              <p className={styles.copy} data-state={s}>
                <span>Order history</span>
                <small>
                  {s === "lost" ? "✕ " : s === "ok" || s === "serving" ? "✓ " : ""}
                  {word[s as keyof typeof word]}
                </small>
              </p>
            </div>
            {zoneDown && i === 0 && <small className={styles.off}>Zone down: no power</small>}
          </div>
        );
      })}
      <p className={styles.caption}>{caption}</p>
    </div>
  );
}
