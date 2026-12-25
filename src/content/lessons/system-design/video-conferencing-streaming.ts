import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Video Conferencing App (Zoom) — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Join Room, Live Tiles, Smooth Audio (zero jargon!)
 *   2 Core Design         · Live Media Relay (SFU) vs Call Setup & Signals (WebRTC)
 *   3 Scope & Sizing      · Scope, 300M Daily Callers, 50-Person Bandwidth, SFU Server Capacity, Cloud Recording Storage, 150 ms Latency SLA
 *   4 System Diagram      · Interactive isometric flow (9 pastel nodes) — why each box exists & its drawback
 *   5 Full Architecture   · Join & Signal, NAT & ICE, SFU Media Relay, Simulcast Layers, Cascaded SFUs, Cloud Recording
 *   6 Trade-offs & Scale  · P2P vs SFU vs MCU, UDP vs TCP Media, Simulcast vs SVC, Multi-Region SFU Cascade
 *   7 Scenarios           · 1-on-1 Private Call, 50-Person Team Standup, 10,000-Viewer Town Hall, Strict Corporate Firewall
 *   8 Interview           · Full flow, Q1 · 50-Person Bandwidth, Q2 · Behind Firewall, Q3 · Lag vs Freezing, Q4 · Slow Wi-Fi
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

