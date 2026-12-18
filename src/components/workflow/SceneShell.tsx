"use client";

/* SceneShell: the stage layer, card and figures strip that every full-size lesson picture sits in. */
import type { CSSProperties } from "react";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import styles from "./ScaleWait.module.css";
import extra from "./CdnWait.module.css";

export type Fact = { name: string; value: string; bad?: boolean };

export function SceneShell({ fill, facts, className = "", children }: { fill?: boolean; facts: Fact[]; className?: string; children: React.ReactNode }) {
  return (
    <div className={`${frame.root} ${extra.layer} ${fill ? extra.layerFill : ""} ${className}`}>
      <div className={frame.main}>
        <div className={`${frame.card} ${fill ? extra.fill : ""}`}>
          <div className={styles.art}>{children}</div>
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
    </div>
  );
}

