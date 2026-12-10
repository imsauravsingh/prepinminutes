"use client";

import { Activity, AlertTriangle, Lock, Minus, Plus, RotateCcw, SlidersHorizontal, type LucideIcon } from "lucide-react";
import type { useLessonConfig } from "./useLessonConfig";
import styles from "./LessonPlayer.module.css";

const EVENT_ICONS: Record<string, LucideIcon> = { warn: AlertTriangle, activity: Activity };

type Config = ReturnType<typeof useLessonConfig>;

/** PrepFlow with Configuration: the "Try it" control bar under the diagram. Uses the panel's own styles only. */
export function TryIt({ cfg, paused }: { cfg: Config; paused: boolean }) {
  const { rules, controls, stepConfig, values, rt, dirty, log, disabled, change, fire, reset } = cfg;
  if (!rules || !stepConfig) return null;
  const hidden = new Set(stepConfig.hide ?? []);
  const locked = new Set(stepConfig.lock ?? []);
  const focus = stepConfig.try?.control;
  const visible = controls.filter((c) => !hidden.has(c.id));
  const settings = visible.filter((c) => c.kind !== "event");
  const events = visible.filter((c) => c.kind === "event");

  return (
    <section className={styles.tryIt} aria-label="Try it: change the setup">
      <div className={styles.tryHead}>
        <span>
          <SlidersHorizontal size={12} aria-hidden /> TRY IT
        </span>
        {stepConfig.try && <p className={styles.tryHint}>→ {stepConfig.try.text}</p>}
        {events.length > 0 && (
          <div className={styles.ctrlEvents}>
            {events.map((c) => {
              if (c.kind !== "event") return null;
              const Icon = (c.icon && EVENT_ICONS[c.icon]) || Activity;
              const why = locked.has(c.id) ? "Fixed on this step" : disabled[c.id];
              return (
                <button
                  key={c.id}
                  type="button"
                  className={focus === c.id ? styles.ctrlFocus : undefined}
                  disabled={!!why}
                  title={why || c.help}
                  onClick={() => fire(c.id)}
                >
                  <Icon size={13} aria-hidden />
                  {rules.eventLabel?.(c.id, values, rt) ?? c.label}
                </button>
              );
            })}
          </div>
        )}
        {dirty && (
          <button type="button" className={styles.resetPill} onClick={reset} title="Back to this step's setup">
            <RotateCcw size={11} aria-hidden /> changed · reset
          </button>
        )}
      </div>
      <div className={styles.ctrls}>
        {settings.map((c) => {
          const isLocked = locked.has(c.id);
          const v = values[c.id];
          const why = isLocked ? "Fixed on this step" : disabled[c.id];
          return (
            <div key={c.id} className={`${styles.ctrl} ${focus === c.id ? styles.ctrlFocus : ""}`} title={c.help}>
              <span className={styles.ctrlLabel}>
                {c.label}
                {isLocked && <Lock size={10} aria-label="Fixed on this step" />}
              </span>
              {c.kind === "slider" && (
                <span className={styles.ctrlSlider}>
                  <input
                    type="range"
                    min={0}
                    max={c.values.length - 1}
                    step={1}
                    value={Math.max(0, c.values.indexOf(Number(v)))}
                    disabled={!!why}
                    aria-label={c.label}
                    aria-valuetext={rules.format(c.id, v)}
                    onChange={(e) => change(c.id, c.values[Number(e.target.value)])}
                  />
                  <b>{rules.format(c.id, v)}</b>
                </span>
              )}
              {c.kind === "stepper" && (
                <span className={styles.ctrlStepper}>
                  <button
                    type="button"
                    aria-label={`Fewer ${c.label.toLowerCase()}`}
                    disabled={!!why || Number(v) <= c.min}
                    onClick={() => change(c.id, Number(v) - 1)}
                  >
                    <Minus size={12} />
                  </button>
                  <b aria-live="polite">{rules.format(c.id, v)}</b>
                  <button
                    type="button"
                    aria-label={`More ${c.label.toLowerCase()}`}
                    disabled={!!why || Number(v) >= c.max}
                    onClick={() => change(c.id, Number(v) + 1)}
                  >
                    <Plus size={12} />
                  </button>
                </span>
              )}
              {c.kind === "choice" && (
                <span className={styles.ctrlPills} role="group" aria-label={c.label}>
                  {c.options.map((o) => (
                    <button
                      key={o.value}
                      type="button"
                      aria-pressed={v === o.value}
                      disabled={!!why}
                      onClick={() => v !== o.value && change(c.id, o.value)}
                    >
                      {o.label}
                    </button>
                  ))}
                </span>
              )}
              {c.kind === "toggle" && (
                <span className={styles.ctrlPills}>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={v === true}
                    aria-label={c.label}
                    disabled={!!why}
                    onClick={() => change(c.id, v !== true)}
                  >
                    {v === true ? "On" : "Off"}
                  </button>
                </span>
              )}
            </div>
          );
        })}
      </div>
      {paused && <p className={styles.tryPaused}>Paused: timers wait until you press Play.</p>}

      {log.length > 0 && (
        <div className={`${styles.changed} ${styles.tryLog}`} aria-live="polite">
          <h6>WHAT JUST HAPPENED</h6>
          <ul>
            {log.map((l) => (
              <li key={l.key} className={styles[l.kind]}>
                <span>
                  <small className={styles.tryTime}>{l.t.toFixed(0)}s</small> {l.text}
                  {l.detail && <em className={styles.tryDetail}>{l.detail}</em>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
