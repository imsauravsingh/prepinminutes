"use client";

/*
 * Bespoke white-stage visual scenes for Design a URL Shortener:
 *   0. UrlIntroScene     (Step 1, moments: 4) — End-user intro: The Problem, How It Works, Why Use It, Real Examples
 *   1. UrlPillarsScene   (Step 2, moments: 2) — Create (Write) vs Redirect (Read) + At a glance 4-pointer card + animated mini overview SVG
 *   2. UrlSizingScene    (Step 3, moments: 7) — Scope, 40 W/s vs 10K R/s, 9 TB Data, 40 GB Cache, animated Base62 tape (11157 → 2TX), 3.5T Codes, Shuffle Tip
 *   3. UrlArchScene      (Step 5, moments: 7) — Basic, Redis (90%), ID Ranges (1M block), 3 Shards, Cache Down, Cold Cache, Rate Limit
 *   4. UrlDecisionsScene (Step 6, moments: 4) — 2×2 Next-synced spotlight grid: 301 Permanent, 302 Temporary, Hash vs Base62, Expiry / TTL
 *   5. UrlChooseScene    (Step 7, moments: 4) — Marketing Analytics, Pure Cheap Redirect, Private / Expiring, Custom Vanity Alias
 *   6. UrlInterviewScene (Step 8, moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./UrlShortenerScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A URL SHORTENER? (4-Step Next-Synced User Story)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Paste & Shorten", "3 · Share Cleanly", "4 · Tap & Track"] as const;

const INTRO_SAMPLES = [
  {
    label: "Shopping Deal",
    long: "https://shop.example.com/deals/winter-boots?size=10&color=black&utm_source=whatsapp&ref=holiday",
    code: "2TX",
    chatMsg: "Check out these winter boots on sale!",
  },
  {
    label: "YouTube Video",
    long: "https://video.example.com/watch?v=dQw4w9WgXcQ&list=PLx0sYbCqOb8TBPRdmBHs5Iftvv9TPboYG&index=4",
    code: "9kQ",
    chatMsg: "Watch this tutorial I found!",
  },
  {
    label: "Google Map",
    long: "https://maps.example.com/place/Coffee+House/@12.9715987,77.5945627,17z/data=!3m1!4b1!4m6",
    code: "7Km",
    chatMsg: "Meet me at this cafe at 6 pm:",
  },
] as const;

export function UrlIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [sampleIdx, setSampleIdx] = useState(0);
  const [urlValue, setUrlValue] = useState<string>(INTRO_SAMPLES[0].long);
  const [customCode, setCustomCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [override, setOverride] = useState<{ at: number; shortened?: boolean; shared?: boolean; clicks?: number; opened?: boolean } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isShortened = cur?.shortened ?? step >= 1;
  const isShared = cur?.shared ?? step >= 2;
  const isOpened = cur?.opened ?? step >= 3;
  const clicks = cur?.clicks ?? (step >= 3 ? 1 : 0);

  const activeSample = INTRO_SAMPLES[sampleIdx];
  const makeCode = (input: string) => {
    const clean = input.trim();
    const match = INTRO_SAMPLES.find((x) => x.long === clean);
    if (match) return match.code;
    const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let h = 11;
    for (let i = 0; i < clean.length; i++) h = (h * 31 + clean.charCodeAt(i)) % 238328;
    return chars[Math.floor(h / 3844) % 62] + chars[Math.floor(h / 62) % 62] + chars[h % 62];
  };

  const shortCode = isShortened ? (customCode ?? makeCode(urlValue)) : null;
  const shortUrl = shortCode ? `sho.rt/${shortCode}` : `sho.rt/${makeCode(urlValue)}`;
  const focusPhone = step === 0 || step === 2;

  const pickPreset = (i: number) => {
    setSampleIdx(i);
    setUrlValue(INTRO_SAMPLES[i].long);
    setCustomCode(null);
    setCopied(false);
    setOverride({ at: step, shortened: false, shared: false, opened: false, clicks: 0 });
    onPick?.(0);
  };

  const handleShorten = () => {
    const clean = urlValue.trim();
    if (!clean) return;
    setCustomCode(makeCode(clean));
    setCopied(false);
    setOverride({ at: step, shortened: true, shared: step >= 2, opened: false, clicks: 0 });
    if (step === 0) onPick?.(1);
  };

  const handleCopy = () => {
    if (!shortCode) return;
    try {
      navigator.clipboard?.writeText(`https://${shortUrl}`);
    } catch {
      /* ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    if (step < 2) {
      setOverride({ at: step, shortened: true, shared: true, opened: false, clicks });
      onPick?.(2);
    }
  };

  const handleFriendTap = () => {
    if (!isShared || !shortCode) return;
    setOverride({ at: step, shortened: true, shared: true, opened: true, clicks: clicks + 1 });
    onPick?.(3);
  };

  const longLen = Math.max(1, urlValue.trim().length);
  const shortLen = shortUrl.length;
  const savedPct = Math.max(0, Math.round(((longLen - shortLen) / longLen) * 100));

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>User story</span>
        <span>
          Walk step by step through how an everyday user hits a <b>messy link problem</b>, fixes it with a <b>URL (Uniform Resource Locator) Shortener</b>, shares it cleanly, and tracks clicks — try clicking inside the app too!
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
          {/* LEFT: Interactive Browser App Mockup */}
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
              <div className={s.browserUrl}>https://sho.rt</div>
            </div>

            <div className={s.browserBody}>
              <div className={s.appBrandRow}>
                <div className={s.appBrand}>
                  <img src="/icons/urlshortener/short-link.jpg" alt="sho.rt icon" />
                  <span>sho.rt Link Shortener</span>
                </div>
                <span className={s.appStepHint}>
                  {step === 3 ? "4 · Live Click Count" : "Paste & Shorten"}
                </span>
              </div>

              <div className={s.presetRow}>
                <span className={s.presetLabel}>Example:</span>
                {INTRO_SAMPLES.map((it, i) => (
                  <button
                    key={it.label}
                    type="button"
                    className={s.presetBtn}
                    aria-pressed={sampleIdx === i && urlValue === it.long}
                    onClick={(e) => {
                      e.stopPropagation();
                      pickPreset(i);
                    }}
                  >
                    {it.label}
                  </button>
                ))}
              </div>

              <label className={s.urlInputLabel} htmlFor="url-demo-input">
                Paste any long website link:
              </label>
              <input
                id="url-demo-input"
                type="text"
                className={s.urlInput}
                value={urlValue}
                onChange={(e) => {
                  setUrlValue(e.target.value);
                  setCustomCode(null);
                  setOverride({ at: step, shortened: false, shared: false, opened: false, clicks: 0 });
                }}
                onClick={(e) => e.stopPropagation()}
                placeholder="https://example.com/very/long/link..."
              />

              <button
                type="button"
                className={s.shortenBtn}
                data-hot={step === 0 || (step === 1 && !shortCode)}
                onClick={(e) => {
                  e.stopPropagation();
                  handleShorten();
                }}
              >
                {shortCode ? "Shorten again" : "Shorten Link →"}
              </button>

              <div className={s.resultBox} data-empty={!shortCode}>
                {shortCode ? (
                  <>
                    <div className={s.resultTop}>
                      <span className={s.resultShort}>{shortUrl}</span>
                      <button
                        type="button"
                        className={s.copyBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCopy();
                        }}
                      >
                        {copied ? "Copied ✓" : "Copy"}
                      </button>
                    </div>
                    <div className={s.resultStats}>
                      <span className={s.statChip} data-tone="ok">
                        {longLen} → {shortLen} chars ({savedPct}% shorter)
                      </span>
                      <span className={s.statChip} data-hot={step === 3 || clicks > 0}>
                        Friend clicks: {clicks}
                      </span>
                    </div>
                  </>
                ) : (
                  <span className={s.resultStats}>
                    Problem: this {longLen}-character link looks messy in chat. Click <b>Next</b> or <b>Shorten Link →</b> to fix it!
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* RIGHT: Friend's Phone Chat Mockup */}
          <div
            className={s.phoneFrame}
            data-focus={focusPhone}
            data-point-now={focusPhone ? "" : undefined}
            data-point-under={focusPhone ? "" : undefined}
            onClick={() => onPick?.(isShared ? 3 : 0)}
          >
            <div className={s.phoneNotch} aria-hidden="true" />
            <div className={s.phoneScreen}>
              <div className={s.phoneHeader}>
                <span>Friend&apos;s Chat</span>
                <span>{isShared ? "After · Clean" : "Before · Messy"}</span>
              </div>

              <div className={s.chatArea}>
                <div className={s.chatBubbleOut} data-messy={!isShared}>
                  <div>{activeSample.chatMsg}</div>
                  {isShared && shortCode ? (
                    <button
                      type="button"
                      className={s.chatLinkBtn}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFriendTap();
                      }}
                    >
                      {shortUrl}
                    </button>
                  ) : (
                    <span className={s.chatLinkMessy}>{urlValue}</span>
                  )}
                </div>

                {!isShared && (
                  <span className={s.painBadge}>
                    {shortCode ? "Now click Copy to replace this!" : "⚠ Ugly, wraps & looks spammy"}
                  </span>
                )}

                {isShared && !isOpened && (
                  <span className={s.solvedBadge}>✓ Clean &amp; fits anywhere — tap link!</span>
                )}

                {isOpened && shortCode && (
                  <div className={s.openedCard} role="status">
                    <span className={s.openedHead}>✓ Opened original page instantly!</span>
                    <span className={s.openedUrl}>{urlValue}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Compact footer: Why it helps + Real apps */}
        <div className={s.introFooterRow}>
          <div className={s.introMiniStrip}>
            <small>Why people love it</small>
            <div className={s.introPillGroup}>
              <span className={s.introBenefitPill}>Fits SMS &amp; bios</span>
              <span className={s.introBenefitPill}>Clean &amp; trusted</span>
              <span className={s.introBenefitPill}>Tracks clicks</span>
              <span className={s.introBenefitPill}>Can expire</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>bit.ly</span>
              <span className={s.introAppPill}>tinyurl.com</span>
              <span className={s.introAppPill}>youtu.be</span>
              <span className={s.introAppPill}>amzn.to</span>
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
 * 1. STEP 1 — TWO CORE PATHS: CREATE (WRITE) vs REDIRECT (READ) (moments: 2)
 * ========================================================================== */

const URL_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Create (Write)",
    icon: "/icons/urlshortener/short-link.jpg",
    badge: "POST /links",
    meta: "Turn a long URL (Uniform Resource Locator) into a crisp 7-character code like sho.rt/2TX",
    heading: "Create Path (Write) — At a glance",
    tag: "40 writes/sec · Rare",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like checking your coat at a theater: hand over a bulky winter jacket and receive tiny ticket number 2TX.",
      },
      {
        label: "What happens",
        text: "Client sends HTTP (Hypertext Transfer Protocol) POST /links with the long URL; App Server grabs a unique ID (Identifier), encodes it in Base62, and saves it.",
      },
      {
        label: "Traffic & budget",
        text: "Only ~40 writes/sec (~100M new links/month), so write latency of ~15–25 ms (milliseconds) feels instant to the creator.",
      },
      {
        label: "Core guarantee",
        text: "Zero collisions across multiple app servers without slow database locks — solved using pre-allocated 1M ID range blocks.",
      },
    ],
    pro: "Write volume is tiny compared to reads, so we can afford clean validation, spam checks, and durable sharded writes.",
    con: "Naive sequential IDs (11157 → 2TX, 11158 → 2TY) let strangers guess private links unless we shuffle the bits.",
  },
  {
    id: "server" as const,
    title: "2 · Redirect (Read)",
    icon: "/icons/urlshortener/base62-tape.jpg",
    badge: "GET /2TX",
    meta: "Look up 2TX in memory and bounce the browser to the original destination in ~2 ms",
    heading: "Redirect Path (Read) — At a glance",
    tag: "10,000 reads/sec · 100:1+ Hot",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Flash ticket 2TX at the front counter and immediately walk out with your coat — no searching the basement.",
      },
      {
        label: "What happens",
        text: "Browser calls HTTP (Hypertext Transfer Protocol) GET /2TX; App Server checks Redis RAM (Random Access Memory) first and replies with HTTP 301 or 302 Location header.",
      },
      {
        label: "100:1+ Read-Heavy Ratio",
        text: "One short link shared on social media gets clicked hundreds of times — 10,000 reads/sec vs 40 writes/sec means caching drives the entire design.",
      },
      {
        label: "Latency target",
        text: "~2 ms (milliseconds) on a 90%+ Redis cache hit; ~15–25 ms on a database shard miss, then immediately cached.",
      },
    ],
    pro: "Read-heavy workloads scale effortlessly with a 40 GB (Gigabyte) Redis cache cluster holding the hottest 20% of links.",
    con: "If Redis goes down or restarts cold, 10,000 reads/sec slam the database shards unless protected by coalescing and replicas.",
  },
] as const;

