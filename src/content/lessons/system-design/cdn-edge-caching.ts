import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { Header, TtlStage } from "@/components/workflow/cdnExplainRules";
import {
  cdnCompareScene,
  changeFileScene,
  edgePathScene,
  originShieldScene,
  whatToCacheScene,
} from "./workflows/cdn";
import { CDN_DECIDE_CASES } from "./workflows/cdn-decide";
import { decideMoments } from "@/components/decide/decideRules";

/*
 * CDN & Edge Caching. The candidate leaves able to explain edge PoPs and the origin, the cache key, Cache-Control,
 * purge versus versioned URLs, origin shield, and what not to put on a CDN.
 * Step 1 is a PrepWorkflow box (kind cdn-wait). Cache key and Cache-Control are explainer pictures (kinds cdn-key, cdn-ttl).
 * Decide uses the PIM Decide engine (kind decide), then Say it (Board flip).
 * All numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

const NONE = { lat: ["—"], origin: ["—"] } as LessonStep["metrics"];

const keyMoments: { label: string; html: true; text: string; n: number; utm: boolean }[] = [
  {
    label: "Whole URL: first link",
    html: true,
    text:
      rpPill("Cache miss · First copy stored", "warn") +
      rpFlow("dish.jpg?utm=a", "Miss → Fetch Mumbai → Store under full URL", "warn") +
      rpCard(
        "tip",
        "Think of it like…",
        "Filing a recipe under the label <b>dish.jpg + from Instagram ad</b> instead of just <b>dish.jpg</b>. The photo is stored, but only someone holding that exact ad ticket will find it.",
      ) +
      rpCard(
        "what",
        "What happens at the Edge PoP (Point of Presence)",
        "The first shopper opens <code>dish.jpg?utm=a</code>. The edge has no copy yet (a <b>cache miss</b>), fetches the file from Mumbai over <b>HTTP (Hypertext Transfer Protocol)</b>, and saves it under the full <b>URL (Uniform Resource Locator)</b> including the tracking tag.",
      ),
    n: 1,
    utm: true,
  },
  {
    label: "Whole URL: second link",
    html: true,
    text:
      rpPill("Cache miss · Duplicate copy #2", "bad") +
      rpFlow("dish.jpg?utm=b", "Key mismatch → Another Mumbai trip", "bad") +
      rpCard(
        "tip",
        "Think of it like…",
        "A second friend asks for the exact same burger photo using a newsletter coupon — the clerk sees a different coupon code on the folder label and walks all the way back to the Mumbai kitchen.",
      ) +
      rpCard(
        "bad",
        "Why the hit ratio stays 0%",
        "Even though the image bytes are identical, <code>utm=b</code> changes the cache key string. The <b>CDN (Content Delivery Network)</b> treats it as a brand-new object, triggering another slow <b>RTT (Round-Trip Time)</b> to your origin server.",
      ),
    n: 2,
    utm: true,
  },
  {
    label: "Whole URL: third link",
    html: true,
    text:
      rpPill("Cache fragmented · 0% hit ratio", "bad") +
      rpFlow("3 marketing links", "3 identical copies · 3 origin hits", "bad") +
      rpCard(
        "tip",
        "Think of it like…",
        "Printing three identical copies of the same menu and locking each one in a separate locker just because three customers walked in through different doors.",
      ) +
      rpCard(
        "bad",
        "Why this hurts in production",
        "Your <b>CDN (Content Delivery Network)</b> burns memory storing duplicates, your hit ratio collapses to <b>0%</b>, and your origin still pays the full traffic bill — making the cache useless during a viral campaign.",
      ),
    n: 3,
    utm: true,
  },
  {
    label: "Path only: first link",
    html: true,
    text:
      rpPill("Clean key · Path only", "info") +
      rpFlow("dish.jpg?utm=a", "Strip query → Store as dish.jpg", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "Tossing the marketing flyer in the bin at the counter and filing the recipe simply as <b>dish.jpg</b>. Now every customer asking for that dish looks in the same folder.",
      ) +
      rpCard(
        "what",
        "How key normalization works",
        "We configure the <b>CDN (Content Delivery Network)</b> to ignore tracking query parameters and build the cache key from the clean path <code>/dish.jpg</code>. Only the very first request is a miss.",
      ),
    n: 1,
    utm: false,
  },
  {
    label: "Path only: second link",
    html: true,
    text:
      rpPill("Cache hit · Origin untouched", "ok") +
      rpFlow("dish.jpg?utm=b", "Key = dish.jpg → Edge HIT (5 ms)", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "The second customer arrives with an email link, the clerk ignores the coupon stamp, pulls <b>dish.jpg</b> straight from the front shelf, and hands it over in a blink.",
      ) +
      rpCard(
        "good",
        "What you gain immediately",
        "The nearby <b>PoP (Point of Presence)</b> answers in ~5 ms (milliseconds) with zero trip to Mumbai. Your origin server stays cool and your user sees the photo almost instantly.",
      ),
    n: 2,
    utm: false,
  },
  {
    label: "Path only: third link",
    html: true,
    text:
      rpPill("One copy serves all · 67% hits and climbing", "ok") +
      rpFlow("3 links → 1 clean key", "1 origin fetch · 2 fast edge hits", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "One master photo on the neighborhood counter serving the whole street — after 1,000 requests, 999 are instant hits (99.9%).",
      ) +
      rpCard(
        "good",
        "The golden rule for cache keys",
        "Include <b>only</b> parameters or headers that actually change the response bytes (like <code>?width=400</code> or image format). Strip analytics tags, random session cookies, and overly broad <code>Vary</code> headers.",
      ),
    n: 3,
    utm: false,
  },
];

const ttlMoments: { label: string; html: true; text: string; stage: TtlStage; header: Header }[] = [
  {
    label: "First load",
    html: true,
    text:
      rpPill("Setting TTL (Time To Live) rules", "info") +
      rpFlow("Origin HTTP response", "max-age=0, s-maxage=3600", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "Stamping two expiry dates on a carton of milk: <b>do not keep at home (0 s)</b>, but <b>the corner store may keep it chilled for 1 hour (3,600 s)</b>.",
      ) +
      rpCard(
        "what",
        "How Cache-Control splits browser vs CDN",
        "Your origin attaches an <b>HTTP (Hypertext Transfer Protocol)</b> <code>Cache-Control</code> header. Here <code>max-age=0</code> tells the phone browser not to store it, while <code>s-maxage=3600</code> gives the shared <b>CDN (Content Delivery Network)</b> edge a 1-hour <b>TTL (Time To Live)</b>.",
      ),
    stage: "first",
    header: "smaxage",
  },
  {
    label: "A reload: s-maxage",
    html: true,
    text:
      rpPill("Edge hit · 5 ms (milliseconds)", "ok") +
      rpFlow("Phone reload (30 s later)", "Edge PoP HIT · Mumbai untouched", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "Checking your fridge (empty), walking 30 seconds to the corner store, and grabbing the chilled bottle — no need to drive to the factory in Mumbai.",
      ) +
      rpCard(
        "good",
        "Why s-maxage is so useful",
        "<code>s-maxage</code> applies <b>only</b> to shared caches like a <b>CDN (Content Delivery Network)</b> <b>PoP (Point of Presence)</b>. You can purge the edge in seconds if a photo changes, without worrying about stale copies stuck on users' phones.",
      ),
    stage: "again",
    header: "smaxage",
  },
  {
    label: "A reload: max-age",
    html: true,
    text:
      rpPill("Browser hit · 0 ms (milliseconds)", "ok") +
      rpFlow("public, max-age=60", "Phone cache HIT · 0 network trips", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "Reaching straight into your own kitchen fridge — zero walking, zero network packets leaving the phone.",
      ) +
      rpCard(
        "good",
        "Fastest possible reload",
        "With <code>public, max-age=60</code>, both the browser and the edge cache the file for 60 seconds. A reload within that minute costs <b>0 ms</b> and zero bandwidth.",
      ),
    stage: "again",
    header: "maxage",
  },
  {
    label: "A reload: private",
    html: true,
    text:
      rpPill("User-only cache · Edge skips it", "warn") +
      rpFlow("Cache-Control: private", "Browser keeps it · CDN stores nothing", "warn") +
      rpCard(
        "tip",
        "Think of it like…",
        "A personal bank receipt you can keep in your own wallet, but the neighborhood shop is forbidden from pinning a copy on its public noticeboard.",
      ) +
      rpCard(
        "bad",
        "Common misconception",
        "<code>private</code> stops shared <b>CDN (Content Delivery Network)</b> nodes from caching personal data (like a shopping cart or profile), so every new user hits the origin. Remember: <code>private</code> is a caching rule, <b>not</b> encryption — always use <b>TLS (Transport Layer Security)</b> for secrecy.",
      ),
    stage: "again",
    header: "private",
  },
  {
    label: "A reload: no-store",
    html: true,
    text:
      rpPill("Zero caching · Always origin", "bad") +
      rpFlow("Cache-Control: no-store", "Browser & Edge skip → Origin every time", "bad") +
      rpCard(
        "tip",
        "Think of it like…",
        "A one-time password spoken over the counter that nobody — neither you nor the store clerk — is allowed to write down anywhere.",
      ) +
      rpCard(
        "what",
        "When to use no-store",
        "Use <code>no-store</code> for highly sensitive responses like banking balances, checkout tokens, or medical records. Every single request pays the full <b>RTT (Round-Trip Time)</b> to the origin.",
      ),
    stage: "again",
    header: "nostore",
  },
  {
    label: "Much later",
    html: true,
    text:
      rpPill("TTL expired · Revalidate or SWR", "info") +
      rpFlow("2 hours later (TTL expired)", "Check ETag (304) or serve SWR copy", "ok") +
      rpCard(
        "tip",
        "Think of it like…",
        "When the milk carton passes its printed date, the clerk calls the factory to ask if the recipe changed — or hands you the existing bottle immediately while a fresh crate is already on the delivery truck.",
      ) +
      rpCard(
        "why",
        "Keeping reloads smooth after expiry",
        "Once <b>TTL (Time To Live)</b> runs out, the edge can send an <b>ETag (Entity Tag)</b> fingerprint to the origin and get a tiny <code>304 Not Modified</code> if unchanged. Better yet, <b>SWR (Stale-While-Revalidate)</b> serves the slightly old copy in 5 ms while refreshing silently in the background.",
      ),
    stage: "after",
    header: "smaxage",
  },
];

export const cdnEdgeCachingLesson: Lesson = {
  slug: "cdn-edge-caching",
  noLegend: true,
  title: "CDN & Edge Caching",
  subtitle:
    "Why a nearby CDN (Content Delivery Network) edge copy is fast, what makes two requests share one cache key, how Cache-Control sets TTL (Time To Live), and what never belongs on an edge.",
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
    "Explain what a CDN (Content Delivery Network) is: edge PoPs (Points of Presence), the origin, cache hit, and cache miss",
    "Build a clean cache key and spot what fragments the cache hit ratio",
    "Set freshness rules with HTTP (Hypertext Transfer Protocol) Cache-Control, TTL (Time To Live), ETag (Entity Tag), and SWR (Stale-While-Revalidate)",
    "Ship a file change safely with an instant purge versus a versioned URL (Uniform Resource Locator)",
    "Explain origin shield, request collapsing, and DDoS (Distributed Denial of Service) absorption at the edge",
    "Decide what is safe to cache on a CDN and what must stay private or uncached",
  ],
  steps: [
    {
      short: "Watch both",
      tag: "PROBLEM",
      title: "The same photo, from Mumbai or from nearby",
      show: [],
      metrics: {},
      text: [
        rpPill("Core idea · Move copies closer to users", "info") +
          rpFlow("User in London → Mumbai (220 ms)", "User → Local Edge PoP (8 ms)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Instead of flying every coffee order from a single café in Mumbai, you open <b>neighborhood kiosks (Edge PoPs)</b> in London, Tokyo, and New York that keep popular menu items ready on the counter.",
          ) +
          rpCard(
            "what",
            "What a CDN (Content Delivery Network) actually does",
            "A <b>CDN</b> places servers called <b>PoPs (Points of Presence)</b> close to users worldwide. <b>DNS (Domain Name System)</b> or anycast routes each user to the nearest PoP, cutting <b>RTT (Round-Trip Time)</b>, terminating <b>TLS (Transport Layer Security)</b> locally, and absorbing traffic spikes or <b>DDoS (Distributed Denial of Service)</b> floods before they reach your origin.",
          ) +
          rpCard(
            "why",
            "Explore the 5 interactive tabs on the left",
            "Walk through <b>Compare</b>, <b>Edge hit or miss</b>, <b>Change a photo</b>, <b>What to cache</b>, and <b>Origin shield</b> to see both the speed boost and the staleness trade-off.",
          ),
      ],
      overview: {
        tone: "light",
        title: "What does a CDN (Content Delivery Network) put close to the user, and what can go stale?",
        context:
          "One food app, one photo, an origin server in Mumbai. One lane always asks the origin. The other keeps copies at nearby edge PoPs (Points of Presence).",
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
      text: [
        rpPill("Lookup rule · Same key = shared copy", "info") +
          rpFlow("URL + chosen headers", "Cache Key → HIT or MISS", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A coat-check ticket number: if two people hold the exact same label, they share the same shelf slot. Add a random sticker to the label and the clerk thinks it is a brand-new coat.",
          ) +
          rpCard(
            "what",
            "How the Edge PoP (Point of Presence) finds a file",
            "Every cached file is stored under a <b>cache key</b> — usually the <b>URL (Uniform Resource Locator)</b> plus selected <b>HTTP (Hypertext Transfer Protocol)</b> headers. Press <b>Next</b> to watch marketing query tags shatter the hit ratio, then see how cleaning the key fixes it.",
          ) +
          rpCard(
            "bad",
            "Watch out for cache fragmentation",
            "Unneeded query strings (like <code>?utm=a</code>), session cookies, or wide <code>Vary</code> headers multiply copies of the exact same file and send misses straight back to your origin.",
          ),
      ],
      scene: {
        kind: "cdn-key",
        fill: true,
        moments: keyMoments,
      },
      note: {
        type: "warn",
        title: "LOW HIT RATIO? LOOK AT THE KEY",
        text: "Query strings, cookies, and Vary headers split the cache into duplicate copies. Keep in the cache key only what truly changes the response.",
      },
      learned: 2,
    },
    {
      short: "Cache-Control",
      tag: "TECHNIQUE",
      title: "How long may a copy live, and where?",
      show: [],
      metrics: {},
      text: [
        rpPill("Freshness rules · Browser vs Edge", "info") +
          rpFlow("Origin Cache-Control header", "Who caches + TTL (Time To Live)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A freshness label on food: it tells <b>where</b> you may store it (your home fridge, the corner store, or nowhere) and <b>how long</b> before you must check with the kitchen again.",
          ) +
          rpCard(
            "what",
            "Controlling every layer with one HTTP header",
            "Your origin sets freshness using the <b>HTTP (Hypertext Transfer Protocol)</b> <code>Cache-Control</code> header — choosing between <code>max-age</code>, <code>s-maxage</code>, <code>private</code>, <code>no-store</code>, <b>ETag (Entity Tag)</b> checks, and <b>SWR (Stale-While-Revalidate)</b>. Press <b>Next</b> to test each setting.",
          ) +
          rpCard(
            "good",
            "Production sweet spot",
            "Combine a short browser <code>max-age</code> with a longer <b>CDN (Content Delivery Network)</b> <code>s-maxage</code> so users stay fast while you still keep central control over updates.",
          ),
      ],
      scene: {
        kind: "cdn-ttl",
        fill: true,
        moments: ttlMoments,
      },
      note: {
        type: "tip",
        title: "THE CLASSIC MIX",
        text: "public, max-age=60, s-maxage=3600 lets browsers keep a copy for 1 minute and the CDN (Content Delivery Network) keep it for 1 hour.",
      },
      learned: 3,
    },
    base({
      short: "Decide",
      tag: "TECHNIQUE",
      title: "Pick the fix",
      text: [
        rpPill("4 real incidents · Diagnose & fix", "warn") +
          rpFlow("Production symptom", "Root cause → Right CDN fix", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Being the on-call doctor for your <b>CDN (Content Delivery Network)</b>: each alert gives you a clear clue — stale files, low hit rate, an overloaded origin, or a private data leak.",
          ) +
          rpCard(
            "what",
            "How this walkthrough works",
            "Press <b>Next</b> to step through four real-world stories — first the <b>Problem</b>, then <b>Why</b> it happened, and finally the exact <b>Fix</b> interviewers expect you to name.",
          ) +
          rpCard(
            "why",
            "Quick mental map",
            "<b>Stale file</b> → versioned <b>URL (Uniform Resource Locator)</b> · <b>Origin melt</b> → origin shield + request collapsing · <b>Low hits</b> → clean cache key · <b>Data leak</b> → <code>private</code> or <code>no-store</code>.",
          ),
      ],
      scene: { kind: "decide", fill: true, moments: decideMoments(CDN_DECIDE_CASES), cases: CDN_DECIDE_CASES },
      metrics: NONE,
      note: {
        type: "tip",
        title: "THE PATTERN",
        text: "Match the symptom to the lever: stale means the URL, overload means misses hitting the origin, low hits means the cache key, and a leak means Cache-Control headers.",
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        rpPill("Interview ready · 6 flip cards", "ok") +
          rpFlow("Tap a card", "Check your 30-second answer + numbers", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Rehearsing your elevator pitch before stepping into the room — crisp <b>RTT (Round-Trip Time)</b> numbers and exact header names immediately signal senior-level clarity.",
          ) +
          rpCard(
            "what",
            "What these 6 cards cover",
            "Cards 1–4 summarize the full <b>CDN (Content Delivery Network)</b> story (edge <b>PoPs (Points of Presence)</b>, cache keys, <b>TTL (Time To Live)</b> freshness, and origin shield). Cards 5–6 prep you for the two most common interviewer follow-ups.",
          ) +
          rpCard(
            "good",
            "Pro tip for the whiteboard",
            "Always quote concrete numbers — e.g., <b>5–10 ms (milliseconds)</b> edge hit vs <b>40–250 ms</b> origin fetch — and mention how <b>DNS (Domain Name System)</b> failover protects availability.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. What a CDN does",
            sub: "PoP, origin",
            back: "A CDN (Content Delivery Network) keeps cached copies at edge PoPs (Points of Presence) near users. A cache hit takes ~5–10 ms (milliseconds) instead of 40–250 ms RTT (Round-Trip Time) to the origin, terminates TLS (Transport Layer Security) locally, absorbs DDoS (Distributed Denial of Service) spikes, and lets the origin see only misses (a pull CDN fetches on first miss).",
          },
          {
            id: "a2",
            text: "2. Cache key",
            sub: "why the ratio is low",
            back: "The cache key is the URL (Uniform Resource Locator) plus chosen HTTP (Hypertext Transfer Protocol) headers. Marketing query strings, cookies, and wide Vary headers fragment it into duplicate copies. Dropping anything that does not change the response bytes restores a high hit ratio.",
          },
          {
            id: "a3",
            text: "3. Freshness and updates",
            sub: "s-maxage, versioning",
            back: "max-age sets TTL (Time To Live) for everyone; s-maxage targets only the CDN. private keeps personal data off the edge, and no-store disables all caching. Use ETag (Entity Tag) or SWR (Stale-While-Revalidate) for smooth refreshes. For static assets use fingerprinted URLs with a 1-year TTL; reserve purges for emergencies and HTML (HyperText Markup Language).",
          },
          {
            id: "a4",
            text: "4. Shield and limits",
            sub: "what not to cache",
            back: "An origin shield collapses simultaneous misses from many PoPs into a single origin request. Cache public, repeated reads — never per-user pages, write requests, or responses tied to a session cookie.",
          },
          {
            id: "n1",
            text: "Mention next: Redis",
            sub: "distributed-caching-redis",
            back: "Behind the origin sits your app-side shared cache (like Redis) for dynamic database queries, clustering, replication, and invalidation. See distributed-caching-redis.",
          },
          {
            id: "n2",
            text: "If the edge fails",
            sub: "the fall-through",
            back: "DNS (Domain Name System) or anycast routes users to the next healthy PoP (Point of Presence), which starts cold so cache misses spike briefly. If the entire CDN fails, traffic falls through to the origin — an origin shield, autoscaling, and cache warm-up keep it alive.",
          },
        ],
      },
      metrics: NONE,
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "PoP (Point of Presence) and origin · cache key · Cache-Control, TTL (Time To Live), ETag (Entity Tag), SWR (Stale-While-Revalidate) · fingerprinted URLs vs purge · origin shield · what not to cache.",
      },
      learned: 6,
    }),
  ],
};
