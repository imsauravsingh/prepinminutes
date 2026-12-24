"use client";

/*
 * Bespoke white-stage visual scenes for Design a News Feed (Twitter/X) (`social-news-feed`):
 *   0. FeedIntroScene     (moments: 4) — End-user story: 1 · The Pain, 2 · Post Update, 3 · Timeline Updates, 4 · Scroll & Like
 *   1. FeedPillarsScene   (moments: 2) — Fan-Out on Write (Push) vs Fan-Out on Read (Pull) + At a glance 4-pointer card + animated mini overview SVG
 *   2. FeedSizingScene    (moments: 6) — Scope, 100M DAU, Read/Write Ratio, Inbox Cache Size, Normal vs Celebrity, Hybrid Threshold
 *   3. FeedArchScene      (moments: 6) — Naive SQL Join, Prebuilt Home Inbox, Async Fan-Out, Celebrity Pull, Hybrid Merge, Rank & Media CDN
 *   4. FeedTradeoffsScene (moments: 4) — 2×2 Next-synced spotlight grid: Push vs Pull, Celebrity Hot Key, Stale vs Fresh, Pagination Cursors
 *   5. FeedChooseScene    (moments: 4) — Friend Group App, Celebrity Heavy X, Ranked For-You, Small Niche Forum
 *   6. FeedInterviewScene (moments: 5) — 3-branch whiteboard + 5 single-line tabs + 30s copyable pitch
 */

import { useState } from "react";
import s from "./FeedScene.module.css";

/* ============================================================================
 * 0. STEP 1 — WHAT IS A NEWS FEED? (Dual Smartphones Social Feed Experience, ZERO Jargon)
 * ========================================================================== */

const INTRO_STEPS = ["1 · The Pain", "2 · Post Update", "3 · Timeline Updates", "4 · Scroll & Like"] as const;

type PhotoId = "sunset" | "coffee" | "concert";

const INTRO_PHOTOS: ReadonlyArray<{
  id: PhotoId;
  chip: string;
  title: string;
  caption: string;
  tag: string;
  baseLikes: number;
  tone: "butter" | "rose" | "lavender";
}> = [
  {
    id: "sunset",
    chip: "Sunset",
    title: "River Sunset Run",
    caption: "Sunset run by the river hit 5 km today — best sky all week!",
    tag: "Outdoors",
    baseLikes: 48,
    tone: "butter",
  },
  {
    id: "coffee",
    chip: "Latte",
    title: "Morning Oat Latte",
    caption: "Saturday oat latte art — finally nailed the cozy heart pour!",
    tag: "Cafe",
    baseLikes: 74,
    tone: "rose",
  },
  {
    id: "concert",
    chip: "Rooftop",
    title: "Rooftop Acoustic Jam",
    caption: "Warm string lights & acoustic tunes on the terrace tonight!",
    tag: "Music",
    baseLikes: 129,
    tone: "lavender",
  },
];

const OLDER_POSTS = [
  {
    id: "sam",
    name: "Sam",
    handle: "@sam_cooks",
    avatarBg: "#fff3d6",
    avatarInk: "#6b4910",
    initials: "SC",
    time: "4m ago",
    minutesAgo: 4,
    text: "Homemade sourdough finally got the crispy golden crust right.",
    baseLikes: 31,
    tone: "cream" as const,
  },
  {
    id: "priya",
    name: "Priya",
    handle: "@priya_dev",
    avatarBg: "#dfebf9",
    avatarInk: "#1e3568",
    initials: "PD",
    time: "18m ago",
    minutesAgo: 18,
    text: "Best weekend reset: a 10-minute park walk before opening the laptop.",
    baseLikes: 89,
    tone: "sky" as const,
  },
] as const;

function PhotoArtSvg({ id, compact = false }: { id: PhotoId; compact?: boolean }) {
  return (
    <svg
      className={compact ? s.miniPhotoSvg : s.photoSvg}
      viewBox="0 0 240 102"
      role="img"
      aria-label={
        id === "sunset"
          ? "Pastel illustration of a golden sunset over a calm river"
          : id === "coffee"
            ? "Pastel illustration of a warm latte cup with heart foam"
            : "Pastel illustration of twilight rooftop string lights"
      }
    >
      {id === "sunset" && (
        <>
          <rect width="240" height="102" fill="#fff3d6" />
          <rect x="0" y="54" width="240" height="48" fill="#dfebf9" />
          <circle cx="176" cy="36" r="18" fill="#f9d28b" stroke="#2a2622" strokeWidth="1.4" />
          <path d="M 18 32 Q 36 20 56 32 Q 72 24 88 34 L 18 34 Z" fill="#fff" stroke="#2a2622" strokeWidth="1.1" />
          <path d="M 0 64 Q 60 44 122 58 Q 182 42 240 60 L 240 68 L 0 68 Z" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.2" />
          <path d="M 32 78 Q 84 72 134 78" stroke="#9bbbe8" strokeWidth="3" strokeLinecap="round" fill="none" />
          <path d="M 118 89 Q 168 83 210 89" stroke="#f9d28b" strokeWidth="3" strokeLinecap="round" fill="none" />
        </>
      )}
      {id === "coffee" && (
        <>
          <rect width="240" height="102" fill="#fde9ef" />
          <rect x="0" y="68" width="240" height="34" fill="#f5ece0" stroke="#2a2622" strokeWidth="1.1" />
          <ellipse cx="120" cy="74" rx="46" ry="10" fill="#fff" stroke="#2a2622" strokeWidth="1.3" />
          <path d="M 90 38 L 150 38 L 144 72 Q 120 79 96 72 Z" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.5" />
          <path d="M 149 45 Q 166 45 166 56 Q 166 66 146 66" fill="none" stroke="#2a2622" strokeWidth="3" strokeLinecap="round" />
          <path d="M 120 59 C 110 51 112 45 120 49 C 128 45 130 51 120 59 Z" fill="#e07a8d" stroke="#2a2622" strokeWidth="1.1" />
          <path d="M 106 28 Q 103 21 108 15" stroke="#7b2541" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M 120 26 Q 117 19 122 13" stroke="#7b2541" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <path d="M 134 28 Q 131 21 136 15" stroke="#7b2541" strokeWidth="1.6" strokeLinecap="round" fill="none" />
        </>
      )}
      {id === "concert" && (
        <>
          <rect width="240" height="102" fill="#f2eaf9" />
          <path d="M 0 22 Q 60 44 120 24 Q 180 44 240 22" stroke="#2a2622" strokeWidth="1.3" fill="none" />
          {[32, 68, 104, 140, 176, 208].map((x, idx) => (
            <circle
              key={x}
              cx={x}
              cy={idx % 2 === 0 ? 33 : 29}
              r="5"
              fill={idx % 2 === 0 ? "#fff3d6" : "#fde9ef"}
              stroke="#2a2622"
              strokeWidth="1.2"
            />
          ))}
          <rect x="0" y="68" width="240" height="34" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.1" />
          <rect x="34" y="48" width="24" height="24" rx="4" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.2" />
          <rect x="182" y="44" width="28" height="28" rx="4" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.2" />
          <circle cx="120" cy="64" r="14" fill="#fde9ef" stroke="#2a2622" strokeWidth="1.4" />
          <text x="120" y="68" textAnchor="middle" fontSize="13" fontWeight="800" fill="#7b2541">
            ♪
          </text>
        </>
      )}
    </svg>
  );
}

