"use client";

import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, Mic, Sparkles, Trophy } from "lucide-react";
import type { Lesson } from "./types";
import s from "./LessonCompleteCard.module.css";

export interface NextTopicOption {
  slug: string;
  title: string;
  level: string;
  href: string;
}

const CONFETTI: { left: string; top: string; bg: string; delay: string }[] = [
  { left: "6%", top: "10%", bg: "#cfe5b8", delay: "0s" },
  { left: "14%", top: "24%", bg: "#f3d48a", delay: "0.7s" },
  { left: "88%", top: "12%", bg: "#b9cdf7", delay: "0.4s" },
  { left: "93%", top: "28%", bg: "#f2b27e", delay: "1.1s" },
  { left: "8%", top: "78%", bg: "#d3c3f0", delay: "0.9s" },
  { left: "91%", top: "72%", bg: "#f1b5c6", delay: "0.2s" },
  { left: "22%", top: "8%", bg: "#f1b5c6", delay: "1.4s" },
  { left: "78%", top: "9%", bg: "#cfe5b8", delay: "1.2s" },
];

/**
 * In-page Congratulations celebration rendered right where the lesson diagram sits.
 * Saves completion immediately on finish and displays explicit save confirmation
 * without extra "Browse all topics" / "Review this lesson" button clutter.
 */
export function LessonCompleteCard({
  lesson,
  nextTopics,
  saveState = "saved",
  onRetrySave,
  onStartInterview,
  embedded = false,
}: {
  lesson: Lesson;
  nextTopics: NextTopicOption[];
  saveState?: "saving" | "saved" | "failed";
  onRetrySave?: () => void;
  onStartInterview?: () => void;
  /** Render seamlessly inside the lesson diagram stage instead of as a standalone page card. */
  embedded?: boolean;
}) {
  return (
    <div className={`${s.wrap} ${embedded ? s.wrapEmbedded : ""}`}>
      <section className={`${s.card} ${embedded ? s.cardEmbedded : ""}`} aria-label={`Completed ${lesson.title}`}>
        <div className={s.confetti} aria-hidden>
          {CONFETTI.map((dot, idx) => (
            <span
              key={idx}
              className={s.dot}
              style={{ left: dot.left, top: dot.top, background: dot.bg, animationDelay: dot.delay }}
            />
          ))}
        </div>

        <header className={s.hero}>
          <div className={s.trophyWrap} aria-hidden>
            <Trophy size={28} strokeWidth={2} />
          </div>
          <div className={s.badgeRow}>
            <span className={s.badge}>
              <Sparkles size={12} aria-hidden />
              Successfully Completed
            </span>
            <span className={s.saveBadge} data-state={saveState} role="status" aria-live="polite">
              {saveState === "saving" ? (
                <>
                  <Loader2 size={12} className={s.spin} aria-hidden />
                  Saving progress…
                </>
              ) : saveState === "failed" ? (
                <>
                  Not saved
                  {onRetrySave && (
                    <button type="button" className={s.retryLink} onClick={onRetrySave}>
                      Retry
                    </button>
                  )}
                </>
              ) : (
                <>
                  <CheckCircle2 size={12} aria-hidden />
                  Progress saved
                </>
              )}
            </span>
          </div>
          <h1 className={s.title}>Congratulations! You finished {lesson.title}</h1>
          <p className={s.sub}>
            You stayed till the end — you can now explain how it works, spot the tricky pitfalls, and walk an interviewer through the trade-offs.
          </p>
          <div className={s.metaRow}>
            <span className={s.metaPill}>{lesson.level}</span>
            <span className={s.metaPill}>{lesson.steps.length} steps mastered</span>
            <span className={s.metaPill}>{lesson.minutes} min read</span>
          </div>
        </header>

        {lesson.learn.length > 0 && (
          <div className={s.section}>
            <h2 className={s.sectionTitle}>What you just mastered</h2>
            <ul className={s.learnList}>
              {lesson.learn.map((item) => (
                <li key={item} className={s.learnItem}>
                  <CheckCircle2 size={16} className={s.checkIcon} aria-hidden />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {nextTopics.length > 0 && (
          <div className={s.section}>
            <h2 className={s.sectionTitle}>Jump straight to another topic</h2>
            <div className={s.nextGrid}>
              {nextTopics.map((topic) => (
                <Link key={topic.slug} href={topic.href} className={s.topicCard}>
                  <div className={s.topicInfo}>
                    <span className={s.topicLevel}>{topic.level}</span>
                    <span className={s.topicName}>{topic.title}</span>
                  </div>
                  <ArrowRight size={16} className={s.topicArrow} aria-hidden />
                </Link>
              ))}
            </div>
          </div>
        )}

        {onStartInterview && (
          <div className={s.actions}>
            <button type="button" className={s.primaryBtn} onClick={onStartInterview}>
              <Mic size={16} aria-hidden />
              Practice the interview
              <ArrowRight size={15} aria-hidden />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
