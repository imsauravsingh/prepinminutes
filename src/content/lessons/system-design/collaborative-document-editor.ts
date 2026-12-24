import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Design a Collaborative Editor (Docs) — Hard Practice System Design Lesson.
 * Core-concepts-first 8-step fresher-friendly blueprint (31 bespoke moments + 7 isometric System Diagram focus views):
 *   1 What Is It?         · Everyday end-user view: The Pain, Type Together, Auto Merge, Same Final Doc (zero jargon!)
 *   2 Core Design         · Live Edit Sync (WebSockets) vs Conflict-Free Merge (OT / CRDT)
 *   3 Scope & Sizing      · Scope, 50M DAU & QPS, WebSocket RAM, Op Log Storage, Doc Room Limits, Latency Budget
 *   4 System Diagram      · Interactive isometric flow — why each of the 9 boxes exists & its drawback
 *   5 Full Architecture   · Sticky Rooms, OT Transform, CRDT Tree, Live Presence, Op Log + Snapshots, Failover & Reconnect
 *   6 Trade-offs & Scale  · OT vs CRDT, Sticky vs Pub/Sub, Hot Viral Doc, Rich Text & Undo
 *   7 Scenarios           · Cloud Office (Docs), Offline-First Notes, Viral Public Doc, Live Code / Whiteboard
 *   8 Interview           · Full flow, Q1 · Simultaneous Typing, Q2 · OT vs CRDT, Q3 · Offline Reconnect, Q4 · Large Doc History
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