export function FeedIntroScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const step = Math.min(Math.max(0, at), INTRO_STEPS.length - 1);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [ranking, setRanking] = useState<"latest" | "foryou">("latest");
  const [extraLikes, setExtraLikes] = useState<Record<string, number>>({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [override, setOverride] = useState<{
    at: number;
    published?: boolean;
    delivered?: boolean;
  } | null>(null);

  const cur = override && override.at === step ? override : null;
  const isPublished = cur?.published ?? step >= 1;
  const isDelivered = cur?.delivered ?? step >= 2;
  const activePhoto = INTRO_PHOTOS[photoIdx];

  const mayaLiked = likedIds["maya"] ?? step >= 3;
  const mayaLikeCount = activePhoto.baseLikes + (extraLikes["maya"] ?? (step >= 3 ? 1 : 0));

  // Steps 0 (The Pain), 2 (Timeline Updates), 3 (Scroll & Like) focus the reader's phone; Step 1 focuses Maya's phone
  const focusReader = step !== 1;

  const pickPhoto = (i: number) => {
    setPhotoIdx(i);
    setOverride(null);
  };

  const handlePostNow = () => {
    if (step === 0) {
      setOverride({ at: step, published: true, delivered: false });
      onPick?.(1);
    } else if (step === 1) {
      setOverride({ at: step, published: true, delivered: true });
      onPick?.(2);
    } else {
      setOverride({ at: step, published: true, delivered: true });
      onPick?.(2);
    }
  };

  const handleToggleLike = (postId: string) => {
    if (postId === "maya" && !isDelivered) return;
    const wasLiked = postId === "maya" ? mayaLiked : Boolean(likedIds[postId]);
    setLikedIds((prev) => ({ ...prev, [postId]: !wasLiked }));
    setExtraLikes((prev) => {
      const current = prev[postId] ?? (postId === "maya" && step >= 3 ? 1 : 0);
      return { ...prev, [postId]: wasLiked ? Math.max(0, current - 1) : current + 1 };
    });
    if (postId === "maya" && !wasLiked && step < 3) {
      onPick?.(3);
    }
  };

  const feedItems = [
    ...(isDelivered
      ? [
          {
            id: "maya",
            name: "Maya",
            handle: "@maya",
            avatarBg: "#e2f2d7",
            avatarInk: "#244019",
            initials: "MY",
            time: "Just now",
            minutesAgo: 0,
            text: activePhoto.caption,
            likes: mayaLikeCount,
            liked: mayaLiked,
            isNew: true,
            photoId: activePhoto.id as PhotoId | undefined,
            tone: "mint" as const,
          },
        ]
      : []),
    ...OLDER_POSTS.map((p) => {
      const liked = Boolean(likedIds[p.id]);
      const likes = p.baseLikes + (extraLikes[p.id] ?? 0);
      return {
        id: p.id,
        name: p.name,
        handle: p.handle,
        avatarBg: p.avatarBg,
        avatarInk: p.avatarInk,
        initials: p.initials,
        time: p.time,
        minutesAgo: p.minutesAgo,
        text: p.text,
        likes,
        liked,
        isNew: false,
        photoId: undefined as PhotoId | undefined,
        tone: p.tone,
      };
    }),
  ].sort((a, b) => (ranking === "foryou" ? b.likes - a.likes : a.minutesAgo - b.minutesAgo));

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Real app view</span>
        <span>
          Watch how a <b>News Feed</b> works on <b>two real phones</b> — Maya posts a photo once on the left, and it lands at the top of your scrolling feed on the right. Tap <b>Post Now →</b>, switch <b>Latest / For You</b>, or tap <b>❤ Like</b>!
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

        <div className={s.dualPhoneGrid}>
          {/* LEFT SMARTPHONE: MAYA POSTS A PHOTO */}
          <div
            className={s.mobileDevice}
            data-focus={!focusReader}
            data-point-now={!focusReader ? "" : undefined}
            data-point-under={!focusReader ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Maya Posts a Photo</span>
                <span
                  className={s.rolePill}
                  data-tone={step >= 3 ? "like" : isDelivered ? "online" : isPublished ? "ping" : undefined}
                >
                  {step >= 3 ? "♥ Liked!" : isDelivered ? "Live ✓" : isPublished ? "Posted" : "Draft"}
                </span>
              </div>

              <div className={s.creatorBody}>
                {/* Creator header */}
                <div className={s.creatorProfileRow}>
                  <span className={s.avatarDot} style={{ background: "#e2f2d7", color: "#244019" }}>
                    MY
                  </span>
                  <div className={s.creatorMeta}>
                    <b>Maya</b>
                    <small>@maya · 1,800 followers</small>
                  </div>
                  <span className={s.tagPill}>{activePhoto.tag}</span>
                </div>

                {/* Photo selector chips */}
                <div className={s.photoChipRow}>
                  {INTRO_PHOTOS.map((photo, i) => (
                    <button
                      key={photo.id}
                      type="button"
                      className={s.photoChip}
                      aria-pressed={photoIdx === i}
                      onClick={(e) => {
                        e.stopPropagation();
                        pickPhoto(i);
                      }}
                    >
                      {photo.chip}
                    </button>
                  ))}
                </div>

                {/* Photo card with bespoke pastel illustration */}
                <div className={s.photoCard} data-tone={activePhoto.tone}>
                  <PhotoArtSvg id={activePhoto.id} />
                  <div className={s.photoCaption}>{activePhoto.caption}</div>
                </div>

                {/* Primary Post Now action */}
                <button
                  type="button"
                  className={s.postNowBtn}
                  data-tone={isDelivered ? "ok" : isPublished ? "warn" : "primary"}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePostNow();
                  }}
                >
                  {isDelivered ? "Post Another Photo →" : isPublished ? "Deliver to Followers →" : "Post Now →"}
                </button>

                {/* Live creator feedback strip */}
                <div
                  className={s.creatorStatusCard}
                  data-tone={step === 0 ? "idle" : step === 1 ? "warn" : step === 2 ? "ok" : "like"}
                >
                  {step === 0 && (
                    <>
                      <b>Ready to share</b>
                      <span>Without a home feed, friends have to visit Maya&apos;s page manually to see this photo.</span>
                    </>
                  )}
                  {step === 1 && (
                    <>
                      <b>✓ Saved once for 1,800 followers</b>
                      <span>Maya taps Post once — the app starts delivering it to every follower&apos;s feed!</span>
                    </>
                  )}
                  {step === 2 && (
                    <>
                      <b>✓ Delivered to followers&apos; feeds</b>
                      <span>Your phone and 1,799 others now show Maya&apos;s photo right at the top.</span>
                    </>
                  )}
                  {step === 3 && (
                    <>
                      <b>♥ Live reaction · {mayaLikeCount} likes</b>
                      <span>You tapped Like — Maya sees the heart counter tick up immediately!</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* MIDDLE LIVE DELIVERY BRIDGE */}
          <div className={s.signalBridge} aria-hidden="true">
            <span
              className={s.signalLabel}
              data-tone={step === 0 ? "pain" : step === 1 ? "ping" : step === 2 ? "ok" : "like"}
            >
              {step === 0 ? "No feed" : step === 1 ? "Send →" : step === 2 ? "Live →" : "← ♥ Like"}
            </span>
            <svg width="48" height="26" viewBox="0 0 48 26">
              <path
                d="M 4 13 L 44 13"
                stroke={step === 0 ? "#c96f62" : step === 1 ? "#b7852b" : step === 2 ? "#244019" : "#7b2541"}
                strokeWidth="2.2"
                strokeDasharray="4 3"
                fill="none"
              />
              {step >= 1 && (
                <circle
                  r="3.8"
                  fill={step === 1 ? "#fff3d6" : step === 2 ? "#e2f2d7" : "#fde9ef"}
                  stroke={step === 1 ? "#b7852b" : step === 2 ? "#244019" : "#7b2541"}
                  strokeWidth="1.5"
                >
                  <animateMotion
                    dur="1.35s"
                    repeatCount="indefinite"
                    path={step === 3 ? "M 44 13 L 4 13" : "M 4 13 L 44 13"}
                  />
                </circle>
              )}
            </svg>
            <span className={s.signalLabel}>
              {step === 0 ? "Stale" : step === 1 ? "1.8K fans" : step === 2 ? "Instant" : "Synced"}
            </span>
          </div>

          {/* RIGHT SMARTPHONE: YOUR SCROLLING FEED */}
          <div
            className={s.mobileDevice}
            data-reader="true"
            data-focus={focusReader}
            data-point-now={focusReader ? "" : undefined}
            data-point-under={focusReader ? "" : undefined}
            onClick={() => onPick?.(step === 0 ? 1 : step === 1 ? 2 : 3)}
          >
            <div className={s.mobileNotch} aria-hidden="true" />
            <div className={s.mobileScreen}>
              <div className={s.mobileStatus}>
                <span>9:41 · Your Scrolling Feed</span>
                <span
                  className={s.rolePill}
                  data-tone={step === 0 ? "pain" : step === 1 ? "ping" : "online"}
                >
                  {step === 0 ? "Stale" : step === 1 ? "Updating…" : "Fresh ✓"}
                </span>
              </div>

              {/* Ranking chips bar: Latest vs For You */}
              <div className={s.feedTabsBar}>
                <div className={s.rankToggle} role="group" aria-label="Feed ranking mode">
                  <button
                    type="button"
                    className={s.rankChip}
                    aria-pressed={ranking === "latest"}
                    onClick={(e) => {
                      e.stopPropagation();
                      setRanking("latest");
                    }}
                  >
                    Latest
                  </button>
                  <button
                    type="button"
                    className={s.rankChip}
                    aria-pressed={ranking === "foryou"}
                    onClick={(e) => {
                      e.stopPropagation();
                      setRanking("foryou");
                    }}
                  >
                    For You
                  </button>
                </div>
                <span className={s.followingCount}>200 followed</span>
              </div>

              {/* Vertical scrollable feed cards */}
              <div className={s.feedScrollArea}>
                {step === 0 ? (
                  <>
                    <div className={s.stalePainCard}>
                      <div className={s.stalePainHead}>
                        <span>⏳ Pull to refresh… stuck!</span>
                        <span className={s.painMiniPill}>3h stale</span>
                      </div>
                      <p className={s.stalePainBody}>
                        Checking 200 friends&apos; profiles one by one (Maya, Sam, Priya &amp; 197 more). Screen stays blank &amp; slow!
                      </p>
                      <button
                        type="button"
                        className={s.postNowBtn}
                        data-tone="warn"
                        onClick={(e) => {
                          e.stopPropagation();
                          onPick?.(1);
                        }}
                      >
                        See Maya Post Instead →
                      </button>
                    </div>
                    <div className={s.skeletonCard} aria-hidden="true">
                      <span className={s.skelLine} style={{ width: "44%" }} />
                      <span className={s.skelLine} style={{ width: "88%" }} />
                      <span className={s.skelLine} style={{ width: "62%" }} />
                    </div>
                    <div className={s.skeletonCard} aria-hidden="true">
                      <span className={s.skelLine} style={{ width: "38%" }} />
                      <span className={s.skelLine} style={{ width: "76%" }} />
                    </div>
                  </>
                ) : (
                  <>
                    {step === 1 && !isDelivered && (
                      <div className={s.incomingBanner}>
                        <span>✨ New photo from Maya arriving…</span>
                        <button
                          type="button"
                          className={s.incomingBtn}
                          onClick={(e) => {
                            e.stopPropagation();
                            onPick?.(2);
                          }}
                        >
                          Show now
                        </button>
                      </div>
                    )}

                    {feedItems.map((item, idx) => (
                      <article
                        key={item.id}
                        className={s.feedCard}
                        data-tone={item.tone}
                        data-new={item.isNew ? "true" : undefined}
                      >
                        <div className={s.feedCardHead}>
                          <div className={s.feedAuthor}>
                            <span
                              className={s.miniAvatar}
                              style={{ background: item.avatarBg, color: item.avatarInk }}
                            >
                              {item.initials}
                            </span>
                            <span>
                              <b>{item.name}</b> <small>{item.handle}</small>
                            </span>
                          </div>
                          {item.isNew ? (
                            <span className={s.newBadge}>
                              {ranking === "foryou" && idx === 0 ? "★ Top New" : "#1 NEW"}
                            </span>
                          ) : ranking === "foryou" && idx === 0 ? (
                            <span className={s.forYouBadge}>★ For You</span>
                          ) : (
                            <span className={s.feedTime}>{item.time}</span>
                          )}
                        </div>

                        {item.photoId && (
                          <div className={s.miniPhotoWrap}>
                            <PhotoArtSvg id={item.photoId} compact />
                          </div>
                        )}

                        <p className={s.feedCardText}>{item.text}</p>

                        <div className={s.feedCardFoot}>
                          <button
                            type="button"
                            className={s.likeBtn}
                            data-liked={item.liked}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleLike(item.id);
                            }}
                          >
                            <span>{item.liked ? "❤" : "♡"}</span>
                            <span>Like</span>
                            <b>{item.likes}</b>
                          </button>
                          <span className={s.feedTime}>
                            {item.isNew ? (item.liked ? "Liked live!" : "Just now") : item.time}
                          </span>
                        </div>
                      </article>
                    ))}
                  </>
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
              <span className={s.introBenefitPill}>Instant updates</span>
              <span className={s.introBenefitPill}>Personal timeline</span>
              <span className={s.introBenefitPill}>Latest or For You</span>
              <span className={s.introBenefitPill}>Live likes</span>
            </div>
          </div>
          <div className={s.introMiniStrip}>
            <small>Real examples you already use</small>
            <div className={s.introPillGroup}>
              <span className={s.introAppPill}>X / Twitter</span>
              <span className={s.introAppPill}>Instagram</span>
              <span className={s.introAppPill}>LinkedIn</span>
              <span className={s.introAppPill}>Threads</span>
            </div>
          </div>
        </div>

        <div className={s.introBridge}>
          <span>That&apos;s the full end-user story! Ready to see how engineers keep feeds instant for 500M people?</span>
          <span>Step 2: Core Design →</span>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 1. STEP 2 — TWO CORE MODELS: FAN-OUT ON WRITE (PUSH) vs FAN-OUT ON READ (PULL) (moments: 2)
 * ========================================================================== */

const FEED_PILLARS = [
  {
    id: "client" as const,
    title: "1 · Fan-Out on Write (Push)",
    icon: "/icons/feed/fanout-hub.jpg",
    badge: "Prebuild Inbox",
    meta: "When someone posts, copy the tiny Post ID into every follower's prebuilt Redis inbox right away",
    heading: "Fan-Out on Write (Push) — At a glance",
    tag: "Reads ~15 ms · Best for ≤100K",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a morning newspaper delivery: the post is dropped on each follower's doorstep ahead of time so opening the door is instant.",
      },
      {
        label: "What happens",
        text: "Post Service saves the post to the DB (Database), then background Fan-Out Workers push the 8-byte Post ID into each follower's Redis RAM (Random Access Memory) inbox.",
      },
      {
        label: "Read speed",
        text: "Opening the Home Feed is a single O(1) Redis read (~15 ms milliseconds) — zero expensive database joins across hundreds of friends!",
      },
      {
        label: "Where it shines",
        text: "99.9% of everyday users have a few hundred followers, so pushing 200 tiny Post IDs finishes in milliseconds.",
      },
    ],
    pro: "Blazing-fast home feed loads (~15 ms) because all the hard sorting work was already done before the reader opened the app.",
    con: "Breaks down for celebrities: pushing one post to 50 million followers causes a massive write storm and minutes of lag!",
  },
  {
    id: "server" as const,
    title: "2 · Fan-Out on Read (Pull)",
    icon: "/icons/feed/timeline-cards.jpg",
    badge: "Merge on Open",
    meta: "Keep the post in the author's outbox and pull + merge the newest posts when a follower opens their feed",
    heading: "Fan-Out on Read (Pull) — At a glance",
    tag: "Writes ~10 ms · Saves Celebrities",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like checking a town bulletin board: a celebrity pins their flyer in one place, and fans walk up and read it whenever they visit.",
      },
      {
        label: "What happens",
        text: "When Celebrity @Star posts, we write it once to their Outbox cache. When you open your feed, the Timeline Service pulls @Star's latest posts and merges them in memory.",
      },
      {
        label: "Zero write amplification",
        text: "One celebrity post = 1 write instead of 50,000,000 writes! Also wastes zero RAM on inactive followers who never log in.",
      },
      {
        label: "Production secret",
        text: "Real X / Twitter uses a Hybrid model: Push for normal users (≤100K followers) + Pull on read for celebrities (>100K followers).",
      },
    ],
    pro: "Eliminates the 50M-follower celebrity write storm completely and never wastes memory pushing posts to dormant accounts.",
    con: "Pure Pull for everyone is slow on read — merging 500 followed friends on every refresh spikes latency and database CPU.",
  },
] as const;

