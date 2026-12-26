"use client";

/*
 * 2-page interactive guide for "Intro to System Design":
 *   1. IntroComicWhatScene (Page 1, moments: 3) — 1 Friend -> 500 Friends -> Real Café Teamwork
 *   2. IntroRoadmapScene   (Page 2, moments: 6) — Categorized 87-topic System Design Roadmap (no node diagram)
 */

import { useState } from "react";
import s from "./IntroSdComicScene.module.css";

function useComicIndex(at: number, total: number, onPick?: (idx: number) => void) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), total - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  return { idx, pick };
}

/* ============================================================================
 * SIMPLE EXPRESSIVE COMIC CHARACTER
 * ========================================================================== */

function Face({
  cx,
  cy,
  r = 16,
  skin = "#f8d4b4",
  hair = "#2a2622",
  mood = "happy",
}: {
  cx: number;
  cy: number;
  r?: number;
  skin?: string;
  hair?: string;
  mood?: "happy" | "shock" | "cool";
}) {
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={skin} stroke="#2a2622" strokeWidth="2.1" />
      <path
        d={`M ${cx - r + 1} ${cy - 2} A ${r} ${r} 0 0 1 ${cx + r - 1} ${cy - 2} Q ${cx + r * 0.4} ${cy - r * 0.55} ${cx} ${cy - r * 0.4} Q ${cx - r * 0.4} ${cy - r * 0.55} ${cx - r + 1} ${cy - 2} Z`}
        fill={hair}
        stroke="#2a2622"
        strokeWidth="1.5"
      />
      {mood === "cool" ? (
        <g>
          <rect x={cx - 10} y={cy - 4} width="8.5" height="5.5" rx="2" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
          <rect x={cx + 1.5} y={cy - 4} width="8.5" height="5.5" rx="2" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
          <line x1={cx - 1.5} y1={cy - 1.2} x2={cx + 1.5} y2={cy - 1.2} stroke="#2a2622" strokeWidth="1.7" />
        </g>
      ) : (
        <g>
          <circle cx={cx - r * 0.34} cy={cy - 1} r={r * 0.11} fill="#2a2622" />
          <circle cx={cx + r * 0.34} cy={cy - 1} r={r * 0.11} fill="#2a2622" />
        </g>
      )}
      {mood === "shock" ? (
        <ellipse cx={cx} cy={cy + r * 0.42} rx={r * 0.21} ry={r * 0.27} fill="#d45540" stroke="#2a2622" strokeWidth="1.6" />
      ) : (
        <path
          d={`M ${cx - 5.5} ${cy + 5} Q ${cx} ${cy + 11.5} ${cx + 5.5} ${cy + 5}`}
          fill="none"
          stroke="#2a2622"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

/* ============================================================================
 * PAGE 1 — WHAT IS SYSTEM DESIGN? (pure real-world story, ZERO tech jargon)
 * ========================================================================== */

const WHAT_PANELS = [
  {
    num: "Panel 1",
    sfx: "YAY!",
    sfxTone: s.sfxOk,
    tone: s.toneMint,
    bubble: "It works smoothly on my laptop!",
    bubbleClass: "",
    capTitle: "1 Friend Tries It",
    capText: "One order at a time. Fast and happy.",
    narrator: "Every big app starts tiny — just working code running nicely for one person.",
  },
  {
    num: "Panel 2",
    sfx: "OH NO!",
    sfxTone: s.sfxBoom,
    tone: s.tonePeach,
    bubble: "Why did it freeze at lunch?!",
    bubbleClass: s.bubbleCenter,
    capTitle: "500 Friends Click Together",
    capText: "Her code had zero bugs — just too many people at once.",
    narrator: "Good code for 1 user doesn't automatically work for 500 users clicking at the exact same second.",
  },
  {
    num: "Panel 3",
    sfx: "AHA!",
    sfxTone: s.sfxAha,
    tone: s.toneSky,
    bubble: "Don't run a café with just 1 tiny kitchen!",
    bubbleClass: "",
    capTitle: "The Big Idea",
    capText: "Plan clear roles so everyone gets served on time.",
    narrator: "System Design is planning how an app serves a crowd calmly — like designing a real restaurant, not just cooking one dish.",
  },
] as const;

export function IntroComicWhatScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const { idx, pick } = useComicIndex(at, WHAT_PANELS.length, onPick);

  return (
    <div className={s.wrap}>
      <div className={s.page}>
        <div className={s.headerBar}>
          <div className={s.headerLeft}>
            <span className={s.issueTag}>Page 1 of 2</span>
            <span className={s.pageTitle}>What is System Design?</span>
          </div>
          <span className={s.pageHint}>Click a panel or press Next</span>
        </div>

        <div className={s.grid3}>
          {WHAT_PANELS.map((p, i) => {
            const active = i === idx;
            const done = i < idx;
            return (
              <button
                key={p.num}
                type="button"
                onClick={() => pick(i)}
                className={`${s.panel} ${p.tone} ${active ? s.panelActive : done ? s.panelDone : ""}`}
                aria-pressed={active}
              >
                <div className={s.panelTop}>
                  <span className={`${s.panelNum} ${active ? s.panelNumActive : ""}`}>{p.num}</span>
                  <span className={`${s.sfx} ${p.sfxTone}`}>{p.sfx}</span>
                </div>

                <div className={`${s.bubble} ${p.bubbleClass}`}>{p.bubble}</div>

                <div className={s.artBox}>
                  {i === 0 && (
                    <svg viewBox="0 0 220 124" className={s.artSvg} aria-hidden="true">
                      <rect x="18" y="92" width="184" height="11" rx="4" fill="#d9b68c" stroke="#2a2622" strokeWidth="2.1" />
                      {/* Riya */}
                      <rect x="44" y="65" width="38" height="28" rx="10" fill="#6f9fd8" stroke="#2a2622" strokeWidth="2.1" />
                      <Face cx={63} cy={47} r={16} mood="happy" />
                      {/* Laptop */}
                      <rect x="102" y="59" width="54" height="33" rx="4" fill="#fff" stroke="#2a2622" strokeWidth="2.1" />
                      <rect x="94" y="88" width="70" height="7" rx="3" fill="#c9c2b8" stroke="#2a2622" strokeWidth="2" />
                      <path d="M 118 75 L 126 82 L 141 67" fill="none" stroke="#3d8b55" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
                      {/* 1 happy friend phone */}
                      <rect x="172" y="42" width="24" height="40" rx="5" fill="#fff" stroke="#2a2622" strokeWidth="2" />
                      <circle cx="184" cy="59" r="6" fill="#b9f09f" stroke="#2a2622" strokeWidth="1.5" />
                      <path d="M 181 59 L 183 62 L 188 56" fill="none" stroke="#1c4a26" strokeWidth="1.8" strokeLinecap="round" />
                      <text x="150" y="34" fontSize="11.5" fontWeight="900" fill="#1c4a26">1 sec!</text>
                    </svg>
                  )}
                  {i === 1 && (
                    <svg viewBox="0 0 220 124" className={s.artSvg} aria-hidden="true">
                      <rect x="78" y="6" width="64" height="20" rx="10" fill="#ffda6a" stroke="#2a2622" strokeWidth="1.8" />
                      <text x="110" y="19.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#2a2622">1:00 PM</text>
                      {/* Crowd left & right */}
                      <Face cx={26} cy={52} r={10.5} skin="#f5cba7" hair="#5c3a21" mood="shock" />
                      <Face cx={44} cy={74} r={10.5} skin="#d9a57e" hair="#2a2622" mood="shock" />
                      <Face cx={24} cy={95} r={9.5} skin="#f8d4b4" hair="#8b5a2b" mood="shock" />
                      <Face cx={194} cy={52} r={10.5} skin="#d9a57e" hair="#2a2622" mood="shock" />
                      <Face cx={176} cy={74} r={10.5} skin="#f8d4b4" hair="#5c3a21" mood="shock" />
                      <Face cx={196} cy={95} r={9.5} skin="#f5cba7" hair="#2a2622" mood="shock" />
                      {/* Clean status pills above smoke */}
                      <rect x="34" y="30" width="50" height="15" rx="4" fill="#ffb5a6" stroke="#2a2622" strokeWidth="1.5" />
                      <text x="59" y="40.5" textAnchor="middle" fontSize="7.4" fontWeight="900" fill="#6e1c11">FROZEN!</text>
                      <rect x="136" y="30" width="50" height="15" rx="4" fill="#ffb5a6" stroke="#2a2622" strokeWidth="1.5" />
                      <text x="161" y="40.5" textAnchor="middle" fontSize="7.4" fontWeight="900" fill="#6e1c11">500 TAP!</text>
                      {/* Smoke + stressed laptop */}
                      <circle cx="108" cy="54" r="8" fill="#e6ded4" stroke="#2a2622" strokeWidth="1.4" />
                      <circle cx="120" cy="48" r="5.5" fill="#e6ded4" stroke="#2a2622" strokeWidth="1.4" />
                      <rect x="82" y="65" width="56" height="33" rx="4" fill="#fff" stroke="#d45540" strokeWidth="2.4" />
                      <rect x="74" y="96" width="72" height="7" rx="3" fill="#c9c2b8" stroke="#2a2622" strokeWidth="2" />
                      <path d="M 101 73 L 119 89 M 119 73 L 101 89" stroke="#d45540" strokeWidth="3.2" strokeLinecap="round" />
                      <text x="110" y="117" textAnchor="middle" fontSize="9.3" fontWeight="900" fill="#6e1c11">Too crowded for 1 laptop!</text>
                    </svg>
                  )}
                  {i === 2 && (
                    <svg viewBox="0 0 220 124" className={s.artSvg} aria-hidden="true">
                      {/* Mentor */}
                      <rect x="12" y="72" width="34" height="28" rx="9" fill="#6f53a6" stroke="#2a2622" strokeWidth="2" />
                      <Face cx={29} cy={54} r={14.5} skin="#e5b890" hair="#4d4640" mood="cool" />
                      {/* Restaurant analogy card (ZERO tech acronyms!) */}
                      <rect x="58" y="16" width="152" height="92" rx="9" fill="#fff" stroke="#2a2622" strokeWidth="2" />
                      <text x="134" y="32" textAnchor="middle" fontSize="8.2" fontWeight="900" fill="#163b69">REAL CAFÉ TEAMWORK</text>
                      {/* 4 friendly role pills */}
                      <rect x="66" y="40" width="62" height="26" rx="6" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="97" y="56" textAnchor="middle" fontSize="8.1" fontWeight="900" fill="#163b69">1. Greeter</text>
                      <rect x="135" y="40" width="67" height="26" rx="6" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="168.5" y="56" textAnchor="middle" fontSize="8.1" fontWeight="900" fill="#1c4a26">2. Cooks</text>
                      <rect x="66" y="73" width="62" height="26" rx="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="97" y="89" textAnchor="middle" fontSize="8.1" fontWeight="900" fill="#5d3f08">3. Pantry</text>
                      <rect x="135" y="73" width="67" height="26" rx="6" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="168.5" y="89" textAnchor="middle" fontSize="8.1" fontWeight="900" fill="#3c2069">4. Runners</text>
                      <text x="134" y="119" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#163b69">Clear roles = zero chaos!</text>
                    </svg>
                  )}
                </div>

                <div className={s.caption}>
                  <span className={s.captionStrong}>{p.capTitle}</span>
                  {p.capText}
                </div>
              </button>
            );
          })}
        </div>

        <div className={s.narrator} data-point-now="">
          <span className={s.narratorPill}>Big Idea</span>
          <span>{WHAT_PANELS[idx].narrator}</span>
        </div>

        <div className={s.takeawayBox}>
          <div className={s.takeawayBody}>
            <span className={s.takeawayLabel}>Remember just this one line</span>
            <p className={s.takeawayQuote}>
              &ldquo;<strong>Coding</strong> makes one dish taste good. <strong>System Design</strong> plans the whole restaurant so 500 guests get hot food on time.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * PAGE 2 — SYSTEM DESIGN ROADMAP (6 categories covering all 87 topics)
 * ========================================================================== */

const ROADMAP_CATEGORIES = [
  {
    num: "01",
    title: "Foundations & Networking",
    count: "10",
    tone: s.toneButter,
    boost: "Request flow & scoping",
    left: ["Requirements", "Estimation", "Client–Server", "Latency"],
    right: ["DNS", "TCP/UDP", "HTTP/S", "Sync/Async"],
    narrator: "Start here: learn how requirements are scoped, how a request crosses the network, and how speed and uptime are measured.",
  },
  {
    num: "02",
    title: "Scaling & Caching",
    count: "7",
    tone: s.toneSky,
    boost: "Speed & traffic capacity",
    left: ["Scaling", "Load Balancers", "Stateless"],
    right: ["Caching", "CDN", "SQL/NoSQL"],
    narrator: "Learn how apps grow past one machine using load distribution, stateless servers, fast memory, and edge delivery.",
  },
  {
    num: "03",
    title: "APIs, Services & Data",
    count: "11",
    tone: s.toneMint,
    boost: "Service boundaries & data",
    left: ["REST/gRPC", "API Gateway", "Queues"],
    right: ["Microservices", "Indexing", "ACID"],
    narrator: "Learn how services communicate reliably, split monoliths cleanly, and keep database queries fast and accurate.",
  },
  {
    num: "04",
    title: "Reliability & Security",
    count: "8",
    tone: s.tonePeach,
    boost: "Uptime, safety & health",
    left: ["Rate Limit", "Circuit Breaker", "Auth"],
    right: ["Auto Scaling", "SLA/SLO", "Tracing"],
    narrator: "Learn how systems stay safe under abuse or sudden failures and how teams monitor latency, errors, and traffic.",
  },
  {
    num: "05",
    title: "Distributed Systems",
    count: "22",
    tone: s.toneLavender,
    boost: "Consistency & global scale",
    left: ["Sharding", "CAP", "Hashing", "Quorums"],
    right: ["Kafka", "Raft", "Locks", "Multi-Region"],
    narrator: "Learn how large platforms coordinate data across many machines and regions without losing consistency or durability.",
  },
  {
    num: "06",
    title: "Real-World Practice",
    count: "29",
    tone: s.toneMint,
    boost: "End-to-end app design",
    left: ["URL Shortener", "Chat", "News Feed"],
    right: ["Uber", "Payments", "Video", "Search"],
    narrator: "Put all five categories together by designing real products step by step — from easy warm-ups to hard distributed systems.",
  },
] as const;

const ONE_LINE_ANSWER =
  "System Design is planning how all the parts of an app work together so it stays fast, reliable, and easy to grow when lots of people use it.";

export function IntroRoadmapScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const { idx, pick } = useComicIndex(at, ROADMAP_CATEGORIES.length, onPick);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(ONE_LINE_ANSWER);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={s.wrap}>
      <div className={s.page}>
        <div className={s.headerBar}>
          <div className={s.headerLeft}>
            <span className={s.issueTag}>Page 2 of 2</span>
            <span className={s.pageTitle}>System Design Roadmap</span>
          </div>
          <div className={s.treeLegend}>
            <span className={s.treeLegendItem}>
              <span className={s.legendSwatch} />
              Selected
            </span>
            <span className={s.treeLegendItem}>
              <span className={s.legendLine} />
              Topics
            </span>
            <span className={s.pageHint}>87 topics · 01 → 06</span>
          </div>
        </div>

        <div className={s.treeWrap} role="list" aria-label="Sequential System Design Roadmap">
          {ROADMAP_CATEGORIES.map((cat, i) => {
            const active = i === idx;
            const isFirst = i === 0;
            return (
              <div
                key={cat.num}
                role="listitem"
                className={`${s.treeRow} ${isFirst ? "" : s.treeRowSpaced}`}
              >
                {/* Left topic branches */}
                <div className={`${s.branchSide} ${s.branchLeft} ${active ? s.branchActive : ""}`}>
                  {cat.left.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => pick(i)}
                      className={`${s.leafPill} ${active ? s.leafPillActive : ""}`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>

                {/* Center sequential milestone node */}
                <div className={`${s.treeSpine} ${isFirst ? s.treeSpineFirst : ""}`}>
                  <span className={s.treeArrow} aria-hidden="true" />
                  <button
                    type="button"
                    onClick={() => pick(i)}
                    className={`${s.treeNode} ${cat.tone} ${active ? s.treeNodeActive : ""}`}
                    aria-pressed={active}
                  >
                    <div className={s.treeNodeTop}>
                      <span className={`${s.catNum} ${active ? s.catNumActive : ""}`}>{cat.num}</span>
                      <span className={s.catCount}>{cat.count} topics</span>
                    </div>
                    <div className={s.treeNodeTitle}>{cat.title}</div>
                    <div className={s.treeNodeBoost}>Boosts: {cat.boost}</div>
                  </button>
                </div>

                {/* Right topic branches */}
                <div className={`${s.branchSide} ${s.branchRight} ${active ? s.branchActive : ""}`}>
                  {cat.right.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => pick(i)}
                      className={`${s.leafPill} ${active ? s.leafPillActive : ""}`}
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className={s.narrator} data-point-now="">
          <span className={s.narratorPill}>Step {ROADMAP_CATEGORIES[idx].num}</span>
          <span>{ROADMAP_CATEGORIES[idx].narrator}</span>
        </div>

        <div className={s.takeawayBox}>
          <div className={s.takeawayBody}>
            <span className={s.takeawayLabel}>Your 1-line interview answer</span>
            <p className={s.takeawayQuote}>&ldquo;{ONE_LINE_ANSWER}&rdquo;</p>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className={`${s.copyBtn} ${copied ? s.copyBtnDone : ""}`}
          >
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
      </div>
    </div>
  );
}
