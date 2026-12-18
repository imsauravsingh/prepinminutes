"use client";

import { useRef, useState } from "react";
import { CallWait } from "./CallWait";
import { QueueWait } from "./QueueWait";
import { OrderCount } from "./OrderCount";
import { OrderWatch } from "./OrderWatch";
import { RaceWait } from "./RaceWait";
import { PromiseWait } from "./PromiseWait";
import { ScaleWait } from "./ScaleWait";
import { SpofWait } from "./SpofWait";
import { StageWait } from "./StageWait";
import { StateWait } from "./StateWait";
import { CacheWait } from "./CacheWait";
import { CdnWait } from "./CdnWait";
import { BalanceWait } from "./BalanceWait";
import { TlsWait } from "./TlsWait";
import { WebWait } from "./WebWait";
import type { WorkflowPart } from "./mapTypes";
import { PrepWorkflow, type After } from "./PrepWorkflow";
import styles from "./WorkflowParts.module.css";

/** Two or more systems of one lesson, one after another. Next on the last level leads to the next part. */
export function WorkflowParts({ parts, after }: { parts: WorkflowPart[]; after?: After }) {
  const [now, setNow] = useState(0);
  const heads = useRef<(HTMLButtonElement | null)[]>([]);
  const part = parts[now];
  const go = (to: number) => {
    setNow(to);
    // The pressed button goes away with its part, so focus moves to the new part's name. The page does not scroll: the part strip is already in view.
    heads.current[to]?.focus({ preventScroll: true });
  };
  const before = now > 0 ? () => go(now - 1) : undefined;
  const then: After | undefined = now < parts.length - 1 ? { name: parts[now + 1].name, part: true, go: () => go(now + 1) } : after;
  return (
    <>
      <div className={styles.parts} role="group" aria-label="Parts of this lesson">
        {parts.map((p, i) => (
          <button
            key={p.name}
            type="button"
            aria-pressed={i === now}
            ref={(el) => {
              heads.current[i] = el;
            }}
            onClick={() => setNow(i)}
          >
            <small>
              <span>
                Part {i + 1} of {parts.length}
              </span>
              <span>{i === now ? "Showing now" : "Open"}</span>
            </small>
            <b>{p.name}</b>
            <span>{p.what}</span>
          </button>
        ))}
      </div>
      {part.scene?.kind === "call-wait" ? (
        <CallWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "web-wait" ? (
        <WebWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "tls-wait" ? (
        <TlsWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "race-wait" ? (
        <RaceWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "order-watch" ? (
        <OrderWatch key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "promise-wait" ? (
        <PromiseWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "spof-wait" ? (
        <SpofWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "stage-wait" ? (
        <StageWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "state-wait" ? (
        <StateWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "cache-wait" ? (
        <CacheWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "cdn-wait" ? (
        <CdnWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "balance-wait" ? (
        <BalanceWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "scale-wait" ? (
        <ScaleWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene?.kind === "order-count" ? (
        <OrderCount key={part.name} spec={part.scene} before={before} after={then} />
      ) : part.scene ? (
        <QueueWait key={part.name} spec={part.scene} before={before} after={then} />
      ) : (
        <PrepWorkflow key={part.name} spec={part.map} before={before} after={then} />
      )}
    </>
  );
}
