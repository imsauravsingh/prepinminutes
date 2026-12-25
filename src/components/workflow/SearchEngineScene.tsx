"use client";

/*
 * Bespoke white-stage visual scenes for Design a Search Engine & Web Crawler:
 *   1. SearchEngineIntroScene     (se-intro, moments: 4)        — End-user intro: The Pain, Type Query, Ranked Results, Open Best Page
 *   2. SearchEnginePillarsScene   (se-pillars, moments: 2)      — Web Crawler (Discover) vs Inverted Index (Find Fast) + At a glance + mini SVG
 *   3. SearchEngineSizingScene    (se-sizing, moments: 6)       — Scope, 1B Pages, Crawl Bandwidth, Dedup Hashing, Inverted Index Size, Query SLA
 *   4. SearchEngineArchScene      (se-architecture, moments: 6) — Seed Queue, Politeness & DNS, Parser & Dedup, Inverted Index, PageRank Score, Shard Query
 *   5. SearchEngineTradeoffsScene (se-tradeoffs, moments: 4)    — 2×2 spotlight: BFS vs Priority Crawl, Freshness vs Politeness, Doc vs Term Sharding, Spam & Traps
 *   6. SearchEngineChooseScene    (se-choose, moments: 4)       — Whole Web Search, E-Commerce Catalog, Docs Site Search, News Freshness
 *   7. SearchEngineInterviewScene (se-interview, moments: 5)    — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./SearchEngineScene.module.css";

/* ============================================================================
 * 1. STEP 1 — WHAT IS A SEARCH ENGINE? (4-Step Next-Synced User Story · ZERO JARGON)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Type Query", "3 · Ranked Results", "4 · Open Best Page"] as const;

const SEARCH_PRESETS = [
  {
    query: "best pasta recipe",
    wordKey: "pasta",
    shelfGroup: 2, // 0: A–G, 1: H–O, 2: P–S, 3: T–Z
    pageIds: ["P12", "P45", "P88"],
    results: [
      {
        rank: "#1",
        pageId: "P12",
        title: "15-Minute Creamy Garlic Pasta",
        url: "kitchenjoy.example/garlic-pasta",
        snippet: "4.9 ★ · Simple 5-ingredient dinner with step-by-step photos.",
      },
      {
        rank: "#2",
        pageId: "P45",
        title: "Authentic Italian Pasta Dough Guide",
        url: "nonna.example/fresh-pasta",
        snippet: "Easy flour, egg, and sauce tips loved by home cooks.",
      },
      {
        rank: "#3",
        pageId: "P88",
        title: "One-Pot Tomato Basil Pasta",
        url: "quickmeals.example/tomato-pasta",
        snippet: "Zero-drain weeknight recipe ready in 12 minutes.",
      },
    ],
  },
  {
    query: "weather tokyo",
    wordKey: "weather",
    shelfGroup: 3,
    pageIds: ["P07", "P29", "P64"],
    results: [
      {
        rank: "#1",
        pageId: "P07",
        title: "Tokyo Live Forecast — 21°C Partly Cloudy",
        url: "skywatch.example/tokyo-today",
        snippet: "10% rain chance · Gentle breeze through tonight.",
      },
      {
        rank: "#2",
        pageId: "P29",
        title: "Tokyo 7-Day Weather & Packing Tips",
        url: "travelcast.example/tokyo-week",
        snippet: "Mild mornings; pack a light jacket after sunset.",
      },
      {
        rank: "#3",
        pageId: "P64",
        title: "Central Tokyo Live Sky & Rain Map",
        url: "rainmap.example/tokyo-live",
        snippet: "Clear skies across Shibuya and Shinjuku for 6 hours.",
      },
    ],
  },
  {
    query: "learn python",
    wordKey: "python",
    shelfGroup: 2,
    pageIds: ["P03", "P19", "P52"],
    results: [
      {
        rank: "#1",
        pageId: "P03",
        title: "Python for Complete Beginners (Free)",
        url: "codepath.example/python-start",
        snippet: "Friendly 10-minute lessons — build your first app today.",
      },
      {
        rank: "#2",
        pageId: "P19",
        title: "50 Bite-Sized Python Practice Projects",
        url: "buildlab.example/python-mini",
        snippet: "Learn by building small games, lists, and everyday tools.",
      },
      {
        rank: "#3",
        pageId: "P52",
        title: "Visual Python Cheat Sheet (1 Page)",
        url: "studycards.example/python-sheet",
        snippet: "Clear everyday examples you can copy and try right away.",
      },
    ],
  },
] as const;

const SHELF_TABS = ["A–G", "H–O", "P–S", "T–Z"] as const;

export function SearchEngineIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [presetIdx, setPresetIdx] = useState(0);
  const [queryText, setQueryText] = useState<string>(SEARCH_PRESETS[0].query);
  const [pickedResult, setPickedResult] = useState(0);
  const [override, setOverride] = useState<{ at: number; searched?: boolean; opened?: boolean } | null>(null);

  const cur = override && override.at === step ? override : null;
  const hasQuery = step >= 1 || Boolean(cur?.searched);
  const showResults = cur?.searched ?? step >= 2;
  const isOpened = cur?.opened ?? step >= 3;

  const activePreset = SEARCH_PRESETS[presetIdx];
  const topMatch = activePreset.results[pickedResult] ?? activePreset.results[0];
  const focusRight = step === 1;

  const pickPreset = (i: number) => {
    setPresetIdx(i);
    setQueryText(SEARCH_PRESETS[i].query);
    setPickedResult(0);
    setOverride({ at: step, searched: step >= 2, opened: step >= 3 });
    if (step === 0) onPick?.(1);
  };

  const handleSearch = () => {
    if (!queryText.trim()) return;
    setOverride({ at: step, searched: true, opened: false });
    if (step < 2) onPick?.(2);
  };

  const handleOpenResult = (idx: number) => {
    setPickedResult(idx);
    setOverride({ at: step, searched: true, opened: true });
    onPick?.(3);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Search magic</span>
        <span>
          See why searching millions of web pages by hand fails, and how a <b>Search Box</b> paired with a pre-built <b>Library Spider &amp; Word Book</b> returns ranked answers in <b>0.18 seconds</b> — try clicking any query!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user search story steps">
            {INTRO_STEPS.map((label, i) => (
              <button
                key={label}
                type="button"
                className={s.pillCompact}
                aria-pressed={step === i}
                onClick={() => onPick?.(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className={s.stageBadge} data-tone="client">No jargon yet</span>
        </div>

        <div className={s.magicGrid}>
          {/* LEFT PANEL: Search Bar & Ranked Results */}
          <div
            className={s.magicPanel}
            data-focus={!focusRight}
            data-point-now={!focusRight ? "" : undefined}
            data-point-under={!focusRight ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 1 ? 2 : step)}
          >
            <div className={s.magicPanelHead} data-tone={step === 0 ? "bad" : showResults ? "ok" : "client"}>
              <span className={s.magicPanelTitle}>⌕ Search Bar &amp; Ranked Results</span>
              <span className={s.magicStatusPill} data-tone={step === 0 ? "bad" : isOpened ? "ok" : showResults ? "ok" : "warn"}>
                {step === 0 ? "No Catalog" : step === 1 ? "Query Ready" : isOpened ? "Opened #1 ✓" : "0.18s · Top 3"}
              </span>
            </div>

            <div className={s.magicPanelBody}>
              <div className={s.presetRow}>
                <span className={s.presetLabel}>Try:</span>
                {SEARCH_PRESETS.map((it, i) => (
                  <button
                    key={it.query}
                    type="button"
                    className={s.presetBtn}
                    aria-pressed={presetIdx === i && queryText === it.query}
                    onClick={(e) => {
                      e.stopPropagation();
                      pickPreset(i);
                    }}
                  >
                    {it.query}
                  </button>
                ))}
              </div>

              <div className={s.searchPillWrap} data-active={hasQuery}>
                <span className={s.searchIcon} aria-hidden="true">⌕</span>
                <input
                  id="se-demo-input"
                  type="text"
                  className={s.searchPillInput}
                  aria-label="Search query"
                  value={hasQuery ? queryText : ""}
                  onChange={(e) => {
                    setQueryText(e.target.value);
                    setOverride({ at: step, searched: false, opened: false });
                  }}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Type what you want to find..."
                />
                <button
                  type="button"
                  className={s.searchGoBtn}
                  data-hot={step === 0 || step === 1}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSearch();
                  }}
                >
                  Search →
                </button>
              </div>

              {step === 0 && !showResults ? (
                <div className={s.painPanelBox}>
                  <div className={s.painHeadRow}>
                    <span className={s.statChip} data-tone="bad">⚠ Millions of pages · No table of contents</span>
                  </div>
                  <svg
                    className={s.painMiniSvg}
                    viewBox="0 0 260 88"
                    role="img"
                    aria-label="Scattered pile of unlabelled web pages with no table of contents"
                  >
                    <rect x="0" y="0" width="260" height="88" rx="9" fill="#fdf6f4" stroke="#ecc0b7" strokeWidth="1.2" />
                    {/* Scattered tilted page cards */}
                    <g transform="translate(18, 22) rotate(-9)">
                      <rect width="46" height="32" rx="5" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.2" />
                      <line x1="7" y1="11" x2="36" y2="11" stroke="#6f89b2" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="7" y1="18" x2="29" y2="18" stroke="#9bbbe8" strokeWidth="2" strokeLinecap="round" />
                      <text x="23" y="28" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#1e3568">Page ?</text>
                    </g>
                    <g transform="translate(64, 14) rotate(7)">
                      <rect width="46" height="32" rx="5" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.2" />
                      <line x1="7" y1="11" x2="34" y2="11" stroke="#b7852b" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="7" y1="18" x2="26" y2="18" stroke="#e2c179" strokeWidth="2" strokeLinecap="round" />
                      <text x="23" y="28" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#6b4910">Page ?</text>
                    </g>
                    <g transform="translate(36, 44) rotate(4)">
                      <rect width="46" height="32" rx="5" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.2" />
                      <line x1="7" y1="11" x2="37" y2="11" stroke="#7d5db5" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="7" y1="18" x2="28" y2="18" stroke="#c5afe8" strokeWidth="2" strokeLinecap="round" />
                      <text x="23" y="28" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#4f3285">Page ?</text>
                    </g>
                    <g transform="translate(92, 42) rotate(-6)">
                      <rect width="46" height="32" rx="5" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.2" />
                      <line x1="7" y1="11" x2="35" y2="11" stroke="#5b8844" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="7" y1="18" x2="31" y2="18" stroke="#9ec57f" strokeWidth="2" strokeLinecap="round" />
                      <text x="23" y="28" textAnchor="middle" fontSize="6.8" fontWeight="800" fill="#244019">Page ?</text>
                    </g>
                    {/* Right side slow warning badge */}
                    <rect x="150" y="16" width="100" height="56" rx="8" fill="#fff" stroke="#a8402f" strokeWidth="1.3" strokeDasharray="3 2" />
                    <text x="200" y="34" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#a8402f">Reading 1 by 1...</text>
                    <text x="200" y="49" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7c271b">Hours! ⏳</text>
                    <text x="200" y="63" textAnchor="middle" fontSize="7.4" fontWeight="700" fill="#6f665c">1B+ scattered sites</text>
                  </svg>
                  <p className={s.magicHintText}>
                    Without a pre-built Word Book, searching live would have to open millions of pages one by one. Click <b>Search →</b> or <b>Next</b>!
                  </p>
                </div>
              ) : !showResults ? (
                <div className={s.readyPanelBox}>
                  <div className={s.painHeadRow}>
                    <span className={s.statChip}>Query: &ldquo;{queryText}&rdquo;</span>
                    <span className={s.statChip} data-tone="ok">Checking Word Book →</span>
                  </div>
                  <p className={s.magicHintText}>
                    Notice the magic: we do <b>not</b> visit millions of websites while you wait. Your words jump straight to the pre-filed <b>A–Z Word Book</b> on the right!
                  </p>
                  <div className={s.readyPreviewStrip}>
                    <span>Looking up <b>&ldquo;{activePreset.wordKey}&rdquo;</b></span>
                    <span>→ {activePreset.pageIds.join(", ")}</span>
                  </div>
                </div>
              ) : (
                <div className={s.resultsPanelBox}>
                  <div className={s.resultTop}>
                    <span className={s.statChip} data-tone="ok">⚡ 3 top matches in 0.18s</span>
                    <span className={s.statChip} data-hot={isOpened}>
                      {isOpened ? "✓ Opened best page!" : "Click any result"}
                    </span>
                  </div>
                  <div className={s.webResultList}>
                    {activePreset.results.map((r, ri) => (
                      <button
                        key={r.url}
                        type="button"
                        className={s.webResultBtn}
                        data-picked={isOpened && pickedResult === ri}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenResult(ri);
                        }}
                      >
                        <span className={s.rankPill} data-top={ri === 0}>{r.rank}</span>
                        <span className={s.resultMeta}>
                          <span className={s.resultHeadLine}>
                            <span className={s.resultTitle}>{r.title}</span>
                            <span className={s.pageRefTag}>{r.pageId}</span>
                          </span>
                          <span className={s.resultUrl}>{r.url}</span>
                          <span className={s.resultSnippet}>{r.snippet}</span>
                        </span>
                      </button>
                    ))}
                  </div>

                  {isOpened && (
                    <div className={s.openedCard} role="status">
                      <span className={s.openedHead}>✓ Opened best match right away!</span>
                      <span className={s.openedUrl}>https://{topMatch.url}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* CENTER: Live Index Bridge */}
          <div className={s.indexBridge} aria-hidden="true">
            <span
              className={s.bridgePill}
              data-tone={step === 0 ? "pain" : step === 1 ? "ping" : "ok"}
            >
              {step === 0 ? "No Map" : step === 1 ? "Ask Book" : step === 2 ? "0.18s" : "Direct"}
            </span>
            <svg viewBox="0 0 54 44" width="54" height="44" className={s.bridgeSvg}>
              {step === 0 ? (
                <>
                  <line x1="4" y1="22" x2="50" y2="22" stroke="#e09a8e" strokeWidth="2.2" strokeDasharray="4 4" />
                  <circle cx="27" cy="22" r="9" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="27" y="25.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">✕</text>
                </>
              ) : (
                <>
                  <path d="M 5 16 L 47 16" stroke={step === 1 ? "#b7852b" : "#9bbbe8"} strokeWidth="2" strokeDasharray="3 3" />
                  <polygon points="46,12 53,16 46,20" fill={step === 1 ? "#b7852b" : "#9bbbe8"} />
                  <path d="M 49 28 L 7 28" stroke={step >= 2 ? "#244019" : "#cfc4b4"} strokeWidth="2.2" />
                  <polygon points="8,24 1,28 8,32" fill={step >= 2 ? "#244019" : "#cfc4b4"} />
                  {step === 1 && (
                    <circle r="3.6" fill="#b7852b" stroke="#fff" strokeWidth="1">
                      <animateMotion dur="1.3s" repeatCount="indefinite" path="M 6 16 L 46 16" />
                    </circle>
                  )}
                  {step >= 2 && (
                    <circle r="3.8" fill="#244019" stroke="#fff" strokeWidth="1">
                      <animateMotion dur="1.1s" repeatCount="indefinite" path="M 48 28 L 8 28" />
                    </circle>
                  )}
                </>
              )}
            </svg>
            <span className={s.bridgeSub}>
              {step === 0 ? "Blocked" : step === 1 ? "Word →" : step === 2 ? "← Ranked" : "✓ Live"}
            </span>
          </div>

          {/* RIGHT PANEL: Library Spider & Word Book */}
          <div
            className={s.magicPanel}
            data-book="true"
            data-focus={focusRight}
            data-point-now={focusRight ? "" : undefined}
            data-point-under={focusRight ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 1 ? 2 : 3)}
          >
            <div className={s.magicPanelHead} data-tone={step === 0 ? "bad" : "book"}>
              <span className={s.magicPanelTitle}>🕷 Library Spider &amp; Word Book</span>
              <span className={s.magicStatusPill} data-tone={step === 0 ? "bad" : step === 1 ? "warn" : "ok"}>
                {step === 0 ? "Not Built" : step === 1 ? "Filing A–Z" : step === 2 ? "Instant Match" : "Bookmarked"}
              </span>
            </div>

            <div className={s.magicPanelBody}>
              {/* Animated SVG: Pastel Web-Page Cards + Crawling Spider Dot + A-Z Word Book Shelf */}
              <svg
                className={s.spiderCanvas}
                viewBox="0 0 268 176"
                role="img"
                aria-label="Library spider scanning pastel web page cards and filing words into an A to Z word book shelf"
              >
                {/* Soft cream library backdrop */}
                <rect x="0" y="0" width="268" height="176" rx="11" fill="#faf7f1" stroke="#e2d6c6" strokeWidth="1.2" />

                {/* Top zone label */}
                <text x="12" y="15" fontSize="7.8" fontWeight="800" fill="#6f665c" letterSpacing="0.04em">
                  WEB PAGES ON THE INTERNET
                </text>

                {/* 4 Pastel Web-Page Cards */}
                {step === 0 ? (
                  <>
                    <g transform="translate(18, 25) rotate(-7)">
                      <rect width="50" height="36" rx="6" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.3" />
                      <line x1="8" y1="12" x2="40" y2="12" stroke="#6f89b2" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="8" y1="20" x2="32" y2="20" stroke="#9bbbe8" strokeWidth="2" strokeLinecap="round" />
                      <text x="25" y="31" textAnchor="middle" fontSize="7" fontWeight="800" fill="#1e3568">Unlisted</text>
                    </g>
                    <g transform="translate(82, 21) rotate(6)">
                      <rect width="50" height="36" rx="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.3" />
                      <line x1="8" y1="12" x2="38" y2="12" stroke="#b7852b" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="8" y1="20" x2="29" y2="20" stroke="#e2c179" strokeWidth="2" strokeLinecap="round" />
                      <text x="25" y="31" textAnchor="middle" fontSize="7" fontWeight="800" fill="#6b4910">Unlisted</text>
                    </g>
                    <g transform="translate(144, 26) rotate(-5)">
                      <rect width="50" height="36" rx="6" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.3" />
                      <line x1="8" y1="12" x2="40" y2="12" stroke="#5b8844" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="8" y1="20" x2="34" y2="20" stroke="#9ec57f" strokeWidth="2" strokeLinecap="round" />
                      <text x="25" y="31" textAnchor="middle" fontSize="7" fontWeight="800" fill="#244019">Unlisted</text>
                    </g>
                    <g transform="translate(204, 22) rotate(8)">
                      <rect width="48" height="36" rx="6" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.3" />
                      <line x1="8" y1="12" x2="36" y2="12" stroke="#7d5db5" strokeWidth="2.2" strokeLinecap="round" />
                      <line x1="8" y1="20" x2="28" y2="20" stroke="#c5afe8" strokeWidth="2" strokeLinecap="round" />
                      <text x="24" y="31" textAnchor="middle" fontSize="7" fontWeight="800" fill="#4f3285">Unlisted</text>
                    </g>
                  </>
                ) : (
                  <>
                    {/* Tidy scanned pastel web-page cards */}
                    {[
                      { x: 14, fill: "#e2f2d7", stroke: "#244019", id: activePreset.pageIds[0], top: true },
                      { x: 78, fill: "#dfebf9", stroke: "#1e3568", id: activePreset.pageIds[1], top: false },
                      { x: 142, fill: "#fff3d6", stroke: "#6b4910", id: activePreset.pageIds[2], top: false },
                      { x: 206, fill: "#f2eaf9", stroke: "#4f3285", id: "P91", top: false },
                    ].map((card) => (
                      <g key={card.id} transform={`translate(${card.x}, 24)`}>
                        <rect
                          width="50"
                          height="36"
                          rx="6"
                          fill={card.fill}
                          stroke={isOpened && card.top ? "#244019" : "#2a2622"}
                          strokeWidth={isOpened && card.top ? "2" : "1.3"}
                        />
                        <line x1="8" y1="11" x2="40" y2="11" stroke={card.stroke} strokeWidth="2.1" strokeLinecap="round" opacity="0.7" />
                        <line x1="8" y1="18" x2="31" y2="18" stroke={card.stroke} strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
                        <text x="25" y="30" textAnchor="middle" fontSize="7.6" fontWeight="800" fill={card.stroke}>
                          {card.id}
                        </text>
                      </g>
                    ))}

                    {/* Dashed scan track & drop chute into Word Book */}
                    <path
                      d="M 39 62 L 39 74 L 231 74 L 231 62 M 134 74 L 134 94"
                      fill="none"
                      stroke="#7d5db5"
                      strokeWidth="1.5"
                      strokeDasharray="3 3"
                    />
                    <polygon points="130,92 134,98 138,92" fill="#7d5db5" />

                    {/* Animated Library Spider Dot scanning web pages */}
                    <g>
                      <circle r="7.5" fill="rgba(125, 93, 181, 0.2)" />
                      <circle r="4.5" fill="#4f3285" stroke="#fff" strokeWidth="1.3" />
                      {/* Tiny spider legs */}
                      <path d="M-7,-3 L-4,-1 M-7,2 L-4,1 M7,-3 L4,-1 M7,2 L4,1" stroke="#4f3285" strokeWidth="1.2" strokeLinecap="round" />
                      <animateMotion
                        dur="3.6s"
                        repeatCount="indefinite"
                        path="M 39 60 L 103 60 L 167 60 L 231 60 L 134 74 L 134 92 L 39 74 Z"
                      />
                    </g>

                    {/* Animated word token dropping into shelf */}
                    <g>
                      <circle r="3" fill="#b7852b" stroke="#fff" strokeWidth="1" />
                      <animateMotion dur="1.7s" repeatCount="indefinite" path="M 134 74 L 134 96" />
                    </g>
                  </>
                )}

                {/* Bottom zone: A–Z Word Book Shelf */}
                <text x="12" y="92" fontSize="7.8" fontWeight="800" fill="#6f665c" letterSpacing="0.04em">
                  A–Z WORD BOOK SHELF
                </text>

                {/* 4 Shelf Tabs */}
                {SHELF_TABS.map((tab, ti) => {
                  const tx = 12 + ti * 62;
                  const activeTab = step >= 1 && activePreset.shelfGroup === ti;
                  return (
                    <g key={tab} transform={`translate(${tx}, 98)`}>
                      <rect
                        width="56"
                        height="20"
                        rx="6"
                        fill={activeTab ? "#fff3d6" : "#fff"}
                        stroke={activeTab ? "#2a2622" : "#cfc4b4"}
                        strokeWidth={activeTab ? "1.6" : "1.2"}
                      />
                      <text
                        x="28"
                        y="13.2"
                        textAnchor="middle"
                        fontSize="8.5"
                        fontWeight="800"
                        fill={activeTab ? "#6b4910" : "#6f665c"}
                      >
                        {tab}
                      </text>
                    </g>
                  );
                })}

                {/* Open Word Book Entry Box */}
                {step === 0 ? (
                  <g transform="translate(12, 124)">
                    <rect width="244" height="42" rx="8" fill="#fdf3f1" stroke="#e09a8e" strokeWidth="1.4" strokeDasharray="4 3" />
                    <text x="122" y="18" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#a8402f">
                      Shelf is empty — no table of contents!
                    </text>
                    <text x="122" y="32" textAnchor="middle" fontSize="7.7" fontWeight="700" fill="#7c271b">
                      Every search has to hunt through billions of pages live.
                    </text>
                  </g>
                ) : (
                  <g transform="translate(12, 124)">
                    <rect
                      width="244"
                      height="42"
                      rx="8"
                      fill={step >= 2 ? "#f3f9ee" : "#fff"}
                      stroke={step >= 2 ? "#244019" : "#4f3285"}
                      strokeWidth="1.6"
                    />
                    <rect x="8" y="8" width="54" height="26" rx="6" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.2" />
                    <text x="35" y="24" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">
                      {activePreset.wordKey}
                    </text>
                    <text x="72" y="24" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">→</text>
                    {activePreset.pageIds.map((pid, pi) => (
                      <g key={pid} transform={`translate(${84 + pi * 52}, 10)`}>
                        <rect
                          width="44"
                          height="22"
                          rx="6"
                          fill={pi === 0 ? "#e2f2d7" : "#dfebf9"}
                          stroke={pi === 0 ? "#244019" : "#1e3568"}
                          strokeWidth={isOpened && pi === pickedResult ? "1.8" : "1.2"}
                        />
                        <text
                          x="22"
                          y="14"
                          textAnchor="middle"
                          fontSize="8.2"
                          fontWeight="800"
                          fill={pi === 0 ? "#244019" : "#1e3568"}
                        >
                          {pid}
                        </text>
                      </g>
                    ))}
                  </g>
                )}
              </svg>

              <div className={s.bookNoteBox} data-tone={step === 0 ? "bad" : step === 1 ? "book" : "ok"}>
                <b>
                  {step === 0
                    ? "Why it’s slow without a catalog"
                    : step === 1
                    ? "Night-shift helper at work"
                    : step === 2
                    ? "Instant A–Z lookup!"
                    : "Exact page bookmarked ✓"}
                </b>
                <span>
                  {step === 0
                    ? "Billions of pages sit in a giant unlabelled pile — nobody filed which page holds which words."
                    : step === 1
                    ? `A tiny Library Spider visits pages ahead of time and files “${activePreset.wordKey}” on shelf ${SHELF_TABS[activePreset.shelfGroup]}.`
                    : step === 2
                    ? `Jumps straight to “${activePreset.wordKey}” → ${activePreset.pageIds.join(", ")} and sorts the cleanest answers first in 0.18s.`
                    : `Hands you #1 (${topMatch.pageId}) so one tap opens the exact website you needed.`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Instant 0.2s answers</span>
              <span className={s.introBenefitPill}>Best pages first</span>
              <span className={s.introBenefitPill}>Pre-read catalog</span>
              <span className={s.introBenefitPill}>Stays fresh</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Google</span>
              <span className={s.introAppPill}>Bing</span>
              <span className={s.introAppPill}>DuckDuckGo</span>
              <span className={s.introAppPill}>Wikipedia</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full end-user story! Ready to see how engineers build it?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — TWO CORE ENGINES: WEB CRAWLER vs INVERTED INDEX (moments: 2)
 * ========================================================================== */

const SE_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Web Crawler (Discover)",
    icon: "/icons/searchengine/spider-web.jpg",
    badge: "Offline Write Path",
    meta: "Continuously fetches billions of web pages, extracts links, and skips duplicates politely",
    heading: "Web Crawler (Discover) — At a glance",
    tag: "~400 pages/sec · Polite",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a fleet of librarians visiting every bookstore in the world, photocopying new pages, and following footnotes to discover more books.",
      },
      {
        label: "What happens",
        text: "Starts from Seed URLs (Uniform Resource Locators), resolves DNS (Domain Name System), obeys robots.txt politeness delays, downloads HTML (Hypertext Markup Language), and queues newly found links.",
      },
      {
        label: "Deduplication guard",
        text: "Checks a URL-Seen Bloom Filter and SimHash content fingerprint so the crawler never loops forever or re-stores identical mirror pages.",
      },
      {
        label: "Why offline?",
        text: "Crawling 1 billion pages takes ~30 days continuously — doing it in the background keeps live user searches decoupled from slow external websites.",
      },
    ],
    pro: "Decoupling discovery from user queries means broken or slow third-party websites never slow down search results.",
    con: "Without per-host politeness queues and loop detection, a fast crawler accidentally DDoS-es (Distributed Denial of Service) small sites or gets stuck in infinite calendar traps.",
  },
  {
    id: "server" as const,
    title: "2 · Inverted Index (Find Fast)",
    icon: "/icons/searchengine/index-books.jpg",
    badge: "Online Read Path",
    meta: "Maps every word to the sorted list of matching document IDs so queries finish in ~150 ms",
    heading: "Inverted Index (Find Fast) — At a glance",
    tag: "< 200 ms SLA · Sharded",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like the back-of-the-book index: instead of reading all 500 pages to find \"caching\", jump straight to \"caching → pages 14, 88, 203\".",
      },
      {
        label: "What happens",
        text: "Tokenizer cleans text (lowercase, strip stop-words, stem \"running\" → \"run\") and builds posting lists: word → [Doc 12, Doc 45, Doc 91].",
      },
      {
        label: "Query & ranking",
        text: "Query fan-out intersects posting lists across document shards in parallel, then ranks top results by text relevance (BM25) + link authority (PageRank).",
      },
      {
        label: "Latency target",
        text: "Hot queries hit a RAM (Random Access Memory) Query Cache in ~10 ms (milliseconds); cache misses scatter-gather shards in under 200 ms.",
      },
    ],
    pro: "Turns an impossible O(billions of pages) full-web scan into millisecond posting-list intersections across parallel SSD (Solid-State Drive) shards.",
    con: "Updating a massive inverted index in place is expensive — engines build immutable index segments and merge them in the background.",
  },
] as const;