export const videoConferencingStreamingLesson: Lesson = {
  slug: "video-conferencing-streaming",
  title: "Design a Video Conferencing App (Zoom)",
  subtitle:
    "Design a real-time video conferencing platform like Zoom: set up calls with WebRTC (Web Real-Time Communication), punch through home routers with STUN (Session Traversal Utilities for NAT) and TURN (Traversal Using Relays around NAT), route 50-person rooms via an SFU (Selective Forwarding Unit) over UDP (User Datagram Protocol), and adapt video quality with Simulcast under 150 ms (milliseconds).",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "clients", label: "Callers", caption: "300M daily users", captionIcon: "users", shape: "crowd", color: "crowd", u: 0, v: 4, size: 0.94 },
    { id: "sig", label: "Signaling\nServer", sub: "WebSockets · SDP", shape: "hex", color: "lb", icon: "route", u: 5.5, v: -2, size: 0.92 },
    { id: "room", label: "Room\nService", sub: "roster & SFU pick", shape: "hex", color: "cache", icon: "layers", u: 11, v: -2, size: 0.9 },
    { id: "db", label: "Meta DB", sub: "meetings & logs", shape: "cyl", color: "db", icon: "db", u: 17, v: -2, size: 0.84 },
    { id: "sfu1", label: "SFU Node\nUS-East", sub: "UDP media router", shape: "hex", color: "server", icon: "server", u: 5.5, v: 4, size: 0.96 },
    { id: "sfu2", label: "SFU Node\nEU-West", sub: "cascaded edge", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.92 },
    { id: "rec", label: "Cloud\nRecorder", sub: "MP4 object store", shape: "hex", color: "cdn", icon: "clock", u: 17, v: 4, size: 0.88 },
    { id: "stun", label: "STUN\nServer", sub: "public IP lookup", shape: "hex", color: "dns", icon: "globe", u: 5.5, v: 10, size: 0.88 },
    { id: "turn", label: "TURN\nRelay", sub: "firewall fallback", shape: "hex", color: "cdn", icon: "split", u: 11, v: 10, size: 0.88 },
  ],
  links: [
    { a: "clients", b: "sig", via: [[2.6, 4], [2.6, -2]] },
    { a: "clients", b: "sfu1" },
    { a: "clients", b: "stun", via: [[2.6, 4], [2.6, 10]], dash: true },
    { a: "stun", b: "turn", dash: true },
    { a: "turn", b: "sfu2", dash: true },
    { a: "sig", b: "room" },
    { a: "room", b: "db" },
    { a: "room", b: "sfu2", dash: true },
    { a: "sfu1", b: "sfu2" },
    { a: "sfu2", b: "rec", dash: true },
  ],
  metricsSpec: [],
  learn: [
    "Separate the lightweight Call Setup & Signaling path (WebSockets) from the high-bandwidth Live Media path routed through an SFU (Selective Forwarding Unit)",
    "Calculate why a 50-person call breaks P2P (Peer-to-Peer) mesh at ~73.5 Mbps (megabits per second) upload per laptop, and how an SFU cuts upload to ~2.5 Mbps",
    "Traverse home routers and strict office firewalls cleanly with NAT (Network Address Translation), STUN (Session Traversal Utilities for NAT), and TURN (Traversal Using Relays around NAT)",
    "Keep mouth-to-ear latency under 150 ms (milliseconds) p99 (99th percentile) using UDP (User Datagram Protocol) over TCP (Transmission Control Protocol) plus Simulcast adaptive layers",
    "Scale global meetings with cascaded multi-region SFU nodes, offload cloud recordings asynchronously, and nail senior interview follow-ups",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, understand what a video conferencing app does for everyday people",
      scene: {
        kind: "conf-intro",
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
              rpFlow("50 teammates across 4 cities", "Frozen faces · Echoing voices · Missed cues", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to hold a <b>team huddle over old walkie-talkies</b> where only one person can press the button at a time and half the room sounds like underwater robots!",
              ) +
              rpCard(
                "what",
                "Why people open a Video Conferencing app",
                "When a remote team tries to brainstorm over plain phone calls or slow video links, faces freeze mid-sentence, people accidentally talk over each other, and someone on weak coffee-shop Wi-Fi gets kicked out. Press <b>Next</b> to join a smooth room!",
              ),
          },
          {
            label: "2 · Join Room",
            html: true,
            text:
              rpPill("User action · One click", "info") +
              rpFlow("Click meeting link + Preview camera", "Inside the room in under 2 seconds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking up to a <b>conference room with a glass door</b>: you check your hair in the reflection, turn the handle, and take a seat without asking anyone for a map!",
              ) +
              rpCard(
                "what",
                "What happens when you click Join",
                "You tap one short meeting link, check your microphone and camera in the green-room preview, and click <b>Join Meeting</b>. Behind the scenes the app finds the closest server to your city so your voice travels the shortest path.",
              ),
          },
          {
            label: "3 · Live Tiles",
            html: true,
            text:
              rpPill("Issue resolved · Clear faces for all", "ok") +
              rpFlow("Active speaker sharp + gallery crisp", "Screen share readable · Zero lag", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smart stage spotlight</b> that shines brightly on whoever is talking right now while keeping everyone else clearly visible in smaller seats around the room!",
              ) +
              rpCard(
                "what",
                "How the call stays crisp for 50 people",
                "Even with dozens of people in the meeting, your laptop does not waste effort downloading giant cinema-sized video for tiny thumbnail tiles. The main speaker stays sharp while smaller gallery tiles use lightweight video.",
              ),
          },
          {
            label: "4 · Smooth Audio",
            html: true,
            text:
              rpPill("End payoff · Natural conversation", "warn") +
              rpFlow("Weak Wi-Fi dips mid-call", "Video steps down gently · Voice stays crystal clear", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>car smoothly shifting down a gear on a steep hill</b>: instead of stalling completely, it lowers video sharpness for a moment so your voice never cuts out!",
              ) +
              rpCard(
                "what",
                "Why great video apps protect audio first",
                "Humans forgive a slightly blurry video tile for two seconds, but they immediately notice choppy audio or half-second delays. Real apps like Zoom, Google Meet, and Microsoft Teams prioritize crisp, instant voice above everything else.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to experience what a video conferencing app solves for everyday callers before diving into architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two planes every video conferencing app separates: Live Media vs Call Setup",
      scene: {
        kind: "conf-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Live Media Relay (SFU)",
            html: true,
            text:
              rpPill("Data plane · Heavy real-time video & audio", "warn") +
              rpFlow("1 upload stream → SFU router", "Forwarded to N callers in < 150 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>postal sorting hub</b> that receives one sealed parcel from you and instantly photocopies the shipping label to forward copies to 49 teammates — without ever opening the box to re-pack what is inside!",
              ) +
              rpCard(
                "what",
                "What the SFU (Selective Forwarding Unit) does",
                "Instead of every laptop uploading 49 separate copies of its webcam, each caller uploads <b>just one stream</b> to a nearby <b>SFU (Selective Forwarding Unit)</b> over <b>UDP (User Datagram Protocol)</b>. The SFU selectively forwards each packet to the other callers in the room without expensive video decoding or re-encoding.",
              ) +
              rpCard(
                "good",
                "Why the SFU is the heart of modern Zoom",
                "Because the SFU forwards compressed packets directly, it uses far less <b>CPU (Central Processing Unit)</b> than a mixing server, adds only ~10–20 <b>ms (milliseconds)</b> of hop delay, and lets each viewer receive the exact resolution their Wi-Fi can handle.",
              ),
          },
          {
            label: "2 · Call Setup & Signals (WebRTC)",
            html: true,
            text:
              rpPill("Control plane · Tiny JSON messages", "info") +
              rpFlow("WebSocket join + SDP offer/answer", "ICE addresses exchanged → Media flows", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two friends <b>texting each other the restaurant address and table number</b> before sitting down to talk — the texts are tiny, and once you arrive, you speak directly face-to-face!",
              ) +
              rpCard(
                "what",
                "What Signaling and WebRTC (Web Real-Time Communication) do",
                "Before a single video frame can move, laptops must discover who is in the room, agree on audio/video codecs via <b>SDP (Session Description Protocol)</b>, and exchange reachable network addresses via <b>ICE (Interactive Connectivity Establishment)</b>. A lightweight Signaling Server passes these tiny control messages over persistent WebSockets while <b>WebRTC (Web Real-Time Communication)</b> handles the live encrypted media pipe.",
              ) +
              rpCard(
                "why",
                "Why we strictly split Control Plane from Media Plane",
                "Signaling traffic is tiny (kilobytes per room) and must be reliable over <b>TCP (Transmission Control Protocol)</b>. Media traffic is massive (megabits per second per caller) and must be ultra-fast over <b>UDP (User Datagram Protocol)</b>. Splitting them lets each tier scale independently.",
              ),
          },
        ],
      },
      text: ["Click Live Media Relay (SFU) and Call Setup & Signals (WebRTC) to see why video apps split heavy media from lightweight control messages."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size the bandwidth, server fleet, recording storage, and 150 ms budget first",
      scene: {
        kind: "conf-sizing",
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
              rpFlow("In scope: Group calls (up to 50) + Screen share + Recording", "SLA: < 150 ms mouth-to-ear p99", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking whether you are wiring a <b>cozy living-room chat or a 50-person boardroom</b> before buying cables — room size completely changes the architecture!",
              ) +
              rpCard(
                "what",
                "Lock in functional and non-functional scope",
                "<b>In scope:</b> 1-on-1 and group video/audio calls (up to 50 active cameras), screen sharing, mute/roster state, and optional cloud recording.<br/><b>Out of scope for MVP:</b> breakout rooms, virtual backgrounds, AI meeting transcripts, and calendar invites.<br/><b>Non-functional SLA (Service Level Agreement):</b> end-to-end mouth-to-ear latency under <b>150 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, prioritizing audio smoothness over crisp video.",
              ) +
              rpCard(
                "why",
                "Why interviewers watch this step",
                "Pinning down max active video tiles (e.g., 50 callers) immediately tells you whether <b>P2P (Peer-to-Peer)</b> mesh works or whether an <b>SFU (Selective Forwarding Unit)</b> is mandatory.",
              ),
          },
          {
            label: "2 · 300M Daily Callers",
            html: true,
            text:
              rpPill("Scale baseline · Peak concurrency", "info") +
              rpFlow("300M daily participants · avg 5/room", "60M rooms/day · ~5M concurrent peak callers", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sizing a <b>city highway for 9:00 AM rush hour</b> instead of midnight — meetings cluster heavily at the top of work-day hours like 9:00 AM and 10:00 AM!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope user and room concurrency",
                "• <b>Daily volume:</b> 300 million daily meeting participants, average 5 callers per room → <b>60 million meetings/day</b>.<br/>• <b>Average duration:</b> 30 minutes per call.<br/>• <b>Peak concurrent callers:</b> during global business-hour peaks (~10 AM overlap), plan for <b>~5 million concurrent active callers</b> across <b>~1 million concurrent rooms</b>.",
              ) +
              rpCard(
                "why",
                "What this number decides",
                "Unlike a stateless web <b>API (Application Programming Interface)</b>, every caller holds a continuous live media stream — so our bottleneck is <b>network bandwidth (egress)</b>, not database queries.",
              ),
          },
          {
            label: "3 · 50-Person Bandwidth",
            html: true,
            text:
              rpPill("The make-or-break math · P2P vs SFU", "bad") +
              rpFlow("P2P Mesh: 49 × 1.5 Mbps = 73.5 Mbps up!", "SFU Simulcast: ~2.5 Mbps up · ~3.1 Mbps down", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Mailing <b>49 separate heavy photo albums</b> from your home mailbox (impossible!) versus mailing <b>one album to a print shop</b> that distributes small postcards to everyone else!",
              ) +
              rpCard(
                "what",
                "Why P2P (Peer-to-Peer) mesh collapses in a 50-person room",
                "Assume 720p video + audio needs <b>1.5 Mbps (megabits per second)</b>:<br/>• <b>P2P (Peer-to-Peer) Mesh:</b> each caller uploads 49 separate streams = <code>49 × 1.5 = 73.5 Mbps</code> upload per laptop (2,450 total streams in one room!). Home Wi-Fi upload is often only 5–10 <b>Mbps (megabits per second)</b>.<br/>• <b>SFU (Selective Forwarding Unit) + Simulcast:</b> each caller uploads 1 multi-layer bundle (<code>~2.5 Mbps</code>: 720p + 360p + 180p) and downloads 1 active speaker (<code>1.5 Mbps</code>) + 8 gallery thumbnails (<code>8 × 0.2 = 1.6 Mbps</code>) = <b>~3.1 Mbps (megabits per second)</b> down!",
              ) +
              rpCard(
                "good",
                "29× upload savings per caller",
                "Moving from P2P mesh to an SFU drops laptop upload from <b>73.5 Mbps to ~2.5 Mbps</b> — making 50-person calls effortless on normal home Wi-Fi.",
              ),
          },
          {
            label: "4 · SFU Server Capacity",
            html: true,
            text:
              rpPill("Fleet sizing · Network NIC bound", "warn") +
              rpFlow("10 Gbps NIC (~6 Gbps usable) ÷ 3 Mbps/caller", "~2,000 callers/SFU → ~2,500 SFU servers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking <b>how many lanes a toll bridge has</b> instead of counting parking spaces: an SFU barely touches disk or CPU — its limit is how fast bits leave its network card!",
              ) +
              rpCard(
                "what",
                "Sizing the global SFU (Selective Forwarding Unit) fleet",
                "• <b>Per-server egress:</b> a standard server with a 10 <b>Gbps (gigabits per second)</b> <b>NIC (Network Interface Card)</b> safely sustains <b>~6 Gbps (6,000 Mbps)</b> of smooth real-time traffic without packet drops.<br/>• <b>Callers per SFU:</b> <code>6,000 Mbps ÷ 3 Mbps</code> average egress ≈ <b>~2,000 concurrent callers per SFU</b>.<br/>• <b>Global fleet:</b> <code>5,000,000 peak callers ÷ 2,000</code> ≈ <b>~2,500 SFU servers</b> spread across regional edge data centers worldwide.",
              ) +
              rpCard(
                "why",
                "Why we keep headroom on every SFU",
                "Running a real-time media NIC at 95% causes instant micro-bursts and packet jitter. Keeping utilization under ~60% protects voice quality during sudden screen-share spikes.",
              ),
          },
          {
            label: "5 · Cloud Recording Storage",
            html: true,
            text:
              rpPill("Async storage · Cold object store", "info") +
              rpFlow("600K recorded calls/day × 200 MB", "≈ 120 TB/day (~43.8 PB/year in Object Store)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>digital archive room</b> in the basement: live calls never touch it directly, and only the 1% of meetings where someone presses Record get filed away as MP4 videos!",
              ) +
              rpCard(
                "what",
                "How cloud recordings grow to 120 TB (terabytes) per day",
                "• <b>Recorded share:</b> suppose 1% of 60M daily meetings enable cloud recording = <b>600,000 recordings/day</b>.<br/>• <b>File size:</b> a 30-minute composite MP4 at ~0.9 <b>Mbps (megabits per second)</b> is roughly <b>200 MB (megabytes)</b>.<br/>• <b>Daily storage:</b> <code>600,000 × 200 MB = 120 TB (terabytes) per day</code> (<b>~43.8 PB (petabytes) per year</b>) stored in cheap Object Storage (like Amazon S3) with lifecycle expiration policies.",
              ) +
              rpCard(
                "good",
                "Zero impact on live call latency",
                "A headless Cloud Recorder joins the SFU like a silent listener and writes MP4 chunks asynchronously — so disk writes never stall live speakers.",
              ),
          },
          {
            label: "6 · 150 ms Latency SLA",
            html: true,
            text:
              rpPill("Hard physics budget · Mouth-to-ear", "ok") +
              rpFlow("Capture + Encode (35 ms) + Network (70 ms) + Jitter/Decode (45 ms)", "Total: ~150 ms p99!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Playing a <b>fast rally of ping-pong</b>: if the ball pauses mid-air for even a third of a second, both players swing at the wrong time and collide!",
              ) +
              rpCard(
                "what",
                "Where every millisecond of the 150 ms (milliseconds) budget goes",
                "Human conversation feels natural under <b>150 ms (milliseconds)</b> one-way; above 250–300 ms, people constantly interrupt each other:<br/>• <b>Capture &amp; Encode:</b> ~35 ms (camera/mic hardware + codec compression).<br/>• <b>Network + SFU hop:</b> ~70 ms (edge routing over <b>UDP (User Datagram Protocol)</b>).<br/>• <b>Jitter buffer &amp; Decode:</b> ~45 ms (smoothing packet arrival + screen paint).",
              ) +
              rpCard(
                "bad",
                "Why TCP (Transmission Control Protocol) blows this budget",
                "A single lost packet on <b>TCP (Transmission Control Protocol)</b> triggers a round-trip retransmission (+100–200 ms) that freezes every frame behind it — violating our 150 ms <b>SLA (Service Level Agreement)</b> instantly.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 300M daily callers to SFU fleet sizing and 150 ms latency",
        subtitle: "How bandwidth math proves we need an SFU, regional edge nodes, and UDP media",
        chain: [
          "300M Daily / 5M Peak",
          "50-Way: 73.5 → 2.5 Mbps",
          "~2,500 SFU Servers",
          "120 TB/day Recordings",
          "< 150 ms p99 SLA",
        ],
        items: [
          {
            badge: "Bandwidth",
            label: "SFU cuts 50-person upload by 29×",
            detail: "P2P mesh needs 73.5 Mbps upload per laptop; SFU + Simulcast needs ~2.5 Mbps up and ~3.1 Mbps down.",
            tone: "ok",
          },
          {
            badge: "Fleet",
            label: "~2,500 regional SFU servers",
            detail: "6 Gbps usable egress on a 10 Gbps NIC serves ~2,000 callers/server across 5M peak concurrent users.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "120 TB/day recordings in Object Store",
            detail: "600K daily recordings × 200 MB stored asynchronously via a silent recorder subscriber.",
            tone: "info",
          },
          {
            badge: "Latency",
            label: "< 150 ms (milliseconds) mouth-to-ear p99",
            detail: "35 ms encode + 70 ms UDP network/SFU + 45 ms jitter/decode keeps live speech natural.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to prove why P2P mesh fails at 50 callers, size the SFU server fleet, and break down the 150 ms latency budget."],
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
      show: ["clients", "sig", "room", "db", "sfu1", "sfu2", "rec", "stun", "turn"],
      flows: [
        { from: "clients", to: "sig", kind: "lookup", count: 1, speed: 0.42, label: "join + SDP" },
        { from: "sig", to: "room", kind: "request", count: 1, speed: 0.45, label: "pick SFU" },
        { from: "room", to: "db", kind: "lookup", count: 1, speed: 0.35, label: "meta" },
        { from: "clients", to: "stun", kind: "health", count: 1, speed: 0.4, label: "my IP?" },
        { from: "clients", to: "sfu1", kind: "request", count: 3, speed: 0.65, label: "UDP media" },
        { from: "sfu1", to: "sfu2", kind: "request", count: 2, speed: 0.6, label: "cascade" },
        { from: "sfu2", to: "rec", kind: "heavy", count: 1, speed: 0.38, label: "MP4" },
      ],
      captions: {
        sfu1: "UDP · <150 ms",
        rec: "async MP4",
      },
      explains: "rec",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Video Conferencing Architecture — End to End",
          html: true,
          view: {
            explains: "rec",
            show: ["clients", "sig", "room", "db", "sfu1", "sfu2", "rec", "stun", "turn"],
            flows: [
              { from: "clients", to: "sig", kind: "lookup", count: 1, speed: 0.42, label: "join + SDP" },
              { from: "sig", to: "room", kind: "request", count: 1, speed: 0.45, label: "pick SFU" },
              { from: "room", to: "db", kind: "lookup", count: 1, speed: 0.35, label: "meta" },
              { from: "clients", to: "stun", kind: "health", count: 1, speed: 0.4, label: "my IP?" },
              { from: "clients", to: "sfu1", kind: "request", count: 3, speed: 0.65, label: "UDP media" },
              { from: "sfu1", to: "sfu2", kind: "request", count: 2, speed: 0.6, label: "cascade" },
              { from: "sfu2", to: "rec", kind: "heavy", count: 1, speed: 0.38, label: "MP4" },
            ],
            captions: {
              sfu1: "UDP · <150 ms",
              rec: "async MP4",
            },
          },
          text:
            rpPill("Live Blueprint · Control + Media Split", "info") +
            rpFlow("Top: Signal → Room → Meta DB", "Middle: UDP SFU Cascade · Bottom: STUN/TURN", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>live television studio</b>: the front desk (<b>Signaling + Room Service</b>) checks badges and assigns you a stage, street mirrors (<b>STUN/TURN</b>) help locked-down guests find a doorway, soundboards (<b>SFU Nodes</b>) relay live feeds across cities, and a quiet tape deck (<b>Cloud Recorder</b>) archives the broadcast!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each box one by one. For every component, you will see <b>why we added it</b> and <b>what drawback or trade-off</b> it brings.",
            ),
        },
        {
          id: "signal",
          label: "2 · Signal",
          title: "Signaling Server — Call Handshake & Live Room Events",
          html: true,
          view: {
            explains: "sig",
            show: ["clients", "sig", "room"],
            flows: [
              { from: "clients", to: "sig", kind: "lookup", count: 2, speed: 0.5, label: "WebSocket · SDP" },
              { from: "sig", to: "room", kind: "request", count: 2, speed: 0.5, label: "join / mute" },
            ],
            captions: {
              sig: "tiny JSON over TCP",
            },
          },
          text:
            rpPill("Control Plane · Persistent WebSockets", "info") +
            rpFlow("Client ↔ Signaling Server", "SDP offer/answer + ICE + mute/chat events", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An <b>air-traffic control tower</b> that hands pilots their runway assignment and radio frequency before takeoff — it never carries the passengers itself!",
            ) +
            rpCard(
              "what",
              "Why we added the Signaling Server",
              "<b>WebRTC (Web Real-Time Communication)</b> intentionally leaves room discovery to your app. The Signaling Server keeps a reliable <b>TCP (Transmission Control Protocol)</b> WebSocket open to every caller to exchange <b>SDP (Session Description Protocol)</b> codec offers, <b>ICE (Interactive Connectivity Establishment)</b> addresses, and live events like mute, hand-raise, or host-kick.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Holding millions of stateful WebSockets requires sticky routing and graceful reconnects. If a Signaling Server restarts, active <b>UDP (User Datagram Protocol)</b> media keeps flowing briefly, but new callers cannot join until clients reconnect.",
            ),
        },
        {
          id: "stun-turn",
          label: "3 · STUN/TURN",
          title: "STUN & TURN — Punching Through Home Routers & Firewalls",
          html: true,
          view: {
            explains: "turn",
            show: ["clients", "stun", "turn", "sfu2"],
            flows: [
              { from: "clients", to: "stun", kind: "health", count: 2, speed: 0.45, label: "public IP?" },
              { from: "stun", to: "turn", kind: "lookup", count: 1, speed: 0.4, label: "if blocked" },
              { from: "turn", to: "sfu2", kind: "request", count: 2, speed: 0.5, label: "TLS 443 relay" },
            ],
            captions: {
              stun: "free IP mirror (~85%)",
              turn: "fallback relay (~15%)",
            },
          },
          text:
            rpPill("NAT Traversal · 100% Reachability", "warn") +
            rpFlow("STUN (public IP) → Direct UDP", "Blocked? → TURN relay on port 443", "warn") +
            rpCard(
              "tip",
              "Think of it like…",
              "<b>STUN</b> is a mirror that tells you your apartment's public street address so friends can visit directly; <b>TURN</b> is a paid courier who carries packages back and forth when your office building blocks direct visitors!",
            ) +
            rpCard(
              "what",
              "Why we need both STUN and TURN",
              "Home and office routers hide private laptop addresses behind <b>NAT (Network Address Translation)</b>. <b>STUN (Session Traversal Utilities for NAT)</b> is a tiny, ultra-cheap lookup server that tells a client its public <b>IP (Internet Protocol)</b> and port (~85% of calls succeed directly). When a strict corporate firewall blocks <b>UDP (User Datagram Protocol)</b>, <b>TURN (Traversal Using Relays around NAT)</b> tunnels media over <b>TLS (Transport Layer Security)</b> port 443.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>TURN</b> relays every single video byte through our servers — costing <b>5–10× more bandwidth</b> and adding an extra ~20–40 <b>ms (milliseconds)</b> hop. We always try STUN first and use TURN only as a last resort.",
            ),
        },
        {
          id: "sfu",
          label: "4 · SFU",
          title: "SFU Nodes — Regional UDP Media Routers & Cascading",
          html: true,
          view: {
            explains: "sfu1",
            show: ["clients", "sfu1", "sfu2"],
            flows: [
              { from: "clients", to: "sfu1", kind: "request", count: 3, speed: 0.65, label: "1 upload (Simulcast)" },
              { from: "sfu1", to: "sfu2", kind: "request", count: 2, speed: 0.6, label: "inter-region backbone" },
            ],
            captions: {
              sfu1: "US-East edge",
              sfu2: "EU-West edge",
            },
          },
          text:
            rpPill("Media Plane · Selective Forwarding", "ok") +
            rpFlow("1 upload → SFU picks 720p / 360p / 180p", "Cascades once across regions", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>smart TV broadcast switchboard</b> in every major city: you send your feed once to your local hub, and hubs share just one clean copy across the ocean instead of 20 separate transatlantic calls!",
            ) +
            rpCard(
              "what",
              "Why we use regional cascaded SFU (Selective Forwarding Unit) nodes",
              "Each caller sends one Simulcast stream (high/mid/low layers) to their nearest SFU over <b>UDP (User Datagram Protocol)</b>. The SFU forwards the high layer for the active speaker and tiny thumbnails for gallery tiles. When a meeting spans New York and London, <b>SFU-US</b> and <b>SFU-EU</b> cascade streams over a private low-jitter fiber backbone.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "SFUs are <b>stateful</b> (they hold active room subscriptions in memory). If an SFU node crashes, active callers experience a brief ~1–2 second reconnect while clients fail over to a standby SFU.",
            ),
        },
        {
          id: "room",
          label: "5 · Room Svc",
          title: "Room Service — Roster State & Closest-SFU Assignment",
          html: true,
          view: {
            explains: "room",
            show: ["sig", "room", "sfu2", "db"],
            flows: [
              { from: "sig", to: "room", kind: "request", count: 2, speed: 0.48, label: "allocate room" },
              { from: "room", to: "sfu2", kind: "health", count: 1, speed: 0.42, label: "assign SFU" },
              { from: "room", to: "db", kind: "lookup", count: 1, speed: 0.38, label: "meeting info" },
            ],
            captions: {
              room: "geo-route + locks",
            },
          },
          text:
            rpPill("Orchestration · Geo-Aware Routing", "info") +
            rpFlow("Meeting ID → Room Service", "Picks healthiest nearest SFU + tracks roster", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>hotel concierge</b> who checks your reservation, makes sure your whole group gets seated in the same banquet hall (never split across two rooms!), and keeps the guest list up to date!",
            ) +
            rpCard(
              "what",
              "Why we added a dedicated Room Service",
              "When caller #1 joins meeting <code>#842-991</code>, Room Service verifies permissions, picks the least-loaded regional SFU near the caller, stores the <code>roomId → SFU</code> mapping in fast in-memory state, and ensures caller #2..#50 connect to the exact same SFU (or cascaded pair).",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Room Service must prevent split-brain assignments where two callers join the same meeting ID on disconnected SFUs. Fix: atomic compare-and-set on <code>roomId</code> in a replicated key-value store.",
            ),
        },
        {
          id: "rec",
          label: "6 · Recorder",
          title: "Cloud Recorder — Headless Subscriber for Async MP4 Archival",
          html: true,
          view: {
            explains: "rec",
            show: ["sfu2", "rec"],
            flows: [
              { from: "sfu2", to: "rec", kind: "heavy", count: 2, speed: 0.45, label: "raw RTP streams" },
            ],
            captions: {
              rec: "headless join → S3 MP4",
            },
          },
          text:
            rpPill("Async Pipeline · Zero Live Impact", "ok") +
            rpFlow("SFU forwards copy → Cloud Recorder", "Muxes MP4 → Object Storage", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>silent court stenographer sitting in the back row</b>: they record every word and slide onto tape without ever interrupting the people speaking at the podium!",
            ) +
            rpCard(
              "what",
              "Why Cloud Recording is a separate service",
              "Compositing 10 video feeds into a single downloadable MP4 file is extremely <b>CPU (Central Processing Unit)</b>-heavy. Running it on the live SFU would spike latency and ruin audio. Instead, a headless Cloud Recorder subscribes to the SFU like a silent participant and writes finished MP4s to Object Storage.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Transcoding and storing <b>120 TB (terabytes)/day</b> of MP4s is expensive, and users must wait 1–3 minutes after the call ends for the final composite video to finish processing.",
            ),
        },
        {
          id: "db",
          label: "7 · Meta DB",
          title: "Metadata Database — Meetings, Auth, & Call Quality Telemetry",
          html: true,
          view: {
            explains: "db",
            show: ["room", "db"],
            flows: [
              { from: "room", to: "db", kind: "request", count: 2, speed: 0.42, label: "read/write meta" },
            ],
            captions: {
              db: "never on media path",
            },
          },
          text:
            rpPill("Durable State · Strictly Off Hot Media Path", "info") +
            rpFlow("Room Service ↔ Meta DB", "Schedules, passcodes, recording URLs, QoS logs", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>front-office filing cabinet</b> that holds booking calendars, room passwords, and feedback slips — you check it at the start and end of a meeting, never while people are talking!",
            ) +
            rpCard(
              "what",
              "Why we store metadata in a separate DB (Database)",
              "The <b>DB (Database)</b> durably stores user accounts, scheduled meeting IDs, host passcodes, recording links, and post-call quality telemetry (packet loss, jitter, round-trip time). Live video packets <b>never</b> touch the database.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "If the Meta DB slows down during a global 9:00 AM meeting surge (thundering herd of joins), new joins stall. Fix: cache active meeting metadata in Redis and pre-warm scheduled rooms 5 minutes before the hour.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Every component in a Zoom-scale video platform — and why it exists",
        subtitle: "Control plane sets up the room; NAT traversal opens the path; regional SFUs relay live UDP media",
        chain: [
          "Caller → Signal (SDP)",
          "Room Svc → Pick SFU",
          "STUN / TURN (NAT)",
          "SFU Cascade (UDP)",
          "Recorder + Meta DB",
        ],
        items: [
          {
            badge: "Control",
            label: "Signaling + Room Service + Meta DB",
            detail: "Tiny TCP WebSocket messages handle room auth, SDP offers, roster updates, and closest-SFU assignment.",
            tone: "info",
          },
          {
            badge: "Firewall",
            label: "STUN (~85%) + TURN (~15% fallback)",
            detail: "Discovers public IP behind NAT routers and tunnels over TLS 443 when corporate firewalls block UDP.",
            tone: "warn",
          },
          {
            badge: "Media",
            label: "Cascaded Regional SFU Nodes",
            detail: "Routes live Simulcast UDP packets under 150 ms without expensive video re-encoding.",
            tone: "ok",
          },
          {
            badge: "Archive",
            label: "Headless Cloud Recorder",
            detail: "Subscribes silently to the SFU and muxes MP4 files asynchronously so live calls never stall.",
            tone: "ok",
          },
        ],
      },
      learned: 3,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk through a live call end-to-end: Join, NAT, SFU, Simulcast, Cascade, Record",
      scene: {
        kind: "conf-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Join & Signal",
            html: true,
            text:
              rpPill("Step 1 · Control plane handshake", "info") +
              rpFlow("POST /join → WebSocket SDP offer", "Room Service assigns nearest SFU", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a <b>restaurant host stand</b> to say “I have arrived for table 12, I speak English, and I need a chair” — before anyone brings out the food!",
              ) +
              rpCard(
                "what",
                "How a caller joins a room in under 500 ms (milliseconds)",
                "Alice clicks the meeting link. Her app opens a WebSocket to the <b>Signaling Server</b>, authenticates against <b>Room Service</b>, receives the assigned <b>SFU (Selective Forwarding Unit)</b> address, and exchanges an <b>SDP (Session Description Protocol)</b> offer/answer listing supported codecs (Opus for audio, VP9/H.264 for video).",
              ) +
              rpCard(
                "good",
                "Why codecs are negotiated up front",
                "Agreeing on hardware-accelerated codecs (like H.264 on older phones or AV1/VP9 on modern laptops) saves battery and keeps encoding latency under ~35 <b>ms (milliseconds)</b>.",
              ),
          },
          {
            label: "2 · NAT & ICE",
            html: true,
            text:
              rpPill("Step 2 · Finding a live network path", "warn") +
              rpFlow("ICE gathers Host + STUN + TURN", "Connectivity checks pick fastest UDP path", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying <b>three keys on a keychain at the same time</b> — the front door (local IP), the side gate (<b>STUN</b> public IP), and the security desk (<b>TURN</b> relay) — and walking straight through whichever unlocks fastest!",
              ) +
              rpCard(
                "what",
                "How ICE (Interactive Connectivity Establishment) beats firewalls",
                "Most laptops sit behind a home or office <b>NAT (Network Address Translation)</b> router with a private address like <code>192.168.1.5</code>. The client runs <b>ICE (Interactive Connectivity Establishment)</b>: it asks a <b>STUN (Session Traversal Utilities for NAT)</b> server for its public address, allocates a backup <b>TURN (Traversal Using Relays around NAT)</b> relay on port 443, and races connectivity checks until the fastest working path locks in.",
              ) +
              rpCard(
                "why",
                "Why we race candidates in parallel (Trickle ICE)",
                "Sending candidates one by one as soon as each is discovered (“Trickle ICE”) cuts call-join time from ~4 seconds down to under 1 second.",
              ),
          },
          {
            label: "3 · SFU Media Relay",
            html: true,
            text:
              rpPill("Step 3 · Zero-transcode UDP routing", "ok") +
              rpFlow("Encrypted RTP over UDP → SFU", "Forwards only needed tracks to each viewer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>train switchyard</b> that flips track levers to send each railcar straight to the right city without ever unloading the cargo!",
              ) +
              rpCard(
                "what",
                "How the SFU (Selective Forwarding Unit) routes live packets",
                "Once <b>ICE</b> connects, Alice's laptop streams encrypted <b>RTP (Real-time Transport Protocol)</b> packets over <b>UDP (User Datagram Protocol)</b> to the SFU. The SFU reads only the tiny unencrypted packet header (who is speaking, which resolution layer) and forwards packets to Bob and Carol — leaving video payloads untouched.",
              ) +
              rpCard(
                "good",
                "Built-in support for E2EE (End-to-End Encryption)",
                "Because the SFU never decodes video frames, sensitive meetings can even layer <b>E2EE (End-to-End Encryption)</b> on top of the video payload so not even the server can see the call.",
              ),
          },
          {
            label: "4 · Simulcast Layers",
            html: true,
            text:
              rpPill("Step 4 · Adaptive quality per viewer", "ok") +
              rpFlow("Sender uploads 720p + 360p + 180p", "Fast Wi-Fi gets 720p · Slow Wi-Fi gets 180p", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant serving small, medium, and large bowls</b> from the same kitchen: a hungry guest on fiber gets the large 720p bowl, while someone on shaky coffee-shop Wi-Fi gets the small 180p bowl — and nobody slows down anyone else!",
              ) +
              rpCard(
                "what",
                "How Simulcast solves the “one slow viewer” problem",
                "Each sender encodes and uploads <b>three tiny layered copies</b> of their webcam at once: High (720p, ~1.5 <b>Mbps (megabits per second)</b>), Mid (360p, ~0.6 Mbps), and Low (180p, ~0.2 Mbps) — totaling ~2.3–2.5 Mbps. The SFU continuously watches each receiver's bandwidth estimate and switches them to a lower layer in milliseconds without ever bothering the sender or other viewers!",
              ) +
              rpCard(
                "why",
                "Why gallery view stays cheap",
                "If Carol's screen only shows 12 tiny tiles, the SFU sends her the 180p layer for all 12 people — saving 85% of her download bandwidth automatically.",
              ),
          },
          {
            label: "5 · Cascaded SFUs",
            html: true,
            text:
              rpPill("Step 5 · Global low-latency rooms", "info") +
              rpFlow("20 US callers → SFU-US → 1 link → SFU-EU → 20 EU callers", "Private fiber · 20× less transatlantic traffic", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Flying <b>one charter bus from New York to London</b> instead of putting 20 people into 20 separate taxis across the ocean!",
              ) +
              rpCard(
                "what",
                "How Cascaded SFU (Selective Forwarding Unit) servers scale globally",
                "If 20 people in New York and 20 people in London join the same call, connecting London users directly to a New York SFU forces 20 streams across the noisy public internet. Instead, London users connect to <b>SFU-EU</b>, New York users connect to <b>SFU-US</b>, and the two SFUs cascade just <b>one copy</b> of each active speaker over our private low-jitter backbone.",
              ) +
              rpCard(
                "good",
                "Doubles room capacity and slashes jitter",
                "Cascading also lets one mega-meeting span multiple SFU machines when a single server's <b>NIC (Network Interface Card)</b> nears capacity.",
              ),
          },
          {
            label: "6 · Cloud Recording",
            html: true,
            text:
              rpPill("Step 6 · Offload heavy muxing", "ok") +
              rpFlow("Host clicks Record → Headless Recorder joins SFU", "Writes composite MP4 to Object Store", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Placing a <b>camera tripod in the corner of the auditorium</b> that records the whole talk onto a memory card without ever blocking the speaker's microphone!",
              ) +
              rpCard(
                "what",
                "How cloud recording works without hurting live callers",
                "When the host clicks <b>Record</b>, Room Service spins up a stateless <b>Cloud Recorder</b> container that joins the SFU as an invisible subscriber. It receives the highest-quality active speaker + screen-share tracks, writes raw chunks to disk, and asynchronously transcodes a clean MP4 into Object Storage when the meeting ends.",
              ) +
              rpCard(
                "why",
                "Why we never record inside the SFU process",
                "Separating recording from routing guarantees that a sudden surge of 50,000 recorded calls never steals <b>CPU (Central Processing Unit)</b> or causes audio stutters on live SFUs.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end lifecycle of a live Zoom video call",
        subtitle: "From meeting link click to global cascaded Simulcast media and async MP4 archival",
        chain: [
          "1. Signal (SDP)",
          "2. ICE / STUN / TURN",
          "3. UDP → SFU",
          "4. Simulcast Switch",
          "5. SFU Cascade",
          "6. Async Recorder",
        ],
        items: [
          {
            badge: "Setup",
            label: "WebSocket SDP + Trickle ICE",
            detail: "Negotiates codecs and finds the fastest NAT-traversing UDP path in under 1 second.",
            tone: "info",
          },
          {
            badge: "Relay",
            label: "Zero-transcode SFU forwarding",
            detail: "Forwards encrypted RTP packets directly over UDP to keep latency under 150 ms.",
            tone: "ok",
          },
          {
            badge: "Adapt",
            label: "Simulcast 720p / 360p / 180p layers",
            detail: "Tailors video quality independently for each viewer's live Wi-Fi bandwidth.",
            tone: "ok",
          },
          {
            badge: "Scale",
            label: "Multi-region cascade + headless recorder",
            detail: "Bridges continents over private fiber and offloads MP4 encoding off the live path.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to trace every millisecond of a real-time video call from signaling handshake to cascaded SFUs and cloud recording."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four architecture trade-offs every senior candidate must defend",
      scene: {
        kind: "conf-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · P2P vs SFU vs MCU",
            html: true,
            text:
              rpPill("Topology choice · Core interview question", "info") +
              rpFlow("P2P (2–4 users) · SFU (5–100 users)", "MCU (heavy server CPU · legacy phones)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>P2P</b> is passing notes directly across a small desk; <b>SFU</b> is a mailroom forwarding sealed envelopes; <b>MCU</b> is a chef blending everyone's dishes into one single soup pot before serving!",
              ) +
              rpCard(
                "what",
                "Comparing P2P (Peer-to-Peer), SFU (Selective Forwarding Unit), and MCU (Multipoint Control Unit)",
                "• <b>P2P (Peer-to-Peer):</b> zero media server cost and lowest latency, ideal for <b>1-on-1 calls</b>, but upload explodes at <code>N-1</code> streams.<br/>• <b>SFU (Selective Forwarding Unit):</b> low server <b>CPU (Central Processing Unit)</b>, low latency, flexible per-viewer layouts — the gold standard for <b>3–100 person meetings</b>.<br/>• <b>MCU (Multipoint Control Unit):</b> decodes every stream, composites one grid video on the server, and re-encodes it. Easy on weak client phones, but burns <b>10–20× server CPU</b> and adds +100 <b>ms (milliseconds)</b> delay.",
              ) +
              rpCard(
                "good",
                "The production hybrid answer",
                "Use <b>P2P</b> for 1-on-1 calls (upgrade seamlessly to an <b>SFU</b> the moment a 3rd person joins!), and reserve <b>MCU</b>-style compositing only for cloud recording or legacy dial-in hardware.",
              ),
          },
          {
            label: "2/4 · UDP vs TCP Media",
            html: true,
            text:
              rpPill("Transport choice · Freshness beats perfection", "warn") +
              rpFlow("TCP: waits for lost frame → freezes call!", "UDP: skips stale frame → live audio stays smooth", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live sports radio announcer</b>: if a static crackle hides one syllable, they keep calling the live play instead of pausing the game to repeat what happened three seconds ago!",
              ) +
              rpCard(
                "what",
                "Why live video uses UDP (User Datagram Protocol), not TCP (Transmission Control Protocol)",
                "<b>TCP (Transmission Control Protocol)</b> guarantees in-order delivery: if packet #42 drops, TCP pauses packets #43–#60 until #42 is retransmitted (<b>head-of-line blocking</b>). In live speech, a video frame from 400 <b>ms (milliseconds)</b> ago is useless! <b>UDP (User Datagram Protocol)</b> delivers fresh frames immediately and repairs tiny glitches with <b>FEC (Forward Error Correction)</b> and packet-loss concealment.",
              ) +
              rpCard(
                "bad",
                "When we still fall back to TCP",
                "Only when a strict corporate firewall blocks all UDP ports — then <b>TURN (Traversal Using Relays around NAT)</b> tunnels media over <b>TLS (Transport Layer Security)</b>/TCP port 443 so the user can at least join.",
              ),
          },
          {
            label: "3/4 · Simulcast vs SVC",
            html: true,
            text:
              rpPill("Adaptive bitrate · Bandwidth efficiency", "info") +
              rpFlow("Simulcast: 3 separate streams (+35% up)", "SVC: 1 layered stream (base + enhancement)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Simulcast</b> mails three separate maps (small, medium, large); <b>SVC</b> mails one foldable map where you can peel off just the basic outline or unfold extra street-detail layers!",
              ) +
              rpCard(
                "what",
                "Simulcast vs SVC (Scalable Video Coding)",
                "• <b>Simulcast:</b> sender encodes 3 independent streams (180p, 360p, 720p). Works universally across all browsers and hardware chips, costing ~30–40% extra sender upload.<br/>• <b>SVC (Scalable Video Coding):</b> modern codecs like VP9/AV1 pack a base layer plus spatial/temporal enhancement layers into <b>one single stream</b>, saving ~20% upload bitrate while letting the SFU drop enhancement packets cleanly.",
              ) +
              rpCard(
                "good",
                "How Zoom & Meet pick",
                "Use <b>SVC</b> on modern VP9/AV1 desktops for maximum efficiency, and fall back smoothly to <b>Simulcast</b> on H.264 mobile devices.",
              ),
          },
          {
            label: "4/4 · Multi-Region SFU Cascade",
            html: true,
            text:
              rpPill("Global scale · Edge proximity & failover", "ok") +
              rpFlow("Local edge SFU + Private fiber cascade", "Standby SFU takes over in ~1–2 s on crash", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Regional power substations</b> linked by high-voltage trunk lines: your house plugs into the neighborhood station two blocks away, and if one transformer trips, the backup next door flips on automatically!",
              ) +
              rpCard(
                "what",
                "Scaling across continents and surviving SFU node crashes",
                "• <b>Geo-proximity:</b> always land callers on an SFU within ~30 <b>ms (milliseconds)</b> so packet loss is caught quickly on the first hop.<br/>• <b>Cascading:</b> link regional SFUs over private cloud backbones with predictable routing.<br/>• <b>Failover:</b> since SFUs hold live memory state, Room Service continuously heartbeats every SFU; if one dies, Signaling pushes a fresh standby SFU address to all callers so they auto-reconnect in ~1–2 seconds.",
              ) +
              rpCard(
                "bad",
                "Watch out for thundering-herd reconnects",
                "Never route 100% of a crashed SFU's 2,000 callers onto a single neighbor — spread rooms across multiple standby SFUs using consistent hashing.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key trade-offs that separate a senior Zoom design from a basic one",
        subtitle: "Topology, transport protocol, adaptive layering, and global SFU failover",
        chain: [
          "P2P → SFU → MCU",
          "UDP + FEC over TCP",
          "Simulcast vs SVC",
          "Multi-Region Cascade",
        ],
        items: [
          {
            badge: "Topology",
            label: "Hybrid P2P (1-on-1) + SFU (groups)",
            detail: "Avoids 73.5 Mbps P2P explosion and avoids 10–20× MCU server CPU costs.",
            tone: "ok",
          },
          {
            badge: "Transport",
            label: "UDP + FEC beats TCP head-of-line blocking",
            detail: "Skips stale frames to keep live audio under 150 ms; TCP/443 only via TURN fallback.",
            tone: "warn",
          },
          {
            badge: "Bitrate",
            label: "Simulcast (universal) + SVC (efficient)",
            detail: "Lets the SFU downgrade one slow viewer without affecting anyone else in the call.",
            tone: "info",
          },
          {
            badge: "Failover",
            label: "Cascaded edge SFUs + fast room migration",
            detail: "Private fiber links continents; Room Service migrates rooms across standby SFUs in ~1–2 s.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare the four core design trade-offs — topology, UDP vs TCP, Simulcast vs SVC, and global SFU cascading."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Match four real-world meeting scenarios to the winning architecture",
      scene: {
        kind: "conf-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "1-on-1 Private Call",
            html: true,
            text:
              rpPill("Pick · Direct P2P (Peer-to-Peer) + STUN", "ok") +
              rpFlow("Alice ↔ Bob directly over UDP", "Zero SFU server cost · Lowest latency", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two neighbors <b>talking directly over the backyard fence</b> instead of paying a telephone operator in another city to relay their voices!",
              ) +
              rpCard(
                "what",
                "Why Direct P2P (Peer-to-Peer) wins for 1-on-1 calls",
                "With only two participants, each laptop uploads just <b>1 stream (~1.5 Mbps)</b> and downloads <b>1 stream</b>. Using <b>STUN (Session Traversal Utilities for NAT)</b> to open a direct <b>UDP (User Datagram Protocol)</b> tunnel eliminates SFU bandwidth bills completely and trims latency to the bare physical minimum.",
              ) +
              rpCard(
                "good",
                "When to switch automatically",
                "The instant a 3rd participant clicks Join (or someone enables Cloud Recording), Signaling seamlessly migrates the room from P2P to an <b>SFU (Selective Forwarding Unit)</b>.",
              ),
          },
          {
            label: "50-Person Team Standup",
            html: true,
            text:
              rpPill("Pick · Regional SFU + Simulcast + Active Speaker", "ok") +
              rpFlow("1 Simulcast upload → SFU forwards top speaker + 8 tiles", "~2.5 Mbps up · ~3.1 Mbps down", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>moderated town-hall microphone</b> where the active speaker appears on the big screen in HD while everyone else stays visible in compact thumbnail tiles!",
              ) +
              rpCard(
                "what",
                "Why SFU + Simulcast + Last-N active speakers wins at 50 callers",
                "Uploading 49 P2P streams is impossible, and decoding 50 HD streams on a laptop melts the battery. The <b>SFU (Selective Forwarding Unit)</b> sends 720p only for the active speaker, 180p for the visible gallery page, and <b>pauses video forwarding completely</b> for off-screen participants while keeping audio active.",
              ) +
              rpCard(
                "why",
                "Bonus audio optimization",
                "The SFU inspects audio-level headers and forwards only the <b>top 3 loudest speakers</b> — stopping 47 silent microphones from wasting bandwidth.",
              ),
          },
          {
            label: "10,000-Viewer Town Hall",
            html: true,
            text:
              rpPill("Pick · SFU Stage + CDN (HLS / LL-HLS) Fan-Out", "warn") +
              rpFlow("5 panelists on SFU (<150 ms) → Transcoder → CDN", "10,000 viewers watch smoothly (2–5 s delay)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live TV panel show</b>: the 5 hosts on stage need zero-lag conversation with each other, while the 10,000 viewers watching at home happily accept a 3-second broadcast delay!",
              ) +
              rpCard(
                "what",
                "Why a pure SFU should NOT serve 10,000 passive viewers",
                "Ten thousand interactive <b>WebRTC (Web Real-Time Communication)</b> connections would consume 5 full SFU servers for a single company meeting. Instead, keep the 5 panelists on a low-latency <b>SFU</b>, pipe their composite feed into a transcoder, and fan out to 10,000 viewers via a global <b>CDN (Content Delivery Network)</b> using <b>HLS (HTTP Live Streaming)</b>.",
              ) +
              rpCard(
                "good",
                "How “Raise Hand” works in a Town Hall",
                "When a viewer is invited onto the stage to ask a live question, their client briefly joins the interactive SFU for 2 minutes, then drops back to the cheap CDN stream afterward.",
              ),
          },
          {
            label: "Strict Corporate Firewall",
            html: true,
            text:
              rpPill("Pick · TURN Relay over TLS Port 443", "warn") +
              rpFlow("UDP blocked by office firewall", "ICE falls back → TURN over TLS 443 succeeds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Delivering an urgent letter through the <b>only open front reception door (HTTPS port 443)</b> when every side entrance in a bank building is bolted shut!",
              ) +
              rpCard(
                "what",
                "Why TURN (Traversal Using Relays around NAT) guarantees 100% join rate",
                "Banks, hospitals, and hotel Wi-Fi networks frequently block all outbound <b>UDP (User Datagram Protocol)</b> traffic and symmetric <b>NAT (Network Address Translation)</b> mappings. Because <b>ICE (Interactive Connectivity Establishment)</b> probes a <b>TURN</b> server listening on <b>TLS (Transport Layer Security)</b> port 443 (which looks like normal web browsing), the call still connects reliably.",
              ) +
              rpCard(
                "bad",
                "Trade-off to mention in interviews",
                "TURN adds ~20–40 <b>ms (milliseconds)</b> and server egress cost, so we geo-locate TURN servers in the same edge data centers as our SFUs to keep the extra hop tiny.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see how room size and network rules change the winning video architecture."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "Whiteboard the full Zoom architecture and nail the 4 senior follow-ups",
      scene: {
        kind: "conf-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second whiteboard pitch", "ok") +
              rpFlow("Control: WebSocket Signal + Room Svc", "Media: STUN/TURN + Cascaded SFU (UDP + Simulcast)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Drawing <b>two clean highways on the whiteboard</b>: a tiny top lane for call setup (Signaling, Room Service, Meta DB) and a wide bottom expressway for live audio/video (STUN/TURN, Regional SFUs, Simulcast, Async Recorder)!",
              ) +
              rpCard(
                "what",
                "How to open your Zoom interview cleanly",
                "Start by stating the two hardest constraints: <b>mouth-to-ear latency under 150 ms (milliseconds)</b> and <b>50-person group bandwidth</b>. Immediately separate the reliable <b>TCP (Transmission Control Protocol)</b> control plane from the low-latency <b>UDP (User Datagram Protocol)</b> media plane routed through cascaded <b>SFU (Selective Forwarding Unit)</b> nodes.",
              ) +
              rpCard(
                "good",
                "Click Q1–Q4 to rehearse the top follow-up questions",
                "Every senior interviewer will drill into 50-person bandwidth math, corporate firewalls, UDP vs TCP lag, and slow Wi-Fi handling — walk through all four tabs!",
              ),
          },
          {
            label: "Q1 · 50-Person Bandwidth",
            html: true,
            text:
              rpPill("Q1 · Why not P2P mesh or MCU?", "warn") +
              rpFlow("P2P: 49 × 1.5 = 73.5 Mbps up (breaks!)", "SFU + Simulcast: ~2.5 Mbps up · ~3.1 Mbps down", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Comparing <b>hand-delivering 49 letters yourself</b> versus dropping <b>one bundle at a sorting hub</b> that forwards only the pages each reader actually wants!",
              ) +
              rpCard(
                "what",
                "The crisp answer to give the interviewer",
                "In a 50-person <b>P2P (Peer-to-Peer)</b> mesh, every laptop must upload 49 video streams (<code>49 × 1.5 = 73.5 Mbps</code>), crushing home Wi-Fi. An <b>MCU (Multipoint Control Unit)</b> fixes client upload but burns 10–20× server <b>CPU (Central Processing Unit)</b> decoding and re-encoding every frame. An <b>SFU (Selective Forwarding Unit)</b> is the sweet spot: each caller uploads 1 Simulcast bundle (~2.5 <b>Mbps (megabits per second)</b>) and downloads only the active speaker in 720p plus small gallery thumbnails.",
              ) +
              rpCard(
                "good",
                "Bonus point that impresses interviewers",
                "Add that we still use direct <b>P2P</b> for 1-on-1 calls to save server egress, and upgrade silently to an SFU the moment a 3rd caller joins.",
              ),
          },
          {
            label: "Q2 · Behind Firewall",
            html: true,
            text:
              rpPill("Q2 · How do callers behind NAT & firewalls connect?", "info") +
              rpFlow("ICE races Host → STUN (~85%)", "Blocked? → TURN relay over TLS 443 (~15%)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying your <b>house key (STUN)</b> first, and calling the <b>front-desk concierge (TURN)</b> only when the side gate is locked!",
              ) +
              rpCard(
                "what",
                "The crisp answer to give the interviewer",
                "Clients use <b>ICE (Interactive Connectivity Establishment)</b> over <b>WebRTC (Web Real-Time Communication)</b>. First, a lightweight <b>STUN (Session Traversal Utilities for NAT)</b> server reveals each laptop's public <b>IP (Internet Protocol)</b> behind home <b>NAT (Network Address Translation)</b> routers (~85% of calls connect directly via <b>UDP (User Datagram Protocol)</b>). If a strict office firewall blocks UDP, ICE automatically falls back to a <b>TURN (Traversal Using Relays around NAT)</b> server on <b>TLS (Transport Layer Security)</b> port 443.",
              ) +
              rpCard(
                "why",
                "Mention the cost trade-off",
                "Explicitly note that TURN relays every video byte through our servers, so we reserve it strictly as the ~15% fallback and co-locate TURN with our regional SFUs.",
              ),
          },
          {
            label: "Q3 · Lag vs Freezing",
            html: true,
            text:
              rpPill("Q3 · Why UDP instead of TCP for live video?", "bad") +
              rpFlow("TCP retransmit = +200 ms freeze", "UDP + jitter buffer + FEC = smooth live speech", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Listening to a <b>live concert</b>: you would rather miss a tiny 10-millisecond note and stay in sync with the band than pause the whole song to replay that note two seconds late!",
              ) +
              rpCard(
                "what",
                "The crisp answer to give the interviewer",
                "<b>TCP (Transmission Control Protocol)</b> enforces strict in-order delivery, so one dropped packet causes <b>head-of-line blocking</b> that freezes audio and video past our <b>150 ms (milliseconds)</b> <b>SLA (Service Level Agreement)</b>. Instead, we stream <b>RTP (Real-time Transport Protocol)</b> over <b>UDP (User Datagram Protocol)</b>, absorb tiny arrival variance with an adaptive jitter buffer, and mask 1–5% packet loss using <b>FEC (Forward Error Correction)</b>.",
              ) +
              rpCard(
                "good",
                "Audio always wins",
                "Always add that audio packets get higher priority and redundant FEC copies — because choppy audio ruins a call far faster than a momentary video blur.",
              ),
          },
          {
            label: "Q4 · Slow Wi-Fi",
            html: true,
            text:
              rpPill("Q4 · One user has 0.5 Mbps Wi-Fi — what happens?", "warn") +
              rpFlow("SFU detects congestion for that viewer only", "720p → 180p → audio-only (others stay 720p!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Turning down the <b>brightness on one passenger's airplane screen</b> without dimming the lights for everyone else in the cabin!",
              ) +
              rpCard(
                "what",
                "The crisp answer to give the interviewer",
                "Because every sender uploads <b>Simulcast</b> layers (720p, 360p, 180p) — or <b>SVC (Scalable Video Coding)</b> — the <b>SFU (Selective Forwarding Unit)</b> monitors each viewer's packet loss and bandwidth feedback independently. For the user on 0.5 <b>Mbps (megabits per second)</b> coffee-shop Wi-Fi, the SFU instantly drops their feed from 720p → 180p → audio-only, while all 49 other callers keep enjoying crisp 720p.",
              ) +
              rpCard(
                "good",
                "What if the SENDER has slow Wi-Fi?",
                "The sender's own congestion controller drops their 720p and 360p upload layers first, keeping 180p video + full-quality Opus audio alive so their voice stays crystal clear.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Zoom whiteboard pitch and click through Q1–Q4 to master the four hardest senior follow-up questions."],
      learned: 5,
    }),
  ],
};
