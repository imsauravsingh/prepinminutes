import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";
import { cdnCompareScene, changeFileScene, edgePathScene } from "./workflows/cdn";

/*
 * CDN & Edge Caching. The candidate leaves able to explain edge PoPs and the origin, the cache key, Cache-Control,
 * purge versus versioned URLs, origin shield, and what not to put on a CDN.
 * Engines per step: 1 diagram + focus · 2 PrepSim trace · 3 Board columns · 4 PrepSim trace · 5 PrepSim live
 *   · 6 Board sort · 7 Board pick · 8 Board flip.
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const NONE = { lat: ["—"], origin: ["—"] } as LessonStep["metrics"];

/** Step 2: one image, five tracking parameters, and the cache-key rule that fixes the hit ratio. Exported for the checks. */
export const KEY_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One image, many keys (illustrative)",
  pace: 3.2,
  tapeLabel: "Results",
  tapeWide: true,
  vars: [
    { id: "req", label: "Request", text: true },
    { id: "key", label: "Cache key", text: true },
    { id: "result", label: "Result", text: true },
    { id: "ratio", label: "Hit ratio" },
  ],
  frames: [
    {
      vars: { req: "/logo.png?utm=a", key: "/logo.png?utm=a", result: "Miss: new key", ratio: "0%" },
      tape: ["Miss"],
      tapeHot: 0,
      hot: "key",
      tone: "bad",
      note: "The edge builds the <b>cache key</b> from the URL, query string included. It has never seen this key, so it is a <b>miss</b>: the origin answers and the edge stores the copy.",
    },
    {
      vars: { req: "/logo.png?utm=b", key: "/logo.png?utm=b", result: "Miss: new key", ratio: "0%" },
      tape: ["Miss", "Miss"],
      tapeHot: 1,
      hot: "key",
      tone: "bad",
      note: "Same image, but <b>?utm=b</b> is a different string. A different key means a different object, so a second miss and a second copy.",
    },
    {
      vars: { req: "/logo.png?utm=c", key: "/logo.png?utm=c", result: "Miss: new key", ratio: "0%" },
      tape: ["Miss", "Miss", "Miss"],
      tapeHot: 2,
      hot: "key",
      tone: "bad",
      note: "A marketing campaign tags each link, so nearly every visitor brings a new <b>?utm=</b> value. Every visit is a miss and the origin does all the work.",
    },
    {
      vars: { req: "/logo.png?utm=a", key: "/logo.png?utm=a", result: "Hit", ratio: "25%" },
      tape: ["Miss", "Miss", "Miss", "Hit"],
      tapeHot: 3,
      hot: "ratio",
      tone: "good",
      note: "Only a repeat of <b>utm=a</b> hits. 1 hit in 4 requests is 25%. The lookup is exact: one character different, one miss.",
    },
    {
      vars: { req: "/logo.png?utm=d", key: "/logo.png?utm=d", result: "Miss: new key", ratio: "20%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss"],
      tapeHot: 4,
      hot: "ratio",
      tone: "bad",
      note: "Another new tag, another miss. 1 hit in 5 is <b>20%</b>. Cookies and <b>Vary</b> fragment the key the same way: <code>Vary: User-Agent</code> keeps a separate copy for every browser string, and a session cookie in the key makes a copy per user.",
    },
    {
      vars: { req: "(rule change)", key: "path only", result: "Ignore utm in the key", ratio: "20%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss"],
      hot: "key",
      tone: "warn",
      note: "The fix: tell the CDN to <b>drop the tracking parameter</b> from the key. The page does not change with utm, so the key becomes just <b>/logo.png</b>.",
    },
    {
      vars: { req: "/logo.png?utm=e", key: "/logo.png", result: "Miss: fills the key", ratio: "17%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss", "Miss"],
      tapeHot: 5,
      hot: "key",
      tone: "warn",
      note: "The first request under the new key is one last miss, which fills it. 1 hit in 6 is <b>17%</b>.",
    },
    {
      vars: { req: "/logo.png?utm=f", key: "/logo.png", result: "Hit", ratio: "29%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss", "Miss", "Hit"],
      tapeHot: 6,
      hot: "ratio",
      tone: "good",
      note: "A new tag, the same key, so a <b>hit</b>. 2 hits in 7 requests is 29% and rising.",
    },
    {
      vars: { req: "/logo.png?utm=g", key: "/logo.png", result: "Hit", ratio: "38%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss", "Miss", "Hit", "Hit"],
      tapeHot: 7,
      hot: "ratio",
      tone: "good",
      note: "Hit again: 3 in 8 is <b>38%</b>. Every new tag now costs nothing.",
    },
    {
      vars: { req: "/logo.png?utm=a", key: "/logo.png", result: "Hit", ratio: "44%" },
      tape: ["Miss", "Miss", "Miss", "Hit", "Miss", "Miss", "Hit", "Hit", "Hit"],
      tapeHot: 8,
      hot: "ratio",
      tone: "good",
      note: "4 hits in 9 is <b>44%</b>, and it keeps climbing with every request. <b>Low hit ratio? Check the cache key first.</b>",
    },
  ],
};

