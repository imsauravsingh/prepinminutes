import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Video Streaming Platform (YouTube) — Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Pick Video, Auto Quality, Smooth Play (no jargon!)
 *   2 Core Design         · Transcode Pipeline (Upload) vs Adaptive Streaming (Watch) side by side
 *   3 Scope & Sizing      · Scope, 50M DAU, Storage / Day, CDN Bandwidth, Chunk Math, Cost & Tiering
 *   4 System Diagram      · Interactive isometric flow (Client–Server Basics style) — why each box exists & its drawback
 *   5 Full Architecture   · Presigned Upload, DAG Split, Parallel Transcode, HLS Packaging, CDN Edge Watch, ABR Switching
 *   6 Trade-offs & Scale  · HLS vs DASH, Chunk Size, Pre- vs On-Demand, Origin Shield
 *   7 Scenarios           · Viral Global Hit, Mobile Commuter, Long-Tail Archive, Live Event Stream
 *   8 Interview           · Full flow, Q1 · Zero Buffering, Q2 · Upload Crash, Q3 · Viral Video, Q4 · Storage Cost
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

export const videoStreamingPlatformLesson: Lesson = {
  slug: "video-streaming-platform",
  title: "Design a Video Streaming Platform (YouTube)",
  subtitle:
    "Design a global video platform like YouTube: ingest resumable uploads, split and transcode videos in parallel with a DAG (Directed Acyclic Graph), package HLS (HTTP Live Streaming) chunks, adapt quality with ABR (Adaptive Bitrate), and deliver petabytes via a CDN (Content Delivery Network).",
  level: "Practice",
  minutes: 18,
  noLegend: true,
  nodes: [
    { id: "users", label: "Users", caption: "50M DAU · watch & upload", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.95 },
    { id: "cdn", label: "CDN\nEdge", sub: "HLS chunks", shape: "hex", color: "cdn", icon: "globe", u: 0, v: -3, size: 0.9 },
    { id: "lb", label: "Load\nBalancer", sub: "TLS + route", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.92 },
    { id: "api", label: "Upload &\nMeta API", sub: "presigned URLs", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.96 },
    { id: "orig", label: "Original\nBlob", sub: "raw uploads", shape: "cyl", color: "dns", icon: "cloud", u: 11, v: -3, size: 0.84 },
    { id: "queue", label: "Job\nQueue", sub: "DAG tasks", shape: "hex", color: "cache", icon: "layers", u: 11, v: 11, size: 0.88 },
    { id: "transcode", label: "Transcode\nWorkers", sub: "360p–4K splits", shape: "hex", color: "server", icon: "cpu", u: 17, v: 11, size: 0.92 },
    { id: "hls", label: "HLS Blob\nStore", sub: "encoded chunks", shape: "cyl", color: "cdn", icon: "db", u: 17, v: -3, size: 0.84 },
    { id: "db", label: "Metadata\nDB", sub: "titles + status", shape: "cyl", color: "db", icon: "db", u: 17, v: 4, size: 0.84 },
  ],
  links: [
    { a: "users", b: "cdn" },
    { a: "users", b: "lb" },
    { a: "lb", b: "api" },
    { a: "api", b: "orig" },
    { a: "api", b: "queue", dash: true },
    { a: "api", b: "db" },
    { a: "queue", b: "transcode" },
    { a: "orig", b: "transcode", dash: true, via: [[14, -3], [14, 11]] },
    { a: "transcode", b: "hls", via: [[20, 11], [20, -3]] },
    { a: "hls", b: "cdn", via: [[17, -6], [0, -6]] },
    { a: "transcode", b: "db" },
  ],
  metricsSpec: [],
  learn: [
    "Decouple heavy asynchronous video uploads and transcoding from ultra-hot global playback (~50M DAU, 100:1+ read-heavy)",
    "Accept multi-gigabyte raw videos with resumable presigned uploads and encode chunks in parallel using a DAG (Directed Acyclic Graph) worker fleet",
    "Package videos into 4-second HLS (HTTP Live Streaming) segments across multiple resolutions so players switch smoothly via ABR (Adaptive Bitrate)",
    "Serve 95%+ of video bytes from a global CDN (Content Delivery Network) with Origin Shield to survive viral spikes without melting origin storage",
    "Balance HLS vs DASH, chunk length, on-demand transcoding, cold storage tiering, and senior interview follow-up questions",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a video streaming platform does for everyday viewers",
      scene: {
        kind: "vid-intro",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "What Is It?",
        moments: [
          {
            label: "1 · The Pain",
            html: true,
            text:
              rpPill("Problem first · End-user view", "bad") +
              rpFlow("Download whole 2 GB raw video", "Stuck loading · Endless spinning wheel", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Waiting for a <b>delivery truck to unload an entire 10-course banquet onto your porch</b> before you are allowed to take your very first bite!",
              ) +
              rpCard(
                "what",
                "Why raw video files feel painfully slow",
                "A single 10-minute high-definition phone recording can be over a gigabyte. If your phone had to download the whole file before pressing play — or if one drop in signal froze the entire movie — watching videos on the go would be unbearable. Press <b>Next</b> to see how streaming fixes it!",
              ),
          },
          {
            label: "2 · Pick Video",
            html: true,
            text:
              rpPill("User action · One tap", "info") +
              rpFlow("Tap thumbnail on phone", "First tiny clip arrives in under 1 second", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sitting at a <b>conveyor-belt sushi bar</b>: instead of waiting for every plate in the kitchen, the very first bite reaches you in seconds while the rest keeps coming!",
              ) +
              rpCard(
                "what",
                "What happens the moment you tap play",
                "Instead of sending one giant movie file, the app fetches just the <b>first few seconds</b> of video right away. Playback starts almost instantly while the next short pieces quietly load a few seconds ahead.",
              ),
          },
          {
            label: "3 · Auto Quality",
            html: true,
            text:
              rpPill("Smart adjustment · Zero pauses", "warn") +
              rpFlow("Wi-Fi → Subway tunnel (weak signal)", "Player steps 1080p → 480p automatically", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>car with automatic transmission</b> shifting gears smoothly when you hit a steep hill — you never stall or have to pull over and restart!",
              ) +
              rpCard(
                "what",
                "How the player adapts to your signal",
                "Every video is prepared in several clarity levels — crisp high definition for fast Wi-Fi and lighter versions for weak train or elevator signal. When your bars drop, the player quietly switches to a lighter piece for the next few seconds instead of freezing.",
              ),
          },
          {
            label: "4 · Smooth Play",
            html: true,
            text:
              rpPill("End payoff · Instant, global playback", "ok") +
              rpFlow("Signal recovers → crisp 1080p returns", "Zero buffering · Works on every screen", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Turning on a <b>kitchen faucet anywhere in the city</b>: water flows immediately from a neighborhood pipe instead of waiting for a tanker truck from another country!",
              ) +
              rpCard(
                "what",
                "Why billions watch smoothly every day",
                "Whether you are on a smart TV in Tokyo or a budget phone on a bus in Mumbai, the video starts fast, skips cleanly when you scrub ahead, and rarely stalls. Real apps like <b>YouTube</b>, <b>Netflix</b>, <b>Twitch</b>, and <b>Vimeo</b> all work this exact way.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see how everyday video streaming avoids endless loading wheels before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two separate engines power YouTube: Transcode Pipeline vs Adaptive Streaming",
      scene: {
        kind: "vid-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Transcode Pipeline (Upload)",
            html: true,
            text:
              rpPill("Heavy async write path · ~6 uploads/s", "info") +
              rpFlow("Raw 2 GB upload → Split → Encode 360p–4K", "Ready HLS chunks + thumbnails in minutes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant prep kitchen behind swinging doors</b>: a farmer drops off a giant crate of raw ingredients once, and a team of chefs washes, chops, and plates five different portion sizes in parallel!",
              ) +
              rpCard(
                "what",
                "What the Transcode Pipeline (Upload) does",
                "Creators upload giant raw files (<code>.mov</code>, <code>.mp4</code>, up to several <b>GB (gigabytes)</b>) via a resumable <b>API (Application Programming Interface)</b> flow directly into object storage. A background <b>DAG (Directed Acyclic Graph)</b> workflow splits the video into short clips, encodes multiple resolutions (360p, 480p, 720p, 1080p, 4K) in parallel, extracts audio, and generates preview thumbnails.",
              ) +
              rpCard(
                "why",
                "Why uploads must be asynchronous",
                "Encoding a 1-hour 4K video takes heavy compute — no browser can sit waiting on an <b>HTTP (Hypertext Transfer Protocol)</b> request for 15 minutes. Decoupling upload from processing lets creators close their laptop while workers finish safely in the background.",
              ),
          },
          {
            label: "2 · Adaptive Streaming (Watch)",
            html: true,
            text:
              rpPill("Ultra-hot read path · 100:1+ read-heavy", "warn") +
              rpFlow("Fetch .m3u8 manifest → Pull 4 s chunks from CDN", "ABR switches quality · < 2 s startup", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>chain of neighborhood corner stores</b> stocking pre-packed snack cups from the central kitchen — millions of people grab a cup in 30 seconds without ever lining up at the factory!",
              ) +
              rpCard(
                "what",
                "What Adaptive Streaming (Watch) does",
                "Viewers never touch the transcode pipeline. Their player downloads a tiny <b>HLS (HTTP Live Streaming)</b> playlist (<code>.m3u8</code>) listing every resolution and 4-second segment, then pulls chunks from the nearest <b>CDN (Content Delivery Network)</b> edge server. Using <b>ABR (Adaptive Bitrate)</b> logic, the player picks the highest quality the current bandwidth can sustain without stalling.",
              ) +
              rpCard(
                "good",
                "Why separating Write and Read scales to billions",
                "Uploads are compute-heavy and rare (~6/s), while watches are bandwidth-heavy and massive (millions of concurrent streams). Splitting them lets us scale transcode workers independently from global <b>CDN (Content Delivery Network)</b> edge caches.",
              ),
          },
        ],
      },
      text: ["Compare the heavy Upload Transcode Pipeline with the ultra-hot Adaptive Streaming Watch path."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size users, storage, bandwidth, and chunk math before drawing boxes",
      scene: {
        kind: "vid-sizing",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scope & Sizing",
        moments: [
          {
            label: "1 · Scope",
            html: true,
            text:
              rpPill("Clarify before drawing", "info") +
              rpFlow("In scope: Upload + Transcode + Adaptive Watch", "SLA: < 2 s start · Zero stalls · 99.99% up", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing on <b>whether you are building a movie theater or a full shopping mall</b> before pouring concrete — clear scope keeps the interview focused on the hardest video problems!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> resumable video upload, multi-resolution transcoding, fast adaptive playback on mobile and web, and basic video metadata (title, duration, status).<br/><b>Out of scope for MVP (Minimum Viable Product):</b> comments, recommendation feeds, ad auctions, and live chat.<br/><b>Non-functional SLA (Service Level Agreement):</b> video start under <b>2 seconds</b>, metadata <b>API (Application Programming Interface)</b> under <b>100 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, and <b>99.99%</b> playback availability.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Calling out video ingestion and delivery as the core bottleneck shows you will not waste 20 minutes designing a comments table.",
              ),
          },
          {
            label: "2 · 50M DAU",
            html: true,
            text:
              rpPill("Traffic math · Extreme read-heavy", "warn") +
              rpFlow("50M DAU × 5 views/day → ~3K–10K QPS", "500K uploads/day → ~6 uploads/s", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>concert stadium</b> where one band walks onstage to perform while 50,000 fans watch — almost all the traffic flows outward to viewers!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope QPS (Queries Per Second)",
                "Assume <b>50M DAU (Daily Active Users)</b> watching an average of 5 videos/day:<br/>• <b>Daily views:</b> 250 million views/day ÷ 86,400 s ≈ <b>~3,000 watch starts/s</b> average, and <b>~10,000 QPS (Queries Per Second)</b> at peak.<br/>• <b>Daily uploads:</b> ~1% of users upload → <b>500,000 uploads/day</b> ÷ 86,400 s ≈ <b>~6 uploads/s</b> (~15/s peak).<br/>• <b>Read-to-write ratio:</b> over <b>500:1</b> at the view level (and thousands-to-one in bytes!).",
              ) +
              rpCard(
                "good",
                "What this number decides",
                "Metadata lookups need a fast cached <b>DB (Database)</b>, while playback bytes must be offloaded to edge servers rather than hitting our origin.",
              ),
          },
          {
            label: "3 · Storage / Day",
            html: true,
            text:
              rpPill("Petabyte-scale object storage", "info") +
              rpFlow("500K uploads × 500 MB raw = 250 TB/day", "+ 360p–4K renditions ≈ 500 TB/day (~180 PB/yr)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Filing <b>half a million new photo albums every single day</b> — you cannot stuff them in a desk drawer; you need an infinitely expandable warehouse with barcode labels!",
              ) +
              rpCard(
                "what",
                "How daily uploads grow into petabytes",
                "• <b>Raw uploads:</b> 500,000 videos/day × 500 <b>MB (megabytes)</b> average = <b>250 TB (terabytes)/day</b>.<br/>• <b>Transcoded renditions:</b> storing 360p, 480p, 720p, 1080p, and 4K adds roughly another ~1×–2× (thanks to modern compression), bringing total new storage to <b>~500 TB (terabytes)/day</b>.<br/>• <b>Yearly total:</b> 500 TB × 365 ≈ <b>~180 PB (petabytes)/year</b>!",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "Never store video blobs inside a relational <b>DB (Database)</b>! Put binary files in distributed <b>Blob / Object Storage</b> (like Amazon S3 or <b>GCS (Google Cloud Storage)</b>) and store only tiny <b>JSON (JavaScript Object Notation)</b> / text pointers in the metadata DB.",
              ),
          },
          {
            label: "4 · CDN Bandwidth",
            html: true,
            text:
              rpPill("Bandwidth bottleneck · Why CDN is mandatory", "bad") +
              rpFlow("250M views/day × ~200 MB avg", "≈ 50 PB/day egress (~5–10 Tbps peak!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to serve <b>every cup of coffee in the country from one café in Seattle</b> — the highway out of town would jam solid in five minutes unless you open local shops in every city!",
              ) +
              rpCard(
                "what",
                "Why origin servers cannot stream directly to viewers",
                "At an illustrative 5 minutes average watch time and ~5 <b>Mbps (megabits per second)</b> average bitrate (~200 <b>MB (megabytes)</b> per view), 250M daily views push <b>~50 PB (petabytes)/day</b> of video bytes — peaking around <b>5–10 Tbps (terabits per second)</b>.<br/>Streaming that directly from one central data center would saturate network links, cost a fortune in cloud egress, and add 200+ <b>ms (milliseconds)</b> of cross-ocean latency.",
              ) +
              rpCard(
                "good",
                "The architectural unlock",
                "A global <b>CDN (Content Delivery Network)</b> caches hot video chunks at edge locations inside every city and <b>ISP (Internet Service Provider)</b>, absorbing <b>95%+ of playback bandwidth</b> close to the viewer.",
              ),
          },
          {
            label: "5 · Chunk Math",
            html: true,
            text:
              rpPill("HLS segment math · 4-second slices", "ok") +
              rpFlow("10-min video ÷ 4 s = 150 chunks", "× 5 resolutions = 750 tiny HTTP files", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Chopping a <b>giant loaf of bread into neat 4-second slices</b> so every guest can grab one slice at a time — and switch from thick to thin slices mid-meal without throwing the loaf away!",
              ) +
              rpCard(
                "what",
                "How HLS (HTTP Live Streaming) slices a video",
                "A 10-minute (600-second) video cut into <b>4-second segments</b> produces <b>150 small chunks</b> per resolution (each ~0.5–3 <b>MB (megabytes)</b>). Across 5 quality tiers (360p, 480p, 720p, 1080p, 4K), that is <b>750 static files</b> plus a tiny <code>master.m3u8</code> manifest.<br/>Because every chunk is a plain, immutable <b>HTTP (Hypertext Transfer Protocol)</b> object, standard <b>CDN (Content Delivery Network)</b> caches store and serve them effortlessly.",
              ) +
              rpCard(
                "good",
                "Instant scrubbing & switching",
                "Want to jump to minute 7:20? The player simply looks up chunk #110 in the manifest and fetches that 1.5 <b>MB (megabytes)</b> file in under 50 <b>ms (milliseconds)</b>!",
              ),
          },
          {
            label: "6 · Cost & Tiering",
            html: true,
            text:
              rpPill("Pareto 80/20 economics · Save millions", "ok") +
              rpFlow("Top 5% hot videos → CDN Edge", "Long-tail 95% → Cold Object Storage", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bookstore displaying bestsellers in the front window</b> while moving 10-year-old out-of-print editions to an inexpensive warehouse across town!",
              ) +
              rpCard(
                "what",
                "How to keep 180 PB (petabytes)/year affordable",
                "Video views are heavily skewed: roughly <b>5% of videos drive 80%+ of all views</b>, while millions of old uploads get watched once a year.<br/>• <b>Hot tier:</b> keep viral and recent videos cached on <b>CDN (Content Delivery Network)</b> edge SSDs.<br/>• <b>Cold tier:</b> automatically move unwatched videos after 30–90 days to cold archival storage (5×–10× cheaper per <b>TB (terabytes)</b>) and skip pre-encoding expensive 4K renditions until a video actually gains views!",
              ) +
              rpCard(
                "why",
                "Huge senior interview signal",
                "Mentioning storage tiering and lazy transcoding proves you design for real cloud bills, not just whiteboard boxes.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 50M DAU sizing math to HLS chunks & CDN delivery",
        subtitle: "How read-heavy traffic, petabyte storage, and 4-second chunks lock in the design",
        chain: [
          "50M DAU (~10K peak QPS)",
          "500 TB/day (~180 PB/yr)",
          "50 PB/day CDN Egress",
          "4 s HLS Chunks (5 Tiers)",
          "Hot Edge + Cold Archive",
        ],
        items: [
          {
            badge: "Traffic",
            label: "50M DAU (Daily Active Users) · 500:1+ read-heavy",
            detail: "250M daily views (~10K peak QPS) vs ~6 uploads/s dictates separate upload and playback architectures.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "~500 TB (terabytes)/day (~180 PB/yr)",
            detail: "Binary video files belong in distributed Object Storage, with only lightweight metadata in the DB.",
            tone: "info",
          },
          {
            badge: "Egress",
            label: "~50 PB (petabytes)/day via CDN",
            detail: "Global CDN edge caches absorb 95%+ of video bytes so origin servers never saturate.",
            tone: "ok",
          },
          {
            badge: "Chunks",
            label: "4-second HLS segments + tiering",
            detail: "Immutable HTTP chunks enable instant scrubbing, ABR quality switches, and hot/cold storage cost savings.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 50M DAU, 500 TB/day storage, 50 PB/day CDN egress, 4-second HLS chunks, and cost tiering."],
      learned: 2,
    }),

    base({
      short: "System Diagram",
      tag: "TECHNIQUE",
      title: "Live system map: why every component exists & what breaks without it",
      sectionLabel: "System Diagram",
      promoteFocus: true,
      autoPlay: true,
      zoom: 0.78,
      show: ["users", "cdn", "lb", "api", "orig", "queue", "transcode", "hls", "db"],
      flows: [
        { from: "users", to: "cdn", kind: "response", count: 3, speed: 0.6, label: "95% watch" },
        { from: "users", to: "lb", kind: "request", count: 2, speed: 0.5, label: "upload / meta" },
        { from: "lb", to: "api", kind: "request", count: 2, speed: 0.5 },
        { from: "api", to: "orig", kind: "heavy", count: 1, speed: 0.4, label: "raw blob" },
        { from: "api", to: "queue", kind: "health", count: 1, speed: 0.4, label: "job" },
        { from: "queue", to: "transcode", kind: "health", count: 1, speed: 0.42 },
        { from: "transcode", to: "hls", kind: "heavy", count: 2, speed: 0.45, label: "360p–4K" },
        { from: "hls", to: "cdn", kind: "lookup", count: 1, speed: 0.35, label: "5% miss" },
        { from: "api", to: "db", kind: "lookup", count: 1, speed: 0.48 },
      ],
      explains: "hls",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Video Streaming Architecture — Upload & Watch End to End",
          html: true,
          view: {
            explains: "hls",
            show: ["users", "cdn", "lb", "api", "orig", "queue", "transcode", "hls", "db"],
            flows: [
              { from: "users", to: "cdn", kind: "response", count: 3, speed: 0.6, label: "95% watch" },
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.5, label: "upload / meta" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.5 },
              { from: "api", to: "orig", kind: "heavy", count: 1, speed: 0.4, label: "raw blob" },
              { from: "api", to: "queue", kind: "health", count: 1, speed: 0.4, label: "job" },
              { from: "queue", to: "transcode", kind: "health", count: 1, speed: 0.42 },
              { from: "transcode", to: "hls", kind: "heavy", count: 2, speed: 0.45, label: "360p–4K" },
              { from: "hls", to: "cdn", kind: "lookup", count: 1, speed: 0.35, label: "5% miss" },
              { from: "api", to: "db", kind: "lookup", count: 1, speed: 0.48 },
            ],
            captions: {
              cdn: "95% hits · < 50 ms",
            },
          },
          text:
            rpPill("Live Blueprint · Upload + Global Playback", "info") +
            rpFlow("Upload: API → Raw Blob → Queue → Transcode → HLS", "Watch: Users ↔ CDN Edge (95% hits)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>global bakery network</b>: farmers drop flour at the receiving dock (<b>Original Blob</b>), order tickets (<b>Job Queue</b>) keep ovens (<b>Transcode Workers</b>) baking sliced loaves (<b>HLS Blob Store</b>), a ledger (<b>Metadata DB</b>) tracks every recipe, and local shops (<b>CDN Edge</b>) hand fresh slices to millions of customers!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each component one by one. For every box, you will see <b>why we added it</b> and <b>what drawback or problem</b> it brings.",
            ),
        },
        {
          id: "upload",
          label: "2 · Upload API",
          title: "Load Balancer, Upload API & Original Blob — Resumable Ingestion",
          html: true,
          view: {
            explains: "orig",
            show: ["users", "lb", "api", "orig"],
            flows: [
              { from: "users", to: "lb", kind: "request", count: 2, speed: 0.52, label: "init upload" },
              { from: "lb", to: "api", kind: "request", count: 2, speed: 0.52, label: "presigned URL" },
              { from: "api", to: "orig", kind: "heavy", count: 2, speed: 0.42, label: "chunked raw" },
            ],
            captions: {
              lb: "TLS + rate limit",
              orig: "raw multi-GB files",
            },
          },
          text:
            rpPill("Ingest Layer · Keep API Servers Free", "info") +
            rpFlow("API issues presigned URL", "Client uploads 5 MB chunks straight to Blob Store", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>warehouse receptionist handing a delivery driver a signed gate pass</b> so the truck drives straight to Loading Bay 4 instead of hauling 50 boxes through the front lobby!",
            ) +
            rpCard(
              "what",
              "Why we use Presigned URLs + Original Blob Storage",
              "If a 2 <b>GB (gigabytes)</b> video streamed through our stateless <b>API (Application Programming Interface)</b> servers, a few slow uploads would exhaust server memory and sockets. Instead, the Upload API authenticates the creator, returns a short-lived presigned upload link, and the client uploads 5 <b>MB (megabytes)</b> resumable chunks directly to <b>Original Blob Storage</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without resumable chunked uploads, a Wi-Fi hiccup at 94% forces the creator to restart a 2 <b>GB (gigabytes)</b> upload from scratch. Drawback: abandoned partial uploads waste storage unless you add an automatic 24-hour lifecycle cleanup rule.",
            ),
        },
        {
          id: "queue",
          label: "3 · Queue",
          title: "Job Queue — Decoupling Uploads From Heavy Encoding",
          html: true,
          view: {
            explains: "queue",
            show: ["api", "queue", "transcode"],
            flows: [
              { from: "api", to: "queue", kind: "health", count: 2, speed: 0.45, label: "video_id + DAG" },
              { from: "queue", to: "transcode", kind: "health", count: 2, speed: 0.45, label: "pull task" },
            ],
            captions: {
              queue: "buffers spikes · retries",
            },
          },
          text:
            rpPill("Async Buffer · Absorb Upload Spikes", "warn") +
            rpFlow("Upload finished → enqueue DAG job", "Workers pull tasks at their own pace", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>ticket rail in a busy diner</b>: waiters clip orders onto the rail and return to guests immediately, while cooks grab tickets as burners free up without losing a single order!",
            ) +
            rpCard(
              "what",
              "Why we put a Job Queue in front of transcoding",
              "Encoding takes minutes of intense <b>CPU (Central Processing Unit)</b>/<b>GPU (Graphics Processing Unit)</b> work, and upload traffic spikes wildly after big events. A durable <b>Job Queue</b> (like Kafka or <b>SQS (Simple Queue Service)</b>) buffers work, splits each video into independent <b>DAG (Directed Acyclic Graph)</b> sub-tasks, and automatically retries failed chunks if a worker crashes.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Introduces <b>processing lag</b> (videos are not playable the exact millisecond upload finishes) and requires <b>idempotent</b> workers plus a Dead-Letter Queue so a corrupted video file does not loop forever.",
            ),
        },
        {
          id: "transcode",
          label: "4 · Transcoder",
          title: "Transcode Workers — Parallel DAG Encoding Across Resolutions",
          html: true,
          view: {
            explains: "transcode",
            show: ["orig", "queue", "transcode", "hls"],
            flows: [
              { from: "orig", to: "transcode", kind: "heavy", count: 2, speed: 0.4, label: "read GOP split" },
              { from: "queue", to: "transcode", kind: "health", count: 1, speed: 0.42 },
              { from: "transcode", to: "hls", kind: "heavy", count: 2, speed: 0.45, label: "write 360p–4K" },
            ],
            captions: {
              transcode: "parallel CPU/GPU fleet",
            },
          },
          text:
            rpPill("Compute Layer · 20× Faster Encoding", "ok") +
            rpFlow("1-hour raw video → 900 GOP (Group of Pictures) chunks", "50 workers encode 360p–4K in ~3 minutes", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Splitting a <b>300-page book across 30 translators</b> working on 10 pages each at the same time — the whole book finishes in one afternoon instead of a month!",
            ) +
            rpCard(
              "what",
              "Why Transcode Workers run in parallel",
              "Encoding one 60-minute 4K video sequentially on a single machine can take over an hour. By splitting the raw file at keyframe boundaries and fanning chunks out across an autoscaling worker fleet, we produce <b>360p, 480p, 720p, 1080p, and 4K</b> renditions in just a few minutes.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Transcoding is the <b>highest compute cost</b> in the platform. Pre-encoding 4K for a video that gets only 3 views wastes money — which is why mature platforms use spot instances and lazy on-demand encoding for rarely watched tiers.",
            ),
        },
        {
          id: "hls",
          label: "5 · HLS Store",
          title: "HLS Blob Store — Immutable 4-Second Segments & Manifests",
          html: true,
          view: {
            explains: "hls",
            show: ["transcode", "hls", "cdn"],
            flows: [
              { from: "transcode", to: "hls", kind: "heavy", count: 2, speed: 0.45, label: "chunks + .m3u8" },
              { from: "hls", to: "cdn", kind: "lookup", count: 2, speed: 0.42, label: "origin fill" },
            ],
            captions: {
              hls: "immutable · cheap tiers",
            },
          },
          text:
            rpPill("Origin Storage · Petabyte Durability", "ok") +
            rpFlow("Encoded chunks + master.m3u8", "11-nines durability · Cacheable forever", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>climate-controlled master library vault</b> holding pristine, tamper-proof copies of every chapter so any neighborhood branch can restock whenever its shelf runs empty!",
            ) +
            rpCard(
              "what",
              "Why we store packaged HLS chunks separately",
              "The <b>HLS (HTTP Live Streaming)</b> Blob Store holds the final 4-second video segments and <code>.m3u8</code> playlists as immutable files. Because segments never change once written, they can carry long cache headers (<code>Cache-Control: max-age=31536000</code>) and transition smoothly into cheap cold storage as videos age.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Storing 5+ resolutions multiplies total <b>PB (petabytes)</b> on disk, and direct origin reads are still too slow and expensive for global viewers — so it must sit behind a <b>CDN (Content Delivery Network)</b> and Origin Shield.",
            ),
        },
        {
          id: "cdn",
          label: "6 · CDN",
          title: "CDN Edge — Serving 95%+ of Playback Within Milliseconds",
          html: true,
          view: {
            explains: "cdn",
            show: ["users", "cdn", "hls"],
            flows: [
              { from: "users", to: "cdn", kind: "response", count: 3, speed: 0.62, label: "95% hit · < 50 ms" },
              { from: "hls", to: "cdn", kind: "lookup", count: 1, speed: 0.36, label: "5% miss" },
            ],
            captions: {
              cdn: "200+ global edge PoPs (Points of Presence)",
            },
          },
          text:
            rpPill("Delivery Layer · Global Speed & Scale", "ok") +
            rpFlow("Viewer requests chunk_042.ts", "Nearest CDN edge replies in < 50 ms", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "Placing <b>vending machines stocked with top-selling drinks on every street corner</b> so nobody has to drive 500 miles to the bottling plant just for one soda!",
            ) +
            rpCard(
              "what",
              "Why a CDN (Content Delivery Network) is non-negotiable",
              "A <b>CDN (Content Delivery Network)</b> places edge servers inside cities and internet providers worldwide. Popular videos are cached at the edge after the first local view, cutting playback startup latency under <b>2 seconds</b>, keeping chunk fetches under <b>50 ms (milliseconds)</b>, and shielding our origin from <b>50 PB (petabytes)/day</b> of egress.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Without a CDN, origin storage becomes a massive bottleneck and <b>SPOF (Single Point of Failure)</b> during viral spikes. Drawback: CDN bandwidth is expensive at scale, and a cache miss storm on a brand-new viral drop requires an <b>Origin Shield</b> to coalesce fetches.",
            ),
        },
        {
          id: "db",
          label: "7 · Meta DB",
          title: "Metadata DB — Titles, Status, Manifest URLs & Permissions",
          html: true,
          view: {
            explains: "db",
            show: ["api", "transcode", "db"],
            flows: [
              { from: "api", to: "db", kind: "lookup", count: 2, speed: 0.5, label: "read metadata" },
              { from: "transcode", to: "db", kind: "health", count: 1, speed: 0.42, label: "mark READY" },
            ],
            captions: {
              db: "sharded by video_id",
            },
          },
          text:
            rpPill("State Layer · Lightweight & Fast", "info") +
            rpFlow("video_id → { title, status, manifest_url }", "JSON metadata < 100 ms p99", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>library card catalog</b>: each tiny index card tells you the book title, author, and exact shelf aisle — without ever trying to staple the whole 500-page book onto the card!",
            ) +
            rpCard(
              "what",
              "Why Metadata lives in its own DB (Database)",
              "The <b>Metadata DB (Database)</b> stores small structured records (video ID, creator ID, title, thumbnail URL, processing status <code>UPLOADING → PROCESSING → READY</code>, and the <b>HLS (HTTP Live Streaming)</b> manifest pointer) returned as lightweight <b>JSON (JavaScript Object Notation)</b>. Sharding by <code>video_id</code> with a read cache keeps metadata lookups under <b>100 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "High-frequency counters like <b>view counts and likes</b> should not hammer the primary metadata rows on every play — batch them asynchronously via a stream processor so viral videos never cause hot-row database lock contention.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Video Streaming system diagram",
        subtitle: "Every component from resumable upload to global CDN playback — why it exists and its trade-off",
        chain: [
          "Users (50M DAU)",
          "LB + Upload/Meta API",
          "Original Blob + Job Queue",
          "Parallel Transcode Workers",
          "HLS Blob Store + Meta DB",
          "Global CDN Edge (95% Hits)",
        ],
        items: [
          {
            badge: "Upload",
            label: "Presigned Chunked Upload → Original Blob",
            detail: "Streams multi-GB raw files directly to object storage with resume support so API servers stay lean.",
            tone: "info",
          },
          {
            badge: "Queue",
            label: "Job Queue + Parallel DAG Transcode Workers",
            detail: "Buffers spikes, splits raw videos into GOP chunks, and encodes 360p–4K concurrently in minutes.",
            tone: "warn",
          },
          {
            badge: "Origin",
            label: "HLS Blob Store + Sharded Metadata DB",
            detail: "Stores immutable 4-second video chunks in object storage and lightweight JSON pointers in the DB.",
            tone: "ok",
          },
          {
            badge: "Watch",
            label: "Global CDN Edge (95%+ Cache Hits)",
            detail: "Delivers HLS segments in < 50 ms close to viewers and absorbs 50 PB/day of playback bandwidth.",
            tone: "ok",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Trace a video end to end: from raw upload to smooth ABR playback",
      scene: {
        kind: "vid-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Presigned Upload",
            html: true,
            text:
              rpPill("Stage 1 · Resumable multipart upload", "info") +
              rpFlow("POST /uploads → Presigned URL", "Client sends 5 MB chunks straight to Blob Store", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Mailing a <b>1,000-piece puzzle in numbered 50-piece bags</b>: if bag #14 gets lost in the rain, you only resend bag #14 instead of starting all over!",
              ) +
              rpCard(
                "what",
                "How resumable uploads survive flaky Wi-Fi",
                "First, the client calls our <b>API (Application Programming Interface)</b> (<code>POST /uploads</code>) to create a <code>video_id</code> and receive a signed multipart upload link. Then the browser slices a 2 <b>GB (gigabytes)</b> file into <b>5 MB (megabytes)</b> parts and uploads them directly to <b>Original Blob Storage</b> with checksums. If the laptop lid closes at 68%, it resumes cleanly at part #273.",
              ) +
              rpCard(
                "good",
                "Zero API bottleneck",
                "API servers only handle tiny <b>JSON (JavaScript Object Notation)</b> control calls — never gigabytes of raw video bytes.",
              ),
          },
          {
            label: "2 · DAG Split",
            html: true,
            text:
              rpPill("Stage 2 · Directed Acyclic Graph orchestration", "warn") +
              rpFlow("Upload Complete Event → DAG Scheduler", "Split GOP chunks + Audio + Thumbnails + Safety", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>car assembly line blueprint</b>: chassis, seats, and paint all happen in parallel branches, and final assembly only runs once every prerequisite branch checks green!",
              ) +
              rpCard(
                "what",
                "How a DAG (Directed Acyclic Graph) breaks down processing",
                "When the last upload part finishes, object storage fires an event that kicks off a <b>DAG (Directed Acyclic Graph)</b> workflow:<br/>• <b>Inspect:</b> validate codec, duration, and resolution.<br/>• <b>Split:</b> cut the raw video at keyframe boundaries into short segments.<br/>• <b>Parallel branches:</b> extract audio, generate preview thumbnails, and run copyright/safety checks at the same time.",
              ) +
              rpCard(
                "why",
                "Why DAGs beat one giant script",
                "If thumbnail extraction fails, the orchestrator retries only that tiny node without throwing away 20 minutes of finished video encoding.",
              ),
          },
          {
            label: "3 · Parallel Transcode",
            html: true,
            text:
              rpPill("Stage 3 · Fan-out encoding fleet", "ok") +
              rpFlow("900 chunks × 5 resolutions (360p–4K)", "Stateless workers finish 1-hr video in ~3 min", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring <b>50 painters to paint 50 rooms of a hotel at the exact same time</b> — the whole building opens before dinner instead of next month!",
              ) +
              rpCard(
                "what",
                "Encoding multiple resolutions and codecs concurrently",
                "Each chunk task lands on the <b>Job Queue</b> and is picked up by stateless <b>Transcode Workers</b> running FFmpeg/hardware encoders. Workers compress each slice into an adaptive bitrate ladder (<b>360p, 480p, 720p, 1080p, 4K</b>) using efficient codecs like H.264/VP9/AV1, writing every finished segment to the <b>HLS (HTTP Live Streaming)</b> Blob Store.",
              ) +
              rpCard(
                "good",
                "Fast time-to-publish",
                "Creators can even watch the <b>360p</b> version go live within 60 seconds while heavier 1080p and 4K tiers finish in the background!",
              ),
          },
          {
            label: "4 · HLS Packaging",
            html: true,
            text:
              rpPill("Stage 4 · Manifest & publish", "info") +
              rpFlow("Write master.m3u8 + variant playlists", "Update Metadata DB status → READY", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing the <b>table of contents after all chapters are bound</b> and flipping the bookstore window sign from “Coming Soon” to “Open”!",
              ) +
              rpCard(
                "what",
                "Packaging chunks into HLS (HTTP Live Streaming)",
                "Once all encoded segments finish, the packager writes a tiny text file called <code>master.m3u8</code> listing every resolution's bitrate and sub-playlist (<code>720p.m3u8</code>, <code>1080p.m3u8</code>), where each sub-playlist lists the exact 4-second chunk URLs. Finally, it marks the row <code>READY</code> in the <b>Metadata DB (Database)</b> and notifies the creator.",
              ) +
              rpCard(
                "why",
                "Why manifests stay tiny and flexible",
                "Adding a new subtitle track or 4K tier later simply updates the manifest pointer without touching existing video chunks.",
              ),
          },
          {
            label: "5 · CDN Edge Watch",
            html: true,
            text:
              rpPill("Stage 5 · Global edge playback", "ok") +
              rpFlow("Fetch metadata → master.m3u8 → CDN edge", "95%+ chunks served < 50 ms locally", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking up a <b>movie rental from a kiosk down the block</b> instead of flying to Hollywood — the first scene starts playing before you even finish sitting down!",
              ) +
              rpCard(
                "what",
                "How the watch path stays blazing fast",
                "When a viewer taps a video, the app fetches lightweight <b>JSON (JavaScript Object Notation)</b> metadata from our cached <b>API (Application Programming Interface)</b> (< 100 <b>ms (milliseconds)</b>), downloads <code>master.m3u8</code>, and requests 4-second chunks from the nearest <b>CDN (Content Delivery Network)</b> edge server. On a cache hit (~95%), bytes stream straight from local edge SSDs; only ~5% cold misses pull from origin through an <b>Origin Shield</b>.",
              ) +
              rpCard(
                "good",
                "Built-in global scale",
                "Because every chunk is a static <b>HTTP (Hypertext Transfer Protocol)</b> GET request, the <b>CDN (Content Delivery Network)</b> scales effortlessly to millions of concurrent viewers.",
              ),
          },
          {
            label: "6 · ABR Switching",
            html: true,
            text:
              rpPill("Stage 6 · Zero-buffering client intelligence", "ok") +
              rpFlow("Measure throughput + buffer every 4 s", "ABR steps 1080p ↔ 480p seamlessly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smart cruise control adjusting speed smoothly for traffic</b> — you stay in motion the entire trip instead of slamming on the brakes at every corner!",
              ) +
              rpCard(
                "what",
                "How ABR (Adaptive Bitrate) eliminates the buffering wheel",
                "The player maintains a small rolling buffer (e.g., 15–30 seconds ahead) and measures how fast each 4-second chunk arrives. If download speed drops on a subway train, <b>ABR (Adaptive Bitrate)</b> requests the very next chunk from the <code>480p.m3u8</code> playlist instead of <code>1080p.m3u8</code>. Because all resolutions are aligned on the exact same 4-second keyframe boundaries, the switch is invisible!",
              ) +
              rpCard(
                "good",
                "Client-driven simplicity",
                "Our servers stay 100% stateless — every viewer's device independently picks the best quality for its own screen and network.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end video lifecycle: upload, DAG transcode, HLS, CDN & ABR",
        subtitle: "How six clean stages turn a raw 2 GB phone file into instant global streaming",
        chain: [
          "Resumable Presigned Upload",
          "DAG Split & Safety",
          "Parallel 360p–4K Transcode",
          "HLS .m3u8 Packaging",
          "CDN Edge Delivery (95%)",
          "Client ABR Quality Switch",
        ],
        items: [
          {
            badge: "Ingest",
            label: "Presigned 5 MB Chunked Uploads",
            detail: "Bypasses API servers and resumes seamlessly after Wi-Fi drops.",
            tone: "info",
          },
          {
            badge: "DAG",
            label: "Split + Parallel Transcode Fleet",
            detail: "Encodes keyframe-aligned segments across 360p–4K concurrently, cutting 1-hour renders to ~3 minutes.",
            tone: "warn",
          },
          {
            badge: "HLS",
            label: "Immutable 4-Second Segments + Manifest",
            detail: "Plain HTTP files cached aggressively at CDN edges; DB updated to READY once packaged.",
            tone: "ok",
          },
          {
            badge: "ABR",
            label: "CDN Edge + Client Adaptive Bitrate",
            detail: "Serves 95%+ of traffic in < 50 ms while clients smoothly adjust resolution to prevent buffering.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to trace a video from resumable upload and DAG transcoding to HLS packaging, CDN delivery, and ABR switching."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four critical video architecture trade-offs interviewers always probe",
      scene: {
        kind: "vid-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · HLS vs DASH",
            html: true,
            text:
              rpPill("Streaming protocol · Use CMAF for both", "info") +
              rpFlow("HLS (Apple + Web) vs DASH (Open/Android)", "CMAF single chunks + dual manifests", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing <b>one set of photo pages</b> and slipping them into two different binders — one labeled for iPhone users and one for Android/TV users — instead of printing every photo twice!",
              ) +
              rpCard(
                "what",
                "Comparing HLS (HTTP Live Streaming) and MPEG-DASH",
                "• <b>HLS (HTTP Live Streaming):</b> created by Apple, uses <code>.m3u8</code> playlists, supported natively on every iPhone, Safari, and modern web player.<br/>• <b>MPEG-DASH (Dynamic Adaptive Streaming over HTTP):</b> open international standard using <code>.mpd</code> XML manifests, popular on Android, smart TVs, and web.<br/>• <b>Best practice — CMAF (Common Media Application Format):</b> encode one single set of <code>.m4s</code> video chunks and publish tiny <code>.m3u8</code> + <code>.mpd</code> manifests pointing to the exact same files — cutting storage and <b>CDN (Content Delivery Network)</b> cache waste in half!",
              ) +
              rpCard(
                "good",
                "Why interviewers love CMAF",
                "Shows you understand how to avoid doubling your 180 <b>PB (petabytes)</b> storage bill just to support both iOS and Android.",
              ),
          },
          {
            label: "2/4 · Chunk Size",
            html: true,
            text:
              rpPill("Segment duration · Latency vs compression", "warn") +
              rpFlow("2 s chunks (fast switch, more overhead)", "4–6 s chunks (VOD — Video on Demand — sweet spot)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying <b>snack-size bags vs family-size bags of chips</b>: tiny bags let you switch flavors every minute, but you pay extra for all the extra plastic wrappers!",
              ) +
              rpCard(
                "what",
                "Why 4 to 6 seconds is the standard chunk size",
                "• <b>Too short (1–2 s):</b> ultra-fast startup and quick <b>ABR (Adaptive Bitrate)</b> reaction, but requires frequent keyframes (worse compression, ~15–20% larger files) and 3× more <b>HTTP (Hypertext Transfer Protocol)</b> requests.<br/>• <b>Too long (10–15 s):</b> great compression, but slow startup and sluggish quality drops when signal fades.<br/>• <b>Sweet spot:</b> <b>4–6 seconds</b> for on-demand video (and 1–2 s or partial chunks for low-latency live streams).",
              ) +
              rpCard(
                "why",
                "Clear engineering trade-off",
                "You balance startup speed and bitrate agility against compression ratio and <b>CDN (Content Delivery Network)</b> request volume.",
              ),
          },
          {
            label: "3/4 · Pre- vs On-Demand",
            html: true,
            text:
              rpPill("Compute & storage optimization", "ok") +
              rpFlow("Pre-encode 360p/720p on upload", "Lazy-encode 4K / AV1 only when video gets views", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>book publisher printing 500 paperbacks on day one</b> and only ordering a deluxe leather-bound collector's edition once the book hits the bestseller list!",
              ) +
              rpCard(
                "what",
                "Saving millions in CPU and PB (petabytes) with hybrid transcoding",
                "Most uploaded videos get fewer than 100 views. Pre-transcoding every upload into 8 resolutions × 3 codecs (H.264, VP9, AV1) burns enormous compute and disk.<br/>• <b>Eager (on upload):</b> immediately encode lightweight baseline tiers (e.g., 360p and 720p H.264) so every upload plays fast.<br/>• <b>Lazy (on demand):</b> trigger expensive 4K and AV1 encoding only after a video crosses a view threshold (e.g., 1,000 views).",
              ) +
              rpCard(
                "good",
                "Massive cost win",
                "Cuts transcoding compute bills by 60%+ with zero noticeable impact for popular creators.",
              ),
          },
          {
            label: "4/4 · Origin Shield",
            html: true,
            text:
              rpPill("Viral spike protection · Cache stampede fix", "bad") +
              rpFlow("50 CDN edges miss same viral chunk", "Origin Shield coalesces 50 → 1 origin fetch", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>regional distribution hub</b> taking one big delivery from the factory and supplying 50 local stores, instead of 50 store managers all driving their vans into the factory gate at the same second!",
              ) +
              rpCard(
                "what",
                "How Origin Shield stops viral cache-miss storms",
                "When a mega-star drops a new music video, 1 million fans hit 200 global <b>CDN (Content Delivery Network)</b> edge locations at the exact same second. Before the edge caches fill, all 200 edges suffer a cache miss and hammer our <b>HLS (HTTP Live Streaming)</b> origin storage simultaneously.<br/>Placing a mid-tier <b>Origin Shield</b> cache in front of origin collapses concurrent requests for the same chunk into <b>one single origin fetch</b> (request coalescing) and fans the response back out.",
              ) +
              rpCard(
                "good",
                "Bonus tip: pre-warming",
                "For scheduled premieres from top creators, push the first 60 seconds of chunks to major <b>CDN (Content Delivery Network)</b> edges 5 minutes before launch!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key trade-offs: CMAF, chunk length, lazy encoding & Origin Shield",
        subtitle: "Four high-leverage decisions that separate a junior diagram from a senior video design",
        chain: [
          "CMAF (HLS + DASH)",
          "4–6 s VOD Chunks",
          "Hybrid Lazy 4K Encode",
          "Origin Shield + Pre-Warm",
        ],
        items: [
          {
            badge: "Format",
            label: "CMAF chunks for both HLS & DASH",
            detail: "Store one set of encoded chunks with dual manifests to cut storage and CDN cache duplication in half.",
            tone: "info",
          },
          {
            badge: "Chunks",
            label: "4–6 second segment sweet spot",
            detail: "Balances fast startup and ABR switching against compression efficiency and HTTP request overhead.",
            tone: "warn",
          },
          {
            badge: "Cost",
            label: "Eager 360p/720p + Lazy 4K/AV1",
            detail: "Avoids burning CPU and PB (petabytes) on heavy codecs until a video actually earns views.",
            tone: "ok",
          },
          {
            badge: "Scale",
            label: "Origin Shield + Premiere Pre-Warming",
            detail: "Coalesces viral cache misses across 200+ CDN edges into a single origin read.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare HLS vs DASH, chunk length, eager vs lazy transcoding, and Origin Shield one trade-off at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right streaming setup for 4 real-world video workloads",
      scene: {
        kind: "vid-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Viral Global Hit",
            html: true,
            text:
              rpPill("Best fit: Pre-warmed Multi-CDN + Origin Shield", "ok") +
              rpFlow("10M fans click premiere at once", "Pre-warmed CDN edges + Origin Shield + 4K AV1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stocking <b>every neighborhood bookstore the night before a blockbuster novel releases</b> so opening-morning lines move smoothly without calling the printing press!",
              ) +
              rpCard(
                "what",
                "Handling a massive global video premiere",
                "When millions watch the same video simultaneously, pre-encode every resolution (including 4K and high-efficiency AV1 to slash egress bills), pre-warm the first minute of <b>HLS (HTTP Live Streaming)</b> chunks across a <b>multi-CDN (Content Delivery Network)</b> setup, and guard origin with an <b>Origin Shield</b>. Log view counts asynchronously to a stream queue so the <b>Metadata DB (Database)</b> never hot-locks.",
              ) +
              rpCard(
                "bad",
                "Avoid this trap",
                "Never rely on a single CDN provider or synchronous database view-count increments during a viral premiere — either one can trigger a cascading outage.",
              ),
          },
          {
            label: "Mobile Commuter",
            html: true,
            text:
              rpPill("Best fit: Fast ABR + 2–4 s Chunks + Low Rungs", "info") +
              rpFlow("5G → Elevator tunnel → 4G", "ABR drops to 360p + 20 s client buffer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Carrying a <b>water bottle while hiking between fountains</b> — even when you cross a dry stretch for 20 seconds, you never go thirsty!",
              ) +
              rpCard(
                "what",
                "Keeping playback smooth on unstable cellular networks",
                "Commuters constantly bounce between fast 5G and dead zones. Use shorter <b>2–4 second HLS (HTTP Live Streaming) chunks</b>, include lightweight 240p/360p rungs in the <b>ABR (Adaptive Bitrate)</b> ladder, and let the mobile player buffer 15–30 seconds ahead while signal is strong so brief tunnel dropouts go completely unnoticed.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "Once the user reconnects to stable Wi-Fi, <b>ABR (Adaptive Bitrate)</b> ramps right back up to 1080p on the next chunk boundary.",
              ),
          },
          {
            label: "Long-Tail Archive",
            html: true,
            text:
              rpPill("Best fit: Lazy Transcode + Cold Object Tier", "warn") +
              rpFlow("Old video watched 2×/year", "Baseline 720p in Cold Storage · 80% cheaper", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Storing <b>winter coats in vacuum-sealed attic bins</b> all summer instead of paying for prime front-hall closet space!",
              ) +
              rpCard(
                "what",
                "Controlling petabyte costs for millions of quiet videos",
                "95% of uploaded videos are watched rarely after their first week. Keep only baseline 360p/720p renditions, skip expensive AV1/4K encoding unless views climb, and apply automated lifecycle rules to move old chunks to cold object storage (slashing storage cost per <b>TB (terabytes)</b> by 5×–10×) while keeping <b>Metadata DB (Database)</b> entries searchable.",
              ) +
              rpCard(
                "good",
                "Best of both worlds",
                "If an old video suddenly goes viral 3 years later, the first view pulls it back into <b>CDN (Content Delivery Network)</b> edge caches and triggers async 4K transcoding!",
              ),
          },
          {
            label: "Live Event Stream",
            html: true,
            text:
              rpPill("Best fit: RTMP/WebRTC Ingest + LL-HLS Fan-Out", "info") +
              rpFlow("Creator live camera → Real-time encoder", "Sliding-window 1–2 s LL-HLS via CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live radio broadcast</b> instead of a pressed vinyl record — every second of audio goes straight from the microphone through relay towers to listeners just a few heartbeats behind!",
              ) +
              rpCard(
                "what",
                "How live streaming adapts the VOD architecture",
                "Unlike pre-recorded uploads, you cannot wait for the whole video to finish before splitting it. Creators stream continuously over <b>RTMP (Real-Time Messaging Protocol)</b> / <b>WebRTC (Web Real-Time Communication)</b> into a regional ingest server that encodes 1–2 second <b>LL-HLS (Low-Latency HTTP Live Streaming)</b> chunks in real time, continuously appending new segments to a sliding-window <code>.m3u8</code> manifest fanned out through the <b>CDN (Content Delivery Network)</b>.",
              ) +
              rpCard(
                "why",
                "Shared foundation",
                "Even live streams reuse the same <b>CDN (Content Delivery Network)</b> edge + <b>ABR (Adaptive Bitrate)</b> delivery engine — and save chunks to object storage so the replay is ready instantly when the stream ends!",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how CDN pre-warming, ABR chunking, cold tiering, and live ingest adapt the core design."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "vid-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("50M DAU · 500 TB/day · 50 PB/day CDN", "Presigned Upload + DAG Transcode + HLS/ABR + CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Summarizing a global movie studio in four steps</b>: drop raw film straight into a vault (presigned upload), chop and format in parallel (DAG transcode), pack 4-second slices (HLS), and stock every neighborhood theater (CDN + ABR)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A video platform like YouTube is massively read-heavy — around 50M <b>DAU (Daily Active Users)</b>, ~500 <b>TB (terabytes)</b>/day of new storage, and ~50 <b>PB (petabytes)</b>/day of playback egress — so I split it into two independent paths. On upload, clients get a presigned link from our <b>API (Application Programming Interface)</b> and stream resumable 5 <b>MB (megabytes)</b> chunks straight into object storage. A <b>DAG (Directed Acyclic Graph)</b> workflow splits the video and fans out parallel transcoding across 360p–4K, packaging immutable 4-second <b>HLS (HTTP Live Streaming)</b> segments and updating our sharded <b>Metadata DB (Database)</b> to READY. On playback, clients pull chunks from a global <b>CDN (Content Delivery Network)</b> edge (< 50 <b>ms (milliseconds)</b>) and use <b>ABR (Adaptive Bitrate)</b> to adjust quality smoothly with zero buffering.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Cleanly separates write compute from read bandwidth, grounds every box in real scale numbers, and hits all four core video concepts in 30 seconds.",
              ),
          },
          {
            label: "Q1 · Zero Buffering",
            html: true,
            text:
              rpPill("Follow-up 1 · Smooth adaptive playback", "ok") +
              rpFlow("4 s HLS chunks + 360p–4K ladder", "Client ABR + 15–30 s buffer + CDN edge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automatic transmission plus a small fuel reserve</b>: the car shifts gears the instant a hill appears, and the reserve tank keeps you rolling through brief dead zones!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Zero buffering comes from three layers working together. First, we slice every video into keyframe-aligned 4-second <b>HLS (HTTP Live Streaming)</b> chunks across multiple bitrates (360p to 4K) so switching quality mid-video is seamless. Second, the player uses <b>ABR (Adaptive Bitrate)</b> to measure download throughput after every chunk and step down quality whenever signal weakens — while keeping a 15–30 second client buffer ahead. Third, serving 95%+ of chunks from nearby <b>CDN (Content Delivery Network)</b> edges keeps round trips under 50 <b>ms (milliseconds)</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “we just stream the MP4 file faster from a bigger server” — without chunking and <b>ABR (Adaptive Bitrate)</b>, mobile users on fluctuating networks will still freeze.",
              ),
          },
          {
            label: "Q2 · Upload Crash",
            html: true,
            text:
              rpPill("Follow-up 2 · Resumable multipart upload", "info") +
              rpFlow("Wi-Fi drops at 68% of 2 GB upload", "Resume from last acked 5 MB chunk + checksum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Bookmarking your exact page in a book</b> before closing it — when you come back tomorrow, you continue from page 273 instead of reading chapter 1 all over again!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Never upload a 2 <b>GB (gigabytes)</b> video in one giant <b>HTTP (Hypertext Transfer Protocol)</b> request. Our upload <b>API (Application Programming Interface)</b> initiates a multipart upload session and returns presigned URLs so the client uploads numbered 5 <b>MB (megabytes)</b> chunks directly to object storage with per-part checksums. The client tracks completed part numbers (or asks the server which parts arrived), so if Wi-Fi drops at 68%, it resumes right at part 273. We also run a 24-hour lifecycle rule to garbage-collect abandoned partial uploads.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning checksum verification and cleanup of abandoned multipart uploads shows real production experience.",
              ),
          },
          {
            label: "Q3 · Viral Video",
            html: true,
            text:
              rpPill("Follow-up 3 · Surviving 10M concurrent viewers", "warn") +
              rpFlow("200 CDN edges miss at once", "Origin Shield coalescing + Multi-CDN + Async views", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>regional supply hub in front of the factory</b> while a separate tally clerk counts tickets in the background — the front doors never jam no matter how big the crowd gets!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Two things can melt during a viral drop: origin storage and the metadata database. For video bytes, I put an <b>Origin Shield</b> in front of object storage so simultaneous cache misses from 200 global <b>CDN (Content Delivery Network)</b> edges coalesce into a single origin read, use multi-CDN routing to avoid a single-provider <b>SPOF (Single Point of Failure)</b>, and pre-warm edges for scheduled premieres. For metadata, I cache hot <b>JSON (JavaScript Object Notation)</b> responses in Redis and push view-count increments asynchronously to a queue so viral videos never lock rows in the <b>Metadata DB (Database)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you spot both the media cache-stampede bottleneck and the hot-row view-counter database bottleneck.",
              ),
          },
          {
            label: "Q4 · Storage Cost",
            html: true,
            text:
              rpPill("Follow-up 4 · Taming 180 PB/year bills", "bad") +
              rpFlow("180 PB/yr across 5+ resolutions", "CMAF + Lazy 4K/AV1 + Cold Storage Tiering", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Only printing deluxe hardcover editions for bestsellers</b> and moving unsold books to a low-rent warehouse after 90 days — you keep every title available at a fraction of the rent!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“At ~500 <b>TB (terabytes)</b>/day (~180 <b>PB (petabytes)</b>/year), storage and transcoding dominate our cloud bill. I attack cost in four ways: first, use <b>CMAF</b> so one set of chunks serves both <b>HLS (HTTP Live Streaming)</b> and DASH; second, pre-encode only lightweight 360p/720p on upload and lazily transcode expensive 4K and AV1 only after a video earns real views; third, automatically tier unwatched long-tail videos into cold object storage (5×–10× cheaper); and fourth, delete raw master uploads after archival or compress them aggressively.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Pre-encoding every single 10-view home video into 8 resolutions across 3 codecs and keeping all of it in hot SSD storage forever.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second YouTube pitch and all 4 interview follow-up questions on zero buffering, upload crashes, viral spikes, and petabyte storage costs."],
      learned: 5,
    }),
  ],
};
