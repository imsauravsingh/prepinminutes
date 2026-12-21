"use client";

/*
 * Reusable Interview Answer cheatsheet view (white background, comic cards, PrepInMinutes palette).
 * Designed for the final step of Intermediate, Advanced, and Practice lessons so candidates leave with:
 *   1. A whiteboard drawing order (what to sketch in 30 seconds)
 *   2. A speakable 30-second answer with one-click Copy
 *   3. Rapid-fire interviewer follow-up questions (stepped via top LessonBar Next or direct click)
 *   4. Say-this vs Avoid-this senior signal checklist
 */
import { useState } from "react";
import s from "./InterviewAnswerScene.module.css";

export interface InterviewAnswerSpec {
  sketchTitle?: string;
  sketch: { label: string; sub?: string; tone: "client" | "edge" | "gw" | "svc" | "data" }[];
  pitch: string;
  keywords: string[];
  followUps: { tag: string; q: string; a: string }[];
  sayThis: string[];
  avoidThis: string[];
}

const TONE_CLASS: Record<InterviewAnswerSpec["sketch"][number]["tone"], string> = {
  client: s.toneClient,
  edge: s.toneEdge,
  gw: s.toneGw,
  svc: s.toneSvc,
  data: s.toneData,
};

export function InterviewAnswerScene({ spec, at, onPick }: { spec: InterviewAnswerSpec; at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const activeIdx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), spec.followUps.length - 1);

  const handleCopy = () => {
    try {
      navigator.clipboard?.writeText(spec.pitch);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <div className={s.wrap}>
      {/* 1. Whiteboard sketch strip */}
      <div className={s.sketchCard}>
        <div className={s.sketchLabel}>{spec.sketchTitle ?? "Draw this on the whiteboard"}</div>
        <div className={s.sketchRow}>
          {spec.sketch.map((n, i) => (
            <div key={n.label} style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
              <div className={`${s.sketchNode} ${TONE_CLASS[n.tone]}`}>
                <b>{n.label}</b>
                {n.sub && <small>{n.sub}</small>}
              </div>
              {i < spec.sketch.length - 1 && (
                <span className={s.arrow} aria-hidden>
                  →
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 2. Speakable 30-second answer */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <span className={s.pitchLabel}>Say this in 30 seconds</span>
          <button type="button" className={s.copyBtn} onClick={handleCopy}>
            {copied ? "Copied!" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>“{spec.pitch}”</p>
        <div className={s.keywords}>
          {spec.keywords.map((kw) => (
            <span key={kw} className={s.kw}>
              {kw}
            </span>
          ))}
        </div>
      </div>

      {/* 3. Rapid-fire interviewer follow-ups */}
      <div className={s.sectionTitle}>Likely follow-up questions (click or press Next)</div>
      <div className={s.qaGrid}>
        {spec.followUps.map((f, i) => {
          const isActive = i === activeIdx;
          const isRevealed = i <= activeIdx || (manual !== null && manual.idx === i);
          return (
            <button
              key={f.q}
              type="button"
              className={s.qaCard}
              data-active={isActive}
              data-point-now={isActive ? "" : undefined}
              onClick={() => {
                setManual({ at, idx: i });
                onPick?.(i);
              }}
            >
              <span className={s.qaTag}>{f.tag}</span>
              <span className={s.qaQ}>{f.q}</span>
              {isRevealed ? (
                <span className={s.qaA}>{f.a}</span>
              ) : (
                <span className={s.qaHint}>Tap to reveal answer</span>
              )}
            </button>
          );
        })}
      </div>

      {/* 4. Senior signals vs red flags */}
      <div className={s.signalGrid}>
        <div className={`${s.signalBox} ${s.signalGood}`}>
          <h4>Say this (strong signal)</h4>
          <ul>
            {spec.sayThis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className={`${s.signalBox} ${s.signalBad}`}>
          <h4>Avoid this (red flag)</h4>
          <ul>
            {spec.avoidThis.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
