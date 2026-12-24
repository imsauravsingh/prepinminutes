"use client";

/*
 * Bespoke white-stage visual scenes for Design Search Autocomplete:
 *   0. AutocompleteIntroScene     (Step 1, moments: 4) — End-user Browser + Phone interactive search story (no jargon yet)
 *   1. AutocompletePillarsScene   (Step 2, moments: 2) — Trie (Read Path) vs Log Collector (Write Path) + At a glance 4-pointer card + animated mini overview SVG
 *   2. AutocompleteSizingScene    (Step 3, moments: 6) — Scope, 24K QPS, Top-K Memory, Prefix Trie, Cached Top-5, Batch Rebuild
 *   3. AutocompleteArchScene      (Step 5, moments: 6) — Basic, Top-5 Cache, Async Logs, Hourly Merge, Shard by Prefix, CDN Edge
 *   4. AutocompleteTradeoffsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: Real-Time vs Batch, Debounce & Cancel, Prefix Sharding, Privacy & Filter
 *   5. AutocompleteChooseScene    (Step 7, moments: 4) — E-commerce Bar, Breaking News, Local App Search, Multi-Language
 *   6. AutocompleteInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./AutocompleteScene.module.css";

type SceneProps = {
  at?: number;
  frame?: number;
  onPick?: (idx: number) => void;
  reveal?: { opened: string[]; setOpened: (ids: string[]) => void };
};

/* ============================================================================
 * 0. STEP 1 — WHAT IS SEARCH AUTOCOMPLETE? (4-Step Next-Synced User Story)
 * ========================================================================== */

const INTRO_STEPS = [
  "1 · The Pain",
  "2 · Type 2 Letters",
  "3 · Instant Picks",
  "4 · Tap & Search",
] as const;

const INTRO_PRESETS = [
  {
    id: "sy",
    label: '"sy"',
    prefix: "sy",
    painTyped: "systme desgin intrview guide",
    painChars: 28,
    suggestions: [
      "system design interviews",
      "system design basics",
      "system design primer",
      "system update settings",
      "system monitor shortcut",
    ],
    resultSnippet: "Top guides, diagrams, and beginner walkthroughs ready in one tap.",
  },
  {
    id: "we",
    label: '"we"',
    prefix: "we",
    painTyped: "wether forcast tody near mee",
    painChars: 28,
    suggestions: [
      "weather today near me",
      "weather tomorrow hourly",
      "weather radar live map",
      "weather this weekend",
      "weather 10 day forecast",
    ],
    resultSnippet: "72°F · Partly cloudy right now, light breeze through tonight.",
  },
  {
    id: "pi",
    label: '"pi"',
    prefix: "pi",
    painTyped: "piza near me opn late tonite",
    painChars: 28,
    suggestions: [
      "pizza near me open now",
      "pizza delivery deals",
      "pizza dough recipe easy",
      "pizza places open late",
      "pizza oven backyard",
    ],
    resultSnippet: "4 top-rated pizza spots open nearby with 20-minute delivery.",
  },
] as const;

const ALL_SUGGESTIONS: string[] = INTRO_PRESETS.flatMap((p) => [...p.suggestions]);

function getLiveSuggestions(query: string, presetIdx: number): string[] {
  const clean = query.trim().toLowerCase();
  const preset = INTRO_PRESETS[presetIdx];
  if (!clean) return [...preset.suggestions];
  const matched = ALL_SUGGESTIONS.filter((item) => item.toLowerCase().startsWith(clean));
  if (matched.length >= 5) return matched.slice(0, 5);
  const extras = [
    `${clean} near me`,
    `${clean} guide`,
    `${clean} examples`,
    `${clean} tips`,
    `${clean} today`,
  ].filter((x) => !matched.includes(x));
  return [...matched, ...extras].slice(0, 5);
}

