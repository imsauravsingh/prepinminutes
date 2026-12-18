"use client";

import { CreditCard, Server, Users } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { LiveScene, sec, useClock } from "./LiveScene";
import { runWatch, type OrderWatchSpec, type WatchChoices } from "./orderRules";
import type { After } from "./PrepWorkflow";
import styles from "./Order.module.css";

/** The cases the bar walks. The first one is shown when the scene opens. */
const CASES: [string, WatchChoices][] = [
  ["Lunch rush, 2 workers", { rush: true, workers: 2, pay: 4 }],
  ["Lunch rush, 4 workers", { rush: true, workers: 4, pay: 4 }],
  ["Quiet time, 2 workers", { rush: false, workers: 2, pay: 4 }],
];

/** A live scene that times ONE order with a stopwatch. Opt-in: a lesson part with `scene`. */
export function OrderWatch({ spec, before, after }: { spec: OrderWatchSpec; before?: () => void; after?: After }) {
  const [choices, setChoices] = useState<WatchChoices>(CASES[0][1]);
  const watch = useMemo(() => runWatch(spec, choices), [spec, choices]);
  const { run, wait, total, work, ahead } = watch;
  // Every case plays in about seven real seconds, at least twice real time.
  const pace = Math.max(2, run.end / 7);
  const clock = useClock(run, { hop: pace, wait: pace });
  const { t, started } = clock;
  const choose = (next: Partial<WatchChoices>) => {
    setChoices((c) => ({ ...c, ...next }));
    clock.start();
  };
  const now = started ? Math.min(t, total) : 0;
  const stop = !started ? -1 : t >= total ? 3 : t >= wait + spec.kitchen.own ? 2 : t >= wait ? 1 : 0;
  const left = started ? Math.ceil(wait ? ahead * Math.max(0, 1 - t / wait) : 0) : ahead;
  const at = CASES.findIndex(([, c]) => c.rush === choices.rush && c.workers === choices.workers && c.pay === choices.pay);

  const station = (i: number, icon: ReactNode, name: string, state: string, extra?: ReactNode) => (
    <li
      data-now={stop === i || undefined}
      data-done={stop > i || undefined}
      data-bad={(i === 0 && stop === 0 && wait > 0) || undefined}
    >
      <p>
        {icon}
        <b>{name}</b>
        <span>{state}</span>
      </p>
      {extra}
    </li>
  );

  return (
    <LiveScene
      run={run}
      clock={clock}
      cases={CASES.map(([name]) => name)}
      at={at}
      onCase={(i) => choose(CASES[i][1])}
      before={before}
      after={after}
      choices={[
        {
          label: "Time of day",
          value: choices.rush ? "rush" : "quiet",
          options: [
            ["quiet", "Quiet"],
            ["rush", "Lunch rush"],
          ],
          set: (v) => choose({ rush: v === "rush" }),
        },
        {
          label: "Order workers",
          value: String(choices.workers),
          options: [
            ["2", "2"],
            ["4", "4"],
          ],
          set: (v) => choose({ workers: Number(v) }),
        },
        {
          label: "Payment takes",
          value: String(choices.pay),
          options: [
            ["4", "4 s"],
            ["2", "2 s"],
          ],
          set: (v) => choose({ pay: Number(v) }),
        },
      ]}
      rows={["In the line", "Order worker", "Payment Service"]}
      timer={{ label: "Your stopwatch", value: now }}
      timeTitle="Where your time goes"
      legend={{ wait: "waiting", work: "working" }}
      facts={[
        {
          name: "Your order",
          value: stop === 3 ? `took ${total} s` : started ? "on the way" : "not placed",
          bad: stop === 3 && wait > 0,
        },
        { name: "In the line", value: `${sec(Math.min(now, wait))}`, bad: now > 0 && wait > 0 },
        { name: "Real work", value: sec(Math.max(0, now - wait)) },
      ]}
      heading={spec.heading}
      caseLine={`${choices.rush ? "Lunch rush" : "Quiet time"} · ${choices.workers} workers · payment ${choices.pay} s`}
      idle={spec.idle}
      done={[
        {
          title: "Why this long",
          lines: [
            wait
              ? `${ahead} orders were ahead. ${choices.workers} workers clear ${watch.capacity} a minute, so you waited ${wait} s.`
              : `No line. You paid only for the work: ${work} s.`,
          ],
        },
        {
          title: "Try next",
          lines: [
            wait
              ? "Use 4 workers, and watch the line disappear."
              : choices.pay === 4
                ? "More workers cannot go below 6 s. Make Payment faster."
                : "Faster work is what lowers latency below 6 s.",
          ],
        },
      ]}
      about={spec.about}
      tools={spec.tools}
    >
      <div className={styles.watch}>
        <div className={styles.stopwatch}>
          <svg viewBox="0 0 120 132" role="img" aria-label={`Stopwatch: ${sec(now)}`}>
            <rect x="50" y="2" width="20" height="12" rx="3" className={styles.knob} />
            <circle cx="60" cy="72" r="56" className={styles.face} />
            <circle cx="60" cy="72" r="45" pathLength="60" className={styles.sweep} strokeDasharray={`${Math.min(60, now)} 60`} />
            <line x1="60" y1="72" x2="60" y2="34" className={styles.hand} transform={`rotate(${now * 6} 60 72)`} />
            <circle cx="60" cy="72" r="5" className={styles.knob} />
          </svg>
          <p className={styles.read}>{sec(now)}</p>
          <p className={styles.small}>one full turn = 60 s</p>
          <button type="button" className={styles.place} onClick={clock.start}>
            {started ? "Order again" : "Place order"}
          </button>
        </div>
        <ol className={styles.road} aria-label="Where your order is">
          {station(
            0,
            <Users size={15} aria-hidden />,
            "Line at Order Service",
            left ? `${left} ahead of you` : "no line",
            <div className={styles.tickets} aria-hidden>
              {Array.from({ length: left }, (_, i) => (
                <span key={i} />
              ))}
              <span data-you>you</span>
            </div>,
          )}
          {station(
            1,
            <Server size={15} aria-hidden />,
            "Order Service worker",
            stop === 1 ? "working on yours" : stop > 1 ? "done" : "waiting",
          )}
          {station(
            2,
            <CreditCard size={15} aria-hidden />,
            "Payment Service",
            stop === 2 ? "charging" : stop > 2 ? "paid" : "waiting",
          )}
        </ol>
      </div>
    </LiveScene>
  );
}