/** Step 4: a deploy with the same URL, then with a fingerprinted URL. Exported for the checks. */
export const DEPLOY_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Shipping a JS fix (illustrative)",
  pace: 3.6,
  vars: [
    { id: "url", label: "Page loads", text: true },
    { id: "edge", label: "Edge copy", text: true },
    { id: "browser", label: "Browser copy", text: true },
    { id: "sees", label: "User sees", text: true },
  ],
  frames: [
    {
      vars: { url: "/app.js", edge: "v1, 1 h TTL", browser: "v1", sees: "v1, fresh" },
      hot: "sees",
      tone: "good",
      note: "<b>Same URL.</b> <b>/app.js</b> is cached with a 1 hour TTL at the edge and in the browser. Everything is v1 and it works.",
    },
    {
      vars: { url: "/app.js", edge: "v1, 50 min left", browser: "v1", sees: "v1, stale" },
      hot: "sees",
      tone: "bad",
      note: "You deploy a fix: the origin now has <b>v2</b> at the same URL. The edge and the browser have no reason to ask, so users still run the buggy <b>v1</b>.",
    },
    {
      vars: { url: "/app.js", edge: "v1, 5 min left", browser: "v1", sees: "v1, stale" },
      hot: "edge",
      tone: "warn",
      note: "This is the <b>stale window</b>: up to the full TTL, about an hour. Waiting is slow. Lowering the TTL for next time costs hit ratio.",
    },
    {
      vars: { url: "/app.js", edge: "v2 after purge", browser: "v1", sees: "v1, stale" },
      hot: "browser",
      tone: "warn",
      note: "A <b>purge</b> tells the CDN to drop its copy, and it spreads to every PoP in seconds, not at once. Browsers still hold v1: you cannot purge them.",
    },
    {
      vars: { url: "/app.js", edge: "v2", browser: "v2 after TTL", sees: "v2, fresh" },
      hot: "sees",
      tone: "good",
      note: "Only when the browser's own TTL ends does v2 arrive. Purge is <b>fast but fiddly and eventually consistent</b> across PoPs.",
    },
    {
      vars: { url: "/app.v2.js", edge: "miss, then v2", browser: "new URL, fetch", sees: "v2, fresh" },
      hot: "url",
      tone: "good",
      note: "<b>New URL.</b> The build names the file by its content: <b>app.v2.js</b> (a hash in real builds). A new URL is a new cache key, so it is fetched fresh at once. No purge.",
    },
    {
      vars: { url: "/app.v2.js", edge: "app.v1.js idle", browser: "app.v1.js idle", sees: "v2, fresh" },
      hot: "edge",
      tone: "good",
      note: "The old <b>app.v1.js</b> is never requested again and simply ages out. Because the file never changes, it can carry a TTL of a year.",
    },
    {
      vars: { url: "/index.html", edge: "short TTL, 60 s", browser: "short TTL", sees: "points to v2" },
      hot: "url",
      tone: "warn",
      note: "The catch: the <b>HTML</b> must change to name the new file, so the HTML keeps a <b>short TTL</b>. Default: versioned URLs for assets. Purge for emergencies and HTML.",
    },
  ],
};

