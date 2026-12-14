"use client";

import { ChefHat } from "lucide-react";
import { useMemo, useState } from "react";
import { LiveScene, useClock } from "./LiveScene";
import { runCount, type CountChoices, type OrderCountSpec } from "./orderRules";
import type { After } from "./PrepWorkflow";
import styles from "./Order.module.css";

/** A live scene that counts orders finished in ONE minute: a ticket rail, the workers and a tally. Opt-in. */
export function OrderCount({ spec, before, after }: { spec: OrderCountSpec; before?: () => void; after?: After }) {
  const [choices, setChoices] = useState<CountChoices>({ arrive: spec.arrivals[1], workers: spec.workers[0] });
  const count = useMemo(() => runCount(spec, choices), [spec, choices]);
  const { run, capacity, done, ahead, work, busy, total } = count;
  // the minute plays in ten real seconds
  const clock = useClock(run, { hop: 6, wait: 6 });
  const { t, started } = clock;
  const choose = (next: Partial<CountChoices>) => {
    setChoices((c) => ({ ...c, ...next }));
    clock.start();
  };
  const now = count.at(started ? t : 0);
  const over = started && t >= run.end;

  return (
    <LiveScene
      run={run}
      clock={clock}
      cases={spec.workers.map((w) => `${w} workers`)}
      at={spec.workers.indexOf(choices.workers)}
      onCase={(i) => choose({ workers: spec.workers[i] })}
      before={before}
      after={after}
      choices={[
        {
          label: "Orders arriving a minute",
          value: String(choices.arrive),
          options: spec.arrivals.map((n) => [String(n), String(n)]),
          set: (v) => choose({ arrive: Number(v) }),
        },
        {
          label: "Order workers",
          value: String(choices.workers),
          options: spec.workers.map((n) => [String(n), String(n)]),
          set: (v) => choose({ workers: Number(v) }),
        },
      ]}
      rows={["Workers busy", "Line not empty"]}
      timer={{ label: "Minute clock", value: started ? t : 0 }}
      timeTitle="One minute in the kitchen"
      legend={{ wait: "orders waiting", work: "workers busy" }}
      facts={[
        { name: "Finished", value: over ? `${done} a minute` : `${now.finished} so far` },
        { name: "Waiting in line", value: String(now.line), bad: now.line > 0 },
        {
          name: "A new order now takes",
          value: over ? `${total} s` : started ? "counting…" : "press the button",
          bad: over && ahead > 0,
        },
      ]}
      heading={spec.heading}
      caseLine={`${choices.arrive} a minute · ${choices.workers} workers · ${work} s each`}
      idle={spec.idle}
      done={[
        {
          title: "Little's Law check",
          lines: [`${done} a minute × ${work / 60} minute each = ${busy} orders being worked on at once.`],
        },
        {
          title: "Try next",
          lines: [
            ahead
              ? "Add workers until the line stays empty."
              : capacity > done
                ? "Send 60 orders a minute and see where the new limit is."
                : "Try fewer workers and watch the line come back.",
          ],
        },
      ]}
      about={spec.about}
      tools={spec.tools}
    >
      <div className={styles.kitchen}>
        <div className={styles.board}>
          <p>Orders done this minute</p>
          <b key={now.finished}>{String(now.finished).padStart(2, "0")}</b>
          <button type="button" className={styles.place} onClick={clock.start}>
            {started ? "Run the minute again" : "Start the minute"}
          </button>
        </div>
        <div className={styles.floor}>
          <p className={styles.label}>
            <b>Order line</b> <span>{now.line ? `${now.line} waiting` : "empty"}</span>
          </p>
          <div className={styles.rail} data-bad={now.line > 0 || undefined} aria-hidden>
            {Array.from({ length: now.line }, (_, i) => (
              <span key={i} />
            ))}
          </div>
          <p className={styles.label}>
            <b>Order Service workers</b> <span>each calls Payment Service</span>
          </p>
          <ul className={styles.workers}>
            {Array.from({ length: choices.workers }, (_, i) => {
              const on = started && !over && i < busy;
              return (
                <li key={i} data-on={(i < busy && started) || undefined}>
                  <ChefHat size={16} aria-hidden />
                  {on || (over && i < busy) ? "busy" : "free"}
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </LiveScene>
  );
}