export function FeedPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FEED_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = FEED_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Master the two core News Feed delivery models — <b>Fan-Out on Write (Push)</b> for instant reads and <b>Fan-Out on Read (Pull)</b> to survive 50M-follower celebrities — so you can combine them into a production Hybrid architecture.
        </span>
      </div>

      <div className={s.grid2}>
        {FEED_PILLARS.map((p, i) => {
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
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Fan-out on write push flow: author posts once, fan-out worker pushes post ID into follower Redis inboxes for 15 millisecond reads">
              {/* Wires painted BEFORE nodes */}
              <path d="M 150 59 L 214 59" stroke="#1e3568" strokeWidth="2.2" fill="none" />
              <path d="M 374 59 L 418 59 L 418 28 L 460 28" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 374 59 L 460 59" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 374 59 L 418 59 L 418 90 L 460 90" stroke="#244019" strokeWidth="2.1" fill="none" />
              <circle r="3.9" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.1s" path="M 150 59 L 214 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.4s" path="M 374 59 L 418 59 L 418 28 L 460 28" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 374 59 L 418 59 L 418 90 L 460 90" />
              </circle>

              {/* Author */}
              <rect x="14" y="22" width="136" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="82" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">Normal User</text>
              <text x="82" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">POST /tweets</text>
              <text x="82" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#1e3568">200 followers</text>

              {/* Fan-Out Worker */}
              <rect x="214" y="18" width="160" height="82" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="294" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Fan-Out Worker</text>
              <text x="294" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">LPUSH post_id (8 B)</text>
              <text x="294" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#6b4910">Prebuilds inboxes ✓</text>

              {/* Follower Inboxes */}
              {[
                { y: 12, label: "Inbox: Alice (Redis) · ~15 ms" },
                { y: 44, label: "Inbox: Bob (Redis) · ~15 ms" },
                { y: 76, label: "Inbox: Maya (Redis) · ~15 ms" },
              ].map((box) => (
                <g key={box.label}>
                  <rect x="460" y={box.y} width="206" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="563" y={box.y + 18} textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">
                    {box.label}
                  </text>
                </g>
              ))}
            </svg>
          ) : (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="Fan-out on read pull flow: celebrity writes once to outbox cache and readers pull and merge latest posts when opening feed">
              {/* Wires painted BEFORE nodes */}
              <path d="M 152 59 L 214 59" stroke="#7b2541" strokeWidth="2.2" fill="none" />
              <path d="M 416 59 L 472 59" stroke="#4f3285" strokeWidth="2.3" strokeDasharray="5 3" fill="none" />
              <circle r="3.9" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.2s" path="M 152 59 L 214 59" />
              </circle>
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.6s" path="M 472 59 L 416 59" />
              </circle>

              {/* Celebrity */}
              <rect x="14" y="22" width="138" height="74" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.6" />
              <text x="83" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#7b2541">Celebrity @Star</text>
              <text x="83" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">50M followers</text>
              <text x="83" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">1 write only ✓</text>

              {/* Celebrity Outbox Cache */}
              <rect x="214" y="18" width="202" height="82" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="315" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#4f3285">Celebrity Outbox Cache</text>
              <text x="315" y="60" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#2a2622">outbox:@Star → [p901, p884]</text>
              <text x="315" y="79" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#4f3285">Zero fan-out storm!</text>

              {/* Reader Pulls on Open */}
              <rect x="472" y="22" width="194" height="74" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.6" />
              <text x="569" y="47" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#244019">Reader Opens Feed</text>
              <text x="569" y="64" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Pulls @Star + merges</text>
              <text x="569" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">with prebuilt inbox ✓</text>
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
 * 2. STEP 3 — BACK-OF-THE-ENVELOPE SIZING (moments: 6)
 * ========================================================================== */

const SIZING_STEPS = [
  {
    pill: "1 · Scope",
    state: "Goals & SLOs",
    tone: "info" as const,
    note: "Start every News Feed interview with crisp scope: Publish posts (text + media), Follow/Unfollow users, load Home Timeline in under 200 ms (milliseconds), 99.99% availability, and eventual consistency (1–2s lag is fine for followers).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · 100M DAU",
    state: "500M reads/day",
    tone: "ok" as const,
    note: "Assume 100M DAU (Daily Active Users) out of ~300M total users. If each active user opens or scrolls their feed ~5 times/day, that is 500M feed reads/day (~6,000 reads/sec average, ~18,000+ reads/sec peak) vs ~5M new posts/day (~60 writes/sec).",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "3 · Read/Write Ratio",
    state: "100:1 Read-Heavy",
    tone: "ok" as const,
    note: "Reads outnumber writes by roughly 100:1 (~6,000–10,000 reads/sec vs ~60 writes/sec). That asymmetry is why precomputing home feeds in RAM (Random Access Memory) pays off massively compared to running SQL (Structured Query Language) joins on every read!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "4 · Inbox Cache Size",
    state: "400 GB RAM",
    tone: "cache" as const,
    note: "Never cache full post text or images in every follower's inbox! Store only the latest 500 8-byte Post IDs per active user: 100M DAU × 500 IDs × 8 Bytes = 400 GB (Gigabytes) of Redis RAM — easily fits across ~8 memory-optimized Redis nodes.",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "5 · Normal vs Celebrity",
    state: "200 vs 50M Fan-Out",
    tone: "bad" as const,
    note: "A normal user has ~200 followers: pushing 200 Post IDs into Redis takes ~2 ms (milliseconds). A celebrity like @Star has 50,000,000 followers: pushing 50M Redis writes takes minutes, clogs queues, and melts Redis shards!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "6 · Hybrid Threshold",
    state: "100K Cutoff ✓",
    tone: "warn" as const,
    note: "Draw a clean follower cutoff (e.g., 100,000 followers): 99.9% of users stay on Fan-Out on Write (Push) for instant reads, while the top 0.1% celebrities use Fan-Out on Read (Pull) and get merged at read time!",
    anchor: { x: 340, y: 254 },
  },
];

export function FeedSizingScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
    idx === 0 ? "client" : idx === 1 || idx === 2 ? "server" : idx === 3 ? "cache" : idx === 4 ? "bad" : "warn";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Do the 60-second News Feed interview math: 100M DAU (Daily Active Users), 100:1 read-to-write ratio, 400 GB (Gigabytes) of Post-ID-only Redis inbox RAM (Random Access Memory), and why the 100K-follower Hybrid cutoff saves the system from 50M-follower celebrities.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Capacity Sizing &amp; Celebrity Math</span>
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="News Feed capacity sizing: 100M DAU, 100 to 1 read-write ratio, 400 GB Redis inbox cache, and 100K follower hybrid threshold">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: SCOPE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="18" width="310" height="232" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="175" y="45" textAnchor="middle" fontSize="12.4" fontWeight="800" fill="#1e3568">Functional Requirements</text>
                  {[
                    { t: "1. Publish Post", d: "POST /posts (text, image/video URL)" },
                    { t: "2. Follow / Unfollow", d: "Directed social graph (A follows B)" },
                    { t: "3. Home Timeline", d: "GET /feed → newest/ranked posts" },
                    { t: "4. Likes & Infinite Scroll", d: "Cursor pagination + fast media" },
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
                    { t: "Fast Feed Load", d: "p99 < 200 ms (~15–65 ms typical)" },
                    { t: "High Availability", d: "99.99% uptime — feeds must load" },
                    { t: "Eventual Consistency", d: "1–2 sec delivery lag is acceptable" },
                    { t: "Celebrity Resilient", d: "50M-follower posts never stall writes" },
                  ].map((row, ri) => (
                    <g key={row.t}>
                      <rect x="366" y={62 + ri * 44} width="278" height="36" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                      <text x="378" y={78 + ri * 44} fontSize="10.2" fontWeight="800" fill="#244019">{row.t}</text>
                      <text x="378" y={92 + ri * 44} fontSize="8.9" fontWeight="600" fill="#4f473f">{row.d}</text>
                    </g>
                  ))}
                </>
              )}

              {/* STEP 2: 100M DAU */}
              {idx === 1 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#244019">Scale Baseline: 100M DAU (Daily Active Users)</text>

                  {[
                    { title: "100M DAU", sub: "~300M total accounts", note: "Active users need hot Redis inboxes", fill: "#dfebf9", stroke: "#1e3568" },
                    { title: "500M Reads / Day", sub: "~6K–10K QPS avg", note: "Peak spikes hit ~18K–30K QPS (3×)", fill: "#e2f2d7", stroke: "#244019" },
                    { title: "5M Posts / Day", sub: "~60 Writes / sec", note: "Most users read; few users post", fill: "#fff3d6", stroke: "#b7852b" },
                  ].map((card, ci) => (
                    <g key={card.title}>
                      <rect x={40 + ci * 206} y="66" width="190" height="104" rx="13" fill={card.fill} stroke={card.stroke} strokeWidth="1.8" />
                      <text x={135 + ci * 206} y="96" textAnchor="middle" fontSize="13.2" fontWeight="900" fill={card.stroke}>{card.title}</text>
                      <text x={135 + ci * 206} y="117" textAnchor="middle" fontSize="10" fontWeight="800" fill="#2a2622">{card.sub}</text>
                      <text x={135 + ci * 206} y="144" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#4f473f">{card.note}</text>
                    </g>
                  ))}

                  <rect x="40" y="188" width="600" height="44" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="340" y="208" textAnchor="middle" fontSize="10.4" fontWeight="800" fill="#4f3285">
                    Key Insight: Only keep Redis inboxes for the 100M DAU (evict dormant accounts after 30 days)!
                  </text>
                  <text x="340" y="223" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    If a dormant user returns after 2 months, rebuild their inbox once from the database.
                  </text>
                </>
              )}

              {/* STEP 3: READ/WRITE RATIO */}
              {idx === 2 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#2a2622">Traffic Asymmetry: 100+ Feed Reads for Every 1 Post</text>

                  {/* Write bar */}
                  <text x="40" y="84" fontSize="11" fontWeight="800" fill="#1e3568">Writes (POST /posts)</text>
                  <rect x="204" y="66" width="426" height="28" rx="9" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <rect x="204" y="66" width="28" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
                  <text x="242" y="84" fontSize="10.2" fontWeight="800" fill="#1e3568">~60 writes/sec (~5M new posts/day)</text>

                  {/* Read bar */}
                  <text x="40" y="136" fontSize="11" fontWeight="800" fill="#244019">Reads (GET /feed)</text>
                  <rect x="204" y="118" width="426" height="28" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="417" y="136" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    ~6,000–10,000 reads/sec (100:1+ Read-Heavy!)
                  </text>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.3s" repeatCount="indefinite" path="M 214 132 L 620 132" />
                  </circle>

                  {/* Takeaway cards */}
                  <rect x="40" y="172" width="288" height="60" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="54" y="194" fontSize="10.6" fontWeight="800" fill="#6b4910">Breaking News Spike (3×)</text>
                  <text x="54" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Live events push reads to ~30,000 QPS</text>

                  <rect x="344" y="172" width="296" height="60" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.5" />
                  <text x="358" y="194" fontSize="10.6" fontWeight="800" fill="#7b2541">Design Consequence</text>
                  <text x="358" y="213" fontSize="9.3" fontWeight="700" fill="#4f473f">Shift work to write time → O(1) RAM reads</text>
                </>
              )}

              {/* STEP 4: INBOX CACHE SIZE */}
              {idx === 3 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#7b2541">Home Inbox Cache Math: Store Only Post IDs (~400 GB RAM)</text>

                  {/* Formula boxes */}
                  <rect x="40" y="64" width="142" height="58" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
                  <text x="111" y="88" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">100M DAU</text>
                  <text x="111" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Active inboxes</text>

                  <text x="196" y="98" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="210" y="64" width="136" height="58" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="278" y="88" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#6b4910">500 IDs</text>
                  <text x="278" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Newest per user</text>

                  <text x="360" y="98" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">×</text>

                  <rect x="374" y="64" width="104" height="58" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="426" y="88" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#4f3285">8 Bytes</text>
                  <text x="426" y="106" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Snowflake ID</text>

                  <text x="492" y="98" textAnchor="middle" fontSize="15" fontWeight="900" fill="#2a2622">=</text>

                  <rect x="506" y="64" width="134" height="58" rx="12" fill="#fde9ef" stroke="#7b2541" strokeWidth="2" />
                  <text x="573" y="88" textAnchor="middle" fontSize="13.2" fontWeight="900" fill="#7b2541">~400 GB</text>
                  <text x="573" y="106" textAnchor="middle" fontSize="9" fontWeight="800" fill="#7b2541">~8 Redis Nodes ✓</text>

                  {/* Why IDs only comparison */}
                  <rect x="40" y="148" width="290" height="82" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="56" y="171" fontSize="10.8" fontWeight="800" fill="#244019">✓ Store 8-Byte IDs Only (400 GB)</text>
                  <text x="56" y="191" fontSize="9.3" fontWeight="700" fill="#4f473f">feed:alice → [90812, 90807, 90791...]</text>
                  <text x="56" y="210" fontSize="9.3" fontWeight="700" fill="#244019">Hydrate text/likes once from Post Cache!</text>

                  <rect x="350" y="148" width="290" height="82" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
                  <text x="366" y="171" fontSize="10.8" fontWeight="800" fill="#a8402f">✕ Never Duplicate Full Posts</text>
                  <text x="366" y="191" fontSize="9.3" fontWeight="700" fill="#4f473f">Storing 1 KB text × 500 × 100M = 50 TB RAM</text>
                  <text x="366" y="210" fontSize="9.3" fontWeight="700" fill="#a8402f">Plus edits &amp; deletes would go stale everywhere!</text>
                </>
              )}

              {/* STEP 5: NORMAL vs CELEBRITY */}
              {idx === 4 && (
                <>
                  <rect x="20" y="18" width="640" height="232" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
                  <text x="40" y="44" fontSize="12.4" fontWeight="800" fill="#a8402f">The Celebrity Problem: 200 Followers vs 50,000,000 Followers</text>

                  {/* Normal User Card */}
                  <rect x="40" y="64" width="286" height="164" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="58" y="90" fontSize="11.8" fontWeight="800" fill="#244019">Normal User (@maya)</text>
                  <text x="58" y="110" fontSize="9.8" fontWeight="700" fill="#4f473f">200 followers → 200 Redis LPUSHes</text>
                  <rect x="58" y="124" width="250" height="38" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="183" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#244019">Fan-Out Time: ~2 ms ✓</text>
                  <text x="58" y="185" fontSize="9.4" fontWeight="700" fill="#244019">• Zero queue backlog</text>
                  <text x="58" y="203" fontSize="9.4" fontWeight="700" fill="#244019">• Push works effortlessly for 99.9% of users</text>

                  {/* Celebrity Card */}
                  <rect x="354" y="64" width="286" height="164" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="372" y="90" fontSize="11.8" fontWeight="800" fill="#7c271b">Celebrity (@Star)</text>
                  <text x="372" y="110" fontSize="9.8" fontWeight="700" fill="#4f473f">50,000,000 followers → 50M Redis writes!</text>
                  <rect x="372" y="124" width="250" height="38" rx="9" fill="#fff" stroke="#a8402f" strokeWidth="1.4" />
                  <text x="497" y="148" textAnchor="middle" fontSize="11" fontWeight="900" fill="#a8402f">Fan-Out Time: 10+ Minutes ✕</text>
                  <text x="372" y="185" fontSize="9.4" fontWeight="700" fill="#7c271b">• Starves normal users in Kafka queue</text>
                  <text x="372" y="203" fontSize="9.4" fontWeight="700" fill="#7c271b">• 250,000× write amplification meltdown!</text>
                </>
              )}

              {/* STEP 6: HYBRID THRESHOLD */}
              {idx === 5 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  <path d="M 180 108 L 246 108" stroke="#1e3568" strokeWidth="2.2" fill="none" />
                  <path d="M 414 84 L 468 62" stroke="#244019" strokeWidth="2.3" fill="none" />
                  <path d="M 414 132 L 468 154" stroke="#7b2541" strokeWidth="2.3" fill="none" />
                  <circle r="4.1" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" path="M 414 84 L 468 62" />
                  </circle>
                  <circle r="4.1" fill="#7b2541" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.7s" path="M 414 132 L 468 154" />
                  </circle>

                  {/* Incoming Post */}
                  <rect x="20" y="64" width="160" height="88" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="100" y="96" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#1e3568">New Post Event</text>
                  <text x="100" y="116" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Check author&apos;s</text>
                  <text x="100" y="132" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">follower_count</text>

                  {/* Threshold Gate */}
                  <rect x="246" y="54" width="168" height="108" rx="15" fill="#fff3d6" stroke="#b7852b" strokeWidth="2.1" />
                  <text x="330" y="86" textAnchor="middle" fontSize="11.8" fontWeight="900" fill="#6b4910">Hybrid Cutoff</text>
                  <rect x="266" y="98" width="128" height="30" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="330" y="117" textAnchor="middle" fontSize="10.4" fontWeight="900" fill="#6b4910">100K Followers</text>
                  <text x="330" y="148" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#5b534a">Tunable per platform</text>

                  {/* Push Branch */}
                  <rect x="468" y="24" width="192" height="72" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="564" y="48" textAnchor="middle" fontSize="11" fontWeight="800" fill="#244019">≤ 100K · Push (99.9%)</text>
                  <text x="564" y="66" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Async Fan-Out to Redis Inbox</text>
                  <text x="564" y="82" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Reads stay ~15 ms ✓</text>

                  {/* Pull Branch */}
                  <rect x="468" y="116" width="192" height="72" rx="13" fill="#fde9ef" stroke="#7b2541" strokeWidth="1.9" />
                  <text x="564" y="140" textAnchor="middle" fontSize="11" fontWeight="800" fill="#7b2541">&gt; 100K · Pull (0.1%)</text>
                  <text x="564" y="158" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">Write once to Celebrity Outbox</text>
                  <text x="564" y="174" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7b2541">Merged on read (~45 ms) ✓</text>

                  {/* Bottom summary pill */}
                  <rect x="90" y="206" width="500" height="40" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.5" />
                  <text x="340" y="230" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#4f3285">
                    Best of Both Worlds: Instant feeds for 100M DAU + zero celebrity write storms!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Sizing and capacity steps">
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Scope / Writes</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Reads / Push</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />400 GB Cache / Pull</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />100K Cutoff</span>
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
 * 3. STEP 4 — ARCHITECTURE EVOLUTION (moments: 6)
 * ========================================================================== */

const ARCH_STEPS = [
  {
    pill: "1 · Naive SQL Join",
    state: "~2,500 ms · Slow",
    tone: "bad" as const,
    latency: "~2,500 ms ✕",
    latencyTone: "bad" as const,
    note: "Naive MVP: every time a user opens the app, run a giant SQL (Structured Query Language) JOIN across posts and follows, then ORDER BY created_at DESC. At 100M DAU and 6,000+ reads/sec, the database CPU hits 100% and timeouts cascade!",
    anchor: { x: 530, y: 254 },
  },
  {
    pill: "2 · Prebuilt Home Inbox",
    state: "~15 ms · O(1) RAM",
    tone: "ok" as const,
    latency: "~15 ms ✓",
    latencyTone: "server" as const,
    note: "Fix read latency by prebuilding a Redis Sorted Set / List per active user (`feed:{userId}`) holding the latest 500 Post IDs. Now opening the Home Feed is a single O(1) RAM read (~15 ms) with zero database joins!",
    anchor: { x: 530, y: 18 },
  },
  {
    pill: "3 · Async Fan-Out",
    state: "~20 ms · Kafka Queue",
    tone: "warn" as const,
    latency: "~20 ms ✓",
    latencyTone: "warn" as const,
    note: "Do not make the author wait while we update 500 followers! Post Service writes to Post DB and drops an event into a Kafka Message Queue. Background Fan-Out Workers look up the Social Graph and push the Post ID into each follower's Redis inbox asynchronously.",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "4 · Celebrity Pull",
    state: "~35 ms · No Storm",
    tone: "cache" as const,
    latency: "~35 ms ✓",
    latencyTone: "cache" as const,
    note: "When Celebrity @Star (>100K followers) posts, Fan-Out Workers skip pushing to 50M inboxes! Instead, the post sits in a tiny replicated Celebrity Outbox cache (`outbox:@Star`) so one write never stalls the queue.",
    anchor: { x: 530, y: 98 },
  },
  {
    pill: "5 · Hybrid Merge",
    state: "~45 ms · Best Mix",
    tone: "ok" as const,
    latency: "~45 ms ✓",
    latencyTone: "server" as const,
    note: "On GET /feed, the Timeline Service fetches two things in parallel: (1) the user's Prebuilt Redis Inbox (normal friends) and (2) the Outboxes of any Celebrities the user follows, then merges, deduplicates, and sorts them in memory!",
    anchor: { x: 260, y: 20 },
  },
  {
    pill: "6 · Rank & Media CDN",
    state: "~65 ms · Complete",
    tone: "info" as const,
    latency: "~65 ms ✓",
    latencyTone: "client" as const,
    note: "Finally, a lightweight Ranking Service scores the top ~200 candidate Post IDs, a Hydrator batch-fetches post text and like counts from Post Cache, and a Media CDN (Content Delivery Network) delivers photos and videos from the nearest edge server!",
    anchor: { x: 80, y: 20 },
  },
];

export function FeedArchScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const isNaive = idx === 0;
  const hasInbox = idx >= 1;
  const hasAsync = idx >= 2;
  const hasCelebPull = idx >= 3;
  const hasMerge = idx >= 4;
  const hasRankCdn = idx === 5;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Evolve the News Feed architecture step by step: Naive SQL (Structured Query Language) Join → Prebuilt Redis Inbox → Async Kafka Fan-Out → Celebrity Outbox Pull → Hybrid Merge → Ranking &amp; Media CDN (Content Delivery Network).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Live Architecture: Write Fan-Out &amp; Read Hybrid Merge</span>
            <span className={s.stageBadge} data-tone={step.latencyTone}>
              Feed Load: {step.latency}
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
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Animated News Feed architecture showing Client/CDN, Timeline and Fan-Out Services, Redis Home Inbox, Celebrity Outbox Cache, and Post Database">
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires painted BEFORE nodes */}
              {/* Client -> Core Service */}
              <path d="M 142 132 L 194 132" stroke={hasRankCdn ? "#1e3568" : "#244019"} strokeWidth="2.4" fill="none" />
              {/* Core -> Redis Home Inbox */}
              <path
                d="M 326 106 L 368 106 L 368 50 L 404 50"
                stroke={hasInbox ? "#244019" : "#d6cfc4"}
                strokeWidth={hasInbox ? "2.4" : "1.5"}
                strokeDasharray={hasInbox ? undefined : "5 4"}
                fill="none"
              />
              {/* Core -> Celebrity Outbox */}
              <path
                d="M 326 132 L 404 132"
                stroke={hasCelebPull ? "#7b2541" : "#d6cfc4"}
                strokeWidth={hasCelebPull ? "2.4" : "1.5"}
                strokeDasharray={hasCelebPull ? undefined : "4 4"}
                fill="none"
              />
              {/* Core -> Post & Graph DB */}
              <path
                d="M 326 158 L 368 158 L 368 214 L 404 214"
                stroke={isNaive ? "#a8402f" : "#4f3285"}
                strokeWidth={isNaive ? "2.6" : "1.8"}
                fill="none"
              />

              {/* Animated packets painted BEFORE nodes */}
              <circle r="4.3" fill={hasRankCdn ? "#1e3568" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 142 132 L 194 132" />
              </circle>
              {hasInbox && (
                <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.2s" repeatCount="indefinite" begin="-0.4s" path="M 326 106 L 368 106 L 368 50 L 404 50" />
                </circle>
              )}
              {hasCelebPull && (
                <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.8s" path={hasMerge ? "M 404 132 L 326 132" : "M 326 132 L 404 132"} />
                </circle>
              )}
              {(isNaive || hasAsync) && (
                <circle r="4.3" fill={isNaive ? "#a8402f" : "#4f3285"} stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur={isNaive ? "0.9s" : "1.9s"} repeatCount="indefinite" begin="-0.5s" path="M 326 158 L 368 158 L 368 214 L 404 214" />
                </circle>
              )}

              {/* Left: Mobile App / Media CDN */}
              <rect
                x="18"
                y="62"
                width="124"
                height="140"
                rx="15"
                fill={hasRankCdn ? "#dfebf9" : "#fbfaf7"}
                stroke={hasRankCdn ? "#1e3568" : "#2a2622"}
                strokeWidth={hasRankCdn ? "2.2" : "1.8"}
              />
              <image href="/icons/feed/timeline-cards.jpg" x="50" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="80" y="148" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#1e3568">
                {hasRankCdn ? "App + Media CDN" : "User Mobile App"}
              </text>
              <rect x="26" y="160" width="108" height="30" rx="9" fill="#fff" stroke="#1e3568" strokeWidth="1.2" />
              <text x="80" y="179" textAnchor="middle" fontSize="8.7" fontWeight="800" fill="#4f473f">
                {hasRankCdn ? "Edge Img/Video ✓" : "GET /feed · POST"}
              </text>

              {/* Center: Timeline + Fan-Out + Ranker */}
              <rect
                x="194"
                y="62"
                width="132"
                height="140"
                rx="15"
                fill={hasAsync && !hasMerge ? "#fff3d6" : "#fff"}
                stroke={hasMerge || hasAsync ? "#2a2622" : "#2a2622"}
                strokeWidth={hasMerge || hasAsync ? "2.2" : "1.8"}
              />
              <image href="/icons/feed/fanout-hub.jpg" x="230" y="72" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
              <text x="260" y="148" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#2a2622">
                {hasRankCdn ? "Merge + Ranker" : hasMerge ? "Hybrid Merger" : hasAsync ? "Kafka + Workers" : "Feed API Server"}
              </text>
              <rect
                x="206"
                y="160"
                width="108"
                height="30"
                rx="9"
                fill={isNaive ? "#fce0dc" : "#e2f2d7"}
                stroke={isNaive ? "#a8402f" : "#244019"}
                strokeWidth="1.3"
              />
              <text x="260" y="179" textAnchor="middle" fontSize="9.3" fontWeight="800" fill={isNaive ? "#a8402f" : "#244019"}>
                {step.latency}
              </text>

              {/* Top-Right: Prebuilt Home Inbox (Redis) */}
              <g opacity={hasInbox ? 1 : 0.34}>
                <rect
                  x="404"
                  y="18"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#e2f2d7"
                  stroke="#244019"
                  strokeWidth={idx === 1 || hasMerge ? "2.2" : "1.6"}
                />
                <text x="420" y="42" fontSize="11.4" fontWeight="800" fill="#244019">
                  Redis Home Inbox (400 GB)
                </text>
                <text x="420" y="60" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  feed:user → [500 Post IDs] · Push ≤100K
                </text>
              </g>

              {/* Middle-Right: Celebrity Outbox Cache */}
              <g opacity={hasCelebPull ? 1 : 0.34}>
                <rect
                  x="404"
                  y="98"
                  width="258"
                  height="66"
                  rx="14"
                  fill="#fde9ef"
                  stroke="#7b2541"
                  strokeWidth={idx === 3 || hasMerge ? "2.2" : "1.6"}
                />
                <text x="420" y="122" fontSize="11.4" fontWeight="800" fill="#7b2541">
                  Celebrity Outbox Cache (&gt;100K)
                </text>
                <text x="420" y="140" fontSize="9.1" fontWeight="700" fill="#4f473f">
                  outbox:@Star → Pulled &amp; merged on read ✓
                </text>
              </g>

              {/* Bottom-Right: Post & Social Graph DB */}
              <rect
                x="404"
                y="178"
                width="258"
                height="74"
                rx="14"
                fill={isNaive ? "#fce0dc" : "#f2eaf9"}
                stroke={isNaive ? "#a8402f" : "#4f3285"}
                strokeWidth={isNaive ? "2.3" : "1.6"}
              />
              <text x="420" y="200" fontSize="11.2" fontWeight="800" fill={isNaive ? "#a8402f" : "#4f3285"}>
                {isNaive ? "Single SQL DB — JOIN OVERLOAD ✕" : "Post DB + Social Graph + Hydrator"}
              </text>
              <rect x="420" y="212" width="226" height="28" rx="8" fill="#fff" stroke={isNaive ? "#a8402f" : "#4f3285"} strokeWidth="1.3" />
              <text x="533" y="230" textAnchor="middle" fontSize="9.2" fontWeight="800" fill={isNaive ? "#a8402f" : "#4f3285"}>
                {isNaive ? "JOIN posts + follows on 6K QPS → CPU 100%" : "Sharded by post_id · Hydrate text & counts"}
              </text>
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
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Redis Inbox (Push)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fde9ef" }} />Celebrity Outbox (Pull)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Kafka Fan-Out</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Post &amp; Graph DB</span>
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
 * 4. STEP 5 — 4 KEY TRADE-OFFS (2×2 SPOTLIGHT GRID) (moments: 4)
 * ========================================================================== */

const TRADEOFF_STEPS = [
  {
    pill: "1/4 · Push vs Pull",
    state: "Hybrid wins",
    tone: "info" as const,
    title: "1/4 · Push vs Pull (Hybrid)",
    sub: "Precompute vs merge on read",
    points: [
      "Push (≤100K): ~15 ms reads, fast for 99.9%",
      "Pull (>100K): 1 write for 50M-follower stars",
      "Hybrid merges both lists in ~45 ms total",
    ],
    fill: "#dfebf9",
    stroke: "#1e3568",
    note: "Neither pure Push nor pure Pull works at X / Twitter scale. Pure Push melts on 50M-follower celebrities; pure Pull melts on 10,000 reads/sec. Hybrid Push (≤100K) + Pull (>100K) gives you fast reads and safe writes.",
    anchor: { x: 175, y: 18 },
  },
  {
    pill: "2/4 · Celebrity Hot Key",
    state: "Replicate & cache",
    tone: "cache" as const,
    title: "2/4 · Celebrity Hot Key",
    sub: "50M readers hit 1 Redis shard",
    points: [
      "outbox:@Star can get 50K+ reads/sec at once",
      "Add L1 local app-server RAM cache (5–10s TTL)",
      "Or replicate key across N read replicas/salts",
    ],
    fill: "#fde9ef",
    stroke: "#7b2541",
    note: "Switching celebrities to Pull fixes the write storm, but creates a read hot key when millions of fans fetch `outbox:@Star` at once! Protect that single Redis shard with a short-TTL (5–10 sec) L1 in-memory cache on App Servers plus Redis read replicas.",
    anchor: { x: 505, y: 18 },
  },
  {
    pill: "3/4 · Stale vs Fresh",
    state: "Eventual + own post",
    tone: "warn" as const,
    title: "3/4 · Stale vs Fresh Feed",
    sub: "Eventual consistency is okay",
    points: [
      "Followers tolerate 1–2s async fan-out lag",
      "Read-your-own-writes: show author's own post",
      "Deleted posts filtered out at Hydration step",
    ],
    fill: "#fff3d6",
    stroke: "#6b4910",
    note: "A follower never notices if Maya's post appears 1.5 seconds later, so async Kafka fan-out is totally fine. However, Maya MUST see her own post immediately after clicking Publish (read-your-own-writes), and deleted posts are dropped cleanly during Hydration.",
    anchor: { x: 175, y: 256 },
  },
  {
    pill: "4/4 · Pagination Cursors",
    state: "Snowflake ID cursor",
    tone: "db" as const,
    title: "4/4 · Pagination Cursors",
    sub: "Never use SQL OFFSET on live feeds",
    points: [
      "OFFSET 20 shifts as new posts arrive → dupes!",
      "Use cursor: GET /feed?before_id=90812&limit=20",
      "Time-sortable Snowflake IDs keep O(1) pages",
    ],
    fill: "#f2eaf9",
    stroke: "#4f3285",
    note: "Never use `OFFSET 20` on a live feed: if 3 new posts arrive while you scroll, page 2 repeats 3 posts you already saw! Use cursor-based pagination with time-sortable 64-bit Snowflake IDs (`before_id=90812`) for duplicate-free, O(1) infinite scrolling.",
    anchor: { x: 505, y: 256 },
  },
];

export function FeedTradeoffsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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
          Nail the 4 production trade-offs interviewers probe on News Feed designs: Push vs Pull, Celebrity Hot Keys, Stale vs Fresh consistency, and Cursor-based Pagination with Snowflake IDs.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Core News Feed Trade-Offs</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "client" : idx === 1 ? "cache" : idx === 2 ? "warn" : "db"}>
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

            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="2 by 2 spotlight grid comparing Push versus Pull, Celebrity Hot Key, Stale versus Fresh, and Pagination Cursors">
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
 * 5. STEP 6 — CHOOSE THE RIGHT FEED STRATEGY (moments: 4)
 * ========================================================================== */

