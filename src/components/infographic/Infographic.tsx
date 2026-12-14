"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import s from "./Infographic.module.css";
import {
  FlipBlock,
  ImageBlock,
  LadderBlock,
  QuizBlock,
  R,
  SortBlock,
  SplitBlock,
  StepsBlock,
  TradeoffBlock,
  TransferBlock,
  WhenBlock,
} from "./blocks";
import type { InfographicSpec, Panel } from "./types";

function Body({ p, file }: { p: Panel; file: string }) {
  switch (p.kind) {
    case "sort":
      return <SortBlock p={p} />;
    case "split":
      return <SplitBlock p={p} />;
    case "quiz":
      return <QuizBlock p={p} />;
    case "flip":
      return <FlipBlock p={p} />;
    case "ladder":
      return <LadderBlock p={p} />;
    case "tradeoff":
      return <TradeoffBlock p={p} />;
    case "steps":
      return <StepsBlock p={p} />;
    case "transfer":
      return <TransferBlock p={p} />;
    case "when":
      return <WhenBlock p={p} />;
    case "image":
      return <ImageBlock p={p} file={file} />;
  }
}

/** One topic as a vertical page of panels. Each panel fades in once it scrolls into view. */
export function Infographic({
  spec,
  from,
}: {
  spec: InfographicSpec;
  /** Set when shown inside another page: panels are numbered from here and no heading is an h1. */
  from?: number;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panels = root.current?.querySelectorAll(`.${s.panel}`) ?? [];
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add(s.on)), {
      threshold: 0.12,
    });
    panels.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [spec]);

  return (
    <div ref={root} className={s.root}>
      {spec.panels.map((p, i) => {
        const Head = i === 0 && from === undefined ? "h1" : "h2";
        return (
          <section
            key={i}
            className={s.panel}
            style={{ "--accent": `var(--${p.tint})`, "--accent-ink": `var(--${p.tint}-ink)` } as CSSProperties}
          >
            <div className={`${s.kicker} ${s.rv}`}>
              <span className={s.num}>{i + (from ?? 0)}</span>
              {p.kicker}
            </div>
            <Head className={`${Head === "h1" ? s.h1 : s.h2} ${s.rv}`} style={{ "--i": 1 } as CSSProperties}>
              {p.title}
            </Head>
            {p.lead && <R as="p" className={`${s.lead} ${s.rv}`} html={p.lead} />}
            <Body p={p} file={spec.slug} />
          </section>
        );
      })}
    </div>
  );
}