export const collaborativeDocumentEditorLesson: Lesson = {
  slug: "collaborative-document-editor",
  title: "Design a Collaborative Editor (Docs)",
  subtitle:
    "Design a real-time collaborative document editor like Google Docs: sync live keystrokes under 100 ms (milliseconds) over WebSockets, merge concurrent edits cleanly with OT (Operational Transformation) or CRDT (Conflict-Free Replicated Data Type), track cursors in Redis, and compact history into snapshots.",
  level: "Practice",
  minutes: 20,
  noLegend: true,
  nodes: [
    { id: "maya", label: "Maya", sub: "Chrome tab", shape: "laptop", color: "client", icon: "browser", u: 0, v: 0.8, size: 0.9 },
    { id: "leo", label: "Leo", sub: "Safari tab", shape: "laptop", color: "client", icon: "browser", u: 0, v: 7.2, size: 0.9 },
    { id: "lb", label: "Sticky\nGateway", sub: "docId → shard", shape: "hex", color: "lb", icon: "route", u: 5.5, v: 4, size: 0.94 },
    { id: "ws", label: "WebSocket\nHub", sub: "live doc rooms", shape: "hex", color: "server", icon: "server", u: 11, v: 4, size: 0.98 },
    { id: "engine", label: "OT / CRDT\nEngine", sub: "merge ops", shape: "hex", color: "cdn", icon: "cpu", u: 11, v: -2.8, size: 0.92 },
    { id: "presence", label: "Presence\nRedis", sub: "cursors · TTL", shape: "hex", color: "cache", icon: "users", u: 11, v: 10.8, size: 0.9 },
    { id: "oplog", label: "Op Log", sub: "append-only", shape: "cyl", color: "dns", icon: "layers", u: 17, v: -1.8, size: 0.84 },
    { id: "snap", label: "Snapshots", sub: "S3 blobs", shape: "cyl", color: "db", icon: "cloud", u: 17, v: 4, size: 0.84 },
    { id: "db", label: "Meta DB", sub: "docs & ACLs", shape: "cyl", color: "db", icon: "db", u: 17, v: 9.8, size: 0.84 },
  ],
  links: [
    { a: "maya", b: "lb", via: [[2.8, 0.8], [2.8, 4]] },
    { a: "leo", b: "lb", via: [[2.8, 7.2], [2.8, 4]] },
    { a: "lb", b: "ws" },
    { a: "ws", b: "engine" },
    { a: "ws", b: "presence", dash: true },
    { a: "engine", b: "oplog", via: [[14, -2.8], [14, -1.8]] },
    { a: "ws", b: "snap" },
    { a: "oplog", b: "snap", dash: true },
    { a: "ws", b: "db", via: [[14, 4], [14, 9.8]] },
  ],
  metricsSpec: [],
  learn: [
    "Route everyone editing the same document to a sticky WebSocket Hub room for sub-100 ms (milliseconds) live keystroke sync",
    "Resolve simultaneous edits cleanly using OT (Operational Transformation) or CRDT (Conflict-Free Replicated Data Type) so every screen converges to the exact same text",
    "Separate ephemeral cursor presence (Redis with short TTL (Time To Live)) from durable text edits (append-only Op Log + periodic S3 Snapshots)",
    "Handle offline edits, WebSocket server crashes, viral 10,000-viewer documents, and per-user undo without losing a single character",
    "Deliver a crisp 30-second senior interview pitch covering sizing, OT vs CRDT trade-offs, reconnect recovery, and large document history",
  ],
  steps: [
    base({
      short: "What Is It?",
      tag: "PROBLEM",
      title: "First, see what a collaborative editor does for everyday teammates",
      scene: {
        kind: "col-intro",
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
              rpFlow("Email Report_v3_FINAL2.docx", "Two copies collide · Edits overwritten", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two friends photocopying a <b>paper essay</b>, editing their own copies in separate rooms, and then realizing nobody knows whose paragraphs to keep!",
              ) +
              rpCard(
                "what",
                "Why teammates hate emailing file attachments",
                "Maya and Leo both edit the launch announcement at the same time. When they email files back and forth, one person's fixes accidentally wipe out the other's work. Press <b>Next</b> to open one shared live page instead!",
              ),
          },
          {
            label: "2 · Type Together",
            html: true,
            text:
              rpPill("User action · Same live page", "info") +
              rpFlow("Maya & Leo open one link", "Colored cursors appear · Live typing", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Standing side by side at a <b>shared whiteboard with two different colored markers</b> — you can see exactly where your teammate is writing in real time!",
              ) +
              rpCard(
                "what",
                "What happens when both open the link",
                "Both Maya and Leo see the same document instantly. A blue cursor shows where Maya is typing and an amber cursor shows where Leo is editing — no saving, emailing, or refreshing required.",
              ),
          },
          {
            label: "3 · Auto Merge",
            html: true,
            text:
              rpPill("Magic moment · Simultaneous edits", "warn") +
              rpFlow("Both edit line 1 at once", "Editor blends both changes cleanly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>smart co-pilot</b> watching two people rearrange sticky notes on a board at the exact same second and gently shifting the spacing so neither note covers the other!",
              ) +
              rpCard(
                "what",
                "Why typing at the exact same second still works",
                "Even if Maya inserts a word at the start of a sentence while Leo fixes a typo at the end of that same sentence, the editor shifts positions automatically so <b>neither person's typing is lost or scrambled</b>.",
              ),
          },
          {
            label: "4 · Same Final Doc",
            html: true,
            text:
              rpPill("End payoff · Instant save & match", "ok") +
              rpFlow("Every edit saved live", "Both screens show 100% identical text", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>living master notebook</b> that auto-saves every pen stroke and remembers yesterday's pages so you can always rewind if someone deletes a paragraph by mistake!",
              ) +
              rpCard(
                "what",
                "Why teams rely on tools like Google Docs & Notion",
                "Maya and Leo finish with the exact same clean document, zero lost edits, and full version history. Real apps like <b>Google Docs</b>, <b>Notion</b>, <b>Figma</b>, and <b>VS Code Live Share</b> solve this exact challenge under the hood.",
              ),
          },
        ],
      },
      text: ["Walk through 1→4 to see the everyday user experience of real-time co-editing before diving into backend architecture."],
      learned: 1,
    }),

    base({
      short: "Core Design",
      tag: "PROBLEM",
      title: "Two core challenges every collaborative editor must solve",
      scene: {
        kind: "col-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Design",
        moments: [
          {
            label: "1 · Live Edit Sync (WebSockets)",
            html: true,
            text:
              rpPill("Challenge 1 · Sub-100 ms delivery", "info") +
              rpFlow("Keystroke op (~100 B)", "WebSocket Hub → Peers in < 100 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a teammate on an <b>open walkie-talkie channel</b> instead of mailing a fresh letter every time you type a word — tiny messages fly both ways instantly!",
              ) +
              rpCard(
                "what",
                "Why we send tiny operations over WebSockets (not whole files)",
                "If Maya types one letter in a 50-page document, uploading the entire 2 MB file over <b>HTTP (Hypertext Transfer Protocol)</b> would be painfully slow and overwrite Leo's work. Instead, each browser keeps a persistent <b>WebSocket</b> connection open to a document room and streams tiny <b>JSON (JavaScript Object Notation)</b> edit operations like <code>insert(pos: 4, char: 'a')</code> (~100 bytes) in under <b>100 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "good",
                "Local optimistic rendering = 0 ms feel",
                "Maya's browser paints her keystroke on screen immediately (0 ms) while sending the operation in the background — so typing always feels as snappy as a local notepad.",
              ),
          },
          {
            label: "2 · Conflict-Free Merge (OT / CRDT)",
            html: true,
            text:
              rpPill("Challenge 2 · Strong Eventual Consistency", "warn") +
              rpFlow("Concurrent ops arrive in different orders", "OT / CRDT → Identical final text", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two accountants updating the same spreadsheet simultaneously: if Maya inserts a new row at the top, Leo's note for “Row 5” must automatically shift down to “Row 6” so both sheets match!",
              ) +
              rpCard(
                "what",
                "Why naive last-write-wins corrupts collaborative text",
                "Suppose the doc says <code>CAT</code>. Maya inserts <code>S</code> at index 0 (<code>SCAT</code>) while Leo deletes index 2 (<code>CA</code>). Without a merge algorithm, Leo applies Maya's op on <code>CA</code> and gets <code>SCA</code>, while Maya deletes index 2 of <code>SCAT</code> (which is now <code>A</code>!) and gets <code>SCT</code> — permanently diverged! Both <b>OT (Operational Transformation)</b> and <b>CRDT (Conflict-Free Replicated Data Type)</b> guarantee every client converges to the exact same text.",
              ) +
              rpCard(
                "why",
                "The big architectural fork",
                "<b>OT (Operational Transformation)</b> uses a central server to sequence and shift indexes (Google Docs), whereas <b>CRDT (Conflict-Free Replicated Data Type)</b> gives every character a unique ID so edits merge in any order — even offline or <b>P2P (Peer-to-Peer)</b>.",
              ),
          },
        ],
      },
      text: ["Click Live Edit Sync (WebSockets) and Conflict-Free Merge (OT / CRDT) to see the two pillars behind Google Docs."],
      learned: 1,
    }),

    base({
      short: "Scope & Sizing",
      tag: "TECHNIQUE",
      title: "Size users, live WebSockets, keystroke QPS, and storage first",
      scene: {
        kind: "col-sizing",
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
              rpFlow("In scope: Live editing + Cursors + Offline + History", "SLA: < 100 ms p99 · Zero lost edits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Agreeing whether you are building a <b>fast shared notebook</b> or a full video-conferencing suite before drawing a single box on the whiteboard!",
              ) +
              rpCard(
                "what",
                "Functional & non-functional scope",
                "<b>In scope:</b> real-time multi-user rich-text editing (~100 concurrent editors per doc), live colored cursors, offline edits with automatic reconnect, and version history.<br/><b>Out of scope for MVP:</b> comment threads, embedded spreadsheets, and live video chat.<br/><b>Non-functional SLA (Service Level Agreement):</b> keystroke sync under <b>100 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>, zero lost edits, and Strong Eventual Consistency.",
              ) +
              rpCard(
                "why",
                "Why this scope wins interviews",
                "Calling out the <b>~100 concurrent editors per doc</b> limit up front immediately shows you understand WebSocket fan-out costs before the interviewer even asks!",
              ),
          },
          {
            label: "2 · 50M DAU · QPS",
            html: true,
            text:
              rpPill("Traffic math · Write-heavy bursts", "warn") +
              rpFlow("50M DAU → ~2M peak sockets", "~500K active typists → ~1M ops/s peak QPS", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting how many shoppers are <b>inside a mall right now</b> (concurrent sockets) versus how many are actively <b>at the checkout register</b> (typing operations per second)!",
              ) +
              rpCard(
                "what",
                "Back-of-the-envelope DAU (Daily Active Users) & QPS (Queries Per Second)",
                "• <b>Users:</b> <b>50M DAU (Daily Active Users)</b>, ~10M active documents per day.<br/>• <b>Concurrent WebSockets:</b> at ~15 min average session/day, steady concurrency is <code>50M × (15 / 1440) ≈ 520K</code>; at 4× peak hours, plan for <b>~2 million concurrent WebSockets</b>.<br/>• <b>Peak operation QPS (Queries Per Second):</b> if 25% of peak users (~500K) are actively typing and clients batch keystrokes every ~500 <b>ms (milliseconds)</b> (2 ops/s), peak write throughput hits <b>~1 million ops/s</b>.",
              ) +
              rpCard(
                "good",
                "Why client-side batching matters",
                "Batching keystrokes every 200–500 <b>ms (milliseconds)</b> (or per word burst) cuts network frames by 3–5× while still feeling instantaneous to teammates.",
              ),
          },
          {
            label: "3 · WebSocket RAM",
            html: true,
            text:
              rpPill("Connection memory sizing", "info") +
              rpFlow("2M sockets × 10 KB RAM", "≈ 20 GB total → ~40–50 WebSocket servers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting how many <b>phone operators</b> you need if each operator can comfortably hold 50,000 open lines on their desk without running out of memory!",
              ) +
              rpCard(
                "what",
                "Sizing WebSocket Hub RAM (Random Access Memory)",
                "• Each persistent WebSocket connection plus its room metadata uses roughly <b>10 KB</b> of <b>RAM (Random Access Memory)</b>.<br/>• <b>Cluster total:</b> 2M sockets × 10 KB ≈ <b>20 GB (gigabytes)</b> of socket state (plus ~100 <b>GB (gigabytes)</b> for active document text buffers in memory).<br/>• <b>Server count:</b> At ~50,000 connections per machine, <b>40–50 WebSocket Hub servers</b> comfortably handle peak traffic with headroom for rolling deploys and failover.",
              ) +
              rpCard(
                "why",
                "Why we do not cram 500K sockets on 4 giant boxes",
                "Smaller ~50K-socket shards limit the <b>blast radius</b>: if one WebSocket server crashes, only ~2.5% of active documents need to reconnect.",
              ),
          },
          {
            label: "4 · Op Log Storage",
            html: true,
            text:
              rpPill("Compaction saves 9× disk", "ok") +
              rpFlow("5B ops/day × 100 B = 500 GB/day raw", "Compacted snapshots ≈ 20 TB/year", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>film reel of every single brush stroke</b> from the last 10 minutes, then snapping one crisp photo of the finished painting and archiving the old strokes!",
              ) +
              rpCard(
                "what",
                "Sizing the Op Log and Snapshots",
                "• <b>Daily edits:</b> 10M active docs/day × 500 ops/doc = <b>5 billion ops/day</b>.<br/>• <b>Raw Op Log:</b> 5B ops × ~100 bytes per <b>JSON (JavaScript Object Notation)</b>/binary op = <b>500 GB (gigabytes)/day</b> (~182.5 <b>TB (terabytes)/year</b> raw).<br/>• <b>Compacted Snapshots:</b> periodically folding old ops into compressed snapshots cuts long-term object storage by ~9× down to <b>~20 TB (terabytes)/year</b>.",
              ) +
              rpCard(
                "good",
                "Fast doc loading bonus",
                "Opening a 2-year-old doc fetches <b>1 snapshot + the last ~50 ops</b> (~20 <b>ms (milliseconds)</b>) instead of replaying 100,000 historical keystrokes!",
              ),
          },
          {
            label: "5 · Doc Room Limits",
            html: true,
            text:
              rpPill("Fan-out math · O(N) per op", "warn") +
              rpFlow("100 editors × 10 ops/s = 1,000 msgs/s", "10,000 viewers → Read-only CDN fan-out", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>roundtable meeting vs a stadium keynote</b>: 100 people can pass the microphone around one table, but 10,000 spectators should watch on the jumbotron instead of crowding the stage!",
              ) +
              rpCard(
                "what",
                "Why collaborative rooms cap active editors around ~100",
                "Every edit in a document with <code>N</code> connected editors must be broadcast to the other <code>N − 1</code> editors. At <code>N = 100</code> editors and 10 ops/s, that is a modest <b>1,000 outbound messages/s</b>. If a viral doc gets 10,000 visitors, broadcasting every keystroke to all 10,000 sockets would create <b>100,000 msgs/s on one server</b> — so viewers auto-switch to read-only cached snapshots.",
              ) +
              rpCard(
                "why",
                "Real-world Google Docs behavior",
                "This is the exact reason Google Docs allows ~100 simultaneous editors and automatically shifts extra visitors into view-only mode!",
              ),
          },
          {
            label: "6 · Latency Budget",
            html: true,
            text:
              rpPill("End-to-end < 100 ms p99", "ok") +
              rpFlow("0 ms local paint + 20 ms net + 10 ms merge + 25 ms fan-out", "≈ 55 ms typical (< 100 ms SLA)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay race with a 100-millisecond stopwatch</b> — you budget exact milliseconds for every runner so nobody slows down the finish!",
              ) +
              rpCard(
                "what",
                "Where every millisecond goes",
                "• <b>Author's screen:</b> <b>0 ms (milliseconds)</b> (optimistic local render).<br/>• <b>Client → Sticky WebSocket Hub:</b> ~20 <b>ms (milliseconds)</b>.<br/>• <b>OT / CRDT transform + Op Log append:</b> ~10 <b>ms (milliseconds)</b> (in-memory room state + async disk flush or fast quorum log).<br/>• <b>Hub → Teammates' screens:</b> ~25 <b>ms (milliseconds)</b>.<br/>Total peer visibility ≈ <b>~55 ms</b> typical, safely under our <b>100 ms (milliseconds)</b> <b>p99 (99th percentile)</b> <b>SLA (Service Level Agreement)</b>.",
              ) +
              rpCard(
                "good",
                "Why sticky in-memory rooms are essential",
                "Avoiding a database round-trip before broadcasting saves ~15–30 <b>ms (milliseconds)</b> on every single keystroke!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "From 50M DAU sizing to a sub-100 ms collaborative editing budget",
        subtitle: "How concurrency, RAM, compaction, and fan-out limits shape the architecture",
        chain: [
          "50M DAU (~2M Sockets)",
          "~1M Peak Ops/s",
          "40–50 WS Hubs (20 GB)",
          "500 GB/d → 20 TB/yr",
          "< 100 ms p99 Sync",
        ],
        items: [
          {
            badge: "Sockets",
            label: "2M peak WebSockets across ~40–50 hubs",
            detail: "~10 KB RAM per socket (~20 GB cluster socket state); ~50K sockets/node limits crash blast radius.",
            tone: "info",
          },
          {
            badge: "Ops/s",
            label: "~1M peak ops/s with 200–500 ms client batching",
            detail: "500K active peak typists sending ~2 batched frames/sec keeps network overhead lean.",
            tone: "warn",
          },
          {
            badge: "Storage",
            label: "500 GB/day raw Op Log → ~20 TB/year compacted",
            detail: "Periodic snapshots fold hundreds of tiny ops into one fast-loading compressed blob.",
            tone: "ok",
          },
          {
            badge: "Fan-out",
            label: "~100 active editors/room + < 100 ms p99 SLA",
            detail: "Sticky in-memory rooms keep peer sync around ~55 ms; viral viewers shift to read-only CDN snapshots.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→6 to size 50M DAU, 2M peak WebSockets, 1M ops/s, Op Log compaction, and the sub-100 ms latency budget."],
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
      show: ["maya", "leo", "lb", "ws", "engine", "presence", "oplog", "snap", "db"],
      flows: [
        { from: "maya", to: "lb", kind: "request", count: 2, speed: 0.52, label: "op A" },
        { from: "leo", to: "lb", kind: "request", count: 2, speed: 0.52, label: "op B" },
        { from: "lb", to: "ws", kind: "request", count: 3, speed: 0.58, label: "doc-42" },
        { from: "ws", to: "engine", kind: "lookup", count: 2, speed: 0.56, label: "merge" },
        { from: "engine", to: "oplog", kind: "request", count: 2, speed: 0.44, label: "append" },
        { from: "ws", to: "presence", kind: "health", count: 1, speed: 0.38, label: "cursor" },
        { from: "oplog", to: "snap", kind: "health", count: 1, speed: 0.3, label: "compact" },
        { from: "ws", to: "db", kind: "lookup", count: 1, speed: 0.35, label: "ACL" },
      ],
      captions: {
        ws: "sticky room · <100 ms",
      },
      explains: "snap",
      text: ["Step through each box below to see what it does, why we added it, and its trade-off or drawback."],
      focus: [
        {
          id: "full",
          label: "1 · Map",
          title: "Full Collaborative Editor Architecture — End to End",
          html: true,
          view: {
            explains: "snap",
            show: ["maya", "leo", "lb", "ws", "engine", "presence", "oplog", "snap", "db"],
            flows: [
              { from: "maya", to: "lb", kind: "request", count: 2, speed: 0.52, label: "op A" },
              { from: "leo", to: "lb", kind: "request", count: 2, speed: 0.52, label: "op B" },
              { from: "lb", to: "ws", kind: "request", count: 3, speed: 0.58, label: "doc-42" },
              { from: "ws", to: "engine", kind: "lookup", count: 2, speed: 0.56, label: "merge" },
              { from: "engine", to: "oplog", kind: "request", count: 2, speed: 0.44, label: "append" },
              { from: "ws", to: "presence", kind: "health", count: 1, speed: 0.38, label: "cursor" },
              { from: "oplog", to: "snap", kind: "health", count: 1, speed: 0.3, label: "compact" },
              { from: "ws", to: "db", kind: "lookup", count: 1, speed: 0.35, label: "ACL" },
            ],
            captions: {
              ws: "sticky room · <100 ms",
            },
          },
          text:
            rpPill("Live Blueprint · 2M peak sockets", "info") +
            rpFlow("Maya & Leo → Sticky Gateway → WS Hub", "OT/CRDT + Op Log + Snapshots + Presence", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A live newsroom editing one breaking story: a receptionist (<b>Sticky Gateway</b>) sends both reporters to the same editing room (<b>WebSocket Hub</b>), a copy editor (<b>OT/CRDT Engine</b>) blends their sentences, a seating chart (<b>Presence Redis</b>) tracks where each pen is, a ticker tape (<b>Op Log</b>) records every change, an archivist (<b>Snapshots</b>) binds clean editions, and a directory (<b>Meta DB</b>) checks who has edit permission!",
            ) +
            rpCard(
              "what",
              "How to walk through this diagram",
              "Press <b>Next point →</b> (or click any pill below) to isolate each component one by one, learn <b>why we added it</b>, and spot its <b>drawback or trade-off</b>.",
            ),
        },
        {
          id: "ws",
          label: "2 · Socket Hub",
          title: "Sticky Gateway & WebSocket Hub — Real-Time Document Rooms",
          html: true,
          view: {
            explains: "ws",
            show: ["maya", "leo", "lb", "ws"],
            flows: [
              { from: "maya", to: "lb", kind: "request", count: 2, speed: 0.52, label: "WSS" },
              { from: "leo", to: "lb", kind: "request", count: 2, speed: 0.52, label: "WSS" },
              { from: "lb", to: "ws", kind: "request", count: 3, speed: 0.58, label: "hash(docId)" },
              { from: "ws", to: "lb", kind: "response", count: 2, speed: 0.58, label: "broadcast" },
            ],
            captions: {
              lb: "consistent hash(docId)",
              ws: "~50K sockets/node",
            },
          },
          text:
            rpPill("Real-Time Layer · Sticky Rooms", "info") +
            rpFlow("hash(docId) → Same WebSocket Hub", "Direct in-memory broadcast (< 100 ms)", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An office lobby receptionist sending everyone invited to <b>Meeting Room 42</b> into the exact same room so they can talk directly instead of phoning between floors!",
            ) +
            rpCard(
              "what",
              "Why we use Sticky Gateway + WebSocket Hub",
              "Consistent hashing on <code>docId</code> routes Maya and Leo to the <b>same stateful WebSocket Hub</b>. Keeping the active document room in local <b>RAM (Random Access Memory)</b> eliminates cross-server pub/sub hops and delivers edits in under <b>100 ms (milliseconds)</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without it",
              "Stateful rooms make server crashes harder than stateless <b>HTTP (Hypertext Transfer Protocol)</b> <b>API (Application Programming Interface)</b> servers: if a hub dies, its ~50K sockets must reconnect and re-hydrate from the Op Log, and one viral doc can create a <b>hot shard</b>.",
            ),
        },
        {
          id: "engine",
          label: "3 · OT/CRDT",
          title: "OT / CRDT Merge Engine — Conflict-Free Convergence",
          html: true,
          view: {
            explains: "engine",
            show: ["maya", "leo", "ws", "engine"],
            flows: [
              { from: "maya", to: "ws", kind: "request", count: 1, speed: 0.48, label: "ins(0,'S')" },
              { from: "leo", to: "ws", kind: "request", count: 1, speed: 0.48, label: "del(2)" },
              { from: "ws", to: "engine", kind: "lookup", count: 2, speed: 0.56, label: "transform" },
              { from: "engine", to: "ws", kind: "response", count: 2, speed: 0.56, label: "rev #43" },
            ],
            captions: {
              engine: "deterministic merge",
            },
          },
          text:
            rpPill("Core Brain · Zero Text Corruption", "ok") +
            rpFlow("Concurrent ops (Maya + Leo)", "Transformed & ordered → Same final doc", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "An air-traffic controller sequencing two planes arriving at the same runway — shifting the second plane's coordinates slightly so both land smoothly with zero collision!",
            ) +
            rpCard(
              "what",
              "Why we need an OT (Operational Transformation) / CRDT Engine",
              "Network packets arrive in unpredictable order. The merge engine either sequences and shifts character offsets (<b>OT (Operational Transformation)</b>) or merges unique character IDs (<b>CRDT (Conflict-Free Replicated Data Type)</b>) so Maya and Leo converge to <b>100% identical text</b>.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "<b>OT</b> requires a single authoritative sequencer per doc (harder for long offline / <b>P2P (Peer-to-Peer)</b>), while <b>CRDT</b> stores extra metadata per character and tombstones for deleted text, increasing <b>RAM (Random Access Memory)</b> usage.",
            ),
        },
        {
          id: "presence",
          label: "4 · Presence",
          title: "Presence Redis — Live Cursors & Active Avatars",
          html: true,
          view: {
            explains: "presence",
            show: ["maya", "leo", "ws", "presence"],
            flows: [
              { from: "maya", to: "ws", kind: "health", count: 1, speed: 0.45, label: "cursor: 42" },
              { from: "ws", to: "presence", kind: "health", count: 2, speed: 0.5, label: "SETEX 30s" },
              { from: "ws", to: "leo", kind: "response", count: 1, speed: 0.45, label: "show Maya" },
            ],
            captions: {
              presence: "ephemeral · 30s TTL",
            },
          },
          text:
            rpPill("Ephemeral Layer · Fast & Disposable", "ok") +
            rpFlow("Cursor move (throttled ~100 ms)", "Redis RAM with 30s TTL → Never hits disk", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>dry-erase “Who Is In The Office” board</b> by the door — super helpful right now, erased automatically when someone leaves, and never filed into permanent legal archives!",
            ) +
            rpCard(
              "what",
              "Why cursor presence lives in Redis instead of the Op Log",
              "Users move their cursor and highlight text 10× more often than they type, yet nobody needs to replay cursor positions from 3 weeks ago. Storing presence in <b>Redis</b> <b>RAM (Random Access Memory)</b> with a short 30-second expiry keeps disk I/O at zero and auto-cleans crashed tabs.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Presence is <b>best-effort and volatile</b>: if Redis restarts, teammates' colored cursors vanish for a second until their next heartbeat — totally acceptable because text edits stay safe in the Op Log.",
            ),
        },
        {
          id: "oplog",
          label: "5 · Op Log",
          title: "Append-Only Op Log — Durable Edit History & Crash Recovery",
          html: true,
          view: {
            explains: "oplog",
            show: ["ws", "engine", "oplog", "snap"],
            flows: [
              { from: "ws", to: "engine", kind: "lookup", count: 2, speed: 0.54, label: "op #43" },
              { from: "engine", to: "oplog", kind: "request", count: 2, speed: 0.5, label: "append rev" },
              { from: "oplog", to: "snap", kind: "health", count: 1, speed: 0.34, label: "compact" },
            ],
            captions: {
              oplog: "ordered by (docId, rev)",
            },
          },
          text:
            rpPill("Durability Layer · Zero Lost Edits", "warn") +
            rpFlow("Accepted op (docId, rev #43)", "Sequential append to partitioned log", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>bank transaction ledger</b> where every deposit and withdrawal is written on a new line in order — never erasing past lines, so you can always rebuild the exact balance after a power outage!",
            ) +
            rpCard(
              "what",
              "Why we persist an append-only Op Log",
              "Instead of rewriting a huge document blob on disk every time someone types one letter, we append a tiny ~100-byte record keyed by <code>(docId, rev)</code>. Sequential appends are blazingly fast, guarantee zero lost edits if a WebSocket Hub crashes, and power “catch me up since rev #40” on reconnect.",
            ) +
            rpCard(
              "bad",
              "Drawback / What breaks without compaction",
              "Left alone, an Op Log grows forever (~500 <b>GB (gigabytes)</b>/day across all docs), and opening a year-old doc would mean replaying 100,000 tiny ops — which is why we pair it with <b>Snapshots</b>!",
            ),
        },
        {
          id: "snap",
          label: "6 · Snapshots",
          title: "Snapshot Store (S3) — Fast Doc Opens & Version History",
          html: true,
          view: {
            explains: "snap",
            show: ["ws", "oplog", "snap"],
            flows: [
              { from: "oplog", to: "snap", kind: "health", count: 2, speed: 0.42, label: "every ~100 ops" },
              { from: "snap", to: "ws", kind: "response", count: 2, speed: 0.5, label: "fast load" },
            ],
            captions: {
              snap: "compressed S3 blobs",
            },
          },
          text:
            rpPill("Compaction Layer · Fast Open", "info") +
            rpFlow("Snapshot @ rev #500 + Ops #501–512", "Doc opens in ~20 ms · 9× smaller storage", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "A <b>video-game checkpoint save</b>: instead of replaying every button press from Level 1 when you turn the console back on, you load Checkpoint 50 and only replay the last few steps!",
            ) +
            rpCard(
              "what",
              "Why we compact Op Logs into periodic Snapshots",
              "A background worker folds every ~100–500 ops (or every 5 minutes of editing) into a single compressed document snapshot stored in cheap object storage (like S3). Opening a doc fetches <b>1 snapshot + a handful of recent ops</b>, and users can browse clean named Version History checkpoints.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "Compaction adds background compute cost and requires careful version fencing so a slow compactor never overwrites a newer snapshot.",
            ),
        },
        {
          id: "db",
          label: "7 · Meta DB",
          title: "Metadata Database — Document Catalog & Access Permissions",
          html: true,
          view: {
            explains: "db",
            show: ["maya", "ws", "db"],
            flows: [
              { from: "maya", to: "ws", kind: "request", count: 1, speed: 0.5, label: "open doc-42" },
              { from: "ws", to: "db", kind: "lookup", count: 2, speed: 0.48, label: "check ACL" },
              { from: "db", to: "ws", kind: "response", count: 1, speed: 0.48, label: "Editor OK" },
            ],
            captions: {
              db: "titles · folders · ACLs",
            },
          },
          text:
            rpPill("Control Plane · Security & Catalog", "info") +
            rpFlow("Handshake → Check Meta DB (ACL)", "Allow Editor / Viewer / 403 Forbidden", "ok") +
            rpCard(
              "tip",
              "Think of it like…",
              "The <b>hotel front desk guest list</b>: it checks your ID once when you arrive and hands you either an “Editor” keycard or a “View-Only” pass — without sitting inside your room listening to every word!",
            ) +
            rpCard(
              "what",
              "Why Metadata stays separate from live keystrokes",
              "A relational <b>DB (Database)</b> (PostgreSQL / Spanner) stores document titles, folders, owners, sharing links, and access permissions (<b>ACLs (Access Control Lists)</b>) with strong consistency. The WebSocket Hub checks permissions once on connection (and listens for revoke events) so the <b>DB (Database)</b> is never touched during live typing.",
            ) +
            rpCard(
              "bad",
              "Drawback / Trade-off",
              "If an owner revokes Leo's access while his WebSocket is already open, caching permissions in the hub means you must push an explicit <b>revoke event</b> to kick Leo out immediately instead of waiting for a reconnect.",
            ),
        },
      ],
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end Collaborative Editor system diagram",
        subtitle: "How Maya and Leo's keystrokes flow from browser to sticky rooms, OT/CRDT merge, Op Log, and Snapshots",
        chain: [
          "Maya & Leo (WebSocket)",
          "Sticky Gateway (docId)",
          "WebSocket Hub Room",
          "OT / CRDT Engine",
          "Op Log → S3 Snapshots",
          "Redis Presence + Meta DB",
        ],
        items: [
          {
            badge: "Entry",
            label: "Sticky Gateway + WebSocket Hub",
            detail: "Routes all editors of doc-42 to the same stateful hub so in-memory rooms broadcast under 100 ms.",
            tone: "info",
          },
          {
            badge: "Merge",
            label: "OT / CRDT Merge Engine",
            detail: "Transforms or merges concurrent operations deterministically so every client reaches identical text.",
            tone: "ok",
          },
          {
            badge: "Presence",
            label: "Presence Redis (30s TTL)",
            detail: "Keeps noisy cursor and selection broadcasts in ephemeral RAM, off the durable write path.",
            tone: "ok",
          },
          {
            badge: "Durability",
            label: "Append-Only Op Log + S3 Snapshots",
            detail: "Persists every op sequentially for zero data loss, then compacts into snapshots for ~20 ms doc loads.",
            tone: "warn",
          },
          {
            badge: "Metadata",
            label: "Relational Meta DB (Docs & ACLs)",
            detail: "Handles folders, titles, and strongly consistent sharing permissions checked on handshake.",
            tone: "info",
          },
        ],
      },
      learned: 2,
    }),

    base({
      short: "Full Architecture",
      tag: "TECHNIQUE",
      title: "Walk through all 6 production mechanics from sticky rooms to crash recovery",
      scene: {
        kind: "col-architecture",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Full Architecture",
        moments: [
          {
            label: "1 · Sticky Rooms",
            html: true,
            text:
              rpPill("Stage 1 · Consistent hash by docId", "info") +
              rpFlow("hash(doc-42) → Hub #3", "All editors share 1 in-memory room", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending every player joining <b>Game Table #42</b> to the same dealer instead of seating them at five different tables and shouting moves across the casino!",
              ) +
              rpCard(
                "what",
                "How sticky routing powers low-latency collaboration",
                "The edge gateway hashes <code>docId</code> on a consistent hash ring so Maya, Leo, and their teammates all land on <b>WebSocket Hub #3</b>. That single node holds the document's live state in <b>RAM (Random Access Memory)</b>, assigns strict revision numbers, and fans out edits directly over open sockets.",
              ) +
              rpCard(
                "good",
                "Why this beats random load balancing",
                "Zero cross-server coordination per keystroke keeps merge + broadcast latency around <b>~10–25 ms (milliseconds)</b>.",
              ),
          },
          {
            label: "2 · OT Transform",
            html: true,
            text:
              rpPill("Stage 2 · Operational Transformation", "ok") +
              rpFlow("Maya ins(0,'S') + Leo del(2) on 'CAT'", "Transform Leo → del(3) → Both get 'SCA'", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Inserting a new chapter at the front of a book and automatically <b>bumping every later page number up by 1</b> so everyone's bookmarks still point to the exact right sentence!",
              ) +
              rpCard(
                "what",
                "How OT (Operational Transformation) resolves simultaneous typing",
                "Starting from <code>CAT</code> (rev #1), Maya sends <code>ins(0, 'S')</code> and Leo sends <code>del(2)</code> concurrently. Hub #3 receives Maya first (rev #2: <code>SCAT</code>). When Leo's op arrives based on rev #1, the <b>OT (Operational Transformation)</b> engine sees Maya inserted before index 2, transforms Leo's op into <code>del(3)</code>, applies it to get <code>SCA</code> (rev #3), and sends the transformed op to Maya — <b>both screens show <code>SCA</code></b>!",
              ) +
              rpCard(
                "why",
                "The golden rule of OT",
                "Clients send at most <b>one unacknowledged batch in flight</b> (buffering extra local keystrokes until the server ACKs), which keeps the OT state machine simple and bug-free (Google Docs' Jupiter protocol).",
              ),
          },
          {
            label: "3 · CRDT Tree",
            html: true,
            text:
              rpPill("Stage 3 · Conflict-Free Replicated Data Type", "info") +
              rpFlow("Every char gets unique ID (site, clock)", "Merge in any order → Same result", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Labeling every bead on a necklace with a <b>unique serial number and “which bead I go after”</b> — even if two friends string beads offline on separate flights, snapping them together always produces the exact same necklace!",
              ) +
              rpCard(
                "what",
                "How a CRDT (Conflict-Free Replicated Data Type) merges without a central sequencer",
                "Instead of fragile array indexes like “position 2”, a sequence <b>CRDT (Conflict-Free Replicated Data Type)</b> (such as RGA, LSEQ, or YATA/Yjs) gives every character a globally unique ID <code>(siteId, logicalClock)</code> and links it to its left neighbor. Concurrent inserts at the same spot break ties deterministically by <code>siteId</code>, and deletes mark a character as a <b>tombstone</b>. Operations commute in <i>any</i> order — perfect for offline-first and <b>P2P (Peer-to-Peer)</b> apps.",
              ) +
              rpCard(
                "bad",
                "The trade-off to watch",
                "Storing per-character IDs and tombstones uses more <b>RAM (Random Access Memory)</b> and disk than plain text, so production CRDT libraries compress consecutive typed characters into runs (blocks) and garbage-collect old tombstones.",
              ),
          },
          {
            label: "4 · Live Presence",
            html: true,
            text:
              rpPill("Stage 4 · Ephemeral cursor pipeline", "ok") +
              rpFlow("Cursor / selection → Throttled 100 ms", "Redis RAM (30s TTL) → Peer avatars", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Laser pointers on a projector screen</b>: everyone sees where teammates are pointing in real time, and when someone turns their pointer off, it leaves zero permanent mark on the slide!",
              ) +
              rpCard(
                "what",
                "Keeping cursors smooth without overloading storage",
                "Cursor updates are throttled on the client (every ~100 <b>ms (milliseconds)</b>), transformed alongside text edits so cursors never drift off their word, and stored in <b>Redis</b> with a 30-second expiry. They bypass the Op Log and Snapshots completely.",
              ) +
              rpCard(
                "good",
                "Clean separation of concerns",
                "Even if cursor traffic spikes 10× during a chaotic team review, durable document writes stay completely unaffected.",
              ),
          },
          {
            label: "5 · Op Log + Snapshots",
            html: true,
            text:
              rpPill("Stage 5 · Fast writes + fast reads", "ok") +
              rpFlow("Live ops → Append Op Log", "Every ~100 ops → Compact to S3 Snapshot", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>monthly bank statement plus today's receipts</b>: you never add up every coffee you bought since 2019 — you start from last month's statement balance and add just today's receipts!",
              ) +
              rpCard(
                "what",
                "Why combining Op Log + Snapshots is the industry pattern",
                "• <b>Write path:</b> appending a 100-byte op to a partitioned Op Log (e.g., Kafka / Cassandra / DynamoDB) takes ~5 <b>ms (milliseconds)</b>.<br/>• <b>Compaction path:</b> an async worker periodically applies ops 1–500 onto the previous snapshot and saves Snapshot #500 to S3.<br/>• <b>Read path:</b> opening a doc loads Snapshot #500 + ops 501–512 in ~20 <b>ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Bonus: instant Version History",
                "Keeping periodic snapshots + op ranges lets users scrub back to any minute in the document's history with a single click.",
              ),
          },
          {
            label: "6 · Failover & Reconnect",
            html: true,
            text:
              rpPill("Stage 6 · Zero-loss crash recovery", "bad") +
              rpFlow("Hub #3 dies → Clients reconnect w/ lastAckedRev", "New Hub hydrates Snapshot + Op Log → Replay", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>substitute referee stepping onto the field</b>: they glance at the scoreboard (Snapshot) and the last two plays in the logbook (Op Log), then tell every player to resume without losing a single point!",
              ) +
              rpCard(
                "what",
                "Surviving a WebSocket Hub crash without losing keystrokes",
                "A single stateful hub must never be a <b>SPOF (Single Point of Failure)</b>. If Hub #3 crashes:<br/>1) Consistent hashing reassigns <code>doc-42</code> to Hub #4.<br/>2) Hub #4 loads the latest Snapshot + tail Op Log into <b>RAM (Random Access Memory)</b>.<br/>3) Maya and Leo's browsers reconnect with exponential backoff + jitter, sending <code>lastAckedRev</code> plus any unacknowledged local ops queued in IndexedDB.<br/>4) Hub #4 transforms and merges their pending ops — <b>zero characters lost</b>.",
              ) +
              rpCard(
                "good",
                "Why reconnect jitter is mandatory",
                "Adding random 1–5 second backoff jitter prevents all 50,000 disconnected users from slamming the gateway on the exact same millisecond (a thundering herd).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Production architecture for real-time collaborative editing",
        subtitle: "How sticky rooms, OT/CRDT engines, presence, snapshots, and failover fit together",
        chain: [
          "Sticky Hash (docId)",
          "OT / CRDT Merge",
          "Redis Presence",
          "Op Log → S3 Snapshot",
          "Jittered Failover",
        ],
        items: [
          {
            badge: "Routing",
            label: "Consistent Hashing to Sticky WebSocket Hubs",
            detail: "Keeps every active editor of doc-42 on one hub for fast in-memory merges and broadcasts.",
            tone: "info",
          },
          {
            badge: "Merge",
            label: "OT (Central Sequencer) or CRDT (Unique IDs)",
            detail: "Guarantees Strong Eventual Consistency even when simultaneous edits arrive out of order.",
            tone: "ok",
          },
          {
            badge: "Storage",
            label: "Append-Only Op Log + Periodic S3 Snapshots",
            detail: "Fast ~5 ms op durability paired with ~20 ms doc loads and full Version History.",
            tone: "ok",
          },
          {
            badge: "Failover",
            label: "Snapshot Hydration + Client Pending Queue Replay",
            detail: "Eliminates SPOF: new hub rebuilds state from storage while clients reconnect with jitter.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to trace sticky rooms, OT transforms, CRDT trees, live presence, snapshot compaction, and hub failover."],
      learned: 3,
    }),

    base({
      short: "Trade-offs & Scale",
      tag: "TECHNIQUE",
      title: "Four deep-dive trade-offs senior interviewers love to probe",
      scene: {
        kind: "col-tradeoffs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Trade-offs & Scale",
        moments: [
          {
            label: "1/4 · OT vs CRDT",
            html: true,
            text:
              rpPill("Core algorithm trade-off", "warn") +
              rpFlow("OT = Central server · Tiny payload", "CRDT = Offline/P2P native · More metadata", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>central air-traffic tower (OT)</b> that keeps radio messages ultra-short versus <b>self-coordinating drones (CRDT)</b> that carry GPS transponders so they can fly in sync even with no tower at all!",
              ) +
              rpCard(
                "what",
                "Comparing OT (Operational Transformation) vs CRDT (Conflict-Free Replicated Data Type)",
                "• <b>OT (Operational Transformation):</b> tiny ops (<code>ins(5, 'a')</code>), minimal <b>RAM (Random Access Memory)</b>, strict linear revision numbers, and easy server-side access control (used by Google Docs). Downside: requires a central server to serialize ops, and writing bug-free transform matrices for complex rich text is notoriously hard.<br/>• <b>CRDT (Conflict-Free Replicated Data Type):</b> merges edits in any order with zero central server — amazing for long offline editing, local-first apps, and <b>P2P (Peer-to-Peer)</b> sync (used by Figma, Apple Notes, Yjs). Downside: extra per-character ID & tombstone overhead.",
              ) +
              rpCard(
                "good",
                "How to answer in an interview",
                "Pick <b>OT</b> when you already have a central cloud server and want lean memory + linear revisions (Google Docs); pick <b>CRDT</b> when offline-first or multi-device peer sync is a headline requirement!",
              ),
          },
          {
            label: "2/4 · Sticky vs Pub/Sub",
            html: true,
            text:
              rpPill("Room routing trade-off", "info") +
              rpFlow("Sticky = 1 hub owns doc (fastest)", "Pub/Sub = Any hub + Redis bus (flexible)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Holding a meeting in <b>one conference room (Sticky)</b> versus dialing into a <b>conference bridge from five different buildings (Pub/Sub)</b>!",
              ) +
              rpCard(
                "what",
                "Sticky WebSocket rooms vs Redis Pub/Sub fan-out",
                "• <b>Sticky Routing (hash by <code>docId</code>):</b> all editors of <code>doc-42</code> share one hub's <b>RAM (Random Access Memory)</b> — lowest latency (~10–25 <b>ms (milliseconds)</b>) and simplest OT sequencing, but hot documents can overload one node.<br/>• <b>Pub/Sub Bus (Redis / Kafka):</b> users connect to any nearest edge WebSocket hub, which publishes ops to a shared topic. Easier load balancing and geo-distribution, but adds an extra network hop and still needs one leader (or CRDT) to merge.",
              ) +
              rpCard(
                "why",
                "Production hybrid",
                "Use <b>sticky routing</b> for normal docs (≤100 editors) and spill over to <b>Pub/Sub fan-out</b> only when a single doc outgrows one hub!",
              ),
          },
          {
            label: "3/4 · Hot Viral Doc",
            html: true,
            text:
              rpPill("Extreme scale · 50K viewers", "bad") +
              rpFlow("50K users open 1 public doc", "≤100 Writers on WS · 49.9K Viewers on CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>TV studio broadcast</b>: 5 panelists sit at the live desk talking to each other, while 50,000 viewers watch the live stream with a 2-second delay instead of crowding onto the stage!",
              ) +
              rpCard(
                "what",
                "Preventing one viral document from melting a WebSocket Hub",
                "If a celebrity shares a public doc link and 50,000 people open it, putting all 50,000 on one sticky WebSocket room would saturate the hub's network card and CPU. Solution: <b>split Writers from Viewers</b>.<br/>• Active editors (capped at ~100) stay on the live OT/CRDT WebSocket room.<br/>• Read-only viewers switch to edge-cached <b>HTTP (Hypertext Transfer Protocol)</b> / Server-Sent Events snapshots refreshed every 1–2 seconds via a <b>CDN (Content Delivery Network)</b>.",
              ) +
              rpCard(
                "good",
                "Huge scalability win",
                "The sticky hub only serves ~100 sockets while edge caches absorb 50,000+ viewers effortlessly!",
              ),
          },
          {
            label: "4/4 · Rich Text & Undo",
            html: true,
            text:
              rpPill("Real-world polish · Formatting & Undo", "info") +
              rpFlow("Bold span + Per-user Ctrl+Z", "Invert ONLY your op transformed forward", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking to <b>undo your own signature on a shared birthday card</b> — you erase only your own note without wiping out the messages your friends wrote right after you!",
              ) +
              rpCard(
                "what",
                "Why Rich Text and Undo are trickier than plain text",
                "• <b>Rich text:</b> represent formatting as attribute ranges (e.g., <code>format(start: 4, len: 8, bold: true)</code>) or a structured tree (like ProseMirror / Quill Delta) instead of raw HTML strings so overlapping bold + italic merges cleanly.<br/>• <b>Per-user Undo (Ctrl+Z):</b> never roll back the global document revision! Instead, maintain a per-user undo stack: compute the inverse of Maya's last op, <b>transform it forward</b> past Leo's newer edits, and submit it as a brand-new op.",
              ) +
              rpCard(
                "why",
                "Senior interview signal",
                "Mentioning per-user selective Undo immediately proves you have thought past toy plain-text demos.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "High-leverage architectural trade-offs for collaborative editors",
        subtitle: "How to choose between OT and CRDT, sticky vs pub/sub, viral fan-out, and per-user undo",
        chain: [
          "OT vs CRDT",
          "Sticky vs Pub/Sub",
          "Writers vs Viewers",
          "Structured Rich Text & Undo",
        ],
        items: [
          {
            badge: "Merge",
            label: "OT (Cloud Server) vs CRDT (Offline / P2P)",
            detail: "OT gives lean payloads and central linear history; CRDT shines for offline-first and peer-to-peer merges.",
            tone: "warn",
          },
          {
            badge: "Routing",
            label: "Sticky Doc Rooms + Pub/Sub Spillover",
            detail: "Sticky rooms deliver lowest latency for normal docs; Pub/Sub scales across multiple hubs when needed.",
            tone: "info",
          },
          {
            badge: "Viral",
            label: "Cap ~100 Live Editors · Offload Viewers to Edge",
            detail: "Prevents a 50,000-viewer public document from saturating a single WebSocket Hub.",
            tone: "ok",
          },
          {
            badge: "UX",
            label: "Structured Deltas + Transformed Per-User Undo",
            detail: "Merges overlapping bold/italic cleanly and undoes only the caller's own edits.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare OT vs CRDT, Sticky vs Pub/Sub, Viral Doc fan-out, and Rich Text / Undo one trade-off at a time."],
      learned: 4,
    }),

    base({
      short: "Scenarios",
      tag: "SOLUTION",
      title: "Pick the right collaborative editor design for 4 real-world products",
      scene: {
        kind: "col-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scenarios",
        moments: [
          {
            label: "Cloud Office (Google Docs)",
            html: true,
            text:
              rpPill("Best fit: Central OT + Sticky WS + S3 Snapshots", "ok") +
              rpFlow("Sticky WS Hub + OT Engine", "Linear rev history · Lean RAM · Strict ACLs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>central newsroom desk</b> where editors are always online, permissions are strictly enforced, and every published revision needs a clean sequential number!",
              ) +
              rpCard(
                "what",
                "Why Central OT (Operational Transformation) fits Cloud Office suites",
                "Enterprise document suites like Google Docs run through a central cloud backend anyway for permissions, audit logs, and compliance. Using <b>OT (Operational Transformation)</b> on sticky WebSocket Hubs keeps client memory tiny even on 200-page reports and gives a clean, authoritative revision number for every edit.",
              ) +
              rpCard(
                "good",
                "When to switch later",
                "If your roadmap shifts toward multi-day offline mobile editing on airplanes, evaluate a <b>CRDT (Conflict-Free Replicated Data Type)</b> engine.",
              ),
          },
          {
            label: "Offline-First Notes (Notion / Local)",
            html: true,
            text:
              rpPill("Best fit: CRDT + IndexedDB + Delta Sync", "info") +
              rpFlow("Edit offline for hours → Reconnect", "CRDT merges cleanly with zero server lock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two travelers journaling in <b>personal notebooks on separate flights</b> whose pages automatically interleave in the right order the moment their phones get Wi-Fi!",
              ) +
              rpCard(
                "what",
                "Why CRDT (Conflict-Free Replicated Data Type) dominates offline-first apps",
                "When users edit notes on a subway or flight for hours, rebasing 1,000 offline ops through a central OT server can be slow and brittle. Storing a local <b>CRDT (Conflict-Free Replicated Data Type)</b> state (like Yjs or Automerge) in browser IndexedDB lets clients sync compact binary state vectors on reconnect and converge automatically.",
              ) +
              rpCard(
                "bad",
                "Watch out for",
                "Compact old tombstones periodically so heavily edited documents do not bloat browser <b>RAM (Random Access Memory)</b>.",
              ),
          },
          {
            label: "Viral Public Doc (10K Viewers)",
            html: true,
            text:
              rpPill("Best fit: Writer Room + Read-Only CDN", "warn") +
              rpFlow("≤100 Writers on WS · 10K Viewers on HTTP/CDN", "Zero hub meltdown · Sub-second updates", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>live sports press box</b>: 5 journalists update the live ticker inside the booth while 10,000 fans read the cached scoreboard page from edge servers!",
              ) +
              rpCard(
                "what",
                "Scaling a single hot document to tens of thousands of readers",
                "Never open 10,000 bidirectional WebSockets to one sticky OT room. Keep active writers (≤100) on the live WebSocket Hub, publish compiled document snapshots every ~1–2 seconds to edge <b>HTTP (Hypertext Transfer Protocol)</b> caches / read-only fan-out nodes, and let viewers stream lightweight updates safely.",
              ) +
              rpCard(
                "good",
                "Extra safeguard",
                "Disable live cursor broadcasts automatically when viewer count crosses a threshold (e.g., >50 people) so the screen stays readable and Redis stays calm.",
              ),
          },
          {
            label: "Live Code / Whiteboard",
            html: true,
            text:
              rpPill("Best fit: CRDT + Edge Relay / P2P + Presence", "info") +
              rpFlow("CRDT ops + Throttled 60fps cursor presence", "Ultra-low latency · Works over P2P or Edge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two designers sketching on a <b>shared drafting table</b> where every pen wiggle and shape move appears in milliseconds without waiting for a distant warehouse!",
              ) +
              rpCard(
                "what",
                "Designing for Figma-style canvases or pair programming",
                "Whiteboards and code editors care deeply about ultra-low latency and object-level merges (moving box A while a teammate recolors box B). A <b>CRDT (Conflict-Free Replicated Data Type)</b> (last-write-wins register per shape property + sequence CRDT for code lines) over regional edge WebSockets — or direct <b>P2P (Peer-to-Peer)</b> WebRTC data channels — keeps interaction buttery smooth.",
              ) +
              rpCard(
                "why",
                "Why presence matters even more here",
                "Throttled ephemeral cursor coordinates in <b>Redis</b> (or direct <b>P2P (Peer-to-Peer)</b> channels) let teammates follow each other's viewport without touching durable storage.",
              ),
          },
        ],
      },
      text: ["Click each real-world product scenario to see how OT, CRDT, sticky rooms, and read-only fan-out adapt to the workload."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "The 30-second pitch and 4 follow-up questions interviewers ask",
      scene: {
        kind: "col-interview",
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
              rpFlow("50M DAU · 2M Sockets · 1M Ops/s", "Sticky WS + OT/CRDT + Op Log + S3 Snapshots", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Explaining a live newsroom in four crisp beats</b>: sticky rooms for speed, OT/CRDT for clean merges, Redis for disposable cursors, and Op Log + Snapshots for zero-loss history!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For a collaborative editor at 50M <b>DAU (Daily Active Users)</b> (~2M peak WebSockets, ~1M batched ops/s), I route all editors of the same <code>docId</code> via consistent hashing to a <b>sticky WebSocket Hub</b> (~50K sockets per node) so live keystrokes sync in under <b>100 ms (milliseconds)</b> at <b>p99 (99th percentile)</b>. Inside the hub, an <b>OT (Operational Transformation)</b> or <b>CRDT (Conflict-Free Replicated Data Type)</b> engine resolves concurrent edits so every screen converges identically. Ephemeral cursors live in <b>Redis</b> with a 30-second expiry, while durable text ops append to a partitioned <b>Op Log</b> compacted periodically into S3 <b>Snapshots</b> (~20 <b>TB (terabytes)</b>/year) for fast ~20 ms loads. Document permissions stay in a relational <b>Meta DB (Database)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "In 30 seconds you nail sizing, stateful routing, conflict resolution, ephemeral vs durable storage, and compaction.",
              ),
          },
          {
            label: "Q1 · Simultaneous Typing",
            html: true,
            text:
              rpPill("Follow-up 1 · Concurrent conflict resolution", "ok") +
              rpFlow("Maya ins(0,'S') + Leo del(2) on 'CAT'", "Server sequences & transforms → Both get 'SCA'", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two people editing the same sentence from opposite ends</b> — once Maya adds a letter at the front, the server shifts Leo's index over by 1 so he still deletes the exact letter he meant!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Naive last-write-wins or raw index application diverges when two users edit the same line concurrently. With <b>OT (Operational Transformation)</b>, clients paint locally at 0 <b>ms (milliseconds)</b> and keep one batch in flight; the sticky hub assigns a strict revision number, transforms later concurrent ops against already-applied ops (shifting indexes cleanly), and broadcasts the result. Alternatively, a sequence <b>CRDT (Conflict-Free Replicated Data Type)</b> assigns every character a unique <code>(siteId, clock)</code> ID so concurrent ops commute into the exact same text in any order.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “use a database lock per paragraph” — locking freezes teammates' keyboards and destroys the real-time feel.",
              ),
          },
          {
            label: "Q2 · OT vs CRDT",
            html: true,
            text:
              rpPill("Follow-up 2 · Choosing the merge algorithm", "warn") +
              rpFlow("OT = Central server + Lean memory", "CRDT = Offline / P2P native + Tombstones", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A central air-traffic tower (OT) vs self-coordinating drones (CRDT)</b> — pick the tower when you already have a central cloud server, pick drones when offline or peer-to-peer sync is king!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>OT (Operational Transformation)</b> has tiny payloads, low <b>RAM (Random Access Memory)</b> overhead, and clean central revision numbers — ideal for cloud-hosted tools like Google Docs, though its transform rules are tricky and it relies on a central sequencer. <b>CRDT (Conflict-Free Replicated Data Type)</b> needs no central sequencer and merges offline or <b>P2P (Peer-to-Peer)</b> edits deterministically — ideal for local-first notes or Figma-style canvases, at the cost of extra per-character metadata and tombstone compaction.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus senior signal",
                "Mentioning tombstone garbage collection and run-length compression shows deep practical knowledge of real CRDT engines like Yjs.",
              ),
          },
          {
            label: "Q3 · Offline Reconnect",
            html: true,
            text:
              rpPill("Follow-up 3 · Network drops & hub crashes", "info") +
              rpFlow("Queue ops in IndexedDB + lastAckedRev", "Reconnect w/ jitter → Fetch delta → Merge", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Writing replies on an airplane and hitting send when you land</b>: your laptop remembers the last revision it saw, downloads what teammates wrote while you flew, and cleanly blends in your queued edits!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“While offline, the browser keeps accepting keystrokes at 0 <b>ms (milliseconds)</b> and stores unacknowledged ops in local IndexedDB alongside <code>lastAckedRev</code>. On reconnect (with exponential backoff + jitter to avoid thundering herds), the client asks the sticky hub for all ops since <code>lastAckedRev</code>, transforms its queued local ops against the missed server ops (or exchanges CRDT state vectors), and pushes them up. If the WebSocket Hub itself crashed, a new hub hydrates from the latest Snapshot + tail Op Log so there is zero <b>SPOF (Single Point of Failure)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether your stateful WebSocket design actually survives Wi-Fi drops and server crashes without losing user typing.",
              ),
          },
          {
            label: "Q4 · Large Doc History",
            html: true,
            text:
              rpPill("Follow-up 4 · Fast opens & 20 TB/yr scale", "ok") +
              rpFlow("Periodic S3 Snapshot + Tail Op Log", "~20 ms doc open · Full Version History", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Loading a video-game checkpoint instead of replaying from Level 1</b> — you grab the latest compressed snapshot and only replay the last few dozen keystrokes!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Replaying 100,000 ops on every open would be painfully slow and burn ~500 <b>GB (gigabytes)</b>/day of raw Op Log. Instead, a background compactor folds every ~100–500 ops (or every 5 minutes) into an immutable compressed <b>Snapshot</b> in object storage (S3), shrinking long-term history ~9× to ~20 <b>TB (terabytes)</b>/year. Opening a doc fetches 1 snapshot plus the tiny tail of recent ops in ~20 <b>ms (milliseconds)</b>, and for a viral doc with 10,000 viewers we cap live editors at ~100 and serve viewers cached read-only snapshots via <b>HTTP (Hypertext Transfer Protocol)</b> / CDN.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Storing the entire document as one giant row in SQL and running <code>UPDATE docs SET body = ...</code> on every keystroke — that destroys disk I/O and erases concurrent edits.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Collaborative Editor pitch and all 4 interview follow-up questions on simultaneous typing, OT vs CRDT, offline reconnect, and large document history."],
      learned: 5,
    }),
  ],
};