const FEED_CHOOSE_CASES = [
  {
    id: "friends",
    title: "1 · Friend Group App",
    signal: "Private friends & family app — max ~500 followers per person",
    winner: "push" as const,
    winnerTone: "server" as const,
    winnerLabel: "Pure Push",
    winnerTools: "Fan-Out on Write · Redis Inbox",
    why: "When follower counts are naturally capped (e.g., max 500–5,000 friends), there is no celebrity problem! Pure Fan-Out on Write keeps the architecture dead simple and delivers ~15 ms (millisecond) reads every time.",
    switchLater: "Add a Celebrity Pull path only if you introduce public creator accounts with 100K+ followers.",
    pushNote: "Winner! Simple, zero celeb risk, ~15 ms reads",
    hybridNote: "Extra merge complexity you do not need yet",
    pullNote: "Unnecessary read-time joins on every scroll",
  },
  {
    id: "celeb",
    title: "2 · Celebrity Heavy X",
    signal: "100M DAU public social network with 50M-follower stars",
    winner: "hybrid" as const,
    winnerTone: "client" as const,
    winnerLabel: "Hybrid Push + Pull",
    winnerTools: "Push ≤100K · Pull >100K · L1 Cache",
    why: "99.9% of users get instant Push delivery into prebuilt Redis inboxes, while >100K-follower celebrities write once to a replicated Outbox and get merged on read (~45 ms) — zero write storms!",
    switchLater: "Tune the follower cutoff dynamically (e.g., 50K vs 250K) based on fan-out queue lag and read latency.",
    pushNote: "Breaks completely on 50M-follower stars!",
    hybridNote: "Winner! Fast reads + immune to celeb storms",
    pullNote: "Too slow for 10,000 reads/sec at 100M DAU",
  },
  {
    id: "ranked",
    title: "3 · Ranked For-You",
    signal: "Discovery feed mixing followed friends + recommended posts",
    winner: "hybrid" as const,
    winnerTone: "warn" as const,
    winnerLabel: "Hybrid + ML Ranker",
    winnerTools: "Candidate Pool · Two-Stage ML · CDN",
    why: "Prebuilt inboxes + celebrity outboxes + out-of-network retrieval produce ~500 candidate Post IDs in ~30 ms, then a fast two-stage ML (Machine Learning) Ranker scores and orders the top 20 within the 200 ms budget.",
    switchLater: "Pre-score candidates asynchronously in the background if model inference latency creeps above 80 ms.",
    pushNote: "Only handles chronological followed friends",
    hybridNote: "Winner! Fast candidate pool + ML scoring",
    pullNote: "Cannot scan millions of posts live per open",
  },
  {
    id: "niche",
    title: "4 · Small Niche Forum",
    signal: "50K users, low read QPS, frequent post edits & strict permissions",
    winner: "pull" as const,
    winnerTone: "db" as const,
    winnerLabel: "Pure Pull",
    winnerTools: "Indexed SQL/NoSQL · Short TTL Cache",
    why: "At low read traffic with strict group permissions and frequent edits, querying indexed posts on read avoids maintaining hundreds of thousands of cached inboxes and guarantees fresh permissions instantly.",
    switchLater: "Introduce Redis prebuilt inboxes once read QPS crosses ~1,000/sec or p99 feed load exceeds 200 ms.",
    pushNote: "Overkill: wastes RAM & complex delete sync",
    hybridNote: "Too many moving parts for a small forum",
    pullNote: "Winner! Simple, fresh permissions, low cost",
  },
] as const;