export function AutocompleteIntroScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const step = Math.min(Math.max(0, activeAt), INTRO_STEPS.length - 1);

  const [presetIdx, setPresetIdx] = useState(0);
  const [typedQuery, setTypedQuery] = useState<string>(INTRO_PRESETS[0].prefix);
  const [selectedQuery, setSelectedQuery] = useState<string | null>(null);
  const [override, setOverride] = useState<{
    at: number;
    showDropdown?: boolean;
    searched?: string | null;
  } | null>(null);

  const preset = INTRO_PRESETS[presetIdx];
  const cur = override && override.at === step ? override : null;

  const isPain = step === 0 && !cur?.showDropdown && !cur?.searched;
  const showDropdown = cur?.showDropdown ?? step === 2;
  const searchedQuery = cur?.searched !== undefined
    ? cur.searched
    : step === 3
      ? (selectedQuery ?? preset.suggestions[0])
      : null;

  const displayInput = isPain
    ? preset.painTyped
    : searchedQuery ?? typedQuery;

  const suggestions = getLiveSuggestions(typedQuery, presetIdx);
  const activePick = searchedQuery ?? selectedQuery ?? suggestions[0] ?? preset.suggestions[0];
  const savedKeystrokes = Math.max(
    1,
    activePick.length - Math.max(1, typedQuery.trim().length),
  );
  const focusPhone = step === 0 || step === 2;

  const pickPreset = (i: number) => {
    const next = INTRO_PRESETS[i];
    setPresetIdx(i);
    setTypedQuery(next.prefix);
    setSelectedQuery(null);
    setOverride({ at: step, showDropdown: step >= 2, searched: step === 3 ? next.suggestions[0] : null });
  };

  const handleSelectSuggestion = (suggestion: string) => {
    setSelectedQuery(suggestion);
    setOverride({ at: step, showDropdown: false, searched: suggestion });
    onPick?.(3);
  };

  const handleInputChange = (val: string) => {
    setTypedQuery(val);
    setSelectedQuery(null);
    setOverride({ at: step, showDropdown: val.trim().length > 0, searched: null });
    if (step === 0 && val.trim().length > 0) onPick?.(2);
  };

  const renderHighlighted = (text: string, prefix: string) => {
    const cleanPrefix = prefix.trim().toLowerCase();
    if (cleanPrefix && text.toLowerCase().startsWith(cleanPrefix)) {
      return (
        <>
          <span className={s.matchPrefix}>{text.slice(0, cleanPrefix.length)}</span>
          <span className={s.matchRest}>{text.slice(cleanPrefix.length)}</span>
        </>
      );
    }
    return <span className={s.matchRest}>{text}</span>;
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>User story</span>
        <span>
          Walk step by step through how an everyday user hits <b>slow, typo-prone typing</b>, types just <b>2 letters</b>, sees <b>instant top-5 picks</b>, and taps to search — try typing or clicking inside the app too!
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.storyPills} role="group" aria-label="End-user story steps">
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

        <div className={s.appDemoGrid}>
          {/* LEFT: Interactive Search Browser App Mockup */}
          <div
            className={s.browserFrame}
            data-focus={!focusPhone}
            data-point-now={!focusPhone ? "" : undefined}
            data-point-under={!focusPhone ? "" : undefined}
            onClick={() => onPick?.(step === 3 ? 3 : 1)}
          >
            <div className={s.browserBar}>
              <div className={s.browserDots} aria-hidden="true">
                <i />
                <i />
                <i />
              </div>
              <div className={s.browserUrl}>https://search.app</div>
            </div>

            <div className={s.browserBody}>
              <div className={s.appBrandRow}>
                <div className={s.appBrand}>
                  <img src="/icons/autocomplete/typeahead-bar.jpg" alt="search.app icon" />
                  <span>search.app</span>
                </div>
                <span className={s.appStepHint}>
                  {step === 0
                    ? "1 · Slow Typing"
                    : step === 1
                      ? "2 · 2 Letters Typed"
                      : step === 2
                        ? "3 · Top-5 Dropdown"
                        : "4 · Instant Search"}
                </span>
              </div>

              <div className={s.presetRow}>
                <span className={s.presetLabel}>Try prefix:</span>
                {INTRO_PRESETS.map((it, i) => (
                  <button
                    key={it.id}
                    type="button"
                    className={s.presetBtn}
                    aria-pressed={presetIdx === i}
                    onClick={(e) => {
                      e.stopPropagation();
                      pickPreset(i);
                    }}
                  >
                    {it.label} → {it.suggestions[0].split(" ").slice(0, 2).join(" ")}…
                  </button>
                ))}
              </div>

              <label className={s.searchInputLabel} htmlFor="auto-demo-input">
                {isPain ? "Without autocomplete (typing every letter by hand):" : "Type 2 letters or edit below:"}
              </label>

              <div className={s.searchBarWrap} data-pain={isPain} data-hot={step === 1}>
                <span className={s.searchIcon} aria-hidden="true">🔍</span>
                <input
                  id="auto-demo-input"
                  type="text"
                  className={s.searchInput}
                  value={displayInput}
                  onChange={(e) => handleInputChange(e.target.value)}
                  onClick={(e) => e.stopPropagation()}
                  placeholder="Type sy, we, or pi..."
                />
                {!isPain && (
                  <button
                    type="button"
                    className={s.goBtn}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSelectSuggestion(suggestions[0] ?? displayInput);
                    }}
                  >
                    Search
                  </button>
                )}
              </div>

              {isPain && (
                <div className={s.painAlertBox}>
                  <span className={s.painBadge}>⚠ Typing {preset.painChars} chars by hand on mobile</span>
                  <span className={s.painSub}>
                    Slow thumbs, easy typos like <b>&ldquo;{preset.painTyped.split(" ")[0]}&rdquo;</b>, and zero help while typing. Press <b>Next</b> or type 2 letters!
                  </span>
                </div>
              )}

              {!isPain && step === 1 && !showDropdown && !searchedQuery && (
                <div className={s.typingHintBox}>
                  <span className={s.statChip} data-tone="ok">Only {typedQuery.trim().length || 2} letters typed</span>
                  <span>
                    As soon as you type <b>&ldquo;{typedQuery}&rdquo;</b>, the search box predicts what you mean — press <b>Next</b> to see top 5 picks!
                  </span>
                </div>
              )}

              {showDropdown && !searchedQuery && (
                <div className={s.dropdownList} role="listbox" aria-label="Top 5 live suggestions">
                  <div className={s.dropdownHead}>
                    <span>Top 5 instant picks (click any!)</span>
                    <span className={s.dropdownTag}>Live</span>
                  </div>
                  {suggestions.map((item, i) => (
                    <button
                      key={item}
                      type="button"
                      className={s.dropdownItem}
                      data-top={i === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectSuggestion(item);
                      }}
                    >
                      <span className={s.dropdownRank}>#{i + 1}</span>
                      <span className={s.dropdownText}>{renderHighlighted(item, typedQuery)}</span>
                      <span className={s.dropdownTap}>{i === 0 ? "Tap →" : "Pick"}</span>
                    </button>
                  ))}
                </div>
              )}

              {searchedQuery && (
                <div className={s.resultBox}>
                  <div className={s.resultTop}>
                    <span className={s.resultQuery}>✓ Searched: &ldquo;{searchedQuery}&rdquo;</span>
                    <span className={s.statChip} data-hot="true">
                      Saved ~{savedKeystrokes} keystrokes!
                    </span>
                  </div>
                  <div className={s.resultSnippet}>{preset.resultSnippet}</div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Friend's Phone Search Preview */}
          <div
            className={s.phoneFrame}
            data-focus={focusPhone}
            data-point-now={focusPhone ? "" : undefined}
            data-point-under={focusPhone ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 0 : step === 2 ? 3 : 2)}
          >
            <div className={s.phoneNotch} aria-hidden="true" />
            <div className={s.phoneScreen}>
              <div className={s.phoneHeader}>
                <span>Phone Search</span>
                <span>{isPain ? "Before · Slow" : searchedQuery ? "After · Done" : "Live Picks"}</span>
              </div>

              <div className={s.phoneArea}>
                <div className={s.phoneSearchBar} data-messy={isPain}>
                  <span aria-hidden="true">🔍</span>
                  <span className={s.phoneSearchText}>{displayInput}</span>
                </div>

                {isPain && (
                  <>
                    <span className={s.painBadge}>⚠ Typing {preset.painChars} chars by hand on mobile</span>
                    <div className={s.phoneNoteCard} data-tone="bad">
                      Tiny keyboard + spelling mistakes = frustrating search!
                    </div>
                  </>
                )}

                {!isPain && !showDropdown && !searchedQuery && (
                  <>
                    <span className={s.solvedBadge}>✓ Just 2 letters typed: &ldquo;{typedQuery}&rdquo;</span>
                    <div className={s.phoneNoteCard}>
                      No need to type the whole phrase — instant suggestions appear next!
                    </div>
                  </>
                )}

                {showDropdown && !searchedQuery && (
                  <div className={s.phoneDropdown}>
                    {suggestions.slice(0, 4).map((item, i) => (
                      <button
                        key={item}
                        type="button"
                        className={s.phoneSuggestBtn}
                        data-top={i === 0}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectSuggestion(item);
                        }}
                      >
                        <span>{renderHighlighted(item, typedQuery)}</span>
                        <small>{i === 0 ? "Tap" : "↗"}</small>
                      </button>
                    ))}
                  </div>
                )}

                {searchedQuery && (
                  <div className={s.openedCard} role="status">
                    <span className={s.openedHead}>✓ Instant results — zero typos!</span>
                    <span className={s.openedQuery}>{searchedQuery}</span>
                    <span className={s.openedMeta}>{preset.resultSnippet}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why people love it + Real examples */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Faster typing</span>
              <span className={s.introBenefitPill}>Zero typos</span>
              <span className={s.introBenefitPill}>Smart discovery</span>
              <span className={s.introBenefitPill}>Works on phones</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>Google</span>
              <span className={s.introAppPill}>Amazon</span>
              <span className={s.introAppPill}>YouTube</span>
              <span className={s.introAppPill}>Netflix</span>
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
 * 1. STEP 1 — TWO CORE PATHS: TRIE (READ) vs LOG COLLECTOR (WRITE) (moments: 2)
 * ========================================================================== */

const AUTO_PILLARS = [
  {
    id: "server" as const,
    title: "1 · Trie (Read Path)",
    icon: "/icons/autocomplete/trie-branch.jpg",
    badge: "GET /suggest",
    meta: "Walk a prefix tree in RAM (Random Access Memory) and return the Top-5 suggestions in under 100 ms",
    heading: "Trie Read Path — At a glance",
    tag: "24,000 QPS · < 100 ms SLO",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a dictionary with thumb-tabs: jump straight to 's' → 'sy' → 'sys' and read the sticky note listing the 5 most popular words.",
      },
      {
        label: "What happens",
        text: "Browser sends HTTP (Hypertext Transfer Protocol) GET /suggest?q=sys; Trie Server walks 3 character nodes in RAM (Random Access Memory) and returns the cached Top-5 list.",
      },
      {
        label: "Traffic & budget",
        text: "10M DAU (Daily Active Users) typing ~20 characters per search generate ~24,000 QPS (Queries Per Second), with a strict < 100 ms (milliseconds) end-to-end latency budget.",
      },
      {
        label: "Core guarantee",
        text: "O(p) lookup time where p is prefix length (max ~50 chars) — zero slow database table scans or live sorting during keystrokes.",
      },
    ],
    pro: "Caching the Top-5 results directly on every prefix node makes reads O(p) in RAM (~10–15 ms server time) and trivially horizontally scalable.",
    con: "Live writes would lock the tree and slow down keystrokes — so the serving Trie must stay read-only and swap in fresh snapshots offline.",
  },
  {
    id: "client" as const,
    title: "2 · Log Collector (Write Path)",
    icon: "/icons/autocomplete/typeahead-bar.jpg",
    badge: "Async Logs",
    meta: "Collect completed search queries offline, aggregate frequencies hourly, and rebuild a clean Trie snapshot",
    heading: "Log Collector Write Path — At a glance",
    tag: "Offline Batch · Zero Read Locks",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a librarian tallying checkout slips after closing time and printing a fresh Top-5 bestseller list for tomorrow morning.",
      },
      {
        label: "What happens",
        text: "Completed searches stream asynchronously to a Log Collector; batch workers aggregate query counts every hour/week, filter bad terms, and build a new Trie snapshot.",
      },
      {
        label: "Traffic & budget",
        text: "Only completed searches (~100M/day, ~0.4 GB/day of new query logs) enter the pipeline — no need to log every partial keystroke.",
      },
      {
        label: "Core guarantee",
        text: "Atomic snapshot swaps update all Trie servers cleanly without mutating live memory or slowing down active typing sessions.",
      },
    ],
    pro: "Decoupling writes from reads keeps the serving Trie completely lock-free, clean of spam, and easy to roll back if a bad snapshot ships.",
    con: "Hourly or weekly batch rebuilds mean sudden breaking-news spikes take time to appear unless paired with a small real-time trending overlay.",
  },
] as const;

