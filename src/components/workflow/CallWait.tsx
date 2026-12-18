"use client";

import { CircleCheck, CircleHelp, CircleX, CreditCard, Server, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { runCall, type CallWaitSpec, type Choices } from "./callRules";
import { Actor, CASES, LiveScene, sec, useClock, Wire, type Tone } from "./LiveScene";
import type { After } from "./PrepWorkflow";
import type { Health } from "./sceneTypes";
import styles from "./LiveScene.module.css";

const ON_OFF: [string, string][] = [
  ["on", "On"],
  ["off", "Off"],
];

/** A live "call and wait" scene: caller → middle → callee. Opt-in: a lesson part with `scene` instead of `map`. */
export function CallWait({ spec, before, after }: { spec: CallWaitSpec; before?: () => void; after?: After }) {
  const [choices, setChoices] = useState<Choices>({ health: CASES[0], timeout: true, retry: false, key: true });
  const run = useMemo(() => runCall(spec, choices), [spec, choices]);
  const clock = useClock(run);
  const { t, started, playing } = clock;
  const choose = (next: Partial<Choices>) => {
    setChoices((c) => ({ ...c, ...next }));
    clock.start();
  };

  const [app, order, pay] = spec.actors;
  const { labels } = spec;
  const answered = started && t >= run.answered;
  const outcome = spec.outcomes[run.outcome];
  const good = ["paid", "recovered", "paidLate"].includes(run.outcome);
  const unsure = ["checking", "checkingKey", "twice"].includes(run.outcome);
  const charged = started ? run.charges.filter((x) => x <= t).length : 0;
  const attempt = started ? run.attempts.find((a) => t >= a.from && t < a.to) : undefined;
  const spanAt = (row: number) => (started ? run.spans.find((s) => s.row === row && t >= s.from && t < s.to) : undefined);
  const down = choices.health === "down" && (!started || t < spec.backAt);
  const jobs = [spanAt(2), spanAt(3)].filter(Boolean).length;
  const blocked = started
    ? run.spans.filter((s) => s.row === 1 && s.kind === "wait").reduce((n, s) => n + Math.max(0, Math.min(t, s.to) - s.from), 0)
    : 0;

  const orderSpan = spanAt(1);
  const states: { state: string; tone: Tone }[] = [
    !started
      ? { state: "Ready", tone: "" }
      : !answered
        ? { state: "Blocked: waiting", tone: "wait" }
        : { state: "Unblocked", tone: good ? "ok" : "bad" },
    orderSpan?.kind === "wait"
      ? { state: "Blocked: waiting", tone: "wait" }
      : orderSpan?.kind === "pause"
        ? { state: "Pausing to retry", tone: "wait" }
        : orderSpan
          ? { state: "Working", tone: "work" }
          : { state: started && t >= spec.times.hop ? "Done" : "Idle", tone: "" },
    down
      ? { state: "Down", tone: "bad" }
      : jobs
        ? { state: jobs > 1 ? "2 charges running" : "Charging card", tone: choices.health === "slow" ? "bad" : "work" }
        : { state: charged ? "Done" : "Idle", tone: "" },
  ];

  const Result = good ? CircleCheck : unsure ? CircleHelp : CircleX;
  const wait = started ? Math.min(t, run.answered) : 0;

  return (
    <LiveScene
      run={run}
      clock={clock}
      cases={CASES.map((h) => `Payment ${spec.choices.health[h].toLowerCase()}`)}
      at={CASES.indexOf(choices.health)}
      onCase={(i) => choose({ health: CASES[i] })}
      before={before}
      after={after}
      choices={[
        {
          label: labels.health,
          value: choices.health,
          options: (["ok", "slow", "down"] as const).map((h) => [h, spec.choices.health[h]]),
          set: (v) => choose({ health: v as Health }),
        },
        {
          label: `${labels.timeout} ${spec.times.timeout} s`,
          value: choices.timeout ? "on" : "off",
          options: ON_OFF,
          set: (v) => choose({ timeout: v === "on" }),
        },
        { label: labels.retry, value: choices.retry ? "on" : "off", options: ON_OFF, set: (v) => choose({ retry: v === "on" }) },
        {
          label: labels.key,
          value: choices.key ? "on" : "off",
          options: ON_OFF,
          set: (v) => choose({ key: v === "on" }),
          off: !choices.retry,
        },
      ]}
      rows={[app.name, order.name, pay.name, ...(run.spans.some((s) => s.row === 3) ? [labels.second] : [])]}
      marks={run.attempts.filter((a) => a.timedOut).map((a) => ({ row: 1, t: a.to }))}
      timer={{ label: "You have waited", value: wait }}
      legend={{ wait: "blocked", work: "working", pause: "pause" }}
      facts={[
        { name: "You see", value: answered ? outcome.screen : started ? "A spinner" : "A Pay button" },
        {
          name: "Your card",
          value: charged === 0 ? "Not charged" : charged === 1 ? "Charged once" : "Charged twice!",
          bad: charged > 1,
        },
        { name: "Order", value: answered ? outcome.order : started ? "Waiting" : "Not sent" },
      ]}
      heading={spec.heading}
      caseLine={`Payment ${spec.choices.health[choices.health].toLowerCase()} · timeout ${choices.timeout ? "on" : "off"} · retry ${
        choices.retry ? (choices.key ? "on, same key" : "on, no key") : "off"
      }`}
      idle={spec.idle}
      done={[
        { title: outcome.title, lines: outcome.why.slice(1) },
        {
          title: "How the wait adds up",
          lines: [`You waited ${sec(run.answered)} in total. ${order.name} spent ${sec(blocked)} of it blocked on Payment.`],
        },
        {
          title: "Try next",
          lines: [
            choices.health === "ok"
              ? "Make Payment down."
              : !choices.retry
                ? "Turn Retry on."
                : choices.health === "slow" && choices.key
                  ? "Turn the order key off."
                  : "Turn the timeout off with a slow Payment.",
          ],
        },
      ]}
      about={spec.about}
      tools={spec.tools}
    >
      <div className={styles.chain}>
        <Actor icon={<Smartphone size={16} aria-hidden />} name={app.name} playing={playing} {...states[0]}>
          {!started ? (
            <button type="button" className={styles.pay} onClick={clock.start}>
              Pay {spec.pay}
            </button>
          ) : !answered ? (
            <div className={styles.screen}>
              <span className={playing ? styles.spin : styles.ring} aria-hidden />
              Please wait…
            </div>
          ) : (
            <div className={styles.screen} data-tone={good ? "ok" : unsure ? "wait" : "bad"}>
              <Result size={18} aria-hidden />
              {outcome.screen}
            </div>
          )}
        </Actor>
        <Wire messages={run.messages} a={0} clock={clock} />
        <Actor icon={<Server size={16} aria-hidden />} name={order.name} playing={playing} {...states[1]}>
          <p className={styles.does}>{order.does}</p>
          <p className={styles.clock}>waited {sec(blocked)}</p>
          <div className={styles.meter} data-off={!choices.timeout || undefined}>
            <i style={{ width: attempt && choices.timeout ? `${((t - attempt.from) / spec.times.timeout) * 100}%` : 0 }} />
          </div>
          <small>
            {!choices.timeout
              ? "No timeout: waits forever"
              : attempt
                ? `gives up in ${sec(attempt.from + spec.times.timeout - t)}`
                : `gives up after ${spec.times.timeout} s`}
          </small>
        </Actor>
        <Wire messages={run.messages} a={1} clock={clock} />
        <Actor icon={<CreditCard size={16} aria-hidden />} name={pay.name} playing={playing} {...states[2]}>
          <p className={styles.does}>{pay.does}</p>
          <p className={styles.money} data-twice={charged > 1 || undefined}>
            {labels.charged}: <b>{labels.card[Math.min(2, charged)]}</b>
          </p>
        </Actor>
      </div>
    </LiveScene>
  );
}