/** Step 5: a cold object through many PoPs, with and without an origin shield. Exported for the checks. */
export const SHIELD_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "A new video goes viral (illustrative)",
  rate: 2.2,
  scale: "1 dot ≈ 100 requests",
  nodes: [
    { id: "users", label: "Users", sub: "6 PoPs", color: "client" },
    { id: "edge", label: "Edge PoPs", color: "cdn" },
    { id: "shield", label: "Origin shield", sub: "one extra tier", color: "cdn" },
    { id: "origin", label: "Origin", color: "server" },
  ],
  paths: [
    { id: "hit", label: "Edge hit", weight: 95, hops: ["users", "edge"], ms: 20, tone: "good" },
    { id: "miss", label: "Edge miss, straight to origin", weight: 5, hops: ["users", "edge", "origin"], ms: 220, tone: "warn" },
    { id: "shieldhit", label: "Edge miss, shield hit", weight: 0, hops: ["users", "edge", "shield"], ms: 70, tone: "warn" },
    {
      id: "shieldmiss",
      label: "Edge and shield miss",
      weight: 0,
      hops: ["users", "edge", "shield", "origin"],
      ms: 260,
      tone: "bad",
    },
  ],
  counters: [
    { label: "Reach the origin", value: { path: ["miss", "shieldmiss"], as: "pct" }, warnAbove: 20 },
    { label: "Edge hit ratio", value: { path: "hit", as: "pct" } },
    { label: "Avg latency", value: "avg", warnAbove: 100 },
  ],
  switches: [
    {
      id: "cold",
      label: "Cold object, no shield",
      help: "Everything off is a warm object: 95% edge hits, 5% reach the origin.",
      weights: { hit: 40, miss: 60, shieldhit: 0, shieldmiss: 0 },
      note: "The video is brand new, so <b>all 6 PoPs miss at once</b> and each goes to the origin on its own. About <b>60%</b> of requests reach it while the PoPs fill, and the average is <b>140 ms</b>. The origin can fall over.",
    },
    {
      id: "shield",
      label: "Cold object, shield on",
      weights: { hit: 40, miss: 0, shieldhit: 54, shieldmiss: 6 },
      note: "The PoPs ask the <b>shield</b> first. It sends <b>one</b> request to the origin and the others wait and share the answer (<b>request collapsing</b>). Only about <b>6%</b> reach the origin and the average falls to about <b>61 ms</b>. The edge hit ratio is the same: the shield only protects the origin.",
    },
  ],
};

