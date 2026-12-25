import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Time & Ordering — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Clock Types   · Wall Clock Drift, Lamport Clock, and Vector Clocks side by side
 *   2 Lamport Clock · What, Why & Where, Local Tick, Send Rule, Receive max+1, Happens-Before, and Concurrent Gap
 *   3 Vector & HLC  · What, Why & Where, Array [A,B,C], Causal Arrow, Conflict Detect, Merge Max, and HLC Hybrid
 *   4 Real Systems  · NTP Wall Clocks, Lamport / Raft Term, Vector Clocks, and TrueTime & HLC
 *   5 Choose        · Shopping Cart Merge, Log Event Ordering, Global Bank Ledger, and Simple Cron Job
 *   6 Interview     · Interactive whiteboard Q&As (Full flow, Why Not NTP?, Lamport Limit, Vector Size, TrueTime vs HLC)
 *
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

export const clocksOrderingLesson: Lesson = {
  slug: "distributed-clocks-ordering",
  title: "Time & Ordering",
  subtitle:
    "Master physical clock drift, Lamport clocks, Vector Clocks, HLC (Hybrid Logical Clock), and TrueTime to order events reliably across distributed machines.",
  level: "Advanced",
  minutes: 17,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why NTP (Network Time Protocol) wall clocks drift and break LWW (Last-Write-Wins) ordering across servers",
    "Apply Lamport clock rules (local tick, send, receive max+1) to guarantee causal happens-before ordering",
    "Use Vector Clocks to distinguish causal updates from concurrent conflicts and merge siblings safely",
    "Compare HLC (Hybrid Logical Clock) and Google Spanner TrueTime for global DB (Database) transactions",
    "Pick the right clock strategy for shopping carts, log pipelines, bank ledgers, and cron jobs in interviews",
  ],
  steps: [
    base({
      short: "Clock Types",
      tag: "PROBLEM",
      title: "Why distributed machines disagree on time — and the 3 clock families",
      scene: {
        kind: "clocks-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 distributed clock families",
        moments: [
          {
            label: "1 · Wall Clock Drift",
            html: true,
            text:
              rpPill("Physical clocks lie · Skew & jumps", "bad") +
              rpFlow("Server A: 10:00:00.150", "Server B: 10:00:00.100 (50 ms behind!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>referees timing a 100-meter sprint with cheap wristwatches</b> that were set by ear — even if Runner B clearly crossed the line second, a wristwatch running 50 milliseconds slow can declare the wrong winner!",
              ) +
              rpCard(
                "what",
                "Why physical wall clocks fail to order events",
                "Every server tracks <b>UTC (Coordinated Universal Time)</b> using a tiny quartz crystal that naturally speeds up or slows down with temperature. Even when synced with <b>NTP (Network Time Protocol)</b>, variable network delays leave machines skewed by <b>10–100 ms (milliseconds)</b> — and NTP can abruptly jump a clock <i>backward</i> to fix drift.",
              ) +
              rpCard(
                "bad",
                "Silent data-loss trap",
                "If a distributed <b>DB (Database)</b> resolves conflicts with <b>LWW (Last-Write-Wins)</b> using wall timestamps, a newer write from a server running 50 ms (milliseconds) slow gets silently overwritten by an older write!",
              ),
          },
          {
            label: "2 · Lamport Clock",
            html: true,
            text:
              rpPill("1 integer per node · Causal order", "info") +
              rpFlow("Node A sends C = 2", "Node B jumps to max(local, 2) + 1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Numbering paper letters in a pen-pal chain</b>: if you receive letter #5, you number your reply #6 — you never need to check a wall clock to know which letter came after which!",
              ) +
              rpCard(
                "what",
                "How a Lamport Clock replaces wall time",
                "Instead of trusting drifting seconds, each machine keeps one simple integer counter <code>C</code> starting at <code>0</code>. It bumps <code>C</code> on every local event, attaches <code>C</code> to every outgoing message, and updates to <code>max(local, received) + 1</code> on receive — guaranteeing that if event <code>a</code> caused <code>b</code>, then <code>C(a) &lt; C(b)</code>.",
              ) +
              rpCard(
                "why",
                "One key limitation",
                "A single integer is tiny (8 bytes) and immune to <b>NTP (Network Time Protocol)</b> drift, but seeing <code>C(a) = 2</code> and <code>C(b) = 5</code> cannot tell you whether <code>a</code> caused <code>b</code> or they happened independently.",
              ),
          },
          {
            label: "3 · Vector Clocks",
            html: true,
            text:
              rpPill("Array [A,B,C] · Detects conflicts", "ok") +
              rpFlow("[2, 0, 0] vs [0, 2, 0]", "Neither dominates → Concurrent conflict!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>shared group checklist with one column per teammate</b>: instead of one total count, you track “Alice did 2 edits, Bob did 1, Carol did 0” — so you immediately spot when two people edited the same page without seeing each other's work!",
              ) +
              rpCard(
                "what",
                "How Vector Clocks catch concurrency",
                "A <b>Vector Clock</b> stores an array of counters <code>[A, B, C]</code> — one slot per node. Comparing arrays element-by-element proves either strict cause-and-effect (<code>[1, 0, 0] &lt; [2, 1, 0]</code>) or true concurrency (<code>[2, 0, 0]</code> vs <code>[0, 2, 0]</code>), letting a distributed <b>DB (Database)</b> merge both edits instead of dropping one.",
              ) +
              rpCard(
                "good",
                "Where it shines",
                "Shopping carts, collaborative documents, and leaderless stores (like Amazon Dynamo and Riak) pair Vector Clocks with a <b>CRDT (Conflict-free Replicated Data Type)</b> or union merge so zero user edits vanish.",
              ),
          },
        ],
      },
      text: ["Click each clock family to compare why physical wall clocks drift, how Lamport counters order cause-and-effect, and how Vector Clocks detect conflicts."],
      learned: 1,
    }),

    base({
      short: "Lamport Clock",
      tag: "TECHNIQUE",
      title: "Lamport Clock: ordering cause and effect with a single integer",
      scene: {
        kind: "clocks-lamport",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Lamport logical clock",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Logical counter · Zero wall-clock trust", "info") +
              rpFlow("No seconds or minutes", "Just an integer counter C = 0, 1, 2, 3…", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>ticket dispenser at a deli counter</b>: you do not care whether it is 11:04 AM or 11:06 AM — you only care that ticket #42 was pulled before ticket #43!",
              ) +
              rpCard(
                "what",
                "What a Lamport Clock is",
                "Invented by Leslie Lamport in 1978, a <b>Lamport Clock</b> is a single integer counter <code>C</code> kept in memory by every node in a distributed system. Instead of measuring physical time in <b>ms (milliseconds)</b>, it counts logical steps so events can be ordered by causality without relying on <b>NTP (Network Time Protocol)</b>.",
              ) +
              rpCard(
                "good",
                "Why it is so lightweight",
                "Every message only needs one extra 64-bit integer (8 bytes) in its header — almost zero bandwidth or storage overhead.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Used in consensus, locks & logs", "ok") +
              rpFlow("Drifting wall clocks", "Replace with monotonic logical counters", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay race baton with a lap number stamped on it</b>: even if every runner's watch is wrong, the lap number proves which handoff happened first!",
              ) +
              rpCard(
                "what",
                "Where engineers use Lamport-style counters",
                "You use Lamport clocks whenever you need cheap, monotonic ordering across servers that cannot trust <b>UTC (Coordinated Universal Time)</b> wall clocks:<br/>• <b>Consensus protocols</b>: Raft <code>term</code> numbers and Paxos <code>ballot</code> numbers.<br/>• <b>Distributed locks</b>: monotonically increasing <b>fencing tokens</b> that block stale zombie leaders from overwriting fresh <b>DB (Database)</b> rows.<br/>• <b>Event logs &amp; snapshots</b>: ordering causal microservice traces and write-ahead logs.",
              ) +
              rpCard(
                "why",
                "Key benefit",
                "It never jumps backward, never needs atomic hardware, and works identically across 3 nodes or 3,000 nodes.",
              ),
          },
          {
            label: "3 · Local Tick",
            html: true,
            text:
              rpPill("Rule 1 · Local event", "info") +
              rpFlow("Node A executes work", "C_A = C_A + 1 (0 → 1)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Flipping a page in your personal diary</b>: every time you write a new note at your desk, you increment the page number by 1 so your own history always moves forward!",
              ) +
              rpCard(
                "what",
                "Rule 1: Increment before every local event",
                "Every node starts with <code>C = 0</code>. Before performing any local step (updating a variable, writing to a local <b>DB (Database)</b>, or logging an action), the node increments its own counter by 1: <code>C = C + 1</code>.",
              ) +
              rpCard(
                "good",
                "What this guarantees locally",
                "On any single machine, earlier steps always get strictly smaller numbers than later steps — zero backward jumps, ever.",
              ),
          },
          {
            label: "4 · Send Rule",
            html: true,
            text:
              rpPill("Rule 2 · Outgoing message", "info") +
              rpFlow("Node A sends msg", "Tick C_A = 2 → Stamp header (t = 2)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Writing your current chapter number on the envelope</b> before mailing a draft to a co-author — so the receiver knows exactly how far along the story was when you sent it!",
              ) +
              rpCard(
                "what",
                "Rule 2: Tick and stamp every outgoing message",
                "Whenever Node A sends a message to Node B, it first increments its own counter (<code>C_A = C_A + 1</code>) and attaches that integer <code>t = C_A</code> inside the message payload or header.",
              ) +
              rpCard(
                "why",
                "Why stamping matters",
                "Sending a message is the physical bridge of causality between two machines — piggybacking <code>t</code> carries Node A's logical timeline across the network for free.",
              ),
          },
          {
            label: "5 · Receive max+1",
            html: true,
            text:
              rpPill("Rule 3 · Catch-up jump", "ok") +
              rpFlow("Local C_B = 1 · Msg t = 5", "C_B = max(1, 5) + 1 = 6", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Catching up a chapter number with your co-author</b>: if you are on chapter 1 and your partner mails you chapter 5, you immediately label your next page chapter 6 so your reply never looks older than what you just read!",
              ) +
              rpCard(
                "what",
                "Rule 3: Take max(local, received) + 1",
                "When Node B receives a message stamped with <code>t</code>, it sets <code>C_B = max(C_B, t) + 1</code> before delivering the message. Even if Node B's counter was way behind at <code>1</code> and the message carried <code>t = 5</code>, Node B jumps straight to <code>6</code>.",
              ) +
              rpCard(
                "good",
                "Why +1 is mandatory",
                "Adding <code>+ 1</code> ensures the receive event gets a <i>strictly greater</i> timestamp than the send event (<code>5 &lt; 6</code>) — preserving cause before effect across the network.",
              ),
          },
          {
            label: "6 · Happens-Before",
            html: true,
            text:
              rpPill("Causal law · a → b ⇒ C(a) < C(b)", "ok") +
              rpFlow("Event a causes b (a → b)", "Guaranteed: C(a) < C(b) · Tie-break (C, ID)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Dominoes falling in a chain</b>: if Domino A knocked over Domino B, Domino A's timestamp is guaranteed to be smaller — and if two dominoes have the same number, breaking ties by machine name gives every observer the exact same sorted list!",
              ) +
              rpCard(
                "what",
                "The happens-before relation & total ordering",
                "We write <code>a → b</code> (“a happens-before b”) when <code>a</code> and <code>b</code> run in order on the same node, or <code>a</code> sends a message received by <code>b</code> (or via a chain of messages). Lamport's rules guarantee: <b>if <code>a → b</code>, then <code>C(a) &lt; C(b)</code></b>. Need a strict tie-breaker when two nodes share <code>C = 3</code>? Sort by the pair <code>(C, nodeId)</code> — e.g., <code>(3, A) &lt; (3, B)</code> — for a deterministic total order.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Pairing <code>(counter, nodeId)</code> lets every replica sort the same log identically with zero central coordinator.",
              ),
          },
          {
            label: "7 · Concurrent Gap",
            html: true,
            text:
              rpPill("Blind spot · One-way implication", "bad") +
              rpFlow("C(a) = 2 < C(b) = 5", "Did a cause b, or are they concurrent (a || b)?", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Seeing <b>two receipts numbered #2 and #5 from two different coffee shops</b>: #2 is smaller than #5, but that does <i>not</i> mean Customer #2 caused Customer #5's order — they may never have met!",
              ) +
              rpCard(
                "what",
                "Why Lamport Clocks cannot detect conflicts",
                "Lamport's guarantee only works in <b>one direction</b>: <code>a → b</code> implies <code>C(a) &lt; C(b)</code>, <b>NOT</b> the reverse! If Node A does 2 local ticks (<code>C = 2</code>) and Node B independently does 5 local ticks (<code>C = 5</code>) with no messages between them, they are <b>concurrent (<code>a || b</code>)</b> — yet comparing <code>2 &lt; 5</code> hides the conflict.",
              ) +
              rpCard(
                "bad",
                "When you must upgrade",
                "If two concurrent writes edit the same shopping cart or document, a Lamport tie-break picks one winner and silently drops the other — to detect and merge both, you need <b>Vector Clocks</b> (Step 3).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Lamport Clock 3-Rule Lifecycle",
        subtitle: "How a single integer counter on each machine captures cause-and-effect without trusting physical clocks.",
        chain: ["Init C = 0", "Local tick (+1)", "Send with C", "Receive max+1", "Order & tie-break"],
        items: [
          {
            badge: "Start",
            label: "Initialize C = 0 on every node",
            detail: "Each server maintains one local integer counter in memory with zero NTP (Network Time Protocol) dependency.",
            tone: "info",
          },
          {
            badge: "Rule 1",
            label: "Local event increments C = C + 1",
            detail: "Every internal step advances the node's own counter so local history never moves backward.",
            tone: "info",
          },
          {
            badge: "Rule 2",
            label: "Send ticks C and attaches timestamp t",
            detail: "Outgoing messages carry the sender's incremented integer counter in the message header.",
            tone: "ok",
          },
          {
            badge: "Rule 3",
            label: "Receive computes max(local, t) + 1",
            detail: "The receiver jumps past the sender's counter so every effect has a strictly larger timestamp than its cause.",
            tone: "ok",
          },
          {
            badge: "Limit",
            label: "Guarantees a → b ⇒ C(a) < C(b), not the reverse",
            detail: "Add (C, nodeId) for deterministic total order, or upgrade to Vector Clocks when you must detect concurrent conflicts.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to master Lamport's 3 rules, happens-before ordering, deterministic tie-breaking, and the concurrency blind spot."],
      learned: 2,
    }),

    base({
      short: "Vector & HLC",
      tag: "TECHNIQUE",
      title: "Vector Clocks & HLC (Hybrid Logical Clock): detecting conflicts and scaling",
      scene: {
        kind: "clocks-vector",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Vector Clocks & HLC",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("One counter per node · Exact causality", "info") +
              rpFlow("Lamport: single C", "Vector Clock: array [A, B, C]", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing a single “total pages edited” sticky note with a <b>3-column tally card [Alice: 2, Bob: 1, Carol: 0]</b> — now anyone reading the card knows the exact version from every author!",
              ) +
              rpCard(
                "what",
                "What a Vector Clock is",
                "A <b>Vector Clock</b> generalizes Lamport's counter into an array of <code>N</code> integers — one slot for each of the <code>N</code> nodes in the cluster. Entry <code>V[i]</code> records the latest event count this node has directly performed or learned about from Node <code>i</code>.",
              ) +
              rpCard(
                "good",
                "Two-way guarantee",
                "Unlike Lamport Clocks, Vector Clocks give an <b>exact if-and-only-if test</b>: <code>a → b</code> if and only if <code>V(a) &lt; V(b)</code>!",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Conflict detection in leaderless DBs", "ok") +
              rpFlow("2 offline writes", "Detect siblings → Merge without data loss", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Git spotting two diverging branches</b> from the same commit: instead of silently throwing away your teammate's code, it flags both branches so you can merge them cleanly!",
              ) +
              rpCard(
                "what",
                "Where Vector Clocks are used",
                "Leaderless, multi-replica <b>DB (Database)</b> systems like <b>Amazon Dynamo</b>, <b>Riak KV (Key-Value)</b>, and <b>Project Voldemort</b> accept writes on any replica even during a network partition. Vector Clocks (and their production cousin, Dotted Version Vectors) prove whether an incoming write safely supersedes an older version or creates a concurrent <b>sibling</b> that must be merged.",
              ) +
              rpCard(
                "why",
                "Why LWW fails here",
                "Wall-clock <b>LWW (Last-Write-Wins)</b> silently drops one user's cart item whenever two replicas accept concurrent updates.",
              ),
          },
          {
            label: "3 · Array [A,B,C]",
            html: true,
            text:
              rpPill("Own-slot rule · Start [0, 0, 0]", "info") +
              rpFlow("Node A event: [0,0,0] → [1,0,0]", "Node B event: [0,0,0] → [0,1,0]", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three scorekeepers at separate tables</b>: Alice only adds +1 to Column 1, Bob only adds +1 to Column 2, and Carol only adds +1 to Column 3 — nobody ever edits someone else's score directly!",
              ) +
              rpCard(
                "what",
                "How each node updates its array",
                "In a 3-node cluster <code>[A, B, C]</code>, every node starts at <code>[0, 0, 0]</code>. On any local event or outgoing message send, a node increments <b>only its own index</b>: Node A moves <code>[0, 0, 0] → [1, 0, 0]</code> and attaches <code>[1, 0, 0]</code> to every message it sends.",
              ) +
              rpCard(
                "why",
                "Why own-slot isolation works",
                "Because only Node A can increment slot 0, seeing <code>V[0] = 2</code> on Node B proves Node B has causally learned about Node A's first two events.",
              ),
          },
          {
            label: "4 · Causal Arrow",
            html: true,
            text:
              rpPill("Strict dominance · Safe overwrite", "ok") +
              rpFlow("[1, 0, 0] vs [2, 1, 0]", "Every slot ≤ & at least one < → Causal!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Comparing <b>two video-game save files</b> where Save 2 has equal or higher progress in <i>every single level</i> than Save 1 — Save 2 clearly happened after Save 1, so you can safely replace the old save!",
              ) +
              rpCard(
                "what",
                "How to prove V1 happened-before V2",
                "Compare two vectors slot by slot: <code>V1 &lt; V2</code> if <b>every</b> slot satisfies <code>V1[i] &lt;= V2[i]</code> AND at least one slot is strictly smaller. For example, <code>[1, 0, 0] &lt; [2, 1, 0]</code> because <code>1 &lt;= 2</code>, <code>0 &lt;= 1</code>, and <code>0 &lt;= 0</code> — proving <code>V2</code> already includes everything in <code>V1</code>.",
              ) +
              rpCard(
                "good",
                "Big win for storage",
                "When <code>V1 &lt; V2</code>, the <b>DB (Database)</b> automatically discards the obsolete ancestor <code>V1</code> with zero human intervention.",
              ),
          },
          {
            label: "5 · Conflict Detect",
            html: true,
            text:
              rpPill("Incomparable vectors · True conflict", "bad") +
              rpFlow("[2, 0, 0] vs [0, 2, 0]", "2 > 0 in slot A · 0 < 2 in slot B → Concurrent!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>baristas editing two copies of the same order slip</b>: Slip 1 has “extra oat milk” added by Alice (<code>[2, 0, 0]</code>) while Slip 2 has “add blueberry muffin” added by Bob (<code>[0, 2, 0]</code>) — neither slip contains the other's change!",
              ) +
              rpCard(
                "what",
                "How Vector Clocks prove concurrency (a || b)",
                "If <code>V1</code> is larger in one slot (<code>2 &gt; 0</code>) while <code>V2</code> is larger in another slot (<code>0 &lt; 2</code>), <b>neither vector dominates the other</b>. That mathematically proves the two writes happened concurrently (<code>a || b</code>) without seeing each other.",
              ) +
              rpCard(
                "good",
                "Why detection beats silent loss",
                "Instead of blindly picking one winner via <b>LWW (Last-Write-Wins)</b>, the database keeps both <b>siblings</b> and triggers a safe merge.",
              ),
          },
          {
            label: "6 · Merge Max",
            html: true,
            text:
              rpPill("Element-wise max + own tick", "ok") +
              rpFlow("max([2,0,0], [0,2,0]) = [2,2,0]", "Node A ticks own slot → [3, 2, 0]", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Combining two shopping lists into one master list</b>: you take the highest count from both lists for every person, then sign your own name with a fresh version number so everyone knows the merge is newer than both!",
              ) +
              rpCard(
                "what",
                "How receive & sibling reconciliation work",
                "When Node A receives a message (or reconciles conflicting siblings <code>[2, 0, 0]</code> and <code>[0, 2, 0]</code>), it takes the <b>element-wise maximum</b> across every slot — producing <code>[2, 2, 0]</code> — and increments its own slot to <code>[3, 2, 0]</code>. The data payload is merged by app logic or a <b>CRDT (Conflict-free Replicated Data Type)</b> (such as an add-wins set).",
              ) +
              rpCard(
                "good",
                "Clean dominance",
                "Notice that <code>[3, 2, 0]</code> strictly dominates both <code>[2, 0, 0]</code> and <code>[0, 2, 0]</code> — closing the conflict permanently.",
              ),
          },
          {
            label: "7 · HLC Hybrid",
            html: true,
            text:
              rpPill("O(1) size · Wall time + logical counter", "warn") +
              rpFlow("Vector O(N) bloats at scale", "HLC = (physical_ms, logical_c) in 64 bits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Stamping a receipt with “10:00:00.120 #3”</b>: the clock part stays close to real wall time so humans can search by minute, while the tiny <code>#3</code> counter breaks ties and preserves causality even when two servers' watches drift!",
              ) +
              rpCard(
                "what",
                "How HLC (Hybrid Logical Clock) bridges both worlds",
                "Vector Clocks grow at <code>O(N)</code> with the number of actors — painful at thousands of nodes — and cannot answer “show me the <b>DB (Database)</b> at 10:00 <b>UTC (Coordinated Universal Time)</b>.” An <b>HLC (Hybrid Logical Clock)</b> packs two fields into one fixed 64-bit integer: <code>pt</code> (max physical time seen, close to <b>NTP (Network Time Protocol)</b>) and <code>l</code> (logical counter for events sharing the same <code>pt</code>).",
              ) +
              rpCard(
                "good",
                "Production powerhouse",
                "Used by <b>CockroachDB</b>, <b>YugabyteDB</b>, and <b>MongoDB</b>: preserves Lamport causal ordering (<code>a → b ⇒ HLC(a) &lt; HLC(b)</code>), stays constant 64-bit size, and supports time-range snapshots without atomic clocks.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Vector Clock Conflict & HLC Scaling Flow",
        subtitle: "How element-wise vectors catch concurrent writes, merge them cleanly, and scale with HLC (Hybrid Logical Clock).",
        chain: ["Array [A,B,C]", "Tick own slot", "Compare element-wise", "Detect & merge max", "Scale with HLC"],
        items: [
          {
            badge: "Shape",
            label: "Store one counter per node [A, B, C]",
            detail: "Every replica tracks what it has seen from every peer instead of collapsing history into one integer.",
            tone: "info",
          },
          {
            badge: "Tick",
            label: "Increment only your own slot",
            detail: "Node A only bumps slot 0; Node B only bumps slot 1 — creating an unforgeable causal fingerprint.",
            tone: "info",
          },
          {
            badge: "Compare",
            label: "All slots ≤ means causal; mixed means concurrent",
            detail: "[1,0,0] < [2,1,0] is safe to overwrite; [2,0,0] vs [0,2,0] proves a concurrent conflict.",
            tone: "bad",
          },
          {
            badge: "Merge",
            label: "Take element-wise max + tick own slot",
            detail: "Combine siblings via app logic or a CRDT (Conflict-free Replicated Data Type) and stamp [3,2,0] to dominate both.",
            tone: "ok",
          },
          {
            badge: "Scale",
            label: "Use HLC (Hybrid Logical Clock) for O(1) global DB timestamps",
            detail: "Pack (physical_ms, logical_c) into 64 bits when you need causal order plus wall-clock snapshot queries.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to see how Vector Clocks compare arrays, catch concurrent siblings, merge element-wise max, and scale via HLC (Hybrid Logical Clock)."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "How real production systems actually implement time & ordering",
      scene: {
        kind: "clocks-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "4 real-world clock architectures",
        moments: [
          {
            label: "1/4 · NTP Wall Clocks",
            html: true,
            text:
              rpPill("±10–100 ms skew · Good for humans & TTL", "warn") +
              rpFlow("NTP server → Data center nodes", "Skew 10–100 ms · Can step backward!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Wall clocks hanging in different airport terminals</b>: accurate enough to tell you when to board your flight or when a parking ticket expires, but never accurate enough to judge a photo-finish sprint!",
              ) +
              rpCard(
                "what",
                "Where NTP (Network Time Protocol) works — and where it breaks",
                "<b>NTP (Network Time Protocol)</b> synchronizes server clocks to <b>UTC (Coordinated Universal Time)</b> within roughly <b>1–10 ms (milliseconds)</b> on a local network or <b>10–100 ms (milliseconds)</b> across regions. Use wall clocks for human-readable log timestamps, <b>TTL (Time To Live)</b> cache expiration, and scheduled cron jobs — <i>never</i> for strict distributed write ordering or <b>LWW (Last-Write-Wins)</b> conflict resolution.",
              ) +
              rpCard(
                "bad",
                "Classic outage trigger",
                "A leap second or an abrupt <b>NTP (Network Time Protocol)</b> backward step can make elapsed-time math go negative — always measure durations with a <b>monotonic clock</b> (ticks steadily since boot), not wall time!",
              ),
          },
          {
            label: "2/4 · Lamport / Raft Term",
            html: true,
            text:
              rpPill("Consensus & fencing · Zero clock skew", "info") +
              rpFlow("Stale leader (term 3) writes", "Storage sees term 4 → Rejected!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Changing the keycard generation number on a hotel room</b>: even if a former guest still holds an old keycard #3 after waking up from a nap, the door lock is already on #4 and rejects it on sight!",
              ) +
              rpCard(
                "what",
                "How Raft, Paxos & fencing tokens use Lamport counters",
                "Consensus engines like <b>etcd</b>, <b>ZooKeeper</b>, and <b>Raft</b> never ask “whose wall clock is newer?” Every leader election increments a Lamport-style <b>term</b> or <b>epoch</b> integer. When a leader acquires a distributed lock, the lock service issues a monotonically increasing <b>fencing token</b> (<code>33</code>, then <code>34</code>) — so a paused zombie worker holding token <code>33</code> cannot corrupt the <b>DB (Database)</b>.",
              ) +
              rpCard(
                "good",
                "Rock-solid safety",
                "Immune to <b>NTP (Network Time Protocol)</b> jumps, garbage-collection pauses, and cross-region network jitter.",
              ),
          },
          {
            label: "3/4 · Vector Clocks",
            html: true,
            text:
              rpPill("Dynamo & Riak · Sibling merge", "ok") +
              rpFlow("Partitioned replicas accept writes", "Keep siblings → Merge on read/heal", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two warehouse clerks scanning returns offline</b>: when Wi-Fi comes back, the system checks their version cards, sees both scans happened independently, and combines both boxes into inventory instead of deleting one!",
              ) +
              rpCard(
                "what",
                "How Dynamo & Riak run Vector Clocks in production",
                "<b>Amazon Dynamo</b> and <b>Riak KV (Key-Value)</b> attach a version vector (typically scoped to the <code>N = 3</code> replica servers rather than millions of clients) to each key. During a split, concurrent writes create <b>siblings</b>; on the next read, the client or a <b>CRDT (Conflict-free Replicated Data Type)</b> merges them and writes back a dominating vector.",
              ) +
              rpCard(
                "bad",
                "Operational watch-out",
                "Unbounded per-client vectors bloat storage — production clusters cap vector length, track per-replica IDs, or use <b>Dotted Version Vectors</b> to keep metadata compact.",
              ),
          },
          {
            label: "4/4 · TrueTime & HLC",
            html: true,
            text:
              rpPill("Global SQL (Structured Query Language) · Spanner vs CockroachDB", "ok") +
              rpFlow("Spanner: GPS + Atomic (≤7 ms wait)", "CockroachDB: HLC on commodity NTP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two ways to synchronize global stock-exchange trades</b>: Google builds its own rooftop satellite antenna and atomic clock in every building (<b>TrueTime</b>), while CockroachDB uses standard clocks plus a smart logical tie-breaker (<b>HLC</b>) that pauses briefly if two timestamps fall too close!",
              ) +
              rpCard(
                "what",
                "TrueTime (Google Spanner) vs HLC (CockroachDB / YugabyteDB)",
                "<b>Google Spanner TrueTime</b> equips every data center with <b>GPS (Global Positioning System)</b> receivers and atomic clocks so <code>TT.now()</code> returns a tight uncertainty window <code>[earliest, latest]</code> of just <b>1–7 ms (milliseconds)</b>. Spanner executes a <b>commit-wait</b> until <code>latest</code> passes globally — guaranteeing strict <b>external consistency</b>. On commodity clouds without atomic hardware, <b>CockroachDB</b> and <b>YugabyteDB</b> use <b>HLC (Hybrid Logical Clock)</b> with a bounded max clock offset (e.g., <b>250–500 ms (milliseconds)</b>) and retry reads that land inside the uncertainty window.",
              ) +
              rpCard(
                "why",
                "Senior interview distinction",
                "TrueTime buys strict real-time ordering with specialized hardware; <b>HLC (Hybrid Logical Clock)</b> delivers causal + snapshot isolation on ordinary cloud servers.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Production Clock Architecture Spectrum",
        subtitle: "Match the engineering complexity of your clock mechanism to the correctness guarantee your system actually needs.",
        chain: ["NTP for humans/TTL", "Lamport for terms/locks", "Vectors for conflict merge", "TrueTime & HLC for global DB"],
        items: [
          {
            badge: "1/4 NTP",
            label: "Wall clocks for human time & TTL (Time To Live)",
            detail: "Accept 10–100 ms (milliseconds) skew; use monotonic clocks for durations and never trust wall time for LWW (Last-Write-Wins).",
            tone: "warn",
          },
          {
            badge: "2/4 Lamport",
            label: "Monotonic counters for Raft terms & fencing tokens",
            detail: "8-byte logical integers block stale leaders and order consensus logs with zero clock-drift bugs.",
            tone: "info",
          },
          {
            badge: "3/4 Vector",
            label: "Version vectors for leaderless conflict detection",
            detail: "Track per-replica counters so Dynamo/Riak can surface concurrent siblings and merge with a CRDT (Conflict-free Replicated Data Type).",
            tone: "ok",
          },
          {
            badge: "4/4 Global",
            label: "TrueTime (GPS + atomic) or HLC (Hybrid Logical Clock)",
            detail: "Power global distributed SQL (Structured Query Language) transactions with either hardware-bounded commit-wait (Spanner) or software HLC (CockroachDB).",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to see how NTP, Raft terms, Dynamo version vectors, Spanner TrueTime, and CockroachDB HLC run in production."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right clock & ordering strategy for 4 real workloads",
      scene: {
        kind: "clocks-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right clock by workload",
        moments: [
          {
            label: "Shopping Cart Merge",
            html: true,
            text:
              rpPill("Winner: Vector Clocks + CRDT", "ok") +
              rpFlow("Phone adds Milk · Laptop adds Bread", "[2,0] || [0,2] → Merge keeps both!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two roommates texting grocery additions while on the subway</b>: when signal returns, you want <i>both</i> milk and bread in the basket — not one item silently deleted because one phone's clock was 2 seconds fast!",
              ) +
              rpCard(
                "what",
                "Why Vector Clocks + CRDT (Conflict-free Replicated Data Type) win",
                "Shopping carts stay available offline and across regions, so concurrent edits are guaranteed. <b>Vector Clocks</b> (or Dotted Version Vectors) prove two cart versions diverged (<code>[2, 0]</code> vs <code>[0, 2]</code>), and an add-wins <b>CRDT (Conflict-free Replicated Data Type)</b> merges them cleanly with zero lost items.",
              ) +
              rpCard(
                "bad",
                "Why NTP LWW fails here",
                "<b>LWW (Last-Write-Wins)</b> using <b>NTP (Network Time Protocol)</b> timestamps silently throws away one device's edits whenever clocks skew by even 20 <b>ms (milliseconds)</b>.",
              ),
          },
          {
            label: "Log Event Ordering",
            html: true,
            text:
              rpPill("Winner: Lamport Clock or HLC", "info") +
              rpFlow("Service A → Service B → Service C", "Causal order guaranteed · 8-byte header", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Stamping a sequential relay number on every hospital handoff note</b> so doctors never see “patient discharged” sorted <i>before</i> “patient admitted” just because two computers' clocks disagreed by 40 milliseconds!",
              ) +
              rpCard(
                "what",
                "Why Lamport Clock (or HLC) wins",
                "Distributed trace spans and audit logs need cheap causal ordering across hundreds of microservices without the <code>O(N)</code> bloat of Vector Clocks. Propagating an 8-byte <b>Lamport Clock</b> — or a 64-bit <b>HLC (Hybrid Logical Clock)</b> when you also want approximate <b>UTC (Coordinated Universal Time)</b> search — guarantees every downstream log sorts strictly after the request that triggered it.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Constant <code>O(1)</code> header overhead and deterministic sorting via <code>(counter, nodeId)</code> tie-breaking.",
              ),
          },
          {
            label: "Global Bank Ledger",
            html: true,
            text:
              rpPill("Winner: TrueTime or HLC + Consensus", "info") +
              rpFlow("Transfer $500 across continents", "Commit-wait (~7 ms) or HLC + Raft quorum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global stock clearinghouse that waits a split second for atomic-clock confirmation</b> before finalizing a wire transfer — guaranteeing that a balance check in Tokyo always sees a deposit just completed in New York!",
              ) +
              rpCard(
                "what",
                "Why TrueTime or HLC + Consensus wins",
                "Financial ledgers require strict serializable ordering across regions so money is never double-spent or read out of order. <b>Google Spanner TrueTime</b> uses <b>GPS (Global Positioning System)</b> + atomic clocks with a ~<b>7 ms (milliseconds)</b> commit-wait for external consistency; on commodity clouds, <b>CockroachDB</b> pairs <b>HLC (Hybrid Logical Clock)</b> with Raft consensus and uncertainty read restarts.",
              ) +
              rpCard(
                "bad",
                "Why plain Vector Clocks fail here",
                "You cannot “union-merge” two conflicting withdrawals from the same $500 account — money requires consensus-enforced total order, not post-hoc sibling merging.",
              ),
          },
          {
            label: "Simple Cron Job",
            html: true,
            text:
              rpPill("Winner: NTP Wall Clock (UTC)", "ok") +
              rpFlow("Run nightly billing at 02:00 UTC", "±50 ms NTP skew is completely harmless", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Setting your morning coffee maker for 7:00 AM</b>: whether it starts at 7:00:00.050 or 6:59:59.950 makes zero difference to your breakfast — you do not need an atomic clock on your kitchen counter!",
              ) +
              rpCard(
                "what",
                "Why plain NTP (Network Time Protocol) wins",
                "Human-anchored schedules — nightly invoice emails at <code>02:00 UTC (Coordinated Universal Time)</code>, daily backups, or 15-minute <b>TTL (Time To Live)</b> session timeouts — only care about wall-clock time. Standard <b>NTP (Network Time Protocol)</b> is simple, built into every operating system, and 10–100 <b>ms (milliseconds)</b> of skew has zero impact.",
              ) +
              rpCard(
                "good",
                "Pragmatic engineering",
                "Pair <b>NTP (Network Time Protocol)</b> with a leader lock (or idempotent job key) so a backup server does not run the same cron job twice — without over-engineering logical clocks where they are not needed.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see whether Vector Clocks, Lamport/HLC, TrueTime, or simple NTP wall clocks is the right tool."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Time & Ordering in a system design interview",
      scene: {
        kind: "clocks-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("NTP drifts → Lamport (causal)", "Vector (conflicts) → HLC / TrueTime (global DB)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Choosing the right ruler for the job</b>: wall clocks for human schedules, a single ticket number (<b>Lamport</b>) for cause-and-effect, a team checklist (<b>Vector Clock</b>) for conflict merging, and <b>HLC / TrueTime</b> for global transactions!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In distributed systems, physical clocks synced by <b>NTP (Network Time Protocol)</b> drift by tens of <b>ms (milliseconds)</b> and can even jump backward, so wall-clock <b>LWW (Last-Write-Wins)</b> silently drops writes. To order events reliably, I use <b>Lamport Clocks</b> (single integer, <code>max+1</code>) for cheap causal ordering and fencing tokens, <b>Vector Clocks</b> paired with a <b>CRDT (Conflict-free Replicated Data Type)</b> when I must detect and merge concurrent conflicts like shopping carts, and <b>HLC (Hybrid Logical Clock)</b> or Spanner's <b>TrueTime</b> when a global <b>DB (Database)</b> needs both causal ordering and wall-time snapshots.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Connects physical clock physics directly to logical clocks, conflict detection, and real production databases in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Why Not NTP?",
            html: true,
            text:
              rpPill("Physical clock trap", "bad") +
              rpFlow("Server A (+50 ms) vs Server B", "LWW picks older write → Silent data loss!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Sorting emails by the sender's laptop clock</b>: if your colleague's laptop is set 2 minutes ahead, their older email looks newer than your reply!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>NTP (Network Time Protocol)</b> syncs over asymmetric network paths, leaving servers skewed by <b>10–100 ms (milliseconds)</b>, and it can step clocks backward on drift corrections or leap seconds. If a distributed <b>DB (Database)</b> orders concurrent writes with wall-clock <b>LWW (Last-Write-Wins)</b>, a newer write from a slightly slower node gets silently overwritten. NTP is great for logs, cron jobs, and <b>TTL (Time To Live)</b> expiry — not for strict write ordering.”</i>",
              ) +
              rpCard(
                "bad",
                "Bonus point",
                "Mention using a <b>monotonic clock</b> (not wall time) whenever measuring timeouts or request latency so backward NTP jumps never produce negative durations.",
              ),
          },
          {
            label: "Q2 · Lamport Limit",
            html: true,
            text:
              rpPill("One-way implication · a → b ⇒ C(a) < C(b)", "warn") +
              rpFlow("C(a) = 2 < C(b) = 5", "Cannot prove a → b vs concurrent (a || b)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Knowing <b>Alice is on page 2 of her book and Bob is on page 5 of his</b>: <code>2 &lt; 5</code>, yet you have no idea whether Bob copied from Alice or they are reading completely independently!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>Lamport Clock</b> guarantees one direction: if event <code>a</code> causally happened before <code>b</code> (<code>a → b</code>), then <code>C(a) &lt; C(b)</code>. However, the reverse is false — seeing <code>C(a) &lt; C(b)</code> does not tell you whether <code>a</code> caused <code>b</code> or they occurred concurrently (<code>a || b</code>). That makes Lamport great for Raft terms and fencing tokens, but unable to detect write conflicts — which is why we use <b>Vector Clocks</b> when we need to flag and merge concurrent edits.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand the exact mathematical difference between Lamport Clocks and Vector Clocks.",
              ),
          },
          {
            label: "Q3 · Vector Size",
            html: true,
            text:
              rpPill("O(N) metadata growth · Production fixes", "warn") +
              rpFlow("1M clients → 1M-entry vector!", "Fix: Track N=3 replicas, prune, or use HLC", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Printing every customer's signature on a store receipt</b> instead of just the 3 store cashiers — tracking 3 cashiers fits on one line, while tracking a million shoppers makes the receipt longer than the shopping cart!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A naive <b>Vector Clock</b> grows as <code>O(N)</code> with the number of writers — if you assign one slot per client across millions of users, metadata explodes. In production, systems like Dynamo and Riak keep vectors tiny by assigning slots only to the <b>storage replicas</b> (e.g., <code>N = 3</code>), using <b>Dotted Version Vectors</b>, pruning oldest entries past a cap, or switching to a fixed 64-bit <b>HLC (Hybrid Logical Clock)</b> when full sibling detection is not required.”</i>",
              ) +
              rpCard(
                "good",
                "Senior signal",
                "Distinguishing per-client vs per-replica vector IDs immediately shows hands-on distributed systems depth.",
              ),
          },
          {
            label: "Q4 · TrueTime vs HLC",
            html: true,
            text:
              rpPill("Hardware uncertainty vs Software hybrid", "info") +
              rpFlow("TrueTime: GPS + Atomic (commit-wait)", "HLC: Commodity NTP + logical counter", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Owning a private satellite-linked atomic stopwatch</b> (TrueTime) versus <b>using a regular phone clock plus a smart tie-breaker counter</b> (HLC) — one pays hardware cost for strict real-time guarantees, the other runs anywhere in the cloud!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Google Spanner's <b>TrueTime</b> uses dedicated <b>GPS (Global Positioning System)</b> receivers and atomic clocks in every data center to bound clock uncertainty to roughly <b>1–7 ms (milliseconds)</b>, then performs a <b>commit-wait</b> so transactions achieve strict external consistency globally. <b>HLC (Hybrid Logical Clock)</b> — used by CockroachDB and YugabyteDB — runs on commodity cloud virtual machines with standard <b>NTP (Network Time Protocol)</b> by combining physical time and a logical counter in 64 bits, handling larger clock uncertainty (e.g., <b>250–500 ms (milliseconds)</b>) via read restarts rather than specialized hardware.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Proves you understand both the theoretical clock bounds and the real hardware vs cloud-portability trade-off.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on NTP drift, Lamport's concurrency limit, Vector Clock sizing, and TrueTime vs HLC."],
      learned: 5,
    }),
  ],
};