export function FeedChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FEED_CHOOSE_CASES.length - 1);
  const c = FEED_CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "push",
      label: "Pure Push (Fan-Out on Write)",
      icon: "/icons/feed/fanout-hub.jpg",
      y: 18,
      note: c.pushNote,
      path: "M 164 91 L 246 91 L 246 42 L 310 42",
      isWin: c.winner === "push",
    },
    {
      key: "hybrid",
      label: "Hybrid Push + Pull (+ Optional Ranker)",
      icon: "/icons/feed/timeline-cards.jpg",
      y: 74,
      note: c.hybridNote,
      path: "M 164 91 L 310 91",
      isWin: c.winner === "hybrid",
    },
    {
      key: "pull",
      label: "Pure Pull (Fan-Out on Read)",
      icon: "/icons/storage/server-node.jpg",
      y: 130,
      note: c.pullNote,
      path: "M 164 91 L 246 91 L 246 154 L 310 154",
      isWin: c.winner === "pull",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 real-world News Feed workloads to the winning fan-out strategy — Pure Push, Hybrid Push + Pull, or Pure Pull — in 5 seconds.
        </span>
      </div>

      <div className={s.grid4}>
        {FEED_CHOOSE_CASES.map((item, i) => {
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

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Winning News Feed strategy comparison for ${c.title}`}>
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
 * 6. STEP 7 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "Point at the News Feed Hub: Start with sizing (100M DAU, 100:1 read-to-write ratio, 400 GB Post-ID-only Redis inbox cache), then walk the 3 branches — Hybrid Fan-Out (Push ≤100K, Pull >100K celebrities), Fast Reads & Snowflake Cursors, and Two-Stage Ranking + Media CDN.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Celebrity Problem",
    say: "Point at Branch 1 (Hybrid Fan-Out): A 50M-follower celebrity cannot use Fan-Out on Write — 50M Redis pushes would stall the queue for minutes. Instead, users above 100K followers write once to a replicated Celebrity Outbox cache (protected by L1 app-server RAM cache) and get merged on read!",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Push vs Pull",
    say: "Point above Branch 1/2 split: Push (Fan-Out on Write) prebuilds Redis inboxes for 99.9% of users so reads finish in ~15 ms. Pull (Fan-Out on Read) avoids write storms for the top 0.1% celebrities and saves memory on dormant accounts. Hybrid gives you both!",
    anchor: { x: 266, y: 112 },
  },
  {
    label: "Q3 · Pagination",
    say: "Point at Branch 2 (Fast Reads & Cursors): Never use SQL OFFSET pagination on a live feed — new posts shift offsets and cause duplicate items. Use cursor pagination with time-sortable 64-bit Snowflake IDs (`before_id=90812&limit=20`) for O(1), duplicate-free infinite scrolling.",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q4 · Ranking Latency",
    say: "Point at Branch 3 (Ranking & Media CDN): Keep total feed load under 200 ms by merging ~200–500 candidate Post IDs in ~35 ms, running a fast two-stage ML (Machine Learning) Ranker (~30 ms) with a chronological fallback if it times out, hydrating post text from Post Cache, and serving images/videos from a Media CDN!",
    anchor: { x: 506, y: 248 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How do you solve the 50M-follower celebrity problem?",
    a: "Skip fan-out above ~100K followers: write once to a replicated Celebrity Outbox cache (with 5–10s L1 app cache) and merge on read.",
  },
  {
    tab: 2,
    q: "Q2 · Why not use pure Push or pure Pull for everyone?",
    a: "Pure Push melts on celebrities; pure Pull melts the DB on 10,000 reads/sec. Hybrid Push (≤100K) + Pull (>100K) keeps reads ~45 ms and writes safe.",
  },
  {
    tab: 3,
    q: "Q3 · How do you paginate an infinite feed without duplicates?",
    a: "Use cursor-based pagination with time-sortable Snowflake IDs (`before_id=...`) instead of `OFFSET`, so newly arriving posts never shift your page.",
  },
  {
    tab: 4,
    q: "Q4 · How do you add ML ranking without breaking the 200 ms budget?",
    a: "Score only ~200–500 merged candidate IDs in a fast two-stage ranker (~30 ms), fall back to chronological on timeout, and serve media via CDN.",
  },
] as const;

const PITCH_30S =
  "A News Feed like X / Twitter is heavily read-dominant: at 100M DAU (Daily Active Users), we see roughly 6,000–10,000 feed reads/sec vs ~60 posts/sec (100:1+). To keep home feed loads under 200 ms (milliseconds), I use a Hybrid Fan-Out architecture. For the 99.9% of normal users (≤100K followers), Post Service writes to the sharded Post DB and emits an async Kafka event so Fan-Out Workers push just the 8-byte Snowflake Post ID into each follower's Redis inbox (~400 GB RAM total for 500 IDs × 100M active users). For celebrities (>100K followers), we skip fan-out and write once to a replicated Celebrity Outbox cache with short-TTL L1 app caching to stop hot-key meltdowns. On read, Timeline Service fetches the prebuilt inbox and followed celebrity outboxes in parallel, merges them using Snowflake cursor pagination, runs a lightweight ranker, hydrates post text/counts from cache, and delivers photos and videos from a Media CDN (Content Delivery Network).";

const MEMORY_PILLS = [
  "100M DAU · 100:1 Read-Heavy",
  "400 GB Redis Inbox (8-Byte Post IDs Only)",
  "Hybrid Cutoff: Push ≤100K · Pull >100K",
  "Celebrity Hot Key → L1 Cache + Replicas",
  "Snowflake Cursor Pagination (No OFFSET)",
  "Merge (~45 ms) + Rank + Hydrate + Media CDN",
];

export function FeedInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showHybrid = idx === 0 || idx === 1 || idx === 2;
  const showReads = idx === 0 || idx === 2 || idx === 3;
  const showRanking = idx === 0 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Sketch one crisp 3-branch News Feed whiteboard: connect the core hub to Hybrid Fan-Out (Push + Celebrity Pull), Fast Reads &amp; Snowflake Cursors, and Two-Stage Ranking + Media CDN (Content Delivery Network).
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

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting News Feed hub to Hybrid Fan-Out, Fast Reads and Snowflake Cursors, and Ranking plus Media CDN">
          {/* Dynamic outer-rim anchor */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: News Feed Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/feed/fanout-hub.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">News Feed Hub</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">100M DAU · 100:1 R/W</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 248 102 L 248 54 L 352 54" stroke={showHybrid ? "#7b2541" : "#d6cfc4"} strokeWidth={showHybrid ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showReads ? "#244019" : "#d6cfc4"} strokeWidth={showReads ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 248 162 L 248 214 L 352 214"
            stroke={showRanking ? "#4f3285" : "#d6cfc4"}
            strokeWidth={showRanking ? "2.4" : "1.5"}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showHybrid && (
            <circle r="4.3" fill="#7b2541" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 174 102 L 248 102 L 248 54 L 352 54" />
            </circle>
          )}
          {showReads && idx !== 2 && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.8s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showRanking && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 174 162 L 248 162 L 248 214 L 352 214" />
            </circle>
          )}

          {/* Q2 Push vs Pull badge on wire */}
          {idx === 2 && (
            <g>
              <rect x="192" y="120" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
              <text x="266" y="135" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#6b4910">
                Push ≤100K · Pull &gt;100K
              </text>
            </g>
          )}

          {/* Branch 1: Hybrid Fan-Out */}
          <g opacity={showHybrid ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#fde9ef" stroke={idx === 1 || idx === 2 ? "#7b2541" : "#2a2622"} strokeWidth={idx === 1 || idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/feed/fanout-hub.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#7b2541">1 · Hybrid Fan-Out</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Kafka Push ≤100K · Celeb Outbox Pull</text>
          </g>

          {/* Branch 2: Fast Reads & Cursors */}
          <g opacity={showReads ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/feed/timeline-cards.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Fast Reads &amp; Cursors</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">400 GB Redis Inbox · Snowflake Cursor</text>
          </g>

          {/* Branch 3: Ranking & Media CDN */}
          <g opacity={showRanking ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 4 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/storage/server-node.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#4f3285">3 · Ranking &amp; Media CDN</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">Two-Stage ML (~30 ms) · Edge Media</text>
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
          <span>State 100M DAU, 100:1 read-to-write ratio, and 400 GB Post-ID-only Redis inboxes.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Hybrid Fan-Out</small>
          <span>Async Kafka Push for ≤100K users; Celebrity Outbox Pull + L1 cache for &gt;100K stars.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Scale &amp; Rank</small>
          <span>Merge in ~45 ms, paginate with Snowflake cursors, run two-stage ML ranking, and use Media CDN.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Because News Feeds are 100:1 read-heavy, I prebuild 400 GB of Post-ID-only Redis inboxes via async Kafka fan-out for normal users, switch &gt;100K-follower celebrities to Outbox Pull with L1 hot-key caching, merge at read time with Snowflake cursors, and serve media from a CDN.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;I will just run a SQL JOIN between posts and follows with OFFSET pagination, or push every celebrity post to all 50 million followers&apos; caches on write.&rdquo;
        </div>
      </div>
    </div>
  );
}