export function AutocompletePillarsScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), AUTO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
    onPick?.(i);
  };
  const current = AUTO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Split Search Autocomplete into two clean paths: a blazing-fast read-only Prefix Trie serving 24,000 QPS (Queries Per Second) in under 100 ms (milliseconds), and an offline Log Collector that rebuilds rankings without locking reads.
        </span>
      </div>

      <div className={s.grid2}>
        {AUTO_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Read path flow: user types sys, GET /suggest hits Trie Cache in RAM, returning Top-5 suggestions in under 100 milliseconds">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.3" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#7b2541" strokeWidth="2.3" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#244019" strokeWidth="2.3" fill="none" />
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.1s" repeatCount="indefinite" begin="-0.6s" path="M 358 59 L 414 59" />
              </circle>

              {/* Browser */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Type &quot;sys&quot;</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">GET /suggest?q=sys</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">24,000 QPS</text>

              {/* API + Shard Router */}
              <rect x="210" y="20" width="148" height="78" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Edge + Router</text>
              <text x="284" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Debounce · Shard &quot;s&quot;</text>
              <text x="284" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">CDN / App Server</text>

              {/* Trie Node */}
              <rect x="414" y="20" width="132" height="78" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="480" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">Trie in RAM</text>
              <text x="480" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Node &quot;sys&quot; → Top-5</text>
              <text x="480" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">O(p) · ~12 ms ✓</text>

              {/* Dropdown Result */}
              <rect x="584" y="24" width="84" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="51" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Top-5</text>
              <text x="626" y="69" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">&lt; 100 ms ✓</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Write path flow: completed queries go to Async Log Collector, hourly batch aggregator, and offline Trie Builder for lock-free snapshot swap">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#b7852b" strokeWidth="2.2" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#b7852b" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 414 59" />
              </circle>

              {/* Search Logs */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Search Logs</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Completed queries</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">Async append-only</text>

              {/* Aggregator */}
              <rect x="210" y="20" width="148" height="78" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Batch Aggregator</text>
              <text x="284" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Count + filter hourly</text>
              <text x="284" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">~0.4 GB/day new</text>

              {/* Trie Builder */}
              <rect x="414" y="20" width="132" height="78" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="480" y="45" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Trie Builder</text>
              <text x="480" y="63" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Precompute Top-5</text>
              <text x="480" y="80" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Immutable snapshot</text>

              {/* Swap */}
              <rect x="584" y="24" width="84" height="70" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="51" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">Swap ✓</text>
              <text x="626" y="69" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#244019">Zero locks</text>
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
 * 2. STEP 2 — SIZING, PREFIX TRIE & TOP-5 CACHE MATH (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every Search Autocomplete interview with clear scope: return Top-5 popular queries matching a prefix in under 100 ms (milliseconds) end-to-end, sorted by popularity, lowercase English/UTF-8, and highly available.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 24K QPS",
    state: "48K Peak QPS",
    tone: "ok" as const,
    note: "10 million DAU (Daily Active Users) × 10 searches/day × 20 characters/search = 2 billion keystroke requests/day. Divide by 86,400 seconds ≈ 24,000 QPS (Queries Per Second) average, and ~48,000 QPS at 2× peak!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Top-K Memory",
    state: "~20 GB RAM",
    tone: "cache" as const,
    note: "Assume ~20% of daily searches are new (~0.4 GB/day of fresh query text). Storing Top-5 strings (~75 bytes) on each active prefix node across tens of millions of prefixes takes ~15–20 GB (Gigabytes) of RAM (Random Access Memory) — easily fits in memory across a small Trie cluster!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Prefix Trie",
    state: "O(p) Tree Walk",
    tone: "db" as const,
    note: "A Prefix Trie stores one character per edge: root → 's' → 'sy' → 'sys'. Instead of scanning millions of SQL rows with LIKE 'sys%', walking a 3-letter prefix visits only 3 nodes! Cap max prefix length at 50 characters so p is tiny.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Cached Top-5",
    state: "No Live Sorting",
    tone: "warn" as const,
    note: "A raw Trie still has to traverse the entire subtree under 's' (millions of words!) and sort them. Fix: cache the Top-5 most popular queries directly inside every Trie node! Now lookup drops from O(p + c + c log c) to pure O(p) in ~12 ms!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Batch Rebuild",
    state: "Lock-Free Swap",
    tone: "ok" as const,
    note: "Updating frequencies live on every search would require locks and cascade Top-5 changes all the way up to the root! Instead, aggregate search logs offline every hour or week, build a clean immutable Trie snapshot, and atomically swap it into RAM.",
    anchor: { x: 340, y: 254 },
  },
];

export function AutocompleteSizingScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), SIZING_STEPS.length - 1);
  const step = SIZING_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const badgeTone =
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "cache" : idx === 3 ? "db" : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Nail the 60-second interview math and core data structure: 24,000 QPS (Queries Per Second), ~20 GB (Gigabytes) of RAM (Random Access Memory), an O(p) Prefix Trie with cached Top-5 lists on every node, and lock-free offline rebuilds.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Cached Top-5 Prefix Trie</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Search autocomplete capacity sizing bars, Prefix Trie tree walk, cached Top-5 nodes, and offline batch rebuild pipeline">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Prefix Matching", d: "Match from the start of query (\"sys\" → \"system\")" },
                    { t: "2. Top-5 Ranked", d: "Return 5 most popular historical queries" },
                    { t: "3. Fast Updating", d: "Reflect new trends via periodic log merges" },
                    { t: "4. Safe Suggestions", d: "Filter profanity, hate speech & private PII" },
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
                    { t: "Sub-100 ms Latency", d: "Feels instant while typing (~15 ms server)" },
                    { t: "High Availability", d: "99.99% uptime — degrade gracefully if stale" },
                    { t: "Read-Dominated", d: "24,000 QPS average · 48,000 QPS peak" },
                    { t: "Max Prefix Cap", d: "Truncate prefixes > 50 chars to bound work" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 24K QPS */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Keystroke Math: 10M Daily Users → 24,000 QPS Average</text>

                  {/* Formula boxes */}
                  <rect x="40" y="60" width="134" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="107" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">10M DAU</text>
                  <text x="107" y="102" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Daily Active Users</text>

                  <text x="188" y="94" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="202" y="60" width="134" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="269" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">10 × 20 chars</text>
                  <text x="269" y="102" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">200 keystrokes/user</text>

                  <text x="350" y="94" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">÷</text>

                  <rect x="364" y="60" width="112" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="420" y="84" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">86,400 s</text>
                  <text x="420" y="102" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Seconds / day</text>

                  <text x="490" y="94" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="504" y="60" width="136" height="58" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="572" y="84" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#244019">~24K QPS</text>
                  <text x="572" y="102" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">48K Peak (2×) ✓</text>

                  {/* Traffic bar */}
                  <text x="40" y="152" fontSize="10.4" fontWeight="800" fill="#244019">Live Keystroke Stream (2 Billion requests / day):</text>
                  <rect x="40" y="164" width="600" height="28" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.7" />
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 54 178 L 626 178" />
                  </circle>
                  <text x="340" y="182" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">
                    Every single letter fires an HTTP request unless debounced &amp; cached!
                  </text>

                  {/* Bottom tip */}
                  <rect x="40" y="204" width="600" height="32" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="224" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">
                    Interview Shortcut: 150 ms client debounce + browser cache immediately trims origin load by ~50–70% ✓
                  </text>
                </>
              )}

              {/* STEP 3: TOP-K MEMORY */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Memory Footprint: Why the Whole Active Trie Fits in ~20 GB RAM</text>

                  {/* Disk vs RAM bars */}
                  <text x="40" y="82" fontSize="10.4" fontWeight="800" fill="#4f3285">Raw Logs (~0.4 GB/d)</text>
                  <rect x="192" y="66" width="448" height="24" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="416" y="82" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">20% new daily queries → ~146 GB/year cold log archive on disk</text>

                  <text x="40" y="122" fontSize="10.4" fontWeight="800" fill="#7b2541">Active Trie (~20 GB)</text>
                  <rect x="192" y="106" width="448" height="24" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="192" y="106" width="160" height="24" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="272" y="122" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">~15–20 GB RAM</text>
                  <text x="364" y="122" fontSize="9.4" fontWeight="800" fill="#244019">← Holds millions of prefixes + Top-5!</text>

                  {/* Breakdown cards */}
                  <rect x="40" y="154" width="290" height="76" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="177" fontSize="10.8" fontWeight="800" fill="#7b2541">Per-Node Cost (~75–100 B)</text>
                  <text x="56" y="196" fontSize="9.2" fontWeight="700" fill="#4f473f">5 suggestions × ~15 bytes + frequency</text>
                  <text x="56" y="213" fontSize="9.2" fontWeight="700" fill="#7b2541">Tiny enough to replicate across RAM nodes ✓</text>

                  <rect x="350" y="154" width="290" height="76" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="177" fontSize="10.8" fontWeight="800" fill="#244019">Why Not SQL LIKE &apos;sys%&apos;?</text>
                  <text x="366" y="196" fontSize="9.2" fontWeight="700" fill="#4f473f">Disk B-Tree + ORDER BY popularity</text>
                  <text x="366" y="213" fontSize="9.2" fontWeight="700" fill="#244019">breaks &lt; 100 ms SLO at 24,000 QPS ✕</text>
                </>
              )}

              {/* STEP 4: PREFIX TRIE */}
              {idx === 3 && (
                <>
                  {/* Tree edges painted BEFORE nodes */}
                  <path d="M 340 46 L 190 96" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                  <path d="M 340 46 L 340 96" stroke="#4f3285" strokeWidth="2.6" fill="none" />
                  <path d="M 340 46 L 490 96" stroke="#cdbfab" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
                  <path d="M 340 130 L 340 166" stroke="#4f3285" strokeWidth="2.6" fill="none" />
                  <path d="M 340 200 L 340 226" stroke="#244019" strokeWidth="2.6" fill="none" />

                  {/* Animated walk dot from Root -> s -> sy -> sys */}
                  <circle r="4.5" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" path="M 340 46 L 340 96 L 340 166 L 340 226" />
                  </circle>

                  {/* Root */}
                  <rect x="284" y="18" width="112" height="32" rx="11" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="340" y="38" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1e3568">Root &quot;&quot;</text>

                  {/* Level 1 */}
                  <rect x="144" y="96" width="92" height="34" rx="10" fill="#f7f4ee" stroke="#cdbfab" strokeWidth="1.4" />
                  <text x="190" y="117" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6f665c">&quot;a&quot; (410K)</text>

                  <rect x="284" y="96" width="112" height="34" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="117" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">&quot;s&quot; (Step 1)</text>

                  <rect x="444" y="96" width="92" height="34" rx="10" fill="#f7f4ee" stroke="#cdbfab" strokeWidth="1.4" />
                  <text x="490" y="117" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#6f665c">&quot;t&quot; (390K)</text>

                  {/* Level 2 */}
                  <rect x="278" y="164" width="124" height="34" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="185" textAnchor="middle" fontSize="11" fontWeight="800" fill="#4f3285">&quot;sy&quot; (Step 2)</text>

                  {/* Level 3 */}
                  <rect x="256" y="220" width="168" height="36" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="340" y="242" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">&quot;sys&quot; (Step 3 · O(p) ✓)</text>

                  {/* Callout cards on sides */}
                  <rect x="20" y="152" width="212" height="92" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="34" y="176" fontSize="10.5" fontWeight="800" fill="#6b4910">Shared Prefixes Save RAM</text>
                  <text x="34" y="195" fontSize="9.1" fontWeight="700" fill="#4f473f">&quot;system&quot;, &quot;sysadmin&quot;, &quot;systemd&quot;</text>
                  <text x="34" y="211" fontSize="9.1" fontWeight="700" fill="#4f473f">all share one &quot;s → y → s&quot; path.</text>
                  <text x="34" y="229" fontSize="9.1" fontWeight="800" fill="#6b4910">Cap prefix length p ≤ 50 chars!</text>

                  <rect x="448" y="152" width="212" height="92" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="462" y="176" fontSize="10.5" fontWeight="800" fill="#7c271b">⚠ Naive Trie Bottleneck</text>
                  <text x="462" y="195" fontSize="9.1" fontWeight="700" fill="#4f473f">Walking to &quot;sys&quot; is O(p),</text>
                  <text x="462" y="211" fontSize="9.1" fontWeight="700" fill="#4f473f">but scanning &amp; sorting children</text>
                  <text x="462" y="229" fontSize="9.1" fontWeight="800" fill="#a8402f">takes O(c log c) → fix next!</text>
                </>
              )}

              {/* STEP 5: CACHED TOP-5 AT EVERY NODE */}
              {idx === 4 && (
                <>
                  {/* Wire painted BEFORE boxes */}
                  <path d="M 190 124 L 254 124" stroke="#b7852b" strokeWidth="2.5" fill="none" />
                  <circle r="4.4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 190 124 L 254 124" />
                  </circle>

                  {/* Left: Walk to "sys" */}
                  <rect x="20" y="42" width="170" height="164" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="105" y="68" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#4f3285">Walk 3 Hops</text>
                  <rect x="44" y="80" width="122" height="24" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="105" y="96" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">1. &quot;s&quot;</text>
                  <rect x="44" y="112" width="122" height="24" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="105" y="128" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">2. &quot;sy&quot;</text>
                  <rect x="44" y="144" width="122" height="24" rx="8" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="105" y="160" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">3. &quot;sys&quot; ← STOP!</text>
                  <text x="105" y="190" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">O(p) = O(1) for p ≤ 50</text>

                  {/* Right: Precomputed Top-5 Cache Box */}
                  <rect x="254" y="24" width="406" height="218" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.1" />
                  <text x="274" y="50" fontSize="12" fontWeight="800" fill="#6b4910">
                    Node &quot;sys&quot; — Precomputed Top-5 List (Stored Inside Node!)
                  </text>
                  {[
                    { rank: "#1", q: "system design", hits: "920K hits" },
                    { rank: "#2", q: "system design interview", hits: "640K hits" },
                    { rank: "#3", q: "systemd", hits: "310K hits" },
                    { rank: "#4", q: "sysadmin", hits: "205K hits" },
                    { rank: "#5", q: "sysbench", hits: "118K hits" },
                  ].map((item, ri) => (
                    <g key={item.q}>
                      <rect x="274" y={62 + ri * 33} width="366" height="26" rx="8" fill="#fff" stroke="#e2c179" strokeWidth="1.3" />
                      <text x="288" y={79 + ri * 33} fontSize="10" fontWeight="900" fill="#6b4910">{item.rank}</text>
                      <text x="318" y={79 + ri * 33} fontSize="10.2" fontWeight="800" fill="#2a2622">{item.q}</text>
                      <text x="626" y={79 + ri * 33} textAnchor="end" fontSize="9.4" fontWeight="800" fill="#244019">{item.hits}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 6: BATCH REBUILD */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 164 106 L 230 106" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 450 106 L 516 106" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" path="M 164 106 L 230 106" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 450 106 L 516 106" />
                  </circle>

                  {/* Left: Raw Logs */}
                  <rect x="20" y="42" width="144" height="128" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="92" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Raw Logs</text>
                  <rect x="34" y="84" width="116" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="100" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">&quot;system&quot; +1</text>
                  <rect x="34" y="116" width="116" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="132" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">&quot;sysadmin&quot; +1</text>

                  {/* Center: Offline Aggregator & Builder */}
                  <rect x="230" y="34" width="220" height="144" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2" />
                  <text x="340" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#6b4910">Offline Batch Pipeline</text>
                  <text x="340" y="84" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">MapReduce / Spark (Hourly)</text>
                  <rect x="250" y="98" width="180" height="30" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="117" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">Aggregate + Filter + Build Trie</text>
                  <text x="340" y="154" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">No writes touch live serving memory</text>

                  {/* Right: Atomic Swap */}
                  <rect x="516" y="42" width="144" height="128" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="588" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Atomic Swap ✓</text>
                  <rect x="530" y="84" width="116" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="588" y="100" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">Trie v42 (live)</text>
                  <rect x="530" y="116" width="116" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="588" y="132" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">0 Read Locks</text>

                  {/* Bottom summary pill */}
                  <rect x="92" y="198" width="496" height="44" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Senior Interview Insight: Immutable Trie Snapshots = Zero Write Contention!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Load new snapshot into standby RAM, flip pointer, and keep prior version for instant rollback
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and Trie steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Logs</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />24K QPS / Swap</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />20 GB RAM</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Cached Top-5</span>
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
 * 3. STEP 3 — ARCHITECTURE EVOLUTION: SQL → CACHED TRIE → SHARDS → CDN (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic",
    state: "~180 ms · Too Slow",
    tone: "bad" as const,
    latency: "~180 ms ⚠",
    latencyTone: "bad" as const,
    note: "Naive start: Browser → API Server → SQL database running SELECT query FROM queries WHERE query LIKE 'sys%' ORDER BY frequency DESC LIMIT 5. Works for 100 rows, but breaks the < 100 ms SLO (Service Level Objective) at 24,000 QPS!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "2 · Top-5 Cache",
    state: "~15 ms · In RAM",
    tone: "ok" as const,
    latency: "~15 ms ✓",
    latencyTone: "server" as const,
    note: "Replace live SQL prefix scans with an in-memory Trie Cache where every node stores its precomputed Top-5 list. Walking 's' → 'y' → 's' takes O(p) in RAM (~15 ms), instantly meeting our < 100 ms target!",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "3 · Async Logs",
    state: "Zero Read Locks",
    tone: "info" as const,
    latency: "~15 ms ✓",
    latencyTone: "client" as const,
    note: "When a user hits Enter on a completed search, emit an asynchronous event to an append-only Log Collector (Kafka / S3 logs). Live keystroke reads never block on writes or frequency counters.",
    anchor: { x: 530, y: 98 },
  },
  {
    pill: "4 · Hourly Merge",
    state: "Snapshot Swap",
    tone: "warn" as const,
    latency: "~15 ms ✓",
    latencyTone: "warn" as const,
    note: "Batch Aggregator workers merge query counts every hour (or week), apply the safety blocklist, build a fresh immutable Trie Snapshot into Trie DB, and swap it into the Trie Cache servers with zero downtime.",
    anchor: { x: 530, y: 254 },
  },
  {
    pill: "5 · Shard by Prefix",
    state: "Balanced Ranges",
    tone: "db" as const,
    latency: "~12 ms ✓",
    latencyTone: "db" as const,
    note: "When the Trie outgrows one machine or 24K QPS exceeds single-node CPU, shard by frequency-balanced prefix ranges ('a–c', 'sa–sm', 'sn–sz', 't–z') using a ZooKeeper / etcd Shard Map so hot letters like 's' never overload one box.",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "6 · CDN Edge",
    state: "~10 ms · Edge Hit",
    tone: "ok" as const,
    latency: "~10 ms ✓",
    latencyTone: "server" as const,
    note: "Add client-side 150 ms debouncing + Browser/CDN (Content Delivery Network) caching with a short TTL (Time To Live, e.g., 1 hour) for popular 1–2 letter prefixes ('a', 's', 'sy'). Over 50% of keystrokes resolve right at the edge!",
    anchor: { x: 80, y: 20 },
  },
];

export function AutocompleteArchScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), ARCH_STEPS.length - 1);
  const step = ARCH_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const hasTrieCache = idx >= 1;
  const hasAsyncLogs = idx >= 2;
  const hasBatchBuild = idx >= 3;
  const hasShards = idx >= 4;
  const hasCdnEdge = idx >= 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve Search Autocomplete step by step: Slow SQL LIKE → Cached Top-5 Trie (~15 ms) → Async Log Collector → Hourly Snapshot Builder → Frequency-Balanced Prefix Shards → Browser &amp; CDN (Content Delivery Network) Edge Caching.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Browser → Router → Trie Shards &amp; Offline Builder</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Latency: {step.latency}
            </span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated Search Autocomplete architecture showing Browser with CDN Edge, API Shard Router, Trie Cache Shards, Async Log Collector, and Offline Trie Builder">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {/* User -> API/Router */}
              <path d="M 142 132 L 194 132" stroke={hasCdnEdge ? "#244019" : "#1e3568"} strokeWidth="2.4" fill="none" />
              {/* Router -> Trie Cache */}
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasTrieCache ? "#7b2541" : "#a8402f"}
                strokeWidth="2.4"
                strokeDasharray={hasTrieCache ? undefined : "5 4"}
                fill="none"
              />
              {/* Router -> Async Logs */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasAsyncLogs ? "#1e3568" : "#d6cfc4"}
                strokeWidth={hasAsyncLogs ? "2.2" : "1.5"}
                strokeDasharray={hasAsyncLogs ? undefined : "4 4"}
                fill="none"
              />
              {/* Logs -> Batch Builder -> Trie Swap */}
              <path
                d="M 533 164 L 533 178"
                stroke={hasBatchBuild ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasBatchBuild ? "2.2" : "1.5"}
                strokeDasharray={hasBatchBuild ? undefined : "4 4"}
                fill="none"
              />
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={hasBatchBuild ? "#4f3285" : "#d6cfc4"}
                strokeWidth={hasBatchBuild ? "2.0" : "1.4"}
                strokeDasharray="4 4"
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={hasCdnEdge ? "#3d6b26" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.15s" path="M 142 132 L 194 132" />
              </circle>
              <circle r="4.3" fill={hasTrieCache ? "#7b2541" : "#a8402f"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur={hasTrieCache ? "1.1s" : "2.1s"} repeatCount="indefinite" begin="-0.45s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
              </circle>
              {hasAsyncLogs && (
                <circle r="4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.7s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {hasBatchBuild && (
                <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2.0s" repeatCount="indefinite" begin="-1.0s" path="M 404 214 L 368 214 L 368 50 L 404 50" />
                </circle>
              )}

              {/* Left: Browser / CDN Edge */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasCdnEdge ? "#e2f2d7" : "#dfebf9"}
                stroke={hasCdnEdge ? "#244019" : "#2a2622"}
                strokeWidth={hasCdnEdge ? "2.2" : "1.8"}
              />
              <image href="/icons/autocomplete/typeahead-bar.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill={hasCdnEdge ? "#244019" : "#1e3568"}>
                {hasCdnEdge ? "Browser + CDN" : "Search Bar"}
              </text>
              <rect x="26" y="160" width="108" height="30" rx="9" fill="#fff" stroke={hasCdnEdge ? "#244019" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.6" fontWeight="800" fill={hasCdnEdge ? "#244019" : "#4f473f"}>
                {hasCdnEdge ? "Debounce + Edge ✓" : "GET /suggest?q="}
              </text>

              {/* Center: API / Prefix Shard Router */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                {hasShards ? "Shard Router" : "API Servers"}
              </text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={idx === 0 ? "#fce0dc" : "#e2f2d7"} stroke={idx === 0 ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={idx === 0 ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: Trie Cache / Shards */}
              <rect
                x="404"
                y="18"
                width="258"
                height="66"
                rx="14"
                fill={idx === 0 ? "#fce0dc" : hasShards ? "#f2eaf9" : "#fde9ef"}
                stroke={idx === 0 ? "#a8402f" : hasShards ? "#4f3285" : "#7b2541"}
                strokeWidth={idx === 1 || idx === 4 ? "2.2" : "1.6"}
              />
              <text x="420" y="41" fontSize="11.4" fontWeight="800" fill={idx === 0 ? "#a8402f" : hasShards ? "#4f3285" : "#7b2541"}>
                {idx === 0
                  ? "SQL DB: LIKE 'sys%' ✕"
                  : hasShards
                    ? "Sharded Trie Cache (a–c · sa–sm · sn–z)"
                    : "Trie Cache in RAM (Cached Top-5)"}
              </text>
              <text x="420" y="59" fontSize="9.1" fontWeight="700" fill="#4f473f">
                {idx === 0
                  ? "Full scan + live sort melts at 24K QPS"
                  : hasShards
                    ? "Frequency-balanced ranges via Shard Map ✓"
                    : "O(p) lookup · ~20 GB RAM · ~15 ms reply ✓"}
              </text>

              {/* Middle-Right: Async Log Collector */}
              <g opacity={hasAsyncLogs ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#dfebf9"
                  stroke="#1e3568"
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#1e3568">
                  Async Log Collector (Kafka / S3)
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  Completed queries only · zero read blocking
                </text>
              </g>

              {/* Bottom-Right: Offline Aggregator + Trie Builder */}
              <g opacity={hasBatchBuild ? 1 : 0.36}>
                <rect
                  x="404"
                  y="178"
                  width="258"
                  height="74"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 3 ? "2.2" : "1.6"}
                />
                <text x="420" y="201" fontSize="11.2" fontWeight="800" fill="#6b4910">
                  Hourly Aggregator + Trie Builder
                </text>
                <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                  Count → Filter Bad Words → Swap Snapshot ✓
                </text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Architecture evolution steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Trie RAM (~15 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Async Logs</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Hourly Builder</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />CDN Edge (~10 ms)</span>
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
 * 4. STEP 4 — 4 KEY AUTOCOMPLETE TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Real-Time vs Batch",
    state: "Lock-free snapshots",
    tone: "info" as const,
    title: "1/4 · Real-Time vs Batch Updates",
    sub: "Why we rebuild hourly instead of live writes",
    points: [
      "Live writes lock Trie nodes & cascade Top-5 changes",
      "Hourly/weekly batch swaps keep reads 100% lock-free",
      "Add a tiny hot-trending overlay only for news spikes",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Mutating a live Trie on every search creates lock contention and ripples Top-5 updates all the way to the root. Rebuild immutable Trie snapshots offline every hour or week for general search, and blend a small in-memory trending cache only when breaking news matters.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Debounce & Cancel",
    state: "50–70% less QPS",
    tone: "ok" as const,
    title: "2/4 · Client Debounce & Cancel",
    sub: "Protect servers & prevent dropdown flicker",
    points: [
      "Wait 100–200 ms after typing pauses before fetching",
      "Cancel stale in-flight HTTP calls (AbortController)",
      "Cache recent prefixes locally in browser memory",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "Fast typists fire 6+ keystrokes per second. Waiting 100–200 ms (debounce) and cancelling superseded requests with AbortController cuts backend QPS (Queries Per Second) by 50–70% and prevents slow older responses from overwriting newer suggestions!",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Prefix Sharding",
    state: "Fix hot letter 's'",
    tone: "warn" as const,
    title: "3/4 · Frequency-Balanced Sharding",
    sub: "Never shard blindly by 1st letter a–z",
    points: [
      "Naive a–z sharding overloads 's', 'c', 'p' (10× skew)",
      "Use historical logs to split ranges ('sa–sm', 'sn–sz')",
      "Store range → shard mapping in ZooKeeper / etcd",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "English queries are heavily skewed: 's' and 'c' get vastly more traffic than 'x' or 'z'. Use a Shard Map Manager that inspects historical query volume and assigns balanced prefix ranges (e.g., Shard 1: 'a–b', Shard 2: 'sa–sm', Shard 3: 'sn–sz') so every node carries equal load.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Privacy & Filter",
    state: "2-layer safety net",
    tone: "db" as const,
    title: "4/4 · Privacy & Safety Filtering",
    sub: "Keep toxic & private strings out of dropdowns",
    points: [
      "Layer 1: Strip profanity & PII during offline build",
      "Layer 2: Fast query-time filter for instant takedown",
      "Require k-anonymity (min N distinct users) per term",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Never show a user's private email or offensive terms in public autocomplete! Enforce k-anonymity (only include queries typed by many distinct users) during offline builds, and keep a real-time Filter Layer in front of Trie responses for immediate legal or safety takedowns.",
    anchor: { x: 505, y: 256 },
  },
];

export function AutocompleteTradeoffsScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), TRADEOFF_STEPS.length - 1);
  const step = TRADEOFF_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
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
          Master the 4 deep-dive trade-offs interviewers probe: Batch vs Real-Time Trie updates, Client Debounce &amp; Request Cancellation, Frequency-Balanced Prefix Sharding, and Two-Layer Safety Filtering.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core Search Autocomplete Trade-Offs</span>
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
            <div className={s.pillRowSingle} role="group" aria-label="Autocomplete trade-off spotlight">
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Real-Time versus Batch updates, Client Debounce and Cancel, Frequency-Balanced Prefix Sharding, and Privacy and Safety Filtering">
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
 * 5. STEP 5 — CHOOSE THE RIGHT AUTOCOMPLETE ARCHITECTURE (moments: 4)
 * ========================================================================== */

const AUTO_CHOOSE_CASES = [
  {
    id: "ecommerce",
    title: "1 · E-commerce Bar",
    signal: "Shoppers typing products & brands — rank by conversion + in-stock status",
    winner: "trie" as const,
    winnerTone: "server" as const,
    winnerLabel: "Cached Trie + Catalog",
    winnerTools: "Top-5 Trie · Hourly Stock Sync · CDN",
    why: "Product catalogs change predictably and reads dominate 100:1. A cached Top-5 Prefix Trie rebuilt hourly from purchase + click logs delivers < 50 ms suggestions while hiding out-of-stock items.",
    switchLater: "Add a real-time flash-sale overlay if limited-edition drops sell out in seconds and must vanish from suggestions immediately.",
    trieNote: "Winner! O(p) RAM reads + hourly catalog sync",
    hybridNote: "Extra stream complexity not needed for steady SKU catalog",
    clientNote: "Catalog of 5M+ products is too large to ship to browsers",
  },
  {
    id: "news",
    title: "2 · Breaking News",
    signal: "Sudden viral events (earthquake, sports final) — must appear in minutes",
    winner: "hybrid" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Batch + Hot Stream",
    winnerTools: "Base Trie + Sliding-Window Trending Cache",
    why: "Hourly or weekly batch rebuilds miss fast-breaking stories. Keep the stable Base Trie for 95% of queries and merge a small real-time sliding-window trending stream (Flink/Kafka) at query time.",
    switchLater: "Tighten the real-time Safety Filter and anomaly thresholds so coordinated spam bots cannot hijack the trending overlay.",
    trieNote: "Too stale: breaking event waits 1–24 hours to show up",
    hybridNote: "Winner! Stable base + minute-fresh viral overlay",
    clientNote: "On-device lists cannot see global breaking trends",
  },
  {
    id: "local",
    title: "3 · Local App Search",
    signal: "Contacts, Slack channels, or settings (< 50K items) on one device",
    winner: "client" as const,
    winnerTone: "client" as const,
    winnerLabel: "On-Device Client Trie",
    winnerTools: "Local RAM Trie · 0 ms Network · Offline",
    why: "For datasets under ~50,000 items (~2 MB), shipping a compact Prefix Trie directly into the mobile/web app gives 0 ms network latency, zero server QPS cost, and works completely offline!",
    switchLater: "Move to a sharded server Trie once the corpus grows past a few megabytes or requires cross-user popularity ranking.",
    trieNote: "Unnecessary network hop & cloud bill for tiny private lists",
    hybridNote: "Massive overkill for static local contacts or settings",
    clientNote: "Winner! 0 ms network latency + works offline ✓",
  },
  {
    id: "multilang",
    title: "4 · Multi-Language",
    signal: "Global users typing English, Japanese, Hindi, or accented UTF-8 scripts",
    winner: "trie" as const,
    winnerTone: "db" as const,
    winnerLabel: "Locale-Sharded Tries",
    winnerTools: "UTF-8 Nodes · Per-Language Shards · Geo CDN",
    why: "Partition separate Tries per language/region (en-US, ja-JP, hi-IN) using UTF-8 Unicode code points and normalize accents/case. Each regional CDN (Content Delivery Network) edge only caches its local language!",
    switchLater: "Add phonetic transliteration (e.g., Hinglish or Romaji) as normalized alias keys pointing to native-script Top-5 suggestions.",
    trieNote: "Winner! Clean UTF-8 Tries isolated by locale & geo",
    hybridNote: "Still needs per-locale Tries underneath any trending layer",
    clientNote: "Multi-language global corpora far exceed device memory",
  },
] as const;

export function AutocompleteChooseScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), AUTO_CHOOSE_CASES.length - 1);
  const c = AUTO_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "trie",
      label: "Cached Prefix Trie + Shard Map",
      icon: "/icons/autocomplete/trie-branch.jpg",
      y: 18,
      note: c.trieNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "trie",
    },
    {
      key: "hybrid",
      label: "Batch Trie + Hot Trending Stream",
      icon: "/icons/autocomplete/typeahead-bar.jpg",
      y: 74,
      note: c.hybridNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "hybrid",
    },
    {
      key: "client",
      label: "On-Device Client Trie (0 ms)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.clientNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "client",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world Search Autocomplete scenarios to the winning Trie, caching, and freshness architecture in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {AUTO_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning autocomplete pattern comparison for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">{c.title}</text>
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

          {/* Right comparison lanes with clean gap before PICK ✓ */}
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
              <text x="360" y={lane.y + 20} fontSize="10.4" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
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
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the Search Autocomplete Hub: Start with sizing (10M DAU, 24,000 QPS average, 48,000 QPS peak, < 100 ms SLO, ~20 GB active Trie RAM), then walk the 3 branches — Sub-100 ms Cached Top-5 Reads, Offline Batch Trie Updates, and Frequency-Balanced Sharding & Safety Filtering.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · < 100 ms",
    say: "Point at Branch 1 (Sub-100 ms Reads): Store the precomputed Top-5 queries directly on every Trie node in RAM (Random Access Memory) and cap prefix length at 50 chars, so lookup is pure O(p) (~12–15 ms). Pair with 150 ms client debounce, AbortController cancellation, and CDN (Content Delivery Network) edge caching for short prefixes.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Update Trie",
    say: "Point at Branch 2 (Offline Trie Updates): Never mutate the live Trie on every search — that causes lock contention and cascades Top-5 updates to the root. Instead, stream completed searches to an Async Log Collector, aggregate counts hourly/weekly in batch, build an immutable Trie snapshot, and atomically swap it into RAM.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Hot Prefix",
    say: "Point at Branch 3 (Sharding & Safety): Naive first-letter sharding (a–z) melts the 's' shard! Use a Shard Map Manager backed by ZooKeeper/etcd that analyzes historical query frequency and splits hot letters into balanced prefix ranges like 'sa–sm' and 'sn–sz'.",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Bad Words",
    say: "Point above Branch 3 wire: Use a two-layer defense — enforce k-anonymity and strip profanity/PII (Personally Identifiable Information) during the offline Trie build, AND run a lightweight real-time Filter Layer in front of Trie responses for instant legal or safety takedowns.",
    anchor: { x: 266, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you keep autocomplete under 100 ms at 24,000 QPS?",
    a: "Cache precomputed Top-5 lists on every Trie node in RAM for O(p) lookups (~15 ms), add 150 ms client debounce + AbortController, and edge-cache 1–2 letter prefixes.",
  },
  {
    tab: 2,
    q: "Q2 · How do you update Trie rankings without locking live reads?",
    a: "Stream completed searches asynchronously to logs, aggregate frequencies hourly in batch, build a fresh immutable Trie snapshot, and atomically swap it into serving RAM.",
  },
  {
    tab: 3,
    q: "Q3 · How do you shard the Trie when 's' gets 10× more traffic than 'z'?",
    a: "Never shard blindly by first letter — use a historical frequency Shard Map (ZooKeeper/etcd) to assign balanced ranges like 'a–c', 'sa–sm', and 'sn–sz'.",
  },
  {
    tab: 4,
    q: "Q4 · How do you block offensive queries or private user data?",
    a: "Filter profanity and require k-anonymity during offline Trie builds, plus enforce a fast real-time blocklist filter at query time for immediate takedowns.",
  },
] as const;

const PITCH_30S =
  "Search Autocomplete is a latency-critical, read-heavy system handling ~24,000 QPS (Queries Per Second) average and ~48,000 QPS peak for 10 million DAU (Daily Active Users) with a strict < 100 ms (milliseconds) end-to-end budget. For the read path, we store a Prefix Trie in RAM (Random Access Memory, ~20 GB) with the precomputed Top-5 queries cached directly inside every node and prefixes capped at 50 characters, turning lookups into lock-free O(p) reads (~12–15 ms). On the client and edge, 150 ms debouncing, AbortController request cancellation, and browser/CDN (Content Delivery Network) caching for popular 1–2 letter prefixes cut origin QPS by over 50%. For the write path, we never update the live Trie directly — completed searches stream asynchronously to logs, batch workers aggregate counts hourly, filter profanity and PII (Personally Identifiable Information), and atomically swap in fresh immutable Trie snapshots across frequency-balanced prefix shards.";

const MEMORY_PILLS = [
  "10M DAU → 24K QPS (48K Peak)",
  "< 100 ms SLO · ~20 GB Trie RAM",
  "Cached Top-5 Per Node = O(p) Reads",
  "Async Logs → Hourly Batch → Atomic Swap",
  "Debounce (150 ms) + AbortController + CDN",
  "Freq-Balanced Shards + 2-Layer Safety Filter",
];

export function AutocompleteInterviewScene({ at, frame, onPick }: SceneProps) {
  const activeAt = at ?? frame ?? 0;
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === activeAt ? manual.idx : activeAt), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at: activeAt, idx: i });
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

  const showReads = idx === 0 || idx === 1;
  const showUpdates = idx === 0 || idx === 2;
  const showScaleSafety = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch Search Autocomplete whiteboard: connect the core service to Sub-100 ms Cached Top-5 Reads, Offline Batch Trie Updates, and Frequency-Balanced Sharding &amp; Safety Filtering.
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting Search Autocomplete hub to Sub-100 millisecond Cached Top-5 Reads, Offline Trie Updates, and Frequency-Balanced Sharding and Safety">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Search Autocomplete Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/autocomplete/typeahead-bar.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Autocomplete</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#4f473f">24K QPS · &lt; 100 ms</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showReads ? "#b7852b" : "#d6cfc4"} strokeWidth={showReads ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showUpdates ? "#244019" : "#d6cfc4"} strokeWidth={showUpdates ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showScaleSafety ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showScaleSafety ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showReads && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showUpdates && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showScaleSafety && idx !== 4 && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Safety Filter badge on Branch 3 wire (anchor sits cleanly ABOVE pill at y=192) */}
          {idx === 4 && (
            <g>
              <rect x="194" y="202" width="144" height="24" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
              <text x="266" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#4f3285">
                Offline + Live Filter ✓
              </text>
            </g>
          )}

          {/* Branch 1: Sub-100 ms Reads */}
          <g opacity={showReads ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/autocomplete/trie-branch.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Sub-100 ms Reads</text>
            <text x="422" y="65" fontSize="9.5" fontWeight="700" fill="#4f473f">Cached Top-5 Trie · Debounce · CDN</text>
          </g>

          {/* Branch 2: Offline Trie Updates */}
          <g opacity={showUpdates ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/autocomplete/typeahead-bar.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Offline Trie Updates</text>
            <text x="422" y="145" fontSize="9.5" fontWeight="700" fill="#4f473f">Async Logs → Hourly Merge → Swap</text>
          </g>

          {/* Branch 3: Sharding & Safety */}
          <g opacity={showScaleSafety ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 3 || idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Sharding &amp; Safety</text>
            <text x="422" y="225" fontSize="9.5" fontWeight="700" fill="#4f473f">Balanced Ranges · 2-Layer Filter</text>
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
          <small>Step 1 · Size It</small>
          <span>State 10M DAU, 24K QPS average (48K peak), &lt; 100 ms SLO, and ~20 GB active Trie RAM.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Read &amp; Write</small>
          <span>Cached Top-5 Trie + debounce/CDN for O(p) reads; Async logs → hourly batch snapshot swaps for writes.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scale &amp; Protect</small>
          <span>Shard by frequency-balanced prefix ranges (&apos;sa–sm&apos;, &apos;sn–sz&apos;) and enforce 2-layer safety filtering.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;To hit under 100 ms at 24,000 QPS, I store precomputed Top-5 suggestions on every Prefix Trie node in RAM for O(p) reads, debounce and edge-cache short prefixes, rebuild immutable Trie snapshots hourly from async logs, and shard by frequency-balanced prefix ranges.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will run SQL LIKE &apos;prefix%&apos; with ORDER BY popularity on every keystroke, or mutate the live Trie on every search and shard alphabetically by first letter.&rdquo;
        </div>
      </div>
    </div>
  );
}