export function UrlPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), URL_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = URL_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Separate a URL (Uniform Resource Locator) Shortener into its two asymmetric paths: rare Create writes (POST /links) and ultra-fast Redirect reads (GET /2TX) running at a 100:1+ read-to-write ratio.
        </span>
      </div>

      <div className={s.grid2}>
        {URL_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Create path flow: POST /links goes from Client to App Server to Base62 ID block and Database shard, returning sho.rt/2TX">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 358 59 L 414 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <path d="M 546 59 L 584 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 358 59 L 414 59" />
              </circle>

              {/* Client */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">POST /links</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Long URL payload</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">~40 writes/sec</text>

              {/* App Server + Base62 */}
              <rect x="210" y="18" width="148" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="284" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">App + Base62</text>
              <text x="284" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">ID 11157 → 2TX</text>
              <text x="284" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Zero collision ✓</text>

              {/* Database Shard */}
              <rect x="414" y="22" width="132" height="74" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="480" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">DB Shard</text>
              <text x="480" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Save (2TX → URL)</text>
              <text x="480" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Durable write</text>

              {/* Result pill */}
              <rect x="584" y="26" width="84" height="66" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="626" y="53" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">201 OK</text>
              <text x="626" y="71" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">sho.rt/2TX</text>
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Redirect path flow: GET /2TX hits Redis cache 90 percent of the time in 2 milliseconds and returns HTTP 301 or 302 at 10,000 reads per second">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 210 59" stroke="#244019" strokeWidth="2.4" fill="none" />
              <path d="M 358 44 L 414 34" stroke="#7b2541" strokeWidth="2.4" fill="none" />
              <path d="M 358 76 L 414 86" stroke="#4f3285" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              {/* Fast stream of read dots (100:1 ratio!) */}
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.1s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.55s" path="M 152 59 L 210 59" />
              </circle>
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.2s" path="M 358 44 L 414 34" />
              </circle>

              {/* Browser */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="83" y="46" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">GET /2TX</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">10,000 reads/sec</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">100:1+ Read/Write</text>

              {/* App Server */}
              <rect x="210" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="284" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">App Server</text>
              <text x="284" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Check Redis first</text>
              <text x="284" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">HTTP 301 / 302</text>

              {/* Redis Hit (90%) */}
              <rect x="414" y="10" width="252" height="46" rx="11" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.7" />
              <text x="428" y="29" fontSize="10.6" fontWeight="800" fill="#7b2541">Redis Cache Hit (90%+ · ~2 ms ✓)</text>
              <text x="428" y="45" fontSize="9" fontWeight="700" fill="#4f473f">Returns Location: https://long-url.com</text>

              {/* DB Fallback (10%) */}
              <rect x="414" y="64" width="252" height="44" rx="11" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
              <text x="428" y="83" fontSize="10.2" fontWeight="800" fill="#4f3285">DB Shard Miss (~10% · ~18 ms)</text>
              <text x="428" y="98" fontSize="9" fontWeight="700" fill="#4f473f">Read shard → backfill Redis cache</text>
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
 * 2. STEP 2 — BACK-OF-THE-ENVELOPE SIZING & BASE62 TAPE (moments: 7)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Always start a URL (Uniform Resource Locator) Shortener interview with scope: Create short links, Redirect in under 10 ms (milliseconds), optional custom aliases and expiry TTL (Time To Live), high availability, and massive read-to-write asymmetry.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 40 W/s · 10K R/s",
    state: "250:1 Read-Heavy",
    tone: "ok" as const,
    note: "Assume ~100 million new links per month → ~40 writes/sec (Writes Per Second). At a 250:1 read-to-write ratio, redirects hit ~10,000 reads/sec (Queries Per Second). Optimizing reads with Redis is 250× more impactful than tuning writes!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · 9 TB Data",
    state: "10-year storage",
    tone: "db" as const,
    note: "100 million links/month × 120 months (10 years) = 12 billion links. At ~750 bytes per row (short code, long URL, user ID, timestamps, indexes), 12B × 750 B ≈ 9 TB (Terabytes) total — easily spread across 3 database shards (~3 TB each).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · 40 GB Cache",
    state: "80/20 hot links",
    tone: "cache" as const,
    note: "Apply the 80/20 rule: 20% of daily links drive 80%+ of clicks. Caching ~200 million hot (code → URL) entries × ~200 bytes takes only ~40 GB (Gigabytes) of RAM (Random Access Memory) — easily fits in a small Redis cluster!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Base62 (11157)",
    state: "11157 → 2TX",
    tone: "warn" as const,
    note: "Base62 uses 62 URL-safe characters (0–9, a–z, A–Z). Divide ID 11157 repeatedly by 62: 11157 ÷ 62 = 179 r 59 ('X'), 179 ÷ 62 = 2 r 55 ('T'), 2 ÷ 62 = 0 r 2 ('2'). Read backwards → \"2TX\"! Notice the catch: next ID 11158 becomes \"2TY\" (predictable!).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · 3.5T Codes",
    state: "62^7 sweet spot",
    tone: "ok" as const,
    note: "Why 7 characters? 62^5 = 916M (runs out in 9 months), 62^6 = 56.8B (tight for 10+ years), 62^7 = 3.52 trillion (3.5T) unique codes — enough for 100+ years at 40 writes/sec while staying short and easy to type!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "7 · Shuffle Tip",
    state: "Stop scraping",
    tone: "bad" as const,
    note: "Because 11157 → \"2TX\" and 11158 → \"2TY\" are sequential, attackers can scrape private links or count your daily signups. Pass the integer ID through a bijective Feistel cipher or XOR bit-permutation before Base62 encoding so 11157 → \"k9P4mQ1\" with zero collisions!",
    anchor: { x: 340, y: 254 },
  },
];

export function UrlSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 5 ? "server" : idx === 2 ? "db" : idx === 3 ? "cache" : idx === 4 ? "warn" : "bad";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second interview math: 40 writes/sec vs 10,000 reads/sec, 9 TB (Terabytes) of 10-year storage, 40 GB (Gigabytes) of hot Redis RAM (Random Access Memory), and Base62 encoding (11157 → 2TX) with 3.5 trillion 7-character codes.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Base62 Encoding Tape</span>
            <span className={s.stageBadge} data-tone={badgeTone}>{step.state}</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="URL shortener capacity sizing bars and animated Base62 division tape converting 11157 into 2TX">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Shorten URL", d: "POST /links → 7-char code (sho.rt/2TX)" },
                    { t: "2. Redirect Fast", d: "GET /2TX → HTTP 301 / 302 Location" },
                    { t: "3. Optional Expiry", d: "TTL (Time To Live) auto-expires old links" },
                    { t: "4. Custom Alias", d: "Optional vanity slug (sho.rt/launch)" },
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
                    { t: "Ultra-Low Latency", d: "< 10 ms redirects (~2 ms from Redis)" },
                    { t: "High Availability", d: "99.99% uptime — links must never break" },
                    { t: "Read-Heavy (250:1)", d: "10,000 reads/sec vs 40 writes/sec" },
                    { t: "Unpredictable Codes", d: "Shuffled Base62 stops link scraping" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 40 W/s vs 10K R/s VISUAL BARS */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Traffic Asymmetry: 250 Reads for Every 1 Write</text>

                  {/* Write bar */}
                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#1e3568">Writes (POST /links)</text>
                  <rect x="200" y="66" width="430" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="200" y="66" width="24" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="234" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">40 writes/sec (~100M links/month)</text>

                  {/* Read bar */}
                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#244019">Reads (GET /2TX)</text>
                  <rect x="200" y="118" width="430" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="415" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    10,000 reads/sec (250× higher than writes!)
                  </text>

                  {/* Animated throughput dot along read bar */}
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path="M 210 132 L 620 132" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="172" width="286" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Peak Spike Rule (3×)</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Viral link spike → plan for ~30,000 reads/sec</text>

                  <rect x="344" y="172" width="296" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="358" y="194" fontSize="10.6" fontWeight="800" fill="#7b2541">Design Consequence</text>
                  <text x="358" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Put Redis in front of DB — serve 90%+ from RAM</text>
                </>
              )}

              {/* STEP 3: 9 TB STORAGE */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#4f3285">10-Year Storage Math: ~9 TB (Terabytes) Total</text>

                  {/* Formula boxes */}
                  <rect x="40" y="62" width="170" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="125" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#1e3568">12 Billion</text>
                  <text x="125" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">100M/mo × 120 mos</text>

                  <text x="230" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="250" y="62" width="170" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="335" y="86" textAnchor="middle" fontSize="12.5" fontWeight="800" fill="#6b4910">~750 Bytes</text>
                  <text x="335" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">code + URL + index</text>

                  <text x="440" y="96" textAnchor="middle" fontSize="16" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="460" y="62" width="180" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="550" y="86" textAnchor="middle" fontSize="13.5" fontWeight="900" fill="#4f3285">~9 TB Disk</text>
                  <text x="550" y="104" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f3285">3 Shards × ~3 TB ✓</text>

                  {/* Visual shard bars */}
                  <text x="40" y="152" fontSize="10.4" fontWeight="800" fill="#2a2622">Split across 3 Database Shards (room to grow + fast indexes):</text>
                  {["Shard 1 · ~3 TB", "Shard 2 · ~3 TB", "Shard 3 · ~3 TB"].map((label, si) => (
                    <g key={label}>
                      <rect x={40 + si * 206} y="166" width="190" height="64" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
                      <text x={135 + si * 206} y="193" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">{label}</text>
                      <rect x={56 + si * 206} y="204" width="158" height="14" rx="7" fill="#fff" stroke="#c5afe8" strokeWidth="1.2" />
                      <rect x={56 + si * 206} y="204" width="112" height="14" rx="7" fill="#c5afe8" />
                    </g>
                  ))}
                </>
              )}

              {/* STEP 4: 40 GB CACHE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">80/20 Hot Cache Sizing: Only ~40 GB (Gigabytes) of RAM</text>

                  {/* 9 TB Disk vs 40 GB RAM comparison */}
                  <text x="40" y="82" fontSize="10.4" fontWeight="800" fill="#4f3285">Cold Disk (9 TB)</text>
                  <rect x="176" y="66" width="464" height="24" rx="8" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="408" y="82" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">12 Billion total links (10 years) — ~18 ms DB read</text>

                  <text x="40" y="124" fontSize="10.4" fontWeight="800" fill="#7b2541">Hot Redis (40 GB)</text>
                  <rect x="176" y="108" width="464" height="24" rx="8" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="176" y="108" width="116" height="24" rx="8" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.8" />
                  <text x="234" y="124" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#7b2541">40 GB RAM</text>
                  <text x="306" y="124" fontSize="9.6" fontWeight="800" fill="#244019">← Absorbs 90%+ of all 10,000 reads/sec in ~2 ms!</text>

                  {/* Cache breakdown */}
                  <rect x="40" y="156" width="290" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="56" y="179" fontSize="10.8" fontWeight="800" fill="#7b2541">Why 40 GB Is Enough</text>
                  <text x="56" y="198" fontSize="9.3" fontWeight="700" fill="#4f473f">200M hot links × ~200 B (code + URL)</text>
                  <text x="56" y="215" fontSize="9.3" fontWeight="700" fill="#7b2541">= ~40 GB → fits in 2–3 Redis nodes ✓</text>

                  <rect x="350" y="156" width="290" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="366" y="179" fontSize="10.8" fontWeight="800" fill="#244019">Eviction Policy: LRU</text>
                  <text x="366" y="198" fontSize="9.3" fontWeight="700" fill="#4f473f">Least Recently Used drops stale links</text>
                  <text x="366" y="215" fontSize="9.3" fontWeight="700" fill="#244019">automatically when viral waves pass ✓</text>
                </>
              )}

              {/* STEP 5: ANIMATED WHITE PASTEL BASE62 TAPE (11157 → 2TX) */}
              {idx === 4 && (
                <>
                  {/* Tape guide wire painted BEFORE cards */}
                  <path d="M 118 92 L 562 92" stroke="#b7852b" strokeWidth="2.4" strokeDasharray="5 4" fill="none" />
                  <circle r="4.5" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.2s" repeatCount="indefinite" path="M 118 92 L 562 92" />
                  </circle>

                  {/* Top title pill */}
                  <rect x="20" y="16" width="640" height="30" rx="12" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.3" />
                  <text x="340" y="35" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#2a2622">
                    Base62 Alphabet (62 chars): 0–9 (0..9) · a–z (10..35) · A–Z (36..61)
                  </text>

                  {/* Division Tape Cell 1 */}
                  <rect x="20" y="58" width="150" height="82" rx="13" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="95" y="79" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#1e3568">Step 1 · 11157 ÷ 62</text>
                  <text x="95" y="98" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">q = 179 · r = 59</text>
                  <rect x="48" y="108" width="94" height="22" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="95" y="123" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#1e3568">59 → &apos;X&apos;</text>

                  {/* Division Tape Cell 2 */}
                  <rect x="184" y="58" width="150" height="82" rx="13" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="259" y="79" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#6b4910">Step 2 · 179 ÷ 62</text>
                  <text x="259" y="98" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">q = 2 · r = 55</text>
                  <rect x="212" y="108" width="94" height="22" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="259" y="123" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#6b4910">55 → &apos;T&apos;</text>

                  {/* Division Tape Cell 3 */}
                  <rect x="348" y="58" width="144" height="82" rx="13" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.8" />
                  <text x="420" y="79" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#4f3285">Step 3 · 2 ÷ 62</text>
                  <text x="420" y="98" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#4f473f">q = 0 · r = 2</text>
                  <rect x="373" y="108" width="94" height="22" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="420" y="123" textAnchor="middle" fontSize="10.2" fontWeight="900" fill="#4f3285">2 → &apos;2&apos;</text>

                  {/* Output Code Box */}
                  <rect x="506" y="58" width="154" height="82" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="583" y="80" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Reverse Remainders</text>
                  <rect x="526" y="90" width="114" height="36" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.6" />
                  <text x="583" y="114" textAnchor="middle" fontSize="16" fontWeight="900" fill="#244019">&quot;2TX&quot; ✓</text>

                  {/* Bottom Strip: Predictable Catch */}
                  <rect x="20" y="156" width="640" height="94" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.8" />
                  <text x="38" y="180" fontSize="11.4" fontWeight="800" fill="#7c271b">
                    ⚠ Watch the Predictable Catch! Sequential IDs Leak Your Next Link:
                  </text>
                  <rect x="38" y="192" width="196" height="42" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="136" y="210" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#244019">ID 11157 → sho.rt/2TX</text>
                  <text x="136" y="225" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">User A&apos;s private doc</text>

                  <text x="254" y="217" textAnchor="middle" fontSize="14" fontWeight="900" fill="#a8402f">→</text>

                  <rect x="274" y="192" width="196" height="42" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="372" y="210" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#a8402f">ID 11158 → sho.rt/2TY</text>
                  <text x="372" y="225" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#a8402f">Anyone can guess +1!</text>

                  <rect x="486" y="192" width="156" height="42" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="564" y="210" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">Fix in Step 7 →</text>
                  <text x="564" y="225" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6b4910">Shuffle bits before Base62</text>
                </>
              )}

              {/* STEP 6: 3.5T CODES (62^7 SWEET SPOT) */}
              {idx === 5 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">How Many Characters? 7 Base62 Chars = 3.52 Trillion Codes</text>

                  {[
                    { len: "5 chars (62^5)", count: "916 Million", w: 68, fill: "#fce0dc", stroke: "#a8402f", tag: "Too small (~9 mos)" },
                    { len: "6 chars (62^6)", count: "56.8 Billion", w: 170, fill: "#fff3d6", stroke: "#b7852b", tag: "Tight for decades" },
                    { len: "7 chars (62^7)", count: "3.52 Trillion ✓", w: 330, fill: "#e2f2d7", stroke: "#244019", tag: "SWEET SPOT · 100+ yrs!" },
                    { len: "8 chars (62^8)", count: "218 Trillion", w: 420, fill: "#dfebf9", stroke: "#1e3568", tag: "Longer than needed" },
                  ].map((bar, bi) => {
                    const y = 66 + bi * 44;
                    return (
                      <g key={bar.len}>
                        <text x="40" y={y + 20} fontSize="10.4" fontWeight="800" fill="#2a2622">{bar.len}</text>
                        <rect x="166" y={y + 3} width={bar.w} height="26" rx="8" fill={bar.fill} stroke={bar.stroke} strokeWidth={bi === 2 ? "2.1" : "1.4"} />
                        <text x={176} y={y + 20} fontSize="9.6" fontWeight="800" fill={bar.stroke}>{bar.count}</text>
                        <text x={176 + bar.w + 10} y={y + 20} fontSize="9.2" fontWeight="800" fill={bar.stroke}>{bar.tag}</text>
                      </g>
                    );
                  })}
                </>
              )}

              {/* STEP 7: SHUFFLE TIP */}
              {idx === 6 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 164 106 L 230 106" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 450 106 L 516 106" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" path="M 164 106 L 230 106" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 450 106 L 516 106" />
                  </circle>

                  {/* Sequential Input */}
                  <rect x="20" y="42" width="144" height="128" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="92" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">Counter IDs</text>
                  <rect x="36" y="84" width="112" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="100" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">11157</text>
                  <rect x="36" y="116" width="112" height="24" rx="8" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
                  <text x="92" y="132" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">11158</text>

                  {/* Bijective Shuffle Box */}
                  <rect x="230" y="34" width="220" height="144" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#4f3285">Bijective Shuffle</text>
                  <text x="340" y="84" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">Feistel Cipher / XOR Permute</text>
                  <rect x="252" y="98" width="176" height="30" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="340" y="117" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">1-to-1 Map → Zero Collisions</text>
                  <text x="340" y="154" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#5b534a">Then encode scrambled bits in Base62</text>

                  {/* Random-looking Output */}
                  <rect x="516" y="42" width="144" height="128" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="588" y="72" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">Unpredictable ✓</text>
                  <rect x="530" y="84" width="116" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="588" y="100" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">k9P4mQ1</text>
                  <rect x="530" y="116" width="116" height="24" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="588" y="132" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">3zW8nB7</text>

                  {/* Bottom summary pill */}
                  <rect x="110" y="198" width="460" height="44" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
                  <text x="340" y="218" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#6b4910">
                    Senior Interview Bonus: Zero DB collision checks + impossible to enumerate!
                  </text>
                  <text x="340" y="233" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                    Competitors cannot guess your daily traffic or scrape private links
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and Base62 steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Writes / Scope</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Reads / 62^7</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />40 GB Cache</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Base62 Math</span>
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
 * 3. STEP 3 — ARCHITECTURE EVOLUTION & FAILURE MODES (moments: 7)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Basic",
    state: "~25 ms · MVP",
    tone: "info" as const,
    latency: "~25 ms",
    latencyTone: "client" as const,
    note: "Start simple: User → App Server → Single Database. Great for early traffic, but 10,000 reads/sec will quickly saturate CPU (Central Processing Unit) and disk connections on one database box.",
    anchor: { x: 256, y: 20 },
  },
  {
    pill: "2 · Redis (90%)",
    state: "~2 ms · Cache Hit",
    tone: "ok" as const,
    latency: "~2 ms ✓",
    latencyTone: "server" as const,
    note: "Add a 40 GB (Gigabyte) Redis cache cluster! Over 90% of GET /2TX redirects hit RAM (Random Access Memory) in ~2 ms (milliseconds) and never touch the database, cutting DB read load by 10×.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "3 · ID Ranges",
    state: "1M Block · Zero Lock",
    tone: "warn" as const,
    latency: "~2 ms ✓",
    latencyTone: "warn" as const,
    note: "To scale writes without DB auto-increment bottlenecks or collisions, ZooKeeper / etcd hands each App Server a 1M (1 Million) ID block in memory (App 1 owns 1M–2M, App 2 owns 2M–3M). Encoding happens locally in nanoseconds!",
    anchor: { x: 468, y: 100 },
  },
  {
    pill: "4 · 3 Shards",
    state: "9 TB Split · Scale",
    tone: "db" as const,
    latency: "~2 ms ✓",
    latencyTone: "db" as const,
    note: "Spread 9 TB (Terabytes) of links across Shard 1, Shard 2, and Shard 3 by hashing the short code (or consistent hashing). Every lookup routes straight to the owning shard with zero cross-shard joins.",
    anchor: { x: 468, y: 254 },
  },
  {
    pill: "5 · Cache Down",
    state: "~45 ms · Fallback",
    tone: "bad" as const,
    latency: "~45 ms ⚠",
    latencyTone: "bad" as const,
    note: "What if Redis dies? Redirects fall back directly to Shards 1–3 + read replicas. Latency spikes from ~2 ms to ~45 ms (milliseconds), so keep database read replicas warm and use circuit breakers so the app stays online!",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "6 · Cold Cache",
    state: "Stampede Guard",
    tone: "warn" as const,
    latency: "~18 ms",
    latencyTone: "warn" as const,
    note: "When a fresh Redis node boots empty, 500 users clicking the same viral link can cause a cache stampede! Use single-flight request coalescing (only 1 DB query per missing key) + negative caching for 404s so shards never melt.",
    anchor: { x: 468, y: 18 },
  },
  {
    pill: "7 · Rate Limit",
    state: "Stop Bot Spam",
    tone: "ok" as const,
    latency: "~2 ms ✓",
    latencyTone: "server" as const,
    note: "Put a Token Bucket Rate Limiter at the API (Application Programming Interface) Gateway: cap POST /links per IP / API key (e.g., 10 creates/min) so spammers cannot exhaust ID ranges or fill your 9 TB storage, while keeping GET /2TX redirects blazing fast!",
    anchor: { x: 96, y: 20 },
  },
];