export const cdnEdgeCachingLesson: Lesson = {
  slug: "cdn-edge-caching",
  title: "CDN & Edge Caching",
  subtitle:
    "Why a nearby edge copy is fast, what makes two requests the same object, how to keep it fresh, and when not to use it.",
  level: "Beginner",
  minutes: 10,
  nodes: [
    { id: "user", label: "User", sub: "far away", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "edge", label: "Edge PoP", sub: "near the user", shape: "hex", color: "cdn", u: 10, v: 4, size: 1.0 },
    { id: "origin", label: "Origin", sub: "your servers", shape: "hex", color: "server", icon: "server", u: 20, v: 4, size: 1.0 },
  ],
  links: [
    { a: "user", b: "edge" },
    { a: "edge", b: "origin" },
  ],
  metricsSpec: [
    { id: "lat", label: "Latency", icon: "timer" },
    { id: "origin", label: "Origin load", icon: "server" },
  ],
  learn: [
    "Explain what a CDN is: edge PoPs, the origin, hit and miss",
    "Build a cache key and spot what fragments it",
    "Set freshness with Cache-Control",
    "Ship a change with a purge or a versioned URL",
    "Explain origin shield and request collapsing",
    "Say what to put on a CDN and what not to",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "The same photo, from Mumbai or from nearby",
      show: [],
      metrics: {},
      text: ["Users around the world load one photo. Watch what a CDN changes, and what it costs."],
      overview: {
        tone: "light",
        title: "What does a CDN put close to the user, and what can go stale?",
        context: "One food app, one photo, an origin in Mumbai. One lane always asks the origin. The other has copies at edges near users.",
        stages: [],
        workflow: [
          { name: "Compare", what: "Origin only and a CDN, same photo, same users.", scene: cdnCompareScene },
          { name: "Edge hit or miss", what: "Follow one request from the edge to the origin.", scene: edgePathScene },
          { name: "Change a file", what: "Wait, purge, or rename. Which one is never stale?", scene: changeFileScene },
        ],
      },
      learned: 1,
    },
    base({
      short: "Why an edge",
      tag: "PROBLEM",
      title: "Why put copies near the user?",
      show: ["user", "edge", "origin"],
      state: { edge: "ok", origin: "ok" },
      flows: [
        { from: "user", to: "edge", kind: "request", count: 2, speed: 0.4, label: "hit · 20 ms", labelIcon: "timer" },
        { from: "edge", to: "user", kind: "response", count: 2, speed: 0.4 },
      ],
      badges: {},
      focus: [
        {
          id: "hit",
          label: "1 · A hit",
          view: {
            state: { edge: "ok", origin: "ok" },
            flows: [
              { from: "user", to: "edge", kind: "request", count: 2, speed: 0.4, label: "hit · 20 ms", labelIcon: "timer" },
              { from: "edge", to: "user", kind: "response", count: 2, speed: 0.4 },
            ],
            badges: {},
            metrics: { lat: ["20 ms", "good"], origin: ["0 requests", "good"] },
          },
          text: "The nearby <b>edge</b> (a PoP, point of presence) holds a copy and answers. The request never leaves the user's region.",
        },
        {
          id: "miss",
          label: "2 · A miss",
          view: {
            state: { edge: "ok", origin: "ok" },
            flows: [
              { from: "user", to: "edge", kind: "request", count: 1, speed: 0.4 },
              { from: "edge", to: "origin", kind: "slow", count: 1, speed: 0.3, label: "miss · 200 ms", labelIcon: "timer" },
              { from: "origin", to: "edge", kind: "response", count: 1, speed: 0.3, label: "fills edge" },
            ],
            badges: {},
            metrics: { lat: ["200 ms", "warn"], origin: ["1 request", "warn"] },
          },
          text: "The edge has no copy, so it asks the <b>origin</b>, stores the answer and returns it. The next nearby user gets a hit.",
        },
      ],
      text: [
        "A <b class='k'>CDN</b> (content delivery network) is many <b>edge PoPs</b> spread around the world, each holding cached copies of your files. Users are routed to the nearest one.",
        "It wins twice. <b>Distance</b>: a hit is about 20 ms instead of 200 ms across regions (the latency floor from latency-vs-throughput). <b>Offload</b>: the origin only sees misses. Times here are illustrative.",
        "The usual CDN is a <b>pull</b> CDN: the edge fetches a file on its first miss, so you upload nothing ahead.",
      ],
      metrics: NONE,
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "The CDN moves cached copies near users: hits are fast and the origin only handles misses.",
      },
      learned: 1,
    }),
    base({
      short: "Cache key",
      tag: "TECHNIQUE",
      title: "What makes two requests the same object?",
      text: [
        "The edge looks a copy up by its <b class='k'>cache key</b>: the URL plus any headers the CDN is told to include. Two requests with the same key share one copy.",
        "The trace has 10 frames: press the arrow to step through it. A tracking parameter splits one image into many keys and the hit ratio collapses. Then we fix the key. Values are illustrative.",
      ],
      sim: KEY_SIM,
      metrics: NONE,
      note: {
        type: "warn",
        title: "LOW HIT RATIO? LOOK AT THE KEY",
        text: "Query strings, cookies and Vary headers fragment the cache. Keep in the key only what changes the response.",
      },
      learned: 2,
    }),
    base({
      short: "Cache-Control",
      tag: "TECHNIQUE",
      title: "How long may a copy live, and where?",
      text: [
        "The origin sets freshness with the <b class='k'>Cache-Control</b> response header. Press <b>Next</b> to reveal one directive at a time.",
        "The classic mix: <b>public, max-age=60, s-maxage=3600</b> lets browsers keep it for 1 minute and the CDN for 1 hour.",
      ],
      board: {
        mode: "columns",
        prompt: "Six directives and who they speak to",
        compare: {
          rows: ["max-age", "s-maxage", "public", "private", "no-store", "stale-while-revalidate"],
          reveal: true,
          guided: true,
          notes: [
            "Seconds a copy stays fresh. Browsers use it; the CDN does too unless s-maxage is set.",
            "Same idea, for shared caches only. On the CDN it overrides max-age; browsers ignore it.",
            "Any cache may store it, including the CDN. Needed when the request carries credentials.",
            "Only the user's browser may keep it. Private does not mean encrypted.",
            "Nobody stores it, not the CDN and not the browser. Use for sensitive responses.",
            "After expiry, serve the old copy at once and refresh it in the background. Users never wait on a refresh.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>max-age</b> is for everyone; <b>s-maxage</b> is for the CDN only.",
              "<b>private</b> keeps data off shared caches; <b>no-store</b> keeps it off every cache.",
              "Fingerprinted assets: <b>public, max-age=31536000, immutable</b>. HTML: short TTL.",
            ],
          },
        },
        columns: [
          { id: "dir", label: "Directive" },
          { id: "who", label: "Applies to" },
          { id: "effect", label: "Effect" },
        ],
        cards: [
          { id: "d1", text: "max-age=N", col: "dir" },
          { id: "d2", text: "s-maxage=N", col: "dir", tone: "good" },
          { id: "d3", text: "public", col: "dir" },
          { id: "d4", text: "private", col: "dir" },
          { id: "d5", text: "no-store", col: "dir" },
          { id: "d6", text: "stale-while-revalidate=N", col: "dir" },
          { id: "w1", text: "Browser and CDN", col: "who" },
          { id: "w2", text: "CDN and shared caches only", col: "who", tone: "good" },
          { id: "w3", text: "Browser and CDN", col: "who" },
          { id: "w4", text: "Browser only", col: "who" },
          { id: "w5", text: "No cache at all", col: "who" },
          { id: "w6", text: "Browser and CDN", col: "who" },
          { id: "e1", text: "Fresh for N seconds", col: "effect" },
          { id: "e2", text: "CDN keeps it N seconds", col: "effect", tone: "good" },
          { id: "e3", text: "Anyone may store it", col: "effect" },
          { id: "e4", text: "CDN must not store it", col: "effect", tone: "warn" },
          { id: "e5", text: "Nobody stores it", col: "effect", tone: "warn" },
          { id: "e6", text: "Serve stale while refreshing", col: "effect" },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "THE STATIC-ASSET RECIPE",
        text: "public, max-age=31536000, immutable on a fingerprinted file: cache it for a year, because a change gets a new URL.",
      },
      learned: 3,
    }),
    base({
      short: "Ship a change",
      tag: "TECHNIQUE",
      title: "Purge or a new URL?",
      text: [
        "You fix a bug in a JavaScript file and deploy. Will users get it? The trace has 8 frames: press the arrow. It runs the same deploy twice, first with the <b>same URL</b>, then with a <b>new URL</b>.",
        "Times are illustrative. Watch the <b>User sees</b> row.",
      ],
      sim: DEPLOY_SIM,
      metrics: NONE,
      note: {
        type: "insight",
        title: "THE DEFAULT",
        text: "Versioned (fingerprinted) URLs for assets; purge for emergencies and HTML.",
      },
      learned: 4,
    }),
    base({
      short: "Origin shield",
      tag: "TECHNIQUE",
      title: "Why a viral object can still sink the origin",
      text: [
        "A brand-new video is cold in every PoP. Each of the 6 PoPs misses and asks the origin for it. That is <b>six trips for the same bytes</b>, and with many users per PoP, many more.",
        "An <b class='k'>origin shield</b> (tiered caching) is one more cache layer in front of the origin. PoPs ask the shield, and it <b>collapses</b> identical requests into one. It is the CDN-level cousin of the stampede fix in caching-fundamentals.",
        "Try the switches. Numbers are illustrative.",
      ],
      sim: SHIELD_SIM,
      metrics: NONE,
      note: {
        type: "tip",
        title: "SAY IT LIKE THIS",
        text: "Shield on: the origin sees about one request per object, not one per PoP.",
      },
      learned: 5,
    }),
    base({
      short: "What to cache",
      tag: "TECHNIQUE",
      title: "What belongs on the CDN?",
      text: [
        "Put <b>public, repeated, shareable</b> content at the edge: files, images, video segments. Keep <b>per-user, private and write</b> traffic at the origin.",
        "A CDN also ends TLS near the user, absorbs DDoS traffic and can run small edge logic. Tap a card, then a column. One card needs a careful answer.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a card, then cache it at the edge or not.",
        columns: [
          { id: "yes", label: "Cache at the edge", help: "Public and repeated", tone: "good" },
          { id: "no", label: "Do not cache", help: "Private, a write, or exact", tone: "bad" },
        ],
        cards: [
          {
            id: "bundle",
            text: "Fingerprinted JS bundle",
            col: "yes",
            why: "Identical for everyone and never changes at that URL. Cache it for a year.",
          },
          {
            id: "image",
            text: "Product image",
            col: "yes",
            why: "Public, big and read often. The best case for a CDN.",
          },
          {
            id: "video",
            text: "Video segment",
            col: "yes",
            why: "Video is cut into small files that many viewers fetch. Each segment caches like an image.",
          },
          {
            id: "apilist",
            text: "Public API list (top products)",
            col: "yes",
            why: "Nuance: everyone gets the same answer. A short TTL of 5 to 30 seconds absorbs a spike and stays nearly fresh.",
          },
          {
            id: "dashboard",
            text: "Logged-in dashboard JSON",
            col: "no",
            why: "It differs per user. Cached publicly, one user could be served another's data. Use private or no-store.",
          },
          {
            id: "checkout",
            text: "Checkout POST",
            col: "no",
            why: "A write that changes state. Every call must reach the origin; a cached answer would skip the order.",
          },
          {
            id: "cookie",
            text: "Page with a session cookie",
            col: "no",
            why: "By default, do not cache it: the page may hold the user's data. Cache only after you vary or strip the cookie on purpose.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "warn",
        title: "THE LEAK TO AVOID",
        text: "Caching a user-specific response publicly shows one user's data to another. When unsure, send private or no-store.",
      },
      learned: 6,
    }),
    base({
      short: "Decide",
      tag: "TECHNIQUE",
      title: "Pick the fix",
      text: ["Four incidents. Decide the fix first, then tap the case to see the tempting wrong answer, the better one and why."],
      board: {
        mode: "pick",
        prompt: "What would you do?",
        start: null,
        options: [
          {
            id: "stale",
            label: "Users still run the old JS after a deploy",
            rows: [
              ["Tempting", "Purge everything on each deploy", "bad"],
              ["Better", "Fingerprinted URLs; short TTL on the HTML", "good"],
              ["Why", "A new URL is a new key, so no purge and no stale window"],
            ],
            verdict: "Version the file name; do not fight the cache.",
          },
          {
            id: "viral",
            label: "A viral new video overloads the origin",
            rows: [
              ["Tempting", "Buy a bigger origin", "bad"],
              ["Better", "Turn on origin shield and request collapsing", "good"],
              ["Why", "Misses from all PoPs become one origin request"],
            ],
            verdict: "Cut the number of origin requests, not just their cost.",
          },
          {
            id: "ratio",
            label: "CDN hit ratio is stuck at 30%",
            rows: [
              ["Tempting", "Raise the TTL", "bad"],
              ["Better", "Fix the cache key: drop tracking params", "good"],
              ["Why", "Fragmented keys cause misses, however long the TTL is"],
            ],
            verdict: "Check the cache key first.",
          },
          {
            id: "private",
            label: "A user's account JSON is on the edge",
            rows: [
              ["Tempting", "Wait for the TTL to end", "bad"],
              ["Better", "Purge it, then send private or no-store", "good"],
              ["Why", "Another user could be served it; private keeps it off shared caches"],
            ],
            verdict: "Stop the leak now, then fix the header.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "tip",
        title: "THE PATTERN",
        text: "Look at the symptom: stale means the URL, overload means misses reaching the origin, low hits means the key, a leak means the headers.",
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        "Four answers cover the topic. Tap each card to check yourself, then the pointers for what to mention next.",
        "Use the numbers: they show you did the maths.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. What a CDN does",
            sub: "PoP, origin",
            back: "A CDN keeps cached copies at edge PoPs near users. A hit takes about 20 ms instead of 200 ms to the origin, and the origin only sees misses. It is a pull CDN: the edge fetches on first miss.",
          },
          {
            id: "a2",
            text: "2. Cache key",
            sub: "why the ratio is low",
            back: "The key is the URL plus chosen headers. Tracking query strings, cookies and Vary can fragment it into many copies. I drop what does not change the response and the hit ratio recovers.",
          },
          {
            id: "a3",
            text: "3. Freshness and updates",
            sub: "s-maxage, versioning",
            back: "max-age is for everyone; s-maxage is for the CDN only. private keeps it off the CDN and no-store off every cache. For assets I use fingerprinted URLs with a year of TTL; I purge only for emergencies and HTML.",
          },
          {
            id: "a4",
            text: "4. Shield and limits",
            sub: "what not to cache",
            back: "An origin shield collapses misses from many PoPs into one origin request. I cache public, repeated content and never per-user data, writes or pages with a session cookie.",
          },
          {
            id: "n1",
            text: "Mention next: Redis",
            sub: "distributed-caching-redis",
            back: "The app-side shared cache behind the origin: clustering, replication and invalidation. See distributed-caching-redis.",
          },
          {
            id: "n2",
            text: "If the edge fails",
            sub: "the fall-through",
            back: "DNS or anycast routes users to the next PoP, which may be cold for them, so misses rise and more reach the origin. If the whole CDN fails, traffic falls through to the origin, which must survive that load: a shield and a warm-up help.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "PoP and origin · cache key · Cache-Control and s-maxage · fingerprinted URLs vs purge · origin shield · what not to cache.",
      },
      learned: 6,
    }),
  ],
};