export function SearchEnginePillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SE_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = SE_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split a Search Engine into two decoupled halves: an offline <b>Web Crawler</b> that politely discovers and deduplicates pages, and an online <b>Inverted Index</b> that answers user queries in under 200 ms (milliseconds).
        </span>
      </div>

      <div className={s.grid2}>
        {SE_PILLARS.map((p, i) => {
          const active = idx === i;
          return (
            <button
              key={p.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{p.title}</b>
                <span className={s.shapeBadge} data-tone={p.id}>{p.badge}</span>
              </div>
              <img src={p.icon} alt={p.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{p.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>

        {/* Synced animated mini overview SVG */}
        <div
          style={{
            border: "1.4px solid #e6dccd",
            borderRadius: 12,
            background: "#faf7f2",
            padding: "8px 10px",
          }}
        >
          {idx === 0 ? (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Web Crawler pipeline: URL Frontier feeds Polite Fetchers to HTML Parser and Deduplication, looping new links back">
              {/* Wires painted BEFORE nodes */}
              <path d="M 148 52 L 204 52" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 352 52 L 408 52" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 548 52 L 584 52" stroke="#244019" strokeWidth="2.2" fill="none" />
              {/* Loop-back wire along bottom */}
              <path d="M 478 88 L 478 106 L 80 106 L 80 88" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="3.8" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.1s" path="M 148 52 L 204 52" />
              </circle>
              <circle r="3.8" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.7s" path="M 352 52 L 408 52" />
              </circle>
              <circle r="3.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="2.6s" repeatCount="indefinite" path="M 478 88 L 478 106 L 80 106 L 80 88" />
              </circle>

              <rect x="14" y="16" width="134" height="72" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="81" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">URL Frontier</text>
              <text x="81" y="57" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">Priority + Per-Host</text>
              <text x="81" y="73" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">Polite Queues</text>

              <rect x="204" y="16" width="148" height="72" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="278" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">Polite Fetchers</text>
              <text x="278" y="57" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">DNS Cache + robots.txt</text>
              <text x="278" y="73" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">~400 pages/sec</text>

              <rect x="408" y="16" width="140" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="478" y="40" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">Parse &amp; Dedup</text>
              <text x="478" y="57" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">SimHash + Bloom</text>
              <text x="478" y="73" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">New links loop ↺</text>

              <rect x="584" y="20" width="82" height="64" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="625" y="47" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Doc Store</text>
              <text x="625" y="65" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Clean HTML ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Inverted Index lookup flow: User query hits Query Cache or fans out to Inverted Index Shards and Ranker to return top 10 results in under 200 milliseconds">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 208 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 42 L 414 33" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <path d="M 358 76 L 414 85" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 208 59" />
              </circle>
              <circle r="3.8" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.4s" path="M 358 42 L 414 33" />
              </circle>
              <circle r="3.8" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.6s" path="M 358 76 L 414 85" />
              </circle>

              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">Query: &quot;react&quot;</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Tokenize &amp; Stem</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">&lt; 200 ms SLA</text>

              <rect x="208" y="22" width="150" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="283" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Query Aggregator</text>
              <text x="283" y="64" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Scatter-Gather Shards</text>
              <text x="283" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">BM25 + PageRank</text>

              <rect x="414" y="10" width="252" height="45" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="428" y="28" fontSize="10.4" fontWeight="800" fill="#7b2541">Query Cache Hit (~10 ms ✓)</text>
              <text x="428" y="44" fontSize="8.9" fontWeight="700" fill="#4f473f">Top popular queries served straight from RAM</text>

              <rect x="414" y="63" width="252" height="45" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="428" y="81" fontSize="10.2" fontWeight="800" fill="#4f3285">Inverted Index Shards (~140 ms)</text>
              <text x="428" y="97" fontSize="8.9" fontWeight="700" fill="#4f473f">&quot;react&quot; → [Doc 12, 45, 91] · Merge Top 10</text>
            </svg>
          )}
        </div>

        <div className={s.pointerGrid}>
          {current.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {current.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {current.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Search Engine interview with scope: crawl 1 billion web pages per month politely (respecting robots.txt), deduplicate mirror pages, index full text into an Inverted Index, and return ranked top-10 results in under 200 ms (milliseconds).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 1B Pages",
    state: "~400 pages/sec",
    tone: "ok" as const,
    note: "1 billion pages ÷ 30 days (≈ 2.59 million seconds) ≈ 386 pages/sec (~400 pages/sec average). Plan for 2× peak (~800 pages/sec) so recrawls of breaking news sites never fall behind.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Crawl Bandwidth",
    state: "~200 MB/s · 500 TB",
    tone: "warn" as const,
    note: "Assume an average web page is ~500 KB (Kilobytes) of HTML (Hypertext Markup Language) + text. 400 pages/sec × 500 KB ≈ 200 MB/sec (~1.6 Gbps) crawl bandwidth, and 1 billion pages × 500 KB = 500 TB (Terabytes) raw (~100 TB compressed).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Dedup Hashing",
    state: "Bloom + SimHash",
    tone: "db" as const,
    note: "Storing 1 billion raw URLs (Uniform Resource Locators) in RAM takes ~100 GB, but a Bloom Filter + 64-bit SimHash content fingerprint shrinks duplicate detection to ~2–10 GB of RAM while catching near-duplicate mirror pages!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Inverted Index Size",
    state: "~50 TB · Sharded",
    tone: "cache" as const,
    note: "Stripping HTML tags and ads leaves ~10% useful text (~50 TB of compressed posting lists for 1B pages). Split across 50–100 Document Shards (~500 GB–1 TB per SSD node) so every shard scans in parallel.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Query SLA",
    state: "< 200 ms p99",
    tone: "ok" as const,
    note: "End-to-end query budget: 10 ms Query Cache check → 80 ms parallel shard posting-list intersection → 50 ms BM25 + PageRank scoring → 20 ms snippet fetch = ~160 ms total (well under the 200 ms SLA!).",
    anchor: { x: 340, y: 254 },
  },
];

export function SearchEngineSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SIZING_STEPS.length - 1);
  const step = SIZING_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "warn" : idx === 3 ? "db" : "cache";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second interview math: 1 billion pages/month (~400 pages/sec), ~200 MB/s crawl bandwidth, Bloom + SimHash deduplication, ~50 TB (Terabytes) sharded Inverted Index, and a strict &lt; 200 ms (milliseconds) Query SLA (Service Level Agreement).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing: Crawl Throughput, Index Size &amp; Query SLA</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Search engine capacity sizing diagrams for 1 billion pages, crawl bandwidth, deduplication hashing, inverted index size, and 200 millisecond query SLA">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Crawl 1B Pages/Mo", d: "Discover links from Seed URLs politely" },
                    { t: "2. Deduplicate Content", d: "Skip already-seen URLs & mirror pages" },
                    { t: "3. Build Inverted Index", d: "Map every word → sorted Document IDs" },
                    { t: "4. Ranked Top-10 Search", d: "Score by text relevance + PageRank" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="36" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                      <text x="48" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#1e3568">{row.t}</text>
                      <text x="48" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}

                  <rect x="350" y="18" width="310" height="232" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="505" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#244019">Non-Functional Goals (SLOs)</text>
                  {[
                    { t: "Fast Query Latency", d: "< 200 ms p99 (~10 ms on cache hit)" },
                    { t: "Politeness First", d: "Obey robots.txt · max 1 req/sec per host" },
                    { t: "Freshness Priority", d: "Recrawl news hourly; static docs monthly" },
                    { t: "Trap & Spam Defense", d: "Stop infinite URL loops & keyword spam" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 1B PAGES -> 400 PAGES/SEC */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Monthly Crawl Math: 1 Billion Pages → ~400 Pages/Sec</text>

                  <rect x="40" y="64" width="166" height="60" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="123" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#1e3568">1,000,000,000</text>
                  <text x="123" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Target pages / month</text>

                  <text x="228" y="99" textAnchor="middle" fontSize="17" fontWeight="900" fill="#2a2622">÷</text>

                  <rect x="250" y="64" width="166" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="333" y="88" textAnchor="middle" fontSize="13" fontWeight="900" fill="#6b4910">2.59M sec</text>
                  <text x="333" y="108" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">30 days × 86,400 s</text>

                  <text x="438" y="99" textAnchor="middle" fontSize="17" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="64" width="180" height="60" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="550" y="88" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#244019">~400 pages/s</text>
                  <text x="550" y="108" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Peak 2× = 800 pages/s</text>

                  {/* Throughput bar */}
                  <text x="40" y="158" fontSize="10.4" fontWeight="800" fill="#2a2622">Distributed Fetcher Fleet (e.g., 20 workers × 20–40 concurrent fetches):</text>
                  <rect x="40" y="170" width="600" height="30" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <text x="340" y="189" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    400 pages/sec steady crawl → 1B fresh pages every 30 days ✓
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 54 185 L 626 185" />
                  </circle>
                  <text x="40" y="226" fontSize="9.5" fontWeight="700" fill="#5b534a">
                    Tip: Crawl rate is bounded by network I/O &amp; host politeness — async non-blocking workers shine here.
                  </text>
                </>
              )}

              {/* STEP 3: CRAWL BANDWIDTH & RAW STORAGE */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#6b4910">Crawl Bandwidth &amp; Raw HTML Storage Math</text>

                  {/* Bandwidth bar */}
                  <text x="40" y="84" fontSize="10.6" fontWeight="800" fill="#1e3568">Avg Bandwidth</text>
                  <rect x="172" y="66" width="468" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="172" y="66" width="234" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.7" />
                  <text x="289" y="84" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#1e3568">200 MB/s (~1.6 Gbps)</text>
                  <text x="420" y="84" fontSize="9.4" fontWeight="700" fill="#4f473f">400 pages/s × 500 KB</text>

                  {/* Peak bandwidth bar */}
                  <text x="40" y="128" fontSize="10.6" fontWeight="800" fill="#6b4910">Peak (2× Burst)</text>
                  <rect x="172" y="110" width="468" height="28" rx="9" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="406" y="128" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">400 MB/s (~3.2 Gbps) — fits a modest datacenter NIC pool ✓</text>

                  {/* Storage cards */}
                  <rect x="40" y="160" width="286" height="72" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="56" y="183" fontSize="10.8" fontWeight="800" fill="#4f3285">Raw HTML Snapshot</text>
                  <text x="56" y="201" fontSize="9.3" fontWeight="700" fill="#4f473f">1B pages × 500 KB = 500 TB raw</text>
                  <text x="56" y="218" fontSize="9.3" fontWeight="800" fill="#4f3285">Stored in cheap Object Storage (S3/GCS)</text>

                  <rect x="354" y="160" width="286" height="72" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="370" y="183" fontSize="10.8" fontWeight="800" fill="#244019">Gzip / Zstd Compressed</text>
                  <text x="370" y="201" fontSize="9.3" fontWeight="700" fill="#4f473f">HTML compresses ~5× smaller</text>
                  <text x="370" y="218" fontSize="9.3" fontWeight="800" fill="#244019">500 TB → ~100 TB on disk ✓</text>
                </>
              )}

              {/* STEP 4: DEDUP HASHING */}
              {idx === 3 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 184 114 L 236 74" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 184 134 L 236 174" stroke="#4f3285" strokeWidth="2.2" fill="none" />
                  <path d="M 466 74 L 516 114" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <path d="M 466 174 L 516 134" stroke="#244019" strokeWidth="2.2" fill="none" />

                  <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 184 114 L 236 74" />
                  </circle>
                  <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.6s" path="M 184 134 L 236 174" />
                  </circle>

                  <rect x="20" y="68" width="164" height="112" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="102" y="104" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Fetched Page</text>
                  <text x="102" y="124" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">~30% of the web is</text>
                  <text x="102" y="140" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#a8402f">duplicate mirrors!</text>

                  {/* Layer 1: URL Bloom Filter */}
                  <rect x="236" y="30" width="230" height="86" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="351" y="54" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">1 · URL-Seen Bloom Filter</text>
                  <text x="351" y="74" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1B URLs → only ~2 GB RAM ✓</text>
                  <text x="351" y="92" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Blocks exact URL re-crawls in O(1)</text>

                  {/* Layer 2: SimHash */}
                  <rect x="236" y="132" width="230" height="86" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="351" y="156" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">2 · 64-Bit SimHash Content</text>
                  <text x="351" y="176" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">1B × 8 bytes = ~8 GB RAM ✓</text>
                  <text x="351" y="194" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Catches near-identical copy pages</text>

                  {/* Output */}
                  <rect x="516" y="68" width="144" height="112" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="588" y="106" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Unique Only ✓</text>
                  <text x="588" y="126" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Saves ~30% disk</text>
                  <text x="588" y="143" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">&amp; index CPU</text>
                </>
              )}

              {/* STEP 5: INVERTED INDEX SIZE */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Inverted Index Storage: ~50 TB Split Across Document Shards</text>

                  <text x="40" y="82" fontSize="10.2" fontWeight="800" fill="#4f3285">Raw HTML (500 TB)</text>
                  <rect x="184" y="66" width="456" height="24" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="412" y="82" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">500 TB raw pages (tags, scripts, nav bars, ads)</text>

                  <text x="40" y="122" fontSize="10.2" fontWeight="800" fill="#7b2541">Index (~50 TB)</text>
                  <rect x="184" y="106" width="456" height="24" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="184" y="106" width="128" height="24" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="248" y="122" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">~50 TB (~10%)</text>
                  <text x="322" y="122" fontSize="9.3" fontWeight="800" fill="#244019">← Delta-compressed posting lists on NVMe SSDs!</text>

                  {/* Shard boxes */}
                  {[
                    { t: "Shard 1 · ~1 TB", d: "Docs 0..20M" },
                    { t: "Shard 2 · ~1 TB", d: "Docs 20M..40M" },
                    { t: "... 50 Shards ...", d: "Parallel Scan ✓" },
                  ].map((sh, si) => (
                    <g key={sh.t}>
                      <rect x={40 + si * 206} y="156" width="190" height="72" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
                      <text x={135 + si * 206} y="182" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">{sh.t}</text>
                      <text x={135 + si * 206} y="202" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">{sh.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 6: QUERY SLA < 200 MS */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">End-to-End Query Budget: ~160 ms Total (&lt; 200 ms SLA ✓)</text>

                  {[
                    { label: "1. Query Cache / Parse", ms: "10 ms", w: 52, x: 186, fill: "#fde9ef", stroke: "#7b2541" },
                    { label: "2. Shard Scatter-Gather", ms: "80 ms", w: 204, x: 238, fill: "#dfebf9", stroke: "#1e3568" },
                    { label: "3. BM25 + PageRank", ms: "50 ms", w: 132, x: 442, fill: "#fff3d6", stroke: "#b7852b" },
                    { label: "4. Snippet Fetch", ms: "20 ms", w: 62, x: 574, fill: "#e2f2d7", stroke: "#244019" },
                  ].map((stage, si) => (
                    <g key={stage.label}>
                      <text x="40" y={84 + si * 36} fontSize="10" fontWeight="800" fill="#2a2622">{stage.label}</text>
                      <rect x="186" y={68 + si * 36} width="450" height="24" rx="8" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.1" />
                      <rect x={stage.x} y={68 + si * 36} width={stage.w} height="24" rx="8" fill={stage.fill} stroke={stage.stroke} strokeWidth="1.6" />
                      <text x={stage.x + stage.w / 2} y={84 + si * 36} textAnchor="middle" fontSize="9.2" fontWeight="800" fill={stage.stroke}>
                        {stage.ms}
                      </text>
                    </g>
                  ))}

                  <rect x="40" y="210" width="600" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="340" y="228" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">
                    Hot queries skip steps 2–4 via RAM Query Cache (~10 ms) · Tail shards cut off at 180 ms timeout!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Search engine sizing steps">
                {SIZING_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Shards</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Throughput / SLA</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Bandwidth / Rank</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />50 TB Index</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {SIZING_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. STEP 4 — END-TO-END ARCHITECTURE PIPELINE (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Seed Queue",
    state: "URL Frontier",
    tone: "info" as const,
    badge: "Priority + Host Queues",
    badgeTone: "client" as const,
    note: "Start with high-value Seed URLs (news, Wikipedia, top domains) in a two-level URL Frontier: Front Queues prioritize important/fresh sites, while Back Queues group URLs by hostname so we never hammer one server.",
    anchor: { x: 84, y: 20 },
  },
  {
    pill: "2 · Politeness & DNS",
    state: "robots.txt + DNS Cache",
    tone: "warn" as const,
    badge: "1 req/s per Host",
    badgeTone: "warn" as const,
    note: "Before downloading, Fetchers check a local DNS (Domain Name System) cache (avoiding slow 50 ms lookups on every page) and cached robots.txt rules, enforcing a polite delay (e.g., 1 request/sec per domain).",
    anchor: { x: 254, y: 20 },
  },
  {
    pill: "3 · Parser & Dedup",
    state: "Bloom + SimHash",
    tone: "db" as const,
    badge: "30% Dupes Dropped",
    badgeTone: "db" as const,
    note: "HTML Parser strips scripts/ads, extracts clean text + outgoing hyperlinks, and checks the URL-Seen Bloom Filter and 64-bit SimHash content fingerprint. Only new unique links loop back into the URL Frontier!",
    anchor: { x: 432, y: 20 },
  },
  {
    pill: "4 · Inverted Index",
    state: "Word → [Doc IDs]",
    tone: "cache" as const,
    badge: "50 TB · Sharded",
    badgeTone: "cache" as const,
    note: "Indexer tokenizes, lowercases, removes stop-words, stems words (\"running\" → \"run\"), and writes compressed posting lists (word → sorted Doc IDs + positions) into immutable Document Shards on SSDs.",
    anchor: { x: 586, y: 20 },
  },
  {
    pill: "5 · PageRank Score",
    state: "Offline Graph Batch",
    tone: "warn" as const,
    badge: "Authority Signal",
    badgeTone: "warn" as const,
    note: "An offline MapReduce / Spark job runs PageRank over the web link graph so authoritative pages linked by many trusted sites earn a higher static authority score stored alongside each Document ID.",
    anchor: { x: 432, y: 254 },
  },
  {
    pill: "6 · Shard Query",
    state: "< 200 ms Search",
    tone: "ok" as const,
    badge: "~160 ms · Cache 10 ms",
    badgeTone: "server" as const,
    note: "When a user searches, the Query Aggregator checks the RAM Query Cache first (~10 ms), or fans out in parallel to all Document Shards, merges top candidates by BM25 + PageRank, and returns top-10 snippets in ~160 ms!",
    anchor: { x: 586, y: 254 },
  },
];

export function SearchEngineArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const isCrawlActive = idx <= 2;
  const isIndexActive = idx >= 3;
  const isRankActive = idx >= 4;
  const isQueryActive = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Trace the full Search Engine architecture: Offline Crawl Pipeline (Seed Frontier → Polite Fetchers → Parser &amp; Dedup → Inverted Index + PageRank) powering the Online Query Path (Aggregator → Parallel Shards → Top-10 Ranked Results).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Crawl Pipeline + Sharded Query Engine</span>
            <span className={s.stageBadge} data-tone={step.badgeTone}>{step.badge}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Search engine architecture showing URL Frontier, Polite Fetchers with DNS cache, Parser and Deduplication, Inverted Index Shards, PageRank batch job, and Online Query Aggregator">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* TOP ROW WIRES (Crawl & Index) painted BEFORE boxes */}
              <path d="M 152 68 L 190 68" stroke={idx >= 1 ? "#b7852b" : "#1e3568"} strokeWidth="2.3" fill="none" />
              <path d="M 326 68 L 364 68" stroke={idx >= 2 ? "#4f3285" : "#d6cfc4"} strokeWidth={idx >= 2 ? "2.3" : "1.5"} fill="none" />
              <path d="M 500 68 L 538 68" stroke={idx >= 3 ? "#7b2541" : "#d6cfc4"} strokeWidth={idx >= 3 ? "2.3" : "1.5"} fill="none" />
              {/* New links loop-back from Parser to Frontier */}
              <path
                d="M 432 114 L 432 136 L 84 136 L 84 114"
                stroke={idx === 2 ? "#4f3285" : "#d6cfc4"}
                strokeWidth={idx === 2 ? "2" : "1.3"}
                strokeDasharray="4 3"
                fill="none"
              />
              {/* Parser -> PageRank */}
              <path
                d="M 432 114 L 432 162"
                stroke={isRankActive ? "#b7852b" : "#d6cfc4"}
                strokeWidth={isRankActive ? "2.2" : "1.4"}
                fill="none"
              />
              {/* PageRank -> Inverted Index Shards */}
              <path
                d="M 500 202 L 538 202"
                stroke={isRankActive ? "#244019" : "#d6cfc4"}
                strokeWidth={isRankActive ? "2.2" : "1.4"}
                fill="none"
              />
              {/* Query Aggregator -> Shards */}
              <path
                d="M 326 202 L 352 202 L 352 148 L 598 148 L 598 114"
                stroke={isQueryActive ? "#244019" : "#d6cfc4"}
                strokeWidth={isQueryActive ? "2.4" : "1.4"}
                fill="none"
              />
              {/* User -> Query Aggregator */}
              <path
                d="M 152 202 L 190 202"
                stroke={isQueryActive ? "#244019" : "#d6cfc4"}
                strokeWidth={isQueryActive ? "2.4" : "1.4"}
                fill="none"
              />

              {/* Animated packets */}
              {isCrawlActive && (
                <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.4s" repeatCount="indefinite" path="M 152 68 L 190 68" />
                </circle>
              )}
              {idx >= 2 && (
                <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 326 68 L 364 68" />
                </circle>
              )}
              {idx >= 3 && (
                <circle r="4" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 500 68 L 538 68" />
                </circle>
              )}
              {isRankActive && (
                <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.6s" repeatCount="indefinite" path="M 432 114 L 432 162" />
                </circle>
              )}
              {isQueryActive && (
                <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                  <animateMotion dur="1.2s" repeatCount="indefinite" path="M 152 202 L 190 202" />
                </circle>
              )}

              {/* TOP ROW BOXES: Offline Crawl & Index */}
              {/* 1. Seed URL Frontier */}
              <g opacity={idx === 0 || idx === 2 ? 1 : 0.72}>
                <rect x="16" y="22" width="136" height="92" rx="13" fill="#dfebf9" stroke={idx === 0 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 0 ? "2.3" : "1.5"} />
                <text x="84" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">1 · URL Frontier</text>
                <text x="84" y="65" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Seed URLs + Priority</text>
                <rect x="28" y="76" width="112" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                <text x="84" y="92" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#1e3568">Per-Host Queues</text>
              </g>

              {/* 2. Polite Fetchers + DNS */}
              <g opacity={idx >= 1 ? 1 : 0.42}>
                <rect x="190" y="22" width="136" height="92" rx="13" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.5"} />
                <text x="258" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#6b4910">2 · Fetchers</text>
                <text x="258" y="65" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">DNS Cache + robots</text>
                <rect x="202" y="76" width="112" height="24" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                <text x="258" y="92" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#6b4910">1 req/s · ~400/s</text>
              </g>

              {/* 3. Parser & Dedup */}
              <g opacity={idx >= 2 ? 1 : 0.42}>
                <rect x="364" y="22" width="136" height="92" rx="13" fill="#f2eaf9" stroke={idx === 2 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.5"} />
                <text x="432" y="46" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">3 · Parse &amp; Dedup</text>
                <text x="432" y="65" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">Bloom + SimHash</text>
                <rect x="376" y="76" width="112" height="24" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                <text x="432" y="92" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#4f3285">Links Loop Back ↺</text>
              </g>

              {/* 4. Inverted Index Shards */}
              <g opacity={isIndexActive ? 1 : 0.42}>
                <rect x="538" y="22" width="126" height="92" rx="13" fill="#fde9ef" stroke={idx === 3 || idx === 5 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.5"} />
                <text x="601" y="46" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7b2541">4 · Index Shards</text>
                <text x="601" y="65" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">word → [Doc IDs]</text>
                <rect x="548" y="76" width="106" height="24" rx="8" fill="#fff" stroke="#7b2541" strokeWidth="1.2" />
                <text x="601" y="92" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#7b2541">50 SSD Shards</text>
              </g>

              {/* BOTTOM ROW BOXES: Online Query & Offline PageRank */}
              {/* User Search */}
              <g opacity={isQueryActive ? 1 : 0.42}>
                <rect x="16" y="162" width="136" height="84" rx="13" fill="#e2f2d7" stroke={isQueryActive ? "#244019" : "#2a2622"} strokeWidth={isQueryActive ? "2.2" : "1.5"} />
                <text x="84" y="188" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">User Search</text>
                <text x="84" y="207" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">GET /search?q=...</text>
                <text x="84" y="228" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Top 10 in ~160 ms</text>
              </g>

              {/* 6. Query Aggregator + Cache */}
              <g opacity={isQueryActive ? 1 : 0.42}>
                <rect x="190" y="162" width="136" height="84" rx="13" fill="#e2f2d7" stroke={isQueryActive ? "#244019" : "#2a2622"} strokeWidth={isQueryActive ? "2.3" : "1.5"} />
                <text x="258" y="186" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">6 · Query Engine</text>
                <text x="258" y="204" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">RAM Cache (~10 ms)</text>
                <text x="258" y="224" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#244019">Scatter-Gather ✓</text>
              </g>

              {/* 5. PageRank Batch */}
              <g opacity={isRankActive ? 1 : 0.42}>
                <rect x="364" y="162" width="136" height="84" rx="13" fill="#fff3d6" stroke={idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.5"} />
                <text x="432" y="186" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">5 · PageRank</text>
                <text x="432" y="204" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">Link Graph Authority</text>
                <text x="432" y="224" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#6b4910">Offline Batch Job</text>
              </g>

              {/* Ranker + Snippets */}
              <g opacity={isRankActive ? 1 : 0.42}>
                <rect x="538" y="162" width="126" height="84" rx="13" fill="#dfebf9" stroke={isQueryActive ? "#1e3568" : "#2a2622"} strokeWidth={isQueryActive ? "2.2" : "1.5"} />
                <text x="601" y="186" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Ranker &amp; Store</text>
                <text x="601" y="204" textAnchor="middle" fontSize="8.7" fontWeight="700" fill="#4f473f">BM25 + PageRank</text>
                <text x="601" y="224" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#1e3568">Title + Snippet ✓</text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Architecture pipeline steps">
                {ARCH_STEPS.map((st, i) => (
                  <button
                    key={st.pill}
                    type="button"
                    className={s.pillCompact}
                    aria-pressed={idx === i}
                    onClick={() => pick(i)}
                  >
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Frontier / Ranker</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Fetchers / PageRank</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Inverted Index</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Online Query (&lt;200 ms)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ARCH_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — 4 KEY DESIGN TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · BFS vs Priority",
    state: "Priority wins quality",
    tone: "info" as const,
    title: "1/4 · BFS vs Priority Crawl",
    sub: "Breadth-First Search vs Weighted Frontier",
    points: [
      "Pure BFS (Breadth-First Search) treats spam & news equally",
      "Priority Frontier scores URLs by PageRank & update rate",
      "High-value pages get crawled first with limited bandwidth",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Naive BFS (Breadth-First Search) wastes crawl budget on low-value deep links. A Priority URL Frontier uses front queues weighted by PageRank, traffic, and change frequency so top sites are indexed first.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Freshness vs Politeness",
    state: "Per-host rate limits",
    tone: "ok" as const,
    title: "2/4 · Freshness vs Politeness",
    sub: "Recrawl fast without DDoS-ing sites",
    points: [
      "Back queues map 1 domain → 1 dedicated polite queue",
      "Obey robots.txt Crawl-Delay (e.g., 1 req/sec per host)",
      "Recrawl breaking news hourly; static docs monthly",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "If you crawl a site too fast, you crash it and get IP-banned; too slow, and results go stale. Pair per-host politeness queues with adaptive recrawl schedules based on how often each page actually changes.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Doc vs Term Sharding",
    state: "Doc sharding wins",
    tone: "warn" as const,
    title: "3/4 · Document vs Term Sharding",
    sub: "How to split a 50 TB Inverted Index",
    points: [
      "Term sharding: hot words create hotspots & huge network joins",
      "Document sharding: each shard holds ~20M complete docs",
      "Scatter-gather intersects locally & returns only top 10!",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Term-based sharding puts popular words like \"the\" or \"iphone\" on one overloaded machine and ships massive posting lists over the network. Document-based sharding intersects locally on every shard and sends back just top-10 IDs!",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Spam & Traps",
    state: "Guardrails required",
    tone: "db" as const,
    title: "4/4 · Crawler Traps & SEO Spam",
    sub: "Infinite calendars & keyword stuffing",
    points: [
      "Cap URL length & max path depth (stops /cal/2099/05/...)",
      "Detect spider traps via max pages-per-domain budget",
      "Penalize link farms & keyword stuffing in ranking",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Infinite dynamic calendars, session-ID URLs, and SEO (Search Engine Optimization) link farms can trap crawlers forever. Enforce URL normalization, max depth caps, per-domain budgets, and anti-spam trust signals.",
    anchor: { x: 505, y: 256 },
  },
];

export function SearchEngineTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const coords = [
    { x: 20, y: 18 },
    { x: 350, y: 18 },
    { x: 20, y: 144 },
    { x: 350, y: 144 },
  ];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the 4 search engine trade-offs interviewers probe hardest: Priority Crawling, Freshness vs Politeness, Document vs Term Sharding, and defending against Spider Traps &amp; Spam.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Search Engine &amp; Crawler Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "server" : idx === 2 ? "warn" : "db"}>
              {step.pill}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <div className={s.pillRowSingle} role="group" aria-label="Trade-off spotlight">
              {TRADEOFF_STEPS.map((st, i) => (
                <button
                  key={st.pill}
                  type="button"
                  className={s.pillCompact}
                  aria-pressed={idx === i}
                  onClick={() => pick(i)}
                >
                  {st.pill}
                </button>
              ))}
            </div>

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing BFS vs Priority Crawl, Freshness vs Politeness, Document vs Term Sharding, and Spam and Traps">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {TRADEOFF_STEPS.map((card, i) => {
                const active = idx === i;
                const pos = coords[i];
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={pos.x}
                      y={pos.y}
                      width="310"
                      height="112"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={pos.x + 16} y={pos.y + 24} fontSize="11.4" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <text x={pos.x + 16} y={pos.y + 40} fontSize="9.1" fontWeight="700" fill="#4f473f">
                      {card.sub}
                    </text>
                    {card.points.map((pt, pi) => (
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.1" fontWeight="700" fill="#2a2622">
                        • {pt}
                      </text>
                    ))}
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.stepNote}>{step.note}</div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {TRADEOFF_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 6 — CHOOSE THE RIGHT SEARCH ARCHITECTURE (moments: 4)
 * ========================================================================== */

const SE_CHOOSE_CASES = [
  {
    id: "web",
    title: "1 · Whole Web Search",
    signal: "Billions of untrusted external sites — crawl + rank globally",
    winner: "web" as const,
    winnerTone: "client" as const,
    winnerLabel: "Full Crawler + PageRank",
    winnerTools: "Polite Frontier · Doc Shards · PageRank",
    why: "When searching the open internet, you do not own the data — you need a polite distributed Web Crawler, SimHash deduplication, Document-Sharded Inverted Indexes, and PageRank link authority to fight spam.",
    switchLater: "Add semantic vector embeddings (hybrid search) alongside BM25 when natural-language question answering becomes a core goal.",
    webNote: "Winner! Polite crawl + 50 shards + PageRank",
    esNote: "Needs external crawler & global link graph",
    rtNote: "Too costly to push-stream 1B random sites",
  },
  {
    id: "ecom",
    title: "2 · E-Commerce Catalog",
    signal: "10M products with price, brand, stock & instant facet filters",
    winner: "es" as const,
    winnerTone: "server" as const,
    winnerLabel: "Elasticsearch / OpenSearch",
    winnerTools: "CDC Sync · Faceted Index · No Crawler",
    why: "You already own the product database! Skip web crawling completely — stream product updates via CDC (Change Data Capture) into Elasticsearch / OpenSearch with faceted filters (price, size, in-stock).",
    switchLater: "Add a dedicated personalization & click-through-rate (CTR) re-ranker once catalog queries exceed thousands per second.",
    webNote: "Overkill: never crawl your own database!",
    esNote: "Winner! CDC sync + instant faceted filters",
    rtNote: "Good for flash sales, pair with facets",
  },
  {
    id: "docs",
    title: "3 · Docs Site Search",
    signal: "50K technical docs pages — typo tolerance & instant as-you-type",
    winner: "es" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Managed Search (Algolia)",
    winnerTools: "Sitemap Sync · Prefix + Typo Index",
    why: "A small, trusted docs site fits in a single managed search index (like Algolia or Meilisearch) fed directly from your CI/CD (Continuous Integration / Continuous Deployment) build or sitemap.xml for < 20 ms typeahead.",
    switchLater: "Migrate to self-hosted OpenSearch if document volume grows past tens of millions or compliance demands on-prem hosting.",
    webNote: "Way too heavy for 50K owned pages",
    esNote: "Winner! CI/CD sync + < 20 ms typo search",
    rtNote: "Not needed unless docs change every second",
  },
  {
    id: "news",
    title: "4 · News Freshness",
    signal: "Breaking headlines & live tickers — searchable within seconds",
    winner: "rt" as const,
    winnerTone: "db" as const,
    winnerLabel: "Real-Time Push + Priority Crawl",
    winnerTools: "RSS/Push Feeds · Hot RAM Tier · Fast Merge",
    why: "Waiting 30 days for a monthly crawl kills a news engine. Ingest publisher RSS/Atom push feeds and priority-crawl top news domains every 60 seconds into a real-time RAM index tier merged with main shards.",
    switchLater: "Roll older articles (> 48 hours) out of the hot RAM tier into cheaper SSD archive shards automatically.",
    webNote: "Monthly recrawl is way too slow for news",
    esNote: "Needs push-feed ingestion + recency boost",
    rtNote: "Winner! Push feeds + 60s priority RAM tier",
  },
] as const;

export function SearchEngineChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SE_CHOOSE_CASES.length - 1);
  const c = SE_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "web",
      label: "Distributed Web Crawler + PageRank",
      icon: "/icons/searchengine/spider-web.jpg",
      y: 18,
      note: c.webNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "web",
    },
    {
      key: "es",
      label: "Managed / Elasticsearch + CDC Sync",
      icon: "/icons/searchengine/index-books.jpg",
      y: 74,
      note: c.esNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "es",
    },
    {
      key: "rt",
      label: "Real-Time Push Feeds + Hot RAM Tier",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.rtNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "rt",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world search scenarios to the winning crawl, ingestion, and indexing architecture in 5 seconds — know when to crawl the web vs sync your own database.
        </span>
      </div>

      <div className={s.grid4}>
        {SE_CHOOSE_CASES.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{item.title}</b>
                <span className={s.shapeBadge} data-tone={item.winnerTone}>{item.winnerLabel}</span>
              </div>
              <span className={s.shapeMeta}>{item.signal}</span>
            </button>
          );
        })}
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{c.title} → {c.winnerLabel}</span>
            <span className={s.stageBadge} data-tone={c.winnerTone}>{c.winnerTools}</span>
          </div>
        </div>

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning search engine pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires */}
          {lanes.map((lane) => (
            <path
              key={lane.key}
              d={lane.path}
              stroke={lane.isWin ? "#244019" : "#d6cfc4"}
              strokeWidth={lane.isWin ? "2.6" : "1.5"}
              strokeDasharray={lane.isWin ? undefined : "4 4"}
              fill="none"
            />
          ))}

          {/* Animated packet on winning wire */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="310"
                y={lane.y}
                width="354"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              <image href={lane.icon} x="319" y={lane.y + 6} width="34" height="34" style={{ mixBlendMode: "multiply" }} />
              <text x="360" y={lane.y + 20} fontSize="10.3" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="360" y={lane.y + 36} fontSize="8.8" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="602" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="629" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>↻ When to switch later:</b> {c.switchLater}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 7. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Search Engine Hub: Start with sizing (1B pages/month → ~400 pages/sec, ~200 MB/s crawl, ~50 TB sharded Inverted Index, < 200 ms query SLA), then walk the 3 branches — Polite & Loop-Free Crawler, Document-Sharded Inverted Index, and Ranking & Freshness.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Avoid Loops",
    say: "Point at Branch 1 (Polite Crawler & Dedup): To stop infinite loops and duplicate mirrors, normalize URLs, check an in-memory URL-Seen Bloom Filter (~2 GB RAM), compute a 64-bit SimHash content fingerprint (~8 GB RAM) to drop near-duplicates, and cap max URL depth + per-domain page budgets.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Don't Crash Sites",
    say: "Point above Branch 1 wire: Split the URL Frontier into Front Priority Queues and Back Per-Host Queues so one worker thread pulls at most 1 request/sec per domain, strictly honoring cached robots.txt Crawl-Delay rules and local DNS (Domain Name System) caching.",
    anchor: { x: 266, y: 38 },
  },
  {
    label: "Q3 · Scale Index",
    say: "Point at Branch 2 (Sharded Inverted Index): Shard the ~50 TB Inverted Index by Document ID across 50+ SSD shards rather than by term. On a query, check the RAM Query Cache (~10 ms) first; on a miss, scatter-gather all shards in parallel so each intersects locally and returns only its top 10!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Ranking Quality",
    say: "Point at Branch 3 (Ranking & Freshness): Combine fast text relevance (BM25 / TF-IDF) with offline link authority (PageRank), freshness decay for breaking news, and anti-spam penalties. Re-rank the top 100 candidates with ML (Machine Learning) signals before returning top-10 snippets.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you stop the crawler from looping forever or storing duplicates?",
    a: "Normalize URLs, check a URL-Seen Bloom Filter (~2 GB RAM), drop near-duplicate pages via 64-bit SimHash, and cap max URL depth.",
  },
  {
    tab: 2,
    q: "Q2 · How do you crawl 400 pages/sec without crashing small websites?",
    a: "Use a two-level URL Frontier with per-host back queues enforcing robots.txt Crawl-Delay (~1 req/s per domain) plus a local DNS cache.",
  },
  {
    tab: 3,
    q: "Q3 · How do you scale a 50 TB Inverted Index under 200 ms?",
    a: "Shard by Document ID across 50+ SSD shards, serve hot queries from a RAM Query Cache (~10 ms), and scatter-gather misses in parallel.",
  },
  {
    tab: 4,
    q: "Q4 · How do you rank the best pages and beat keyword spam?",
    a: "Combine BM25 text relevance + offline PageRank link authority + freshness signals, then apply ML re-ranking on the top 100 hits.",
  },
] as const;

const PITCH_30S =
  "A Search Engine splits into two decoupled paths: an offline Web Crawler and an online Inverted Index. To crawl 1 billion pages per month (~400 pages/sec, ~200 MB/s), a two-level URL (Uniform Resource Locator) Frontier uses priority front queues for important pages and per-host back queues to respect robots.txt politeness delays and local DNS (Domain Name System) caching. Parsers strip HTML (Hypertext Markup Language), drop duplicates with a URL-Seen Bloom Filter and 64-bit SimHash, and cap URL depth to avoid spider traps. The Indexer builds a ~50 TB (Terabytes) Inverted Index sharded by Document ID across 50+ SSD (Solid-State Drive) nodes. At query time, popular searches hit a RAM (Random Access Memory) Query Cache in ~10 ms (milliseconds), while misses scatter-gather across shards, score with BM25 plus offline PageRank authority, and return top-10 snippets in under 200 ms.";

const MEMORY_PILLS = [
  "1B Pages/Mo = ~400 pages/s (~200 MB/s)",
  "2-Level Frontier: Priority + Per-Host Polite",
  "Bloom Filter (URL) + SimHash (Content Dedup)",
  "50 TB Inverted Index → Document Sharding",
  "RAM Query Cache (~10 ms) + Scatter-Gather (<200 ms)",
  "Rank = BM25 Relevance + Offline PageRank",
];

export function SearchEngineInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const copyPitch = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard
        .writeText(PITCH_30S)
        .then(() => {
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        })
        .catch(() => {});
    }
  };

  const showCrawl = idx === 0 || idx === 1 || idx === 2;
  const showIndex = idx === 0 || idx === 3;
  const showRank = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Search Engine whiteboard: connect the core hub to Polite &amp; Loop-Free Crawling, Document-Sharded Inverted Index (&lt; 200 ms), and Ranking &amp; Freshness (BM25 + PageRank).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Search Engine hub to Polite Crawler and Dedup, Sharded Inverted Index, and Ranking and Freshness">
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Search Engine Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/searchengine/index-books.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">Search Engine</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">1B Pages · &lt;200 ms</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showCrawl ? "#b7852b" : "#d6cfc4"} strokeWidth={showCrawl ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showIndex ? "#244019" : "#d6cfc4"} strokeWidth={showIndex ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 248 162 L 248 214 L 352 214" stroke={showRank ? "#4f3285" : "#d6cfc4"} strokeWidth={showRank ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showCrawl && idx !== 2 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showIndex && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showRank && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q2 Politeness pill on Branch 1 wire (anchor sits cleanly ABOVE at y=38) */}
          {idx === 2 && (
            <g>
              <rect x="196" y="46" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="61" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                1 req/s · robots.txt
              </text>
            </g>
          )}

          {/* Branch 1: Polite Crawler & Dedup */}
          <g opacity={showCrawl ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 || idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/searchengine/spider-web.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="11.8" fontWeight="800" fill="#6b4910">1 · Polite Crawler &amp; Dedup</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">2-Level Frontier · Bloom + SimHash</text>
          </g>

          {/* Branch 2: Sharded Inverted Index */}
          <g opacity={showIndex ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/searchengine/index-books.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="11.8" fontWeight="800" fill="#244019">2 · Sharded Inverted Index</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">50 TB Doc Shards · RAM Cache (~10 ms)</text>
          </g>

          {/* Branch 3: Ranking & Freshness */}
          <g opacity={showRank ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="11.8" fontWeight="800" fill="#4f3285">3 · Ranking &amp; Freshness</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">BM25 + PageRank · Anti-Spam · News</text>
          </g>
        </svg>

        <div className={s.sayBar}>
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{tab.say}</span>
        </div>
      </div>

      {/* Clickable Q&A cards */}
      <div className={s.qaGrid}>
        {QA_CARDS.map((card) => (
          <button
            key={card.q}
            type="button"
            className={s.qaCard}
            data-active={idx === card.tab}
            onClick={() => pick(card.tab)}
          >
            <b>{card.q}</b>
            <span>{card.a}</span>
          </button>
        ))}
      </div>

      {/* Speakable 30-second pitch */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <b>30-second interview answer</b>
          <button type="button" className={s.copyBtn} data-copied={copied} onClick={copyPitch}>
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>{PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>{m}</span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Size &amp; Split</small>
          <span>1B pages/mo (~400/s, 200 MB/s), 50 TB Inverted Index, &lt; 200 ms Query SLA.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Crawl Politely</small>
          <span>2-level Frontier (priority + per-host queues), DNS cache, Bloom + SimHash dedup.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Shard &amp; Rank</small>
          <span>Document-sharded scatter-gather, RAM Query Cache, BM25 + PageRank + anti-spam.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;I decouple offline polite crawling (two-level URL Frontier + DNS cache + Bloom/SimHash dedup) from online search using a Document-Sharded Inverted Index with a RAM Query Cache and BM25 + PageRank scoring so queries finish in under 200 ms.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just run a simple BFS crawler as fast as possible and shard the Inverted Index by word — popular words won&apos;t be a bottleneck.&rdquo;
        </div>
      </div>
    </div>
  );
}