export function UrlArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const hasRedis = idx >= 1;
  const redisDown = idx === 4;
  const redisCold = idx === 5;
  const hasRanges = idx >= 2;
  const hasShards = idx >= 3;
  const hasRateLimit = idx === 6;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the URL (Uniform Resource Locator) Shortener architecture step by step: Basic MVP → Redis Cache (~2 ms) → 1M ID Range Blocks → 3 DB Shards → surviving Cache Outages, Cold Caches, and Bot Spam.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: User → App → Redis / ID Range / Shards</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Latency: {step.latency}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated URL shortener architecture diagram showing User, App Server, Redis Cache, 1M ID Range Coordinator, and 3 Database Shards">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE boxes */}
              {/* User -> App */}
              <path d="M 142 132 L 194 132" stroke={hasRateLimit ? "#244019" : "#1e3568"} strokeWidth="2.4" fill="none" />
              {/* App -> Redis */}
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={!hasRedis ? "#d6cfc4" : redisDown ? "#a8402f" : "#7b2541"}
                strokeWidth={hasRedis ? "2.4" : "1.5"}
                strokeDasharray={!hasRedis || redisDown ? "5 4" : undefined}
                fill="none"
              />
              {/* App -> ID Range */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasRanges ? "#b7852b" : "#d6cfc4"}
                strokeWidth={hasRanges ? "2.2" : "1.5"}
                strokeDasharray={hasRanges ? undefined : "4 4"}
                fill="none"
              />
              {/* App -> DB Shards */}
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={redisDown ? "#a8402f" : "#4f3285"}
                strokeWidth={idx === 0 || hasShards || redisDown ? "2.4" : "1.7"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={hasRateLimit ? "#3d6b26" : "#1e3568"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasRedis && !redisDown && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.5s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasRanges && (
                <circle r="4" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.9s" repeatCount="indefinite" begin="-0.9s" path="M 326 132 L 404 132" />
                </circle>
              )}
              {(idx === 0 || hasShards || redisDown || redisCold) && (
                <circle r="4.4" fill={redisDown ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur={redisDown ? "1.0s" : "1.8s"} repeatCount="indefinite" begin="-0.4s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: User / API Gateway */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasRateLimit ? "#e2f2d7" : "#dfebf9"}
                stroke={hasRateLimit ? "#244019" : "#2a2622"}
                strokeWidth={hasRateLimit ? "2.2" : "1.8"}
              />
              <image href="/icons/urlshortener/short-link.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.4" fontWeight="800" fill={hasRateLimit ? "#244019" : "#1e3568"}>
                {hasRateLimit ? "API Gateway" : "User / Browser"}
              </text>
              <rect x="28" y="160" width="104" height="30" rx="9" fill="#fff" stroke={hasRateLimit ? "#244019" : "#1e3568"} strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.8" fontWeight="800" fill={hasRateLimit ? "#244019" : "#4f473f"}>
                {hasRateLimit ? "Token Bucket ✓" : "GET /2TX · POST"}
              </text>

              {/* Center: Stateless App Servers */}
              <rect x="194" y="62" width="132" height="140" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
              <image href="/icons/storage/server-node.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#2a2622">App Servers</text>
              <rect x="206" y="160" width="108" height="30" rx="9" fill={redisDown ? "#fce0dc" : "#e2f2d7"} stroke={redisDown ? "#a8402f" : "#244019"} strokeWidth="1.3" />
              <text x="260" y="179" textAnchor="middle" fontSize="9.4" fontWeight="800" fill={redisDown ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: Redis Cache */}
              <g opacity={hasRedis ? 1 : 0.36}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill={redisDown ? "#fce0dc" : redisCold ? "#fff3d6" : "#fde9ef"}
                  stroke={redisDown ? "#a8402f" : redisCold ? "#b7852b" : "#7b2541"}
                  strokeWidth={idx === 1 || redisDown || redisCold ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.6" fontWeight="800" fill={redisDown ? "#a8402f" : redisCold ? "#6b4910" : "#7b2541"}>
                  {redisDown ? "Redis Cache — DOWN ✕" : redisCold ? "Redis Cache — Cold Boot ⚠" : "Redis Cache (40 GB RAM)"}
                </text>
                <text x="420" y="60" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  {redisDown
                    ? "All reads bypass → fallback to DB (~45 ms)"
                    : redisCold
                      ? "Single-flight coalescing stops stampede ✓"
                      : "90%+ GET /2TX hit rate · ~2 ms reply"}
                </text>
              </g>

              {/* Middle-Right: ID Range Coordinator */}
              <g opacity={hasRanges ? 1 : 0.36}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fff3d6"
                  stroke="#b7852b"
                  strokeWidth={idx === 2 ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.6" fontWeight="800" fill="#6b4910">
                  ID Range Coordinator (1M Block)
                </text>
                <text x="420" y="140" fontSize="9.2" fontWeight="700" fill="#4f473f">
                  ZooKeeper / etcd → App 1 [1M..2M] · Zero locks
                </text>
              </g>

              {/* Bottom-Right: Database Shards 1–3 */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill="#f2eaf9"
                stroke={idx === 3 || redisDown ? "#4f3285" : "#4f3285"}
                strokeWidth={idx === 3 || redisDown ? "2.2" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.2" fontWeight="800" fill="#4f3285">
                {hasShards ? "3 Database Shards (9 TB · hash(code))" : "Primary Database (Single Node)"}
              </text>
              {hasShards ? (
                <>
                  {["Shard 1", "Shard 2", "Shard 3"].map((sh, si) => (
                    <g key={sh}>
                      <rect x={420 + si * 78} y="212" width="70" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                      <text x={455 + si * 78} y="230" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">{sh}</text>
                    </g>
                  ))}
                </>
              ) : (
                <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
              )}
              {!hasShards && (
                <text x="533" y="230" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">
                  urls (short_code PK, long_url, expires_at)
                </text>
              )}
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Redis (~2 ms)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />1M ID Blocks</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />3 DB Shards</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Outage (~45 ms)</span>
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
 * 4. STEP 4 — 4 KEY DESIGN DECISIONS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const DECISION_STEPS = [
  {
    pill: "1/4 · 301 Permanent",
    state: "Browser caches forever",
    tone: "info" as const,
    title: "1/4 · HTTP 301 Permanent",
    sub: "Browser caches redirect locally",
    points: [
      "Repeat clicks skip your servers completely",
      "Slashes server & CDN (Content Delivery Network) cost",
      "Trade-off: loses click analytics & hard to edit",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "HTTP (Hypertext Transfer Protocol) 301 Moved Permanently tells browsers and CDNs to cache the target URL locally. Repeat visits cost zero server hits — ideal for cheap static redirects, but you cannot track every click or easily change the destination later.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · 302 Temporary",
    state: "Every click hits server",
    tone: "ok" as const,
    title: "2/4 · HTTP 302 Temporary",
    sub: "Browser asks server every time",
    points: [
      "Exact click analytics, geo & device tracking",
      "Change destination URL or expire anytime",
      "Redis (~2 ms) absorbs the extra read load",
    ],
    fill: "#e2f2d7",
    stroke: "#244019",
    note: "HTTP (Hypertext Transfer Protocol) 302 Found tells browsers the redirect is temporary, so every click passes through your service. You get exact analytics, A/B testing, and instant link revocation — and Redis keeps latency at ~2 ms (milliseconds).",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Hash vs Base62",
    state: "Zero-collision winner",
    tone: "warn" as const,
    title: "3/4 · Hash vs Base62 Counter",
    sub: "Collision retry vs O(1) unique ID",
    points: [
      "MD5/SHA-256 prefix can collide → DB check + retry",
      "1M ID Range + Base62 = zero collisions in memory",
      "Add Feistel bit-shuffle to hide sequential order",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "Truncating a hash (MD5 / SHA-256) to 7 chars risks collisions and requires checking the database and retrying with a salt. Pre-allocated 1M ID Range blocks + Base62 + Feistel shuffle guarantee zero collisions with zero DB round-trips!",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Expiry / TTL",
    state: "Lazy check + cleanup",
    tone: "db" as const,
    title: "4/4 · Expiry & TTL Cleanup",
    sub: "Keep hot path fast, reclaim disk",
    points: [
      "Lazy check on read: if expired → HTTP 410 Gone",
      "Never block live redirects with heavy deletes",
      "Background TTL (Time To Live) sweep frees disk",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Combine two expiry tricks: on every read, lazily check expires_at (returning HTTP 410 Gone if past due), and run an asynchronous background sweep (or native DB TTL) to delete expired rows and reclaim part of your 9 TB (Terabytes) storage.",
    anchor: { x: 505, y: 256 },
  },
];

export function UrlDecisionsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), DECISION_STEPS.length - 1);
  const step = DECISION_STEPS[idx];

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
          Nail the 4 follow-up decisions interviewers always probe: HTTP (Hypertext Transfer Protocol) 301 vs 302, Hash vs Base62 ID ranges, and Lazy + Background TTL (Time To Live) expiry.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core URL Shortener Trade-Offs</span>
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
            {/* 1-line top strip synced with Next */}
            <div className={s.pillRowSingle} role="group" aria-label="Design decision spotlight">
              {DECISION_STEPS.map((st, i) => (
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing HTTP 301 Permanent, HTTP 302 Temporary, Hash versus Base62, and Expiry TTL">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {DECISION_STEPS.map((card, i) => {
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
                      <text key={pt} x={pos.x + 16} y={pos.y + 60 + pi * 17} fontSize="9.2" fontWeight="700" fill="#2a2622">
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
            {DECISION_STEPS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT URL SHORTENER PROFILE (moments: 4)
 * ========================================================================== */

const URL_CHOOSE_CASES = [
  {
    id: "marketing",
    title: "1 · Marketing Analytics",
    signal: "Track every ad click, country, and device in real time",
    winner: "r302" as const,
    winnerTone: "server" as const,
    winnerLabel: "HTTP 302 + Stream",
    winnerTools: "302 Found · Redis · Async Kafka",
    why: "HTTP (Hypertext Transfer Protocol) 302 forces every browser click through your edge so you count 100% of clicks, while firing analytics events asynchronously so redirects stay at ~2 ms (milliseconds).",
    switchLater: "Switch old archived campaigns to HTTP 301 after 90 days when marketers stop checking live click dashboards.",
    r302Note: "Winner! Full click telemetry + ~2 ms Redis",
    r301Note: "Blind spot: browsers cache & hide repeat clicks",
    vanityNote: "Add optional vanity slug on top of 302",
  },
  {
    id: "cheap",
    title: "2 · Pure Cheap Redirect",
    signal: "Permanent docs & printed QR codes — minimize server bill",
    winner: "r301" as const,
    winnerTone: "client" as const,
    winnerLabel: "HTTP 301 + CDN",
    winnerTools: "301 Permanent · Browser & CDN Cache",
    why: "HTTP (Hypertext Transfer Protocol) 301 lets browsers and CDN (Content Delivery Network) edge servers cache the redirect forever, cutting origin database and compute traffic by 80%+.",
    switchLater: "Switch to HTTP 302 if product teams later require click counts, A/B destination routing, or link revocation.",
    r302Note: "Pays origin server cost on every repeat click",
    r301Note: "Winner! Browsers cache forever · lowest cost",
    vanityNote: "Overkill unless brand-readable URLs needed",
  },
  {
    id: "private",
    title: "3 · Private / Expiring",
    signal: "One-time invoice or 24-hour share link — must expire cleanly",
    winner: "r302" as const,
    winnerTone: "warn" as const,
    winnerLabel: "302 + TTL + Shuffle",
    winnerTools: "302 · Feistel Shuffle · HTTP 410",
    why: "Never use HTTP 301 for expiring links (browsers ignore your deletion!). Combine HTTP 302 + shuffled unpredictable Base62 codes + lazy expires_at checks returning HTTP 410 Gone.",
    switchLater: "Add signed URL tokens or login auth checks at the gateway if links carry regulated financial or medical data.",
    r302Note: "Winner! Instant HTTP 410 expiry + unguessable",
    r301Note: "Broken: browser keeps redirecting after expiry!",
    vanityNote: "Avoid readable vanity names for private links",
  },
  {
    id: "vanity",
    title: "4 · Custom Vanity Alias",
    signal: "Brand links like sho.rt/summer-sale — human-memorable",
    winner: "vanity" as const,
    winnerTone: "db" as const,
    winnerLabel: "Unique Alias Index",
    winnerTools: "UNIQUE Slug · Validation · Rate Limit",
    why: "Store user-chosen aliases in the same lookup table with a UNIQUE primary key constraint, length/character validation, reserved-word checks, and strict Token Bucket rate limiting to stop squatters.",
    switchLater: "Shard custom aliases alongside Base62 codes by hash(short_code) so lookup stays a single fast Redis/DB check.",
    r302Note: "Use 302 for tracking, but needs slug index",
    r301Note: "Hard to reassign sho.rt/sale next season",
    vanityNote: "Winner! UNIQUE index + anti-squat rate limit",
  },
] as const;

export function UrlChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), URL_CHOOSE_CASES.length - 1);
  const c = URL_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "r302",
      label: "HTTP 302 + Redis + Async Events",
      icon: "/icons/urlshortener/short-link.jpg",
      y: 18,
      note: c.r302Note,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "r302",
    },
    {
      key: "r301",
      label: "HTTP 301 Permanent + CDN Cache",
      icon: "/icons/urlshortener/base62-tape.jpg",
      y: 74,
      note: c.r301Note,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "r301",
    },
    {
      key: "vanity",
      label: "UNIQUE Vanity Index + Rate Limit",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.vanityNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "vanity",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world URL (Uniform Resource Locator) Shortener scenarios to the winning redirect, caching, and indexing pattern in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {URL_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning URL shortener pattern comparison for ${c.title}`}>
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
    say: "Point at the URL Shortener Hub: Start with sizing (40 writes/sec, 10,000 reads/sec, 9 TB over 10 years, 40 GB hot Redis), then walk the 3 branches — Zero-Collision Base62 IDs, Read Scale with Redis & 301/302, and Resilience against cache outages and spam.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · No Collision",
    say: "Point at Branch 1 (Zero-Collision IDs): Instead of hashing and retrying on collisions, ZooKeeper / etcd gives each stateless App Server a 1M (1 Million) ID range block in memory. We pass the counter through a bijective Feistel shuffle and encode in 7-character Base62 (3.52 trillion codes) — zero collisions, zero DB locks, and unguessable!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Scale 10K/s",
    say: "Point at Branch 2 (Read Scale): Because reads outnumber writes 250:1, we cache the hottest 20% (~40 GB of RAM) in Redis using LRU (Least Recently Used) eviction. Over 90% of GET /2TX requests return in ~2 ms (milliseconds), while the remaining 10% route directly to 1 of 3 DB shards by hash(short_code).",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · 301 vs 302",
    say: "Point above Branch 2 wire: Use HTTP (Hypertext Transfer Protocol) 301 Permanent when minimizing server cost matters most (browsers cache forever). Use HTTP 302 Temporary when you need exact click analytics, A/B routing, or instant expiry — Redis keeps 302 latency at ~2 ms.",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q4 · Cache Dies",
    say: "Point at Branch 3 (Resilience & Abuse): If Redis goes down, traffic falls back to the 3 sharded databases + read replicas (~45 ms latency). On cold boot, single-flight request coalescing stops cache stampedes, and a Token Bucket Rate Limiter at the API Gateway blocks link-creation spam.",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you generate unique short codes with zero collisions?",
    a: "Hand each App Server a 1M ID range block from ZooKeeper/etcd, shuffle the bits with a bijective Feistel cipher, and Base62-encode to 7 chars (3.5T codes).",
  },
  {
    tab: 2,
    q: "Q2 · How does this handle 10,000 reads/sec without melting the DB?",
    a: "Put a 40 GB Redis LRU cache in front of 3 sharded databases — 90%+ of GET /2TX redirects finish in ~2 ms straight from RAM.",
  },
  {
    tab: 3,
    q: "Q3 · Should redirects return HTTP 301 or HTTP 302?",
    a: "301 caches in browsers (cheapest, no analytics); 302 hits your server every time (full analytics, editable, and safe for expiring TTL links).",
  },
  {
    tab: 4,
    q: "Q4 · What happens if Redis crashes or restarts cold?",
    a: "Reads fall back to DB shard replicas (~45 ms), single-flight coalescing prevents thundering-herd stampedes, and negative caching blocks 404 storms.",
  },
] as const;

const PITCH_30S =
  "A URL (Uniform Resource Locator) Shortener is massively read-heavy: about 40 writes/sec vs 10,000 reads/sec, storing ~9 TB (Terabytes) over 10 years across 3 database shards and ~40 GB (Gigabytes) of hot links in Redis RAM (Random Access Memory). For writes, each stateless App Server leases a 1M (1 Million) ID range block from ZooKeeper or etcd, passes the ID through a bijective Feistel shuffle so codes cannot be guessed, and encodes it into 7 Base62 characters (3.52 trillion unique codes) with zero collisions. For reads, Redis serves 90%+ of redirects in ~2 ms (milliseconds) using HTTP (Hypertext Transfer Protocol) 302 when click analytics or expiry TTL (Time To Live) matter, or HTTP 301 for cheapest browser-cached redirects. Finally, read replicas, single-flight cache-stampede protection, lazy HTTP 410 expiry, and an API Gateway Token Bucket rate limiter keep the system resilient under outages and bot spikes.";

const MEMORY_PILLS = [
  "40 W/s vs 10K R/s (250:1 Read-Heavy)",
  "9 TB 10-Yr Disk · 40 GB Hot Redis",
  "62^7 = 3.52T Codes (11157 → 2TX)",
  "1M ID Blocks + Feistel Shuffle = 0 Collisions",
  "301 = Browser Cache · 302 = Analytics & Expiry",
  "Cache Down → Replicas + Single-Flight Guard",
];

export function UrlInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showIds = idx === 0 || idx === 1;
  const showRead = idx === 0 || idx === 2 || idx === 3;
  const showResilience = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch URL (Uniform Resource Locator) Shortener whiteboard: connect the core service to Zero-Collision Base62 IDs, Read Scale (Redis + 301 vs 302), and Resilience (Shards, Cold Cache, and Rate Limiting).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting URL Shortener hub to Zero-Collision Base62 IDs, Read Scale with Redis and 301 versus 302, and Resilience against cache failures">
          {/* Dynamic outer-rim anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: URL Shortener Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/urlshortener/short-link.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">URL Shortener</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">40 W/s · 10K R/s</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showIds ? "#b7852b" : "#d6cfc4"} strokeWidth={showIds ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showRead ? "#244019" : "#d6cfc4"} strokeWidth={showRead ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showResilience ? "#a8402f" : "#d6cfc4"}
            strokeWidth={showResilience ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showIds && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showRead && idx !== 3 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showResilience && (
            <circle r="4.3" fill="#a8402f" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q3 301 vs 302 badge on Branch 2 wire (anchor sits cleanly ABOVE pill at y=112) */}
          {idx === 3 && (
            <g>
              <rect x="196" y="120" width="140" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">
                301 Cheap vs 302 Track
              </text>
            </g>
          )}

          {/* Branch 1: Zero-Collision IDs */}
          <g opacity={showIds ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 1 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/urlshortener/base62-tape.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#6b4910">1 · Zero-Collision IDs</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">1M Range + Feistel + Base62 (3.5T)</text>
          </g>

          {/* Branch 2: Read Scale (10K/s) */}
          <g opacity={showRead ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 || idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 || idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/urlshortener/short-link.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Read Scale (10K/s)</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">40 GB Redis (~2 ms) · 301 vs 302</text>
          </g>

          {/* Branch 3: Resilience & Abuse */}
          <g opacity={showResilience ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fce0dc" stroke={idx === 4 ? "#a8402f" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#7c271b">3 · Resilience &amp; Abuse</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">3 Shards · Cold Cache · Rate Limit</text>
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
          <span>State 40 W/s vs 10K R/s, 9 TB 10-yr disk, 40 GB hot Redis, and 62^7 = 3.5T codes.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Split Read &amp; Write</small>
          <span>1M ID ranges + shuffled Base62 for writes; Redis (~2 ms) + 301/302 for reads.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Defend Failures</small>
          <span>Handle Redis outages (~45 ms shards), cold-cache stampedes, expiry TTL, and bot spam.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Because redirects outnumber writes 250:1, I put a 40 GB Redis cache in front of 3 sharded databases for ~2 ms reads, use 1M ID range blocks + Feistel shuffle + 7-char Base62 for collision-free unguessable writes, and pick HTTP 302 when analytics or expiry matter.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just take the first 7 characters of MD5 and use HTTP 301 for everything — collisions are rare and browsers will handle expiry.&rdquo;
        </div>
      </div>
    </div>
  );
}
