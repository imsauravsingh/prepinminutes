"use client";

import { CircleCheck, CircleHelp, CreditCard, Server, Smartphone } from "lucide-react";
import { useMemo, useState } from "react";
import { Actor, CASES, LiveScene, sec, useClock, Wire, type Tone } from "./LiveScene";
import type { After } from "./PrepWorkflow";
import { runQueue, type Held, type QueueChoices, type QueueWaitSpec } from "./queueRules";
import type { Health } from "./sceneTypes";
import styles from "./LiveScene.module.css";

/** A live "send and move on" scene: caller → producer → queues → worker. Opt-in: a lesson part with `scene`. */
export function QueueWait({ spec, before, after }: { spec: QueueWaitSpec; before?: () => void; after?: After }) {
  const [choices, setChoices] = useState<QueueChoices>({ health: CASES[0], long: true });
  const run = useMemo(() => runQueue(spec, choices), [spec, choices]);
  const clock = useClock(run);
  const { t, started, playing } = clock;
  const choose = (next: Partial<QueueChoices>) => {
    setChoices((c) => ({ ...c, ...next }));
    clock.start();
  };

  const [app, order, worker] = spec.actors;
  const [mine] = spec.ids;
  const outcome = spec.outcomes[run.outcome];
  const dead = run.outcome === "dead";
  const settled = started && t >= run.settled;
  const pending = started && t >= run.pending;
  const inside = (box: Held["box"]) => (started ? run.held.filter((h) => h.box === box && t >= h.from && t < h.to) : []);
  const now = started ? run.tries.find((x) => t >= x.from && t < x.to) : undefined;
  const paid = started ? run.tries.filter((x) => x.ok && t >= x.to) : [];
  const charged = paid.some((x) => x.id === mine);
  const pausing = started && run.spans.some((s) => s.row === 3 && s.kind === "pause" && t >= s.from && t < s.to);
  const down = choices.health === "down" && (!started || choices.long || t < spec.backAt);

  const states: { state: string; tone: Tone }[] = [
    !started
      ? { state: "Ready", tone: "" }
      : !pending
        ? { state: "Sending", tone: "wait" }
        : { state: "Free: not waiting", tone: "ok" },
    { state: now || pausing ? "Free for new orders" : started ? "Listening" : "Idle", tone: "" },
    now
      ? { state: `${now.n > 1 ? `Try ${now.n}` : "Charging"} ${now.id}`, tone: now.ok ? "work" : "bad" }
      : pausing
        ? { state: "Pause before retry", tone: "wait" }
        : down
          ? { state: "Down", tone: "bad" }
          : { state: paid.length ? "Done" : "Idle", tone: "" },
  ];

  const pipe = (box: Held["box"], name: string) => {
    const here = inside(box);
    return (
      <div className={styles.queue} data-box={box}>
        <p>
          <b>{name}</b>
          <span>{here.length ? `${here.length} inside` : "empty"}</span>
        </p>
        <div className={styles.pipe}>
          {here.map((h) => (
            <span key={h.id}>{h.id}</span>
          ))}
        </div>
      </div>
    );
  };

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
          label: spec.choices.healthLabel,
          value: choices.health,
          options: (["ok", "slow", "down"] as const).map((h) => [h, spec.choices.health[h]]),
          set: (v) => choose({ health: v as Health }),
        },
        {
          label: spec.choices.outageLabel,
          value: choices.long ? "long" : "short",
          options: [
            ["short", spec.choices.short],
            ["long", spec.choices.long],
          ],
          set: (v) => choose({ long: v === "long" }),
          off: choices.health !== "down",
        },
      ]}
      rows={[app.name, order.name, `Order ${mine} in queue`, worker.name]}
      timer={{ label: "You have waited", value: started ? Math.min(t, run.pending) : 0 }}
      legend={{ wait: "waiting", work: "working", pause: "free / pause" }}
      facts={[
        {
          name: "You see",
          value: settled ? outcome.screen : pending ? "Payment pending" : started ? "A spinner" : "A Pay button",
        },
        { name: "Your card", value: charged ? "Charged once" : "Not charged" },
        { name: "Order", value: settled ? outcome.order : pending ? "Pending" : "Not sent" },
      ]}
      heading={spec.heading}
      caseLine={`Payment ${spec.choices.health[choices.health].toLowerCase()}${
        choices.health === "down" ? ` · ${(choices.long ? spec.choices.long : spec.choices.short).toLowerCase()} outage` : ""
      }`}
      idle={spec.idle}
      done={[
        { title: outcome.title, lines: outcome.why.slice(1) },
        {
          title: "Your wait",
          lines: [`${sec(run.pending)} to see "pending". It is the same however slow Payment is.`],
        },
        {
          title: "Try next",
          lines: [
            choices.health !== "down"
              ? "Make Payment down."
              : choices.long
                ? "Choose a short outage."
                : "Choose a long outage and watch the dead-letter queue.",
          ],
        },
      ]}
      about={spec.about}
      tools={spec.tools}
    >
      <div className={`${styles.chain} ${styles.queued}`}>
        <Actor icon={<Smartphone size={16} aria-hidden />} name={app.name} playing={playing} {...states[0]}>
          {!started ? (
            <button type="button" className={styles.pay} onClick={clock.start}>
              Pay {spec.pay}
            </button>
          ) : !pending ? (
            <div className={styles.screen}>
              <span className={playing ? styles.spin : styles.ring} aria-hidden />
              Sending…
            </div>
          ) : (
            <div className={styles.screen} data-tone={settled && !dead ? "ok" : "wait"}>
              {settled && !dead ? <CircleCheck size={18} aria-hidden /> : <CircleHelp size={18} aria-hidden />}
              {settled ? outcome.screen : "Payment pending"}
            </div>
          )}
        </Actor>
        <Wire messages={run.messages} a={0} clock={clock} />
        <Actor icon={<Server size={16} aria-hidden />} name={order.name} playing={playing} {...states[1]}>
          <p className={styles.does}>{order.does}</p>
          {paid.length > 0 && (
            <p className={styles.money}>
              {paid.map((x) => x.id).join(", ")} paid. Queued next: {spec.then.join(", ")}.
            </p>
          )}
        </Actor>
        <Wire messages={run.messages} a={1} clock={clock} />
        <div className={styles.queues}>
          {pipe("jobs", spec.queues.jobs)}
          {pipe("results", spec.queues.results)}
          {pipe("dead", spec.queues.dead)}
        </div>
        <Wire messages={run.messages} a={2} clock={clock} />
        <Actor icon={<CreditCard size={16} aria-hidden />} name={worker.name} playing={playing} {...states[2]}>
          <p className={styles.does}>{worker.does}</p>
          <p className={styles.money}>
            Orders charged: <b>{paid.length}</b> of {spec.ids.length}
          </p>
        </Actor>
      </div>
    </LiveScene>
  );
}
