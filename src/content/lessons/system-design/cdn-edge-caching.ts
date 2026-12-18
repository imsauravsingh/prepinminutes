import type { Lesson, LessonStep } from "@/components/lessons/types";
import {
  cdnCompareScene,
  changeFileScene,
  edgePathScene,
  originShieldScene,
  whatToCacheScene,
} from "./workflows/cdn";

/*
 * CDN & Edge Caching. The candidate leaves able to explain edge PoPs and the origin, the cache key, Cache-Control,
 * purge versus versioned URLs, origin shield, and what not to put on a CDN.
 * Step 1 is a PrepWorkflow box (kind cdn-wait). Cache key and Cache-Control use the CDN picture step by step (scene kind "cdn").
 * Then Pick the fix (Board pick) and Say it (Board flip).
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const NONE = { lat: ["—"], origin: ["—"] } as LessonStep["metrics"];

export const cdnEdgeCachingLesson: Lesson = {
  slug: "cdn-edge-caching",
  noLegend: true,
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
          { name: "Change a photo", what: "Wait, purge, or rename. Which one is never stale?", scene: changeFileScene },
          { name: "What to cache", what: "Photo, menu or cart: what is safe at the edge?", scene: whatToCacheScene },
          { name: "Origin shield", what: "A viral photo makes every edge miss at once.", scene: originShieldScene },
        ],
      },
      learned: 1,
    },
    {
      short: "Cache key",
      tag: "TECHNIQUE",
      title: "What makes two requests the same object?",
      show: [],
      metrics: {},
      text: ["The edge finds a copy by its <b class='k'>cache key</b>: the URL plus any headers the CDN is told to include. Two requests with the same key share one copy.", "Press <b>Next</b> to step through it. A tracking tag splits one photo into many keys and the hit ratio collapses. Then we fix the key. Numbers are illustrative."],
      scene: {
        kind: "cdn-key",
        fill: true,
        moments: [
          { label: "Whole URL: first link", text: "A user opens <b>dish.jpg</b> from an ad link. The edge has nothing (a miss), asks Mumbai, and keeps a copy under the key <b>dish.jpg?utm=a</b>.", n: 1, utm: true },
          { label: "Whole URL: second link", text: "The same photo from an email link. Only the tag after the ? is different, but the whole URL is the key, so this is a <b>new key</b>: another miss.", n: 2, utm: true },
          { label: "Whole URL: third link", text: "A third tag, a third copy. Three copies of one photo, <b>0%</b> hits, and Mumbai answered all three.", n: 3, utm: true },
          { label: "Path only: first link", text: "Now the key is the <b>path only</b>. The first link is a miss, and one copy is kept as <b>dish.jpg</b>.", n: 1, utm: false },
          { label: "Path only: second link", text: "The tag is ignored, so the key matches: a <b>hit</b>. Mumbai is not asked.", n: 2, utm: false },
          { label: "Path only: third link", text: "One copy serves everyone: <b>67%</b> hits after three, and it keeps rising. Drop only what does not change the file.", n: 3, utm: false },
        ],
      },
      note: { type: "warn", title: "LOW HIT RATIO? LOOK AT THE KEY", text: "Query strings, cookies and Vary headers split the cache. Keep in the key only what changes the response." },
      learned: 2,
    },
    {
      short: "Cache-Control",
      tag: "TECHNIQUE",
      title: "How long may a copy live, and where?",
      show: [],
      metrics: {},
      text: ["The origin sets freshness with the <b class='k'>Cache-Control</b> response header. It says who may keep a copy, the browser, the CDN, or nobody, and for how long.", "Press <b>Next</b> to try four headers and see who answers a reload."],
      scene: {
        kind: "cdn-ttl",
        fill: true,
        moments: [
          { label: "First load", text: "The photo comes from Mumbai with a <b>Cache-Control</b> header. Here: <b>max-age=0, s-maxage=3600</b>. The browser keeps nothing; the CDN keeps it for 1 hour.", stage: "first", header: "smaxage" },
          { label: "A reload: s-maxage", text: "30 seconds later the browser has nothing, so it asks the edge. The edge answers in <b>5 ms</b>. Mumbai is not asked. <b>s-maxage</b> is for shared caches only.", stage: "again", header: "smaxage" },
          { label: "A reload: max-age", text: "With <b>public, max-age=60</b> both the browser and the edge keep it. The reload is answered by the browser: <b>0 ms</b>, nothing leaves the phone.", stage: "again", header: "maxage" },
          { label: "A reload: private", text: "<b>private</b> lets only the user's browser keep it. The edge keeps nothing, so every new user asks Mumbai. Private is not encryption.", stage: "again", header: "private" },
          { label: "A reload: no-store", text: "<b>no-store</b>: nobody keeps it. Every request goes to Mumbai. Use it for very sensitive pages.", stage: "again", header: "nostore" },
          { label: "Much later", text: "Two hours on, the 1 hour timer has run out and the request goes to Mumbai again. <b>stale-while-revalidate</b> can show the old copy at once while it refreshes.", stage: "after", header: "smaxage" },
        ],
      },
      note: { type: "tip", title: "THE CLASSIC MIX", text: "public, max-age=60, s-maxage=3600 lets browsers keep it for 1 minute and the CDN for 1 hour." },
      learned: 3,
    },
    base({
      short: "Decide",
      tag: "TECHNIQUE",
      title: "Pick the fix",
      text: ["Four incidents. Each one is a short story: the problem, why it happens, then the fix.", "Press <b>Next</b> to walk through them one by one."],
      scene: {
        kind: "cdn-decide",
        fill: true,
        moments: [
          { label: "Old JS after a deploy: The problem", text: "Purging everything sends every user to the origin at once: a miss storm." },
          { label: "Old JS after a deploy: Why it happens", text: "The old and the new file are both called app.js, so the edge cannot tell them apart." },
          { label: "Old JS after a deploy: The fix", text: "A fingerprint in the file name makes the new file a different file. Only it is fetched." },
          { label: "Viral video: The problem", text: "Every edge asks the origin for the same new video. A bigger origin does not remove those asks." },
          { label: "Viral video: Why it happens", text: "Each edge works alone, so all of them ask the origin at the same moment." },
          { label: "Viral video: The fix", text: "A shield turns many asks into one ask to the origin." },
          { label: "Hit ratio 30%: The problem", text: "The same photo is kept 4 times, once per tracking tag, and a longer TTL does not help." },
          { label: "Hit ratio 30%: Why it happens", text: "The tag is part of the cache key, so each tag looks like a new file." },
          { label: "Hit ratio 30%: The fix", text: "Drop the tag from the key. One copy serves every link." },
          { label: "Account JSON: The problem", text: "Ann's private data is stored at the edge and Bob receives it: a leak." },
          { label: "Account JSON: Why it happens", text: "The origin did not say private, so the edge assumes the page is the same for everyone." },
          { label: "Account JSON: The fix", text: "Purge the copy, then send private so the edge keeps nothing." },
        ],
        cases: [
          { id: "stale", incident: "Old JS after a deploy", tempting: "Purge everything on each deploy", better: "Fingerprinted URLs; short TTL on the HTML", why: "A new URL is a new key, so no purge and no stale window.", verdict: "Version the file name; do not fight the cache.", look: "The URL" },
          { id: "viral", incident: "Viral video overloads the origin", tempting: "Buy a bigger origin", better: "Turn on origin shield and request collapsing", why: "Misses from all PoPs become one origin request.", verdict: "Cut the number of origin requests, not just their cost.", look: "Misses reaching the origin" },
          { id: "ratio", incident: "Hit ratio stuck at 30%", tempting: "Raise the TTL", better: "Fix the cache key: drop tracking params", why: "Fragmented keys cause misses, however long the TTL is.", verdict: "Check the cache key first.", look: "The cache key" },
          { id: "private", incident: "Account JSON on the edge", tempting: "Wait for the TTL to end", better: "Purge it, then send private or no-store", why: "Another user could be served it; private keeps it off shared caches.", verdict: "Stop the leak now, then fix the header.", look: "The Cache-Control header" },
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
            back: "A CDN keeps cached copies at edge PoPs near users. A hit takes about 5 to 10 ms instead of 40 to 250 ms to the origin, and the origin only sees misses. It is a pull CDN: the edge fetches on first miss.",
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
