"use client";

/*
 * SpofWait: single point of failure and redundancy, drawn as one request path of named boxes.
 * "path": User, Load balancer, App, Database. One App crashes and the whole path goes red; a second App is added; the first
 * crashes again and nobody notices; then the balancer, which is still one, is the next single point of failure.
 * "modes": active-active or active-passive, with a standby that was tested or never tested.
 * Same controls and timing as PromiseWait: the learner steps through the stages, or lets them play once.
 */
import { Check, Pause, Play, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { LinkToPanel } from "./PanelLink";
import { LessonBar } from "@/components/lessons/LessonBar";
import type { After } from "./PrepWorkflow";
import { factsAt, runSpof, type SpofWaitSpec } from "./spofRules";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import styles from "./SpofWait.module.css";

const STAY = 2;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
type S = "ok" | "down" | "idle" | "wait" | "plain";

export function SpofWait({ spec, before, after }: { spec: SpofWaitSpec; before?: () => void; after?: After }) {
  const [pick, setPick] = useState<Record<string, string>>(() => Object.fromEntries(spec.choices.map((c) => [c.id, c.start])));
  const run = useMemo(() => runSpof(spec, pick), [spec, pick]);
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
  const facts = factsAt(spec, pick, stage);

  return (
    <div
      className={frame.root}
      data-bubble-host=""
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

          {spec.choices.length > 0 && (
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
          )}

          <ol className={shared.stages} style={{ "--n": run.stages.length } as CSSProperties} aria-label="Stages">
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

          <div className={styles.art}>{spec.topic === "path" ? <Path stage={stage} /> : <Modes pick={pick} stage={stage} />}</div>

          <dl className={`${frame.result} ${shared.strip}`} style={{ "--n": facts.length } as CSSProperties} data-ready>
            {facts.map((f) => (
              <div key={f.name} data-tone={f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{f.value}</dd>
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

function Box({
  name,
  s,
  note,
  tag,
  bad,
  good,
  children,
}: {
  name: string;
  s: S;
  note?: string;
  tag?: string;
  bad?: boolean;
  good?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className={styles.box} data-s={s}>
      {tag && (
        <em className={styles.tag} data-bad={bad || undefined} data-good={good || undefined}>
          {tag}
        </em>
      )}
      <b>{name}</b>
      {note && <span>{note}</span>}
      {children}
    </div>
  );
}
const Wire = ({ s }: { s: "go" | "stop" | "off" }) => (
  <span className={styles.wire} data-s={s} aria-hidden>
    {s === "stop" ? "✕" : "→"}
  </span>
);

/** One request path. The App is drawn once, then twice. */
function Path({ stage }: { stage: string }) {
  const two = stage === "add" || stage === "again" || stage === "next";
  const lbDown = stage === "next";
  const a1Down = stage === "fail" || stage === "again";
  const dbSeen = stage === "fail" || lbDown ? "idle" : "ok";
  const user = {
    normal: "Sends a request",
    fail: "Gets an error",
    add: "Sends a request",
    again: "Notices nothing",
    next: "Gets an error",
  }[stage];
  const lbNote = {
    normal: "One copy",
    fail: "Sends to App: no answer",
    add: "Sends to both Apps",
    again: "Sends everything to App 2",
    next: "Is down. Nothing gets through",
  }[stage];
  return (
    <div className={styles.row}>
      <Box name="Users" s={stage === "fail" || lbDown ? "wait" : "ok"} note={user} />
      <Wire s="go" />
      <Box
        name="Load balancer"
        s={lbDown ? "down" : "ok"}
        note={lbNote}
        tag={lbDown ? "SPOF" : two ? "1 copy" : undefined}
        bad={lbDown}
      ></Box>
      <Wire s={lbDown ? "stop" : stage === "fail" ? "stop" : "go"} />
      <div className={styles.stack}>
        <Box
          name={two ? "App 1" : "App"}
          s={a1Down ? "down" : lbDown ? "idle" : "ok"}
          note={a1Down ? "Crashed" : lbDown ? "No requests arrive" : "Running"}
          tag={stage === "fail" ? "SPOF" : undefined}
          bad
        />
        {two && (
          <Box
            name="App 2"
            s={lbDown ? "idle" : "ok"}
            note={stage === "again" ? "Takes all requests" : lbDown ? "No requests arrive" : "Running"}
            tag={stage === "add" ? "New copy" : undefined}
            good
          />
        )}
      </div>
      <Wire s={stage === "fail" || lbDown ? "off" : "go"} />
      <Box
        name="Database"
        s={dbSeen === "idle" ? "idle" : "ok"}
        note={dbSeen === "idle" ? "Fine, but nobody reaches it" : "1 copy"}
      />
    </div>
  );
}

/** Two app copies behind a balancer, working in one of two ways. */
function Modes({ pick, stage }: { pick: Record<string, string>; stage: string }) {
  const aa = pick.mode === "aa";
  const aDown = stage !== "normal";
  const bStatus: S = aa
    ? "ok"
    : stage === "normal" || stage === "fail" || stage === "detect"
      ? "wait"
      : stage === "stuck"
        ? "down"
        : "ok";
  const bLoad = aa ? (stage === "shift" ? 100 : 50) : stage === "switch" ? 100 : 0;
  const aLoad = aDown ? 0 : aa ? 50 : 100;
  const bNote = aa
    ? stage === "shift"
      ? "Takes 100%. Needs spare room"
      : "Working, 50%"
    : {
        normal: "Waiting, not used",
        fail: "Waiting, not told yet",
        detect: "Health check: no answer from A. Start B",
        switch: "Started. Takes 100%",
        stuck: "Tried to start and failed: old config",
      }[stage];
  const lbNote = aa
    ? { normal: "Sends half to each", fail: "A stopped answering", shift: "Sends everything to B" }[stage]
    : {
        normal: "Sends everything to A",
        fail: "A stopped answering",
        detect: "Checking: is A alive?",
        switch: "Sends everything to B",
        stuck: "Nothing to send to",
      }[stage];
  return (
    <div className={styles.row} data-modes>
      <Box name="Load balancer" s={stage === "stuck" ? "wait" : "ok"} note={lbNote} />
      <Wire s={stage === "stuck" ? "stop" : "go"} />
      <div className={styles.stack}>
        <Box name="App A" s={aDown ? "down" : "ok"} note={aDown ? "Crashed" : aa ? "Working, 50%" : "Working, 100%"}>
          <span className={styles.bar} aria-hidden>
            <i style={{ "--w": `${aLoad}%` } as CSSProperties} />
          </span>
        </Box>
        <Box name="App B" s={bStatus} note={bNote} tag={aa ? "active" : "standby"} good={aa}>
          <span className={styles.bar} data-hot={bLoad === 100 || undefined} aria-hidden>
            <i style={{ "--w": `${bLoad}%` } as CSSProperties} />
          </span>
        </Box>
      </div>
    </div>
  );
}
