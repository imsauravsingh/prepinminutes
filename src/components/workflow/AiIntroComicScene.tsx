"use client";

/*
 * 2-page interactive guide for "Introduction to AI System Design & Architectural Thinking":
 *   1. AiIntroComicWhatScene (Page 1, moments: 3) — 1 Demo -> Real Users -> Smart Assistant Team
 *   2. AiIntroRoadmapScene   (Page 2, moments: 6) — Categorized 100-topic AI System Design Roadmap
 *
 * Reuses IntroSdComicScene.module.css so layout, pastel palette, and comic borders match
 * "Intro to System Design" pixel-for-pixel.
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
 * SIMPLE EXPRESSIVE COMIC CHARACTER & BOT
 * ========================================================================== */

function Face({
  cx,
  cy,
  r = 15,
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
          <rect x={cx - 9.5} y={cy - 4} width="8" height="5.2" rx="2" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.6" />
          <rect x={cx + 1.5} y={cy - 4} width="8" height="5.2" rx="2" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.6" />
          <line x1={cx - 1.5} y1={cy - 1.2} x2={cx + 1.5} y2={cy - 1.2} stroke="#2a2622" strokeWidth="1.6" />
        </g>
      ) : (
        <g>
          <circle cx={cx - r * 0.34} cy={cy - 1} r={r * 0.11} fill="#2a2622" />
          <circle cx={cx + r * 0.34} cy={cy - 1} r={r * 0.11} fill="#2a2622" />
        </g>
      )}
      {mood === "shock" ? (
        <ellipse cx={cx} cy={cy + r * 0.42} rx={r * 0.21} ry={r * 0.26} fill="#d45540" stroke="#2a2622" strokeWidth="1.6" />
      ) : (
        <path
          d={`M ${cx - 5.2} ${cy + 5} Q ${cx} ${cy + 11} ${cx + 5.2} ${cy + 5}`}
          fill="none"
          stroke="#2a2622"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

function BotHead({ cx, cy, mood = "happy" }: { cx: number; cy: number; mood?: "happy" | "dizzy" }) {
  return (
    <g>
      <line x1={cx} y1={cy - 22} x2={cx} y2={cy - 30} stroke="#2a2622" strokeWidth="2.1" strokeLinecap="round" />
      <circle cx={cx} cy={cy - 32} r="3.6" fill={mood === "dizzy" ? "#ffb5a6" : "#b9f09f"} stroke="#2a2622" strokeWidth="1.7" />
      <rect x={cx - 22} y={cy - 21} width="44" height="36" rx="10" fill={mood === "dizzy" ? "#fff1ec" : "#eef6ff"} stroke="#2a2622" strokeWidth="2.1" />
      <rect x={cx - 27} y={cy - 8} width="5" height="12" rx="2.5" fill="#d9cfff" stroke="#2a2622" strokeWidth="1.7" />
      <rect x={cx + 22} y={cy - 8} width="5" height="12" rx="2.5" fill="#d9cfff" stroke="#2a2622" strokeWidth="1.7" />
      {mood === "dizzy" ? (
        <g stroke="#d45540" strokeWidth="2.2" strokeLinecap="round">
          <path d={`M ${cx - 12} ${cy - 9} L ${cx - 5} ${cy - 2} M ${cx - 5} ${cy - 9} L ${cx - 12} ${cy - 2}`} />
          <path d={`M ${cx + 5} ${cy - 9} L ${cx + 12} ${cy - 2} M ${cx + 12} ${cy - 9} L ${cx + 5} ${cy - 2}`} />
          <path d={`M ${cx - 9} ${cy + 6} Q ${cx - 4} ${cy + 2} ${cx} ${cy + 6} Q ${cx + 4} ${cy + 10} ${cx + 9} ${cy + 6}`} fill="none" stroke="#2a2622" strokeWidth="2" />
        </g>
      ) : (
        <g>
          <circle cx={cx - 8} cy={cy - 5} r="3.2" fill="#2a2622" />
          <circle cx={cx + 8} cy={cy - 5} r="3.2" fill="#2a2622" />
          <path d={`M ${cx - 7} ${cy + 5} Q ${cx} ${cy + 11} ${cx + 7} ${cy + 5}`} fill="none" stroke="#3d8b55" strokeWidth="2.3" strokeLinecap="round" />
        </g>
      )}
    </g>
  );
}

/* ============================================================================
 * PAGE 1 — WHAT IS AI SYSTEM DESIGN? (pure real-world story, ZERO jargon)
 * ========================================================================== */

const AI_WHAT_PANELS = [
  {
    num: "Panel 1",
    sfx: "NICE!",
    sfxTone: s.sfxOk,
    tone: s.toneMint,
    bubble: "Whoa, it answered in 1 prompt!",
    bubbleClass: "",
    capTitle: "One Simple Demo",
    capText: "Ask one question, get a clever reply right away.",
    narrator: "Anyone can wire up an AI demo in 10 minutes — one message goes in, one smooth reply comes back.",
  },
  {
    num: "Panel 2",
    sfx: "WHOA!",
    sfxTone: s.sfxBoom,
    tone: s.tonePeach,
    bubble: "It made up our refund rule AND stalled!",
    bubbleClass: s.bubbleCenter,
    capTitle: "Real Users Show Up",
    capText: "It guesses facts, waits seconds, and costs money per reply.",
    narrator: "Unlike regular code, an AI helper can sound 100% confident while guessing wrong, slowing down, or leaking private info.",
  },
  {
    num: "Panel 3",
    sfx: "AHA!",
    sfxTone: s.sfxAha,
    tone: s.toneSky,
    bubble: "Give the smart intern a handbook & checks!",
    bubbleClass: "",
    capTitle: "The Big Idea",
    capText: "Wrap clear systems around the AI so every reply stays safe.",
    narrator: "AI System Design is building the office around the AI — giving it the right handbook, safety rules, speed, and checks.",
  },
] as const;

export function AiIntroComicWhatScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const { idx, pick } = useComicIndex(at, AI_WHAT_PANELS.length, onPick);

  return (
    <div className={s.wrap}>
      <div className={s.page}>
        <div className={s.headerBar}>
          <div className={s.headerLeft}>
            <span className={s.issueTag}>Page 1 of 2</span>
            <span className={s.pageTitle}>What is AI System Design?</span>
          </div>
          <span className={s.pageHint}>Click a panel or press Next</span>
        </div>

        <div className={s.grid3}>
          {AI_WHAT_PANELS.map((p, i) => {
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
                      <rect x="16" y="94" width="188" height="10" rx="4" fill="#d9b68c" stroke="#2a2622" strokeWidth="2.1" />
                      {/* Builder */}
                      <rect x="34" y="66" width="36" height="28" rx="10" fill="#6f9fd8" stroke="#2a2622" strokeWidth="2.1" />
                      <Face cx={52} cy={48} r={15} mood="happy" />
                      {/* Chat sparkle arrow */}
                      <path d="M 79 62 L 122 62" stroke="#2a2622" strokeWidth="2.1" strokeDasharray="4 3" />
                      <polygon points="122,57 132,62 122,67" fill="#3d8b55" stroke="#2a2622" strokeWidth="1.3" />
                      {/* Friendly AI bot */}
                      <rect x="142" y="72" width="44" height="22" rx="8" fill="#bfe7b0" stroke="#2a2622" strokeWidth="2" />
                      <BotHead cx={164} cy={53} mood="happy" />
                      {/* Check bubble */}
                      <rect x="86" y="20" width="52" height="22" rx="8" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                      <path d="M 97 31 L 103 36 L 113 26" fill="none" stroke="#3d8b55" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                      <text x="124" y="34" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#1c4a26">OK!</text>
                      <text x="110" y="117" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1c4a26">1 prompt → neat reply!</text>
                    </svg>
                  )}
                  {i === 1 && (
                    <svg viewBox="0 0 220 124" className={s.artSvg} aria-hidden="true">
                      <rect x="74" y="5" width="72" height="19" rx="9.5" fill="#ffda6a" stroke="#2a2622" strokeWidth="1.8" />
                      <text x="110" y="17.8" textAnchor="middle" fontSize="9.2" fontWeight="900" fill="#2a2622">WAIT 8 SEC</text>
                      {/* Warning tags */}
                      <rect x="12" y="32" width="60" height="16" rx="4.5" fill="#ffb5a6" stroke="#2a2622" strokeWidth="1.5" />
                      <text x="42" y="42.8" textAnchor="middle" fontSize="7.3" fontWeight="900" fill="#6e1c11">WRONG FACT!</text>
                      <rect x="148" y="32" width="60" height="16" rx="4.5" fill="#ffb5a6" stroke="#2a2622" strokeWidth="1.5" />
                      <text x="178" y="42.8" textAnchor="middle" fontSize="7.3" fontWeight="900" fill="#6e1c11">HIGH BILL $$$</text>
                      {/* Shocked customers */}
                      <Face cx={30} cy={78} r={11} skin="#f5cba7" hair="#5c3a21" mood="shock" />
                      <Face cx={190} cy={78} r={11} skin="#d9a57e" hair="#2a2622" mood="shock" />
                      {/* Dizzy bot */}
                      <rect x="88" y="80" width="44" height="19" rx="7" fill="#ffd9cc" stroke="#d45540" strokeWidth="2" />
                      <BotHead cx={110} cy={61} mood="dizzy" />
                      <text x="110" y="117" textAnchor="middle" fontSize="8.8" fontWeight="900" fill="#6e1c11">Confident… but guessing!</text>
                    </svg>
                  )}
                  {i === 2 && (
                    <svg viewBox="0 0 220 124" className={s.artSvg} aria-hidden="true">
                      {/* Mentor */}
                      <rect x="12" y="72" width="34" height="28" rx="9" fill="#6f53a6" stroke="#2a2622" strokeWidth="2" />
                      <Face cx={29} cy={54} r={14.5} skin="#e5b890" hair="#4d4640" mood="cool" />
                      {/* Clean analogy card */}
                      <rect x="56" y="14" width="154" height="92" rx="9" fill="#fff" stroke="#2a2622" strokeWidth="2" />
                      <text x="133" y="30" textAnchor="middle" fontSize="7.9" fontWeight="900" fill="#163b69">SMART ASSISTANT TEAM</text>
                      <rect x="64" y="38" width="66" height="26" rx="6" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="97" y="54" textAnchor="middle" fontSize="8" fontWeight="900" fill="#163b69">1. Handbook</text>
                      <rect x="136" y="38" width="66" height="26" rx="6" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="169" y="54" textAnchor="middle" fontSize="8" fontWeight="900" fill="#1c4a26">2. Rules</text>
                      <rect x="64" y="71" width="66" height="26" rx="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="97" y="87" textAnchor="middle" fontSize="8" fontWeight="900" fill="#5d3f08">3. Reviewer</text>
                      <rect x="136" y="71" width="66" height="26" rx="6" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.7" />
                      <text x="169" y="87" textAnchor="middle" fontSize="8" fontWeight="900" fill="#3c2069">4. Fast Lane</text>
                      <text x="133" y="119" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#163b69">Facts + checks = trusted AI!</text>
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
          <span>{AI_WHAT_PANELS[idx].narrator}</span>
        </div>

        <div className={s.takeawayBox}>
          <div className={s.takeawayBody}>
            <span className={s.takeawayLabel}>Remember just this one line</span>
            <p className={s.takeawayQuote}>
              &ldquo;An <strong>AI model</strong> is like a brilliant intern. <strong>AI System Design</strong> is the handbook, rules, and checks that make it safe for real customers.&rdquo;
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * PAGE 2 — AI SYSTEM DESIGN ROADMAP (6 categories covering all 100 topics)
 * ========================================================================== */

const AI_ROADMAP_CATEGORIES = [
  {
    num: "01",
    title: "Foundations & LLM Basics",
    count: "10",
    tone: s.toneButter,
    boost: "AI basics & prompts",
    left: ["AI vs ML vs GenAI", "Tokens", "Embeddings"],
    right: ["Prompting", "Streaming", "JSON Outputs"],
    narrator: "Start here: understand how AI differs from regular code, how models read tokens and embeddings, and how to call LLM APIs cleanly.",
  },
  {
    num: "02",
    title: "Knowledge & App Design",
    count: "18",
    tone: s.toneSky,
    boost: "Grounded answers & apps",
    left: ["Chunking", "Vector DBs", "RAG"],
    right: ["Tool Calling", "Memory", "AI Gateway"],
    narrator: "Connect models to real documents and tools using chunking, vector search, RAG, memory, and reliable gateways.",
  },
  {
    num: "03",
    title: "Advanced AI & Agents",
    count: "15",
    tone: s.toneMint,
    boost: "Reasoning & agents",
    left: ["GraphRAG", "Multi-Agent", "MCP & A2A"],
    right: ["Fine-Tuning", "MoE", "Reasoning"],
    narrator: "Go deeper into multi-step retrieval, cooperating agents, MCP tools, fine-tuning (LoRA/QLoRA), and modern reasoning models.",
  },
  {
    num: "04",
    title: "Security & Control",
    count: "14",
    tone: s.tonePeach,
    boost: "Trust, privacy & safety",
    left: ["Prompt Injection", "PII Privacy", "Access Control"],
    right: ["Guardrails", "Grounding", "Sandboxing"],
    narrator: "Protect users and company data from prompt attacks, hallucinations, unauthorized actions, and leaky documents.",
  },
  {
    num: "05",
    title: "Observe, Speed & Scale",
    count: "21",
    tone: s.toneLavender,
    boost: "Quality, cost & uptime",
    left: ["Tracing", "Evals", "Drift Alerts"],
    right: ["Routing", "Caching", "GPU Serving"],
    narrator: "Measure answer quality automatically, slash token cost and latency with routing and caching, and scale serving reliably.",
  },
  {
    num: "06",
    title: "Real-World Practice",
    count: "22",
    tone: s.toneMint,
    boost: "End-to-end AI interviews",
    left: ["ChatGPT", "Voice AI", "Perplexity"],
    right: ["Copilot", "Coding Agent", "Enterprise RAG"],
    narrator: "Apply all five layers by designing real AI products step by step — from chatbots and voice assistants to autonomous agents.",
  },
] as const;

const AI_ONE_LINE_ANSWER =
  "AI System Design is wrapping retrieval, safety guardrails, fast streaming, evaluations, and cost limits around an AI model so real users get trustworthy answers reliably.";

export function AiIntroRoadmapScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const { idx, pick } = useComicIndex(at, AI_ROADMAP_CATEGORIES.length, onPick);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(AI_ONE_LINE_ANSWER);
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
            <span className={s.pageTitle}>AI System Design Roadmap</span>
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
            <span className={s.pageHint}>100 topics · 01 → 06</span>
          </div>
        </div>

        <div className={s.treeWrap} role="list" aria-label="Sequential AI System Design Roadmap">
          {AI_ROADMAP_CATEGORIES.map((cat, i) => {
            const active = i === idx;
            const isFirst = i === 0;
            return (
              <div
                key={cat.num}
                role="listitem"
                className={`${s.treeRow} ${isFirst ? "" : s.treeRowSpaced}`}
              >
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
          <span className={s.narratorPill}>Step {AI_ROADMAP_CATEGORIES[idx].num}</span>
          <span>{AI_ROADMAP_CATEGORIES[idx].narrator}</span>
        </div>

        <div className={s.takeawayBox}>
          <div className={s.takeawayBody}>
            <span className={s.takeawayLabel}>Your 1-line interview answer</span>
            <p className={s.takeawayQuote}>&ldquo;{AI_ONE_LINE_ANSWER}&rdquo;</p>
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
