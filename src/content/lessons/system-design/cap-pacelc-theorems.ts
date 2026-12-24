import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * CAP & PACELC Theorems — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 CAP vs PACELC · CAP Theorem and PACELC Theorem side by side (focused strictly on the 2 theorems)
 *   2 CAP Theorem · What Is CAP, Why & Where to Use It, Healthy, Partition (P), Choose CP, and Choose AP
 *   3 PACELC      · What Is PACELC, Normal-Day Latency vs Consistency, PC / EC, PA / EL, and Hybrids (PC/EL, PA/EC)
 *   4 Real World  · Why "CA" Doesn't Exist, CAP C ≠ ACID C, Per-Operation Tuning, and Real DB Matrix
 *   5 Choose      · Bank Ledger, Shopping Cart, Product Catalog, and Seat Booking
 *   6 Interview   · Interactive whiteboard Q&As (Full flow, Why Not CA?, CAP C vs ACID C, Why PACELC?, Mix CP & AP)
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

export const capPacelcLesson: Lesson = {
  slug: "cap-pacelc-theorems",
  title: "CAP & PACELC Theorems",
  subtitle:
    "Master CAP (Consistency, Availability, Partition Tolerance) and PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) to design real distributed databases.",
  level: "Advanced",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain CAP (Consistency, Availability, Partition Tolerance) and why network partitions force a CP vs AP choice",
    "Use PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency) for the 99.9% normal time with no split",
    "Avoid classic traps: why distributed CA systems do not exist and why CAP Consistency differs from ACID Consistency",
    "Tune consistency per operation and map real databases (Spanner, DynamoDB, Cassandra, MongoDB, PostgreSQL) to PACELC",
    "Pick CP, AP, or hybrid modes cleanly for ledgers, shopping carts, catalogs, and seat booking in system design interviews",
  ],
  steps: [
    base({
      short: "CAP vs PACELC",
      tag: "PROBLEM",
      title: "Two theorems every distributed database architect must know",
      scene: {
        kind: "cap-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "CAP vs PACELC",
        moments: [
          {
            label: "1 · CAP Theorem",
            html: true,
            text:
              rpPill("Emergency split rule", "info") +
              rpFlow("Network splits (P)", "Pick CP (fresh) or AP (always answers)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>bank branches whose phone line snaps</b> during a storm: either Branch B pauses withdrawals until the line heals so nobody overdrafts, or it keeps serving customers using slightly older balances!",
              ) +
              rpCard(
                "what",
                "What CAP means",
                "<b>CAP (Consistency, Availability, Partition Tolerance)</b> states that when a network link breaks between database replicas, a distributed store can guarantee either <b>C — Consistency</b> (specifically <i>linearizability</i>: every read sees the latest completed write as if there were one single copy) or <b>A — Availability</b> (every healthy node returns a non-error response), never both at once. <i>Note:</i> a <b>network partition (P)</b> is not a separate theorem — it is simply a real-world cable cut or packet drop that triggers this choice (explored visually in Step 2).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "CAP does <i>not</i> say “pick any 2 of 3 forever” — it only activates during a real network partition. When the network is healthy, you can have both fresh reads and high uptime.",
              ),
          },
          {
            label: "2 · PACELC Theorem",
            html: true,
            text:
              rpPill("The 99.9% everyday trade-off", "ok") +
              rpFlow("Normal healthy network (E)", "Pick Latency (5 ms) or Consistency (120 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running two <b>coffee shops across town with a working phone line</b>: even on a sunny day, do you wait on hold to sync every receipt (slower, 100% matching) or hand over the latte in 5 seconds and sync in the background (faster, briefly out of sync)?",
              ) +
              rpCard(
                "what",
                "What PACELC adds",
                "<b>PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency)</b> extends CAP for the illustrative <b>99.9%</b> of normal time when there is <i>no</i> partition. Even on a healthy network, <b>replication (copying writes from one database node to backup replicas)</b> forces a trade-off between low <b>latency (response wait time in milliseconds)</b> and strong <b>consistency</b>.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Mentioning PACELC immediately shows you understand everyday cross-region latency — not just rare network-cable cuts.",
              ),
          },
        ],
      },
      text: ["Click each theorem to compare what CAP governs (during splits) vs what PACELC adds (during normal healthy traffic)."],
      learned: 1,
    }),

    base({
      short: "CAP Theorem",
      tag: "TECHNIQUE",
      title: "CAP Theorem in action: what happens when a network partition hits",
      scene: {
        kind: "cap-theorem",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "CAP during a partition",
        moments: [
          {
            label: "1 · What Is CAP Theorem? (C, A & P Explained)",
            html: true,
            text:
              rpPill("3 letters · Pick 2 during a split", "info") +
              rpFlow("C + A + P (3 guarantees)", "Network splits → Only 2 of 3 possible", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>notebook keepers in separate rooms</b> sharing one customer list: if the hallway door locks shut, you can either <b>keep both notebooks 100% identical by pausing updates</b> (Consistency) or <b>keep taking orders in both rooms</b> (Availability) — you cannot guarantee both while the door is locked!",
              ) +
              rpCard(
                "what",
                "Plain-English breakdown of C, A & P",
                "<b>CAP (Consistency, Availability, Partition Tolerance)</b> is a rule for distributed <b>DB (database)</b> systems with multiple copies:<br/>• <b>C — Consistency</b> (<i>linearizability</i>): every read returns the latest completed write, as if there were only one single copy.<br/>• <b>A — Availability</b>: every working server returns a valid, non-error answer (never a timeout or error page).<br/>• <b>P — Partition Tolerance</b>: the system keeps operating even when the network cable or link between servers breaks.<br/>The core law: <b>during a network split, you can only guarantee 2 of the 3</b> — and since P is unavoidable, you must choose <b>CP</b> or <b>AP</b>.",
              ) +
              rpCard(
                "why",
                "Why freshers mix this up",
                "You do <i>not</i> throw away a letter on a normal healthy day! The forced 2-of-3 trade-off only kicks in when a network partition separates your servers.",
              ),
          },
          {
            label: "2 · Why & Where We Use CAP (And How to Choose a DB)",
            html: true,
            text:
              rpPill("1-question DB picker", "ok") +
              rpFlow("Wrong data hurts → CP", "Downtime hurts → AP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a <b>solo lemonade stand vs a city-wide chain</b>: a solo stand has one cash jar so CAP never applies, while a multi-branch chain needs a rule for whether to pause sales or keep serving if branches lose Wi-Fi!",
              ) +
              rpCard(
                "what",
                "Where CAP applies & the 1-question rule",
                "A <b>single-machine app</b> has no network between database copies, so it does not face CAP splits. Real distributed apps spanning multiple servers or regions <i>do</i> — like <b>banking ledgers, shopping carts, chat apps, and seat bookings</b>. Use this simple 1-question rule to pick a <b>DB (database)</b>:<br/>• <b>Does wrong or stale data hurt more? → Pick CP (Consistency + Partition Tolerance)</b> (payments, balances, ticket seats).<br/>• <b>Does downtime or a blocked button hurt more? → Pick AP (Availability + Partition Tolerance)</b> (shopping carts, social feeds, chat history).",
              ) +
              rpCard(
                "good",
                "Interview shortcut",
                "Ask “what is worse for my user during a 30-second outage: seeing a brief error screen (CP) or seeing slightly older data (AP)?” — that single answer picks your database class.",
              ),
          },
          {
            label: "3 · Scenario 1: Healthy Network (No Split)",
            html: true,
            text:
              rpPill("No partition · C + A both work", "ok") +
              rpFlow("Write balance = $100", "Node A replicates → Node B ($100)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>cash registers plugged into the same live Wi-Fi</b> — when Register A rings up a sale, Register B sees the exact new balance a split second later, so every customer gets fast, accurate service.",
              ) +
              rpCard(
                "what",
                "How replication works normally",
                "With a healthy link, <b>replication (copying writes from one database node to backup replicas)</b> keeps Node A and Node B in sync. Both <b>Consistency (linearizability)</b> and <b>Availability</b> hold at the same time — CAP is sleeping.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Every client reading from either replica sees the latest committed value without errors.",
              ),
          },
          {
            label: "4 · Scenario 2: Network Partition Hits (P)",
            html: true,
            text:
              rpPill("Link severed · Fork in the road", "bad") +
              rpFlow("Node A writes $100 → $80", "Link cut! Node B still holds $100", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>walkie-talkie battery dying between two ticket booths</b> right after Booth A sells the last concert seat — Booth B is still open, holds the old seat chart, and a buyer just walked up!",
              ) +
              rpCard(
                "what",
                "The exact CAP dilemma",
                "A network partition cuts the wire between Node A and Node B. Node A accepts a new write (<code>balance = 80</code>), but cannot reach Node B (which still holds <code>100</code>). When a user now queries Node B, the database <i>must</i> choose between two painful options.",
              ) +
              rpCard(
                "why",
                "Why you cannot have both",
                "Node B either <b>refuses the request</b> (sacrificing Availability to stay Consistent) or <b>serves its stale <code>100</code></b> (sacrificing Consistency to stay Available).",
              ),
          },
          {
            label: "5 · Scenario 3: Choose CP (Consistency Over Availability)",
            html: true,
            text:
              rpPill("CP · Consistency + Partition Tolerance", "info") +
              rpFlow("Minority node gets request", "Returns HTTP 503 (Service Unavailable)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>locked ATM with an “Out of Service” sign</b> when the bank network drops — mildly annoying for a minute, but far better than letting someone withdraw the same $100 twice!",
              ) +
              rpCard(
                "what",
                "How CP (Consistency + Partition Tolerance) works",
                "In a <b>CP (Consistency + Partition Tolerance)</b> system, nodes require a <b>quorum (majority vote of replicas, e.g., 2 of 3)</b> before answering. The isolated minority node refuses reads/writes with <code>HTTP 503 (Service Unavailable)</code> so no user ever sees stale or contradictory state.",
              ) +
              rpCard(
                "good",
                "Concrete DB choices",
                "<b>Google Spanner</b>, <b>CockroachDB</b>, <b>ZooKeeper</b>, and <b>etcd</b> — ideal for bank ledgers, inventory counts, seat locks, and cluster coordination metadata.",
              ),
          },
          {
            label: "6 · Scenario 4: Choose AP (Availability Over Consistency)",
            html: true,
            text:
              rpPill("AP · Availability + Partition Tolerance", "ok") +
              rpFlow("Both sides stay online", "Serve stale / diverge → Reconcile later", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>grocery stores accepting loyalty points offline</b> when the internet goes down — customers check out smoothly, and tonight headquarters merges both receipt logs!",
              ) +
              rpCard(
                "what",
                "How AP (Availability + Partition Tolerance) works",
                "In an <b>AP (Availability + Partition Tolerance)</b> system, every reachable node keeps answering reads and writes using local data (<b>eventual consistency</b>: replicas may differ briefly, then converge once messages arrive). When the partition heals, conflicts are merged with rules like <b>LWW (Last Write Wins)</b> or a <b>CRDT (Conflict-free Replicated Data Type)</b>.",
              ) +
              rpCard(
                "good",
                "Concrete DB choices & watch-out",
                "<b>Cassandra</b>, <b>DynamoDB</b>, and <b>CouchDB</b> excel here. Watch out: <b>LWW (Last Write Wins)</b> relies on server clocks that can drift, silently dropping concurrent edits — use a <b>CRDT (Conflict-free Replicated Data Type)</b> or union merge when you cannot lose items (like shopping carts).",
              ),
          },
          {
            label: "7 · CAP DBs (1/3) — CP Databases (Strong on Splits)",
            html: true,
            text:
              rpPill("CP · Consistency + Partition Tolerance", "info") +
              rpFlow("Split hits minority node", "Reject write (HTTP 503) · zero stale data", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>armored bank truck</b>: if the intercom with HQ drops, the driver locks the vault door until the line returns — refusing a deposit beats letting someone spend the same rupee twice!",
              ) +
              rpCard(
                "what",
                "Real CP databases & why teams pick them",
                "<b>Google Spanner</b> &amp; <b>CockroachDB</b> (global SQL ledgers using Raft/synchronized clocks), <b>Apache ZooKeeper</b> &amp; <b>etcd</b> (tiny cluster brain deciding who leads Kubernetes/Kafka), <b>Apache HBase</b> (strong big-table writes), and <b>MongoDB (w:majority)</b> when you require majority confirmation.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Payments, bank balances, last concert seat, distributed locks, and cluster leader election.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Minority side returns <b>HTTP 503 (Service Unavailable)</b> during a partition, and writes wait for majority confirmation.",
              ),
          },
          {
            label: "7 · CAP DBs (2/3) — AP Databases (Always Available)",
            html: true,
            text:
              rpPill("AP · Availability + Partition Tolerance", "ok") +
              rpFlow("Split hits any node", "Accept write locally · merge after heal", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>24/7 ambulance team</b>: even if the radio is static, they treat the patient right now and sync the hospital chart once signal returns — never turning people away at the door!",
              ) +
              rpCard(
                "what",
                "Real AP databases & why teams pick them",
                "<b>Apache Cassandra</b> &amp; <b>ScyllaDB</b> (masterless ring writing locally with zero single leader), <b>Amazon DynamoDB (default eventual reads)</b>, <b>Apache CouchDB</b> (offline-first sync), <b>Riak KV</b>, and <b>DNS (Domain Name System)</b> global caches.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Shopping carts, social feeds, likes/views counters, IoT (Internet of Things) telemetry, and global DNS records.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Brief stale reads and write conflicts after a partition heals — resolve with <b>CRDT (Conflict-free Replicated Data Type)</b> or union merge instead of blind clock-based <b>LWW (Last Write Wins)</b>.",
              ),
          },
          {
            label: "7 · CAP DBs (3/3) — 1-Node & Tunable Databases",
            html: true,
            text:
              rpPill("Not fixed forever · Depends on config", "warn") +
              rpFlow("1 Box → Replicated Cluster", "Sync = CP · Async = AP · Tunable", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>single-chef food truck vs a franchise chain</b>: one chef needs no walkie-talkie (no CAP split possible). The moment you open a second kitchen, <i>your rulebook</i> decides whether kitchens call HQ first (<b>CP</b>) or cook solo (<b>AP</b>)!",
              ) +
              rpCard(
                "what",
                "How traditional & tunable DBs behave",
                "<b>PostgreSQL / MySQL (1 node):</b> not distributed, so CAP does not apply. Add replicas with <b>sync / semi-sync</b> replication → behaves like <b>CP</b> (no lost writes, brief stall on split). Add <b>async</b> replicas → behaves like <b>AP</b> (fast, tiny lag loss window).<br/><b>Redis:</b> single node vs Sentinel/Cluster (async by default, can lose latest write on failover).<br/><b>Azure Cosmos DB:</b> lets you pick consistency level per query.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Always name the <b>exact mode or replication setting</b> (e.g., “DynamoDB with <code>ConsistentRead=true</code>” vs “default eventual reads”) — it separates real engineers from textbook memorizers!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "CAP Theorem Partition Lifecycle",
        subtitle: "From understanding C, A, and P to how a replicated database behaves before, during, and after a network split.",
        chain: ["Understand C, A, P", "Copy across DBs", "Network split (P)", "Pick CP or AP", "Heal & reconcile"],
        items: [
          {
            badge: "Basics",
            label: "Understand C, A, and P",
            detail: "Consistency (fresh reads), Availability (non-error replies), and Partition Tolerance (surviving broken links); pick CP when wrong data hurts, AP when downtime hurts.",
            tone: "info",
          },
          {
            badge: "Healthy",
            label: "Replication keeps nodes in sync",
            detail: "Writes copy cleanly between Node A and Node B; both Consistency (linearizability) and Availability hold.",
            tone: "ok",
          },
          {
            badge: "Split (P)",
            label: "Network partition isolates replicas",
            detail: "Dropped packets or a cut link stop replication, so nodes cannot tell whether peers crashed or are just unreachable.",
            tone: "bad",
          },
          {
            badge: "Choice",
            label: "Pick CP or AP behavior",
            detail: "CP (Consistency + Partition Tolerance) rejects minority traffic with HTTP 503 (Service Unavailable); AP (Availability + Partition Tolerance) keeps serving potentially stale data.",
            tone: "warn",
          },
          {
            badge: "Heal",
            label: "Network recovers & state reconciles",
            detail: "CP catches up followers from the leader log; AP merges diverged writes via LWW (Last Write Wins) or CRDT (Conflict-free Replicated Data Type).",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→9 to learn C, A & P from scratch, how to pick a DB, CP vs AP behavior, and each real CAP database category (CP, AP, and 1-Node / Tunable)."],
      learned: 2,
    }),

    base({
      short: "PACELC",
      tag: "TECHNIQUE",
      title: "PACELC Theorem: the latency vs consistency trade-off you pay every day",
      scene: {
        kind: "cap-pacelc",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "PACELC everyday trade-off",
        moments: [
          {
            label: "1 · What Is PACELC & Why CAP Needs It",
            html: true,
            text:
              rpPill("6 letters · Covers the 99.9% normal day", "info") +
              rpFlow("If P → A or C", "Else (E) → Latency (L) or Consistency (C)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying a car by only asking <b>“how do the airbags work in a crash?”</b> (CAP) while ignoring <b>gas mileage on your daily commute</b> (PACELC) — you spend 99.9% of your life commuting, not crashing!",
              ) +
              rpCard(
                "what",
                "Every letter of PACELC decoded",
                "<b>PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency)</b> was introduced by Daniel Abadi to cover what CAP ignores:<br/>• <b>P</b> = If there is a <b>Partition</b> → choose <b>A</b> (<b>Availability</b>) or <b>C</b> (<b>Consistency</b>) — that is classic CAP.<br/>• <b>E</b> = <b>Else</b> (normal healthy network, illustrative <b>99.9%</b> of the time) → choose <b>L</b> (<b>Latency</b>: fast local reply) or <b>C</b> (<b>Consistency</b>: wait for replicas to agree).",
              ) +
              rpCard(
                "why",
                "Why CAP alone isn't enough",
                "Network cable cuts are rare, but every single user request on a normal day pays the Latency vs Consistency trade-off.",
              ),
          },
          {
            label: "2 · Normal-Day Trade-off: Latency (5 ms) vs Consistency (120 ms)",
            html: true,
            text:
              rpPill("Zero outage · Still a real trade-off", "warn") +
              rpFlow("Local reply (~5 ms)", "vs Cross-region quorum (~120 ms)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>office in New York updating a shared ledger with London</b> on a crystal-clear phone line: either you answer the customer at your desk in <b>5 seconds</b> and email London later (fast, briefly out of sync), or you put the customer on hold until London confirms the update (<b>120 seconds</b>, 100% matching)!",
              ) +
              rpCard(
                "what",
                "Why healthy networks still force a choice",
                "Even with zero outages, <b>replication (copying writes across regions)</b> obeys the speed of light. Answering from your local replica takes ~<b>5 ms</b> of <b>latency (response wait time in milliseconds)</b>, but a reader in another region may briefly see stale data. Waiting for a cross-region <b>quorum (majority vote of replicas)</b> guarantees fresh reads everywhere, but adds ~<b>120 ms</b> to every request.",
              ) +
              rpCard(
                "why",
                "Why this matters in design",
                "You cannot cheat fiber-optic physics between continents — every distributed database must decide whether speed (<b>EL</b>) or strict freshness (<b>EC</b>) wins on normal days.",
              ),
          },
          {
            label: "3 · PC / EC (Strong Consistency Always)",
            html: true,
            text:
              rpPill("Strictest safety · Higher latency", "info") +
              rpFlow("Partition → C · Else → C", "Wait for quorum (~120 ms) · Zero stale reads", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>notary who calls headquarters to verify every signature</b> before stamping a deed — whether the phone line is fine or flickering, they refuse to guess so the paperwork is always 100% ironclad.",
              ) +
              rpCard(
                "what",
                "How PC/EC (Partition → Consistency / Else → Consistency) works",
                "<b>PC/EC (Partition → Consistency / Else → Consistency)</b> systems always prioritize <b>linearizability (every read sees the latest completed write)</b>. During a partition they block minority nodes (<b>PC</b>); during normal operation they still wait for synchronous replica confirmation (<b>EC</b>), trading higher latency (for example, ~120 ms cross-region) for zero stale reads.",
              ) +
              rpCard(
                "good",
                "Real-world examples",
                "Google Spanner, CockroachDB, HBase, and VoltDB — built for financial ledgers, global identity, and strict transactional state.",
              ),
          },
          {
            label: "4 · PA / EL (Fast Latency Always)",
            html: true,
            text:
              rpPill("Ultra-fast · Eventual consistency", "ok") +
              rpFlow("Partition → A · Else → L", "Local reply (~5 ms) · Async replication", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Updating a <b>local sticky board at your desk</b> and syncing a text backup to the other office in the background — you reply in 5 milliseconds, and the other office catches up a moment later!",
              ) +
              rpCard(
                "what",
                "How PA/EL (Partition → Availability / Else → Latency) works",
                "<b>PA/EL (Partition → Availability / Else → Latency)</b> systems follow <b>BASE (Basically Available, Soft state, Eventually consistent)</b>. During a partition they keep accepting traffic (<b>PA</b>); during normal operation they answer from the nearest replica in ~<b>5 ms</b> (<b>EL</b>) and replicate asynchronously in the background.",
              ) +
              rpCard(
                "good",
                "Real-world examples",
                "Apache Cassandra (default quorum-one reads), Amazon DynamoDB (default eventual reads), and Riak — ideal for social feeds, IoT (Internet of Things) telemetry, and shopping carts.",
              ),
          },
          {
            label: "5 · Hybrids: PC / EL & PA / EC (Tunable Databases)",
            html: true,
            text:
              rpPill("Best-of-both tuning", "warn") +
              rpFlow("PC/EL or PA/EC", "Different choices when healthy vs split", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>cafe that takes fast orders on busy days</b> (fast latency) but <b>freezes refunds if headquarters disconnects</b> (<b>PC/EL</b>), or the reverse — <b>normally checks headquarters carefully so balances match</b>, yet <b>takes orders offline during an outage and reconciles later</b> (<b>PA/EC</b>) — different rules for normal days vs emergencies!",
              ) +
              rpCard(
                "what",
                "How hybrid modes work",
                "<b>PC/EL (Partition → Consistency / Else → Latency)</b> — like Yahoo PNUTS or a leader-based DB with async read replicas — serves fast ~5 ms local reads when healthy (<b>EL</b>) while refusing minority writes during a split (<b>PC</b>). <b>PA/EC (Partition → Availability / Else → Consistency)</b> — like MongoDB with majority reads/writes when healthy or configurable DynamoDB strong modes — keeps strong reads normally (<b>EC</b>) yet degrades to available local reads if a split occurs (<b>PA</b>).",
              ) +
              rpCard(
                "why",
                "Key takeaway",
                "A database's PACELC class is not a fixed tattoo — modern databases let you pick strong or fast behavior depending on the table and query.",
              ),
          },
          {
            label: "6 · PACELC DBs (1/4) — PC / EC (Strong Always)",
            html: true,
            text:
              rpPill("PC/EC · Strong on split AND normal", "info") +
              rpFlow("Write across regions", "Wait for quorum (~120 ms) · always fresh", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>notary signing a property deed</b>: even on a calm sunny Tuesday, they call the central registry to double-check ownership before stamping — slower, but zero mistakes ever!",
              ) +
              rpCard(
                "what",
                "Real PC/EC databases & how they work",
                "<b>Google Spanner</b> (TrueTime atomic clocks across regions), <b>CockroachDB</b> (Raft consensus groups), <b>Apache ZooKeeper</b> (leader metadata coordination), <b>Apache HBase</b> (strong single-region writes), and <b>VoltDB</b> (in-memory strict SQL). Every write pays normal-day cross-node wait time so reads never see stale data.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Money ledgers, double-entry accounting, seat/ticket locking, and service discovery / leader metadata.",
              ),
          },
          {
            label: "6 · PACELC DBs (2/4) — PA / EL (Fast Always)",
            html: true,
            text:
              rpPill("PA/EL · Available & ultra-fast", "ok") +
              rpFlow("Write hits nearest node", "Reply ~5 ms · sync copy later", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Posting a <b>like counter</b> at a local store: you jot +1 on your notepad immediately in 5 seconds and text headquarters later — shoppers never wait on hold!",
              ) +
              rpCard(
                "what",
                "Real PA/EL databases & how they work",
                "<b>Amazon DynamoDB (default eventual reads)</b>, <b>Apache Cassandra (default)</b>, <b>ScyllaDB</b>, and <b>Riak KV</b>. Writes succeed fast on the nearest node/quorum and replicate asynchronously in the background, optimizing for low <b>latency (~5 ms)</b> and massive global throughput.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Readers in another region may momentarily see slightly older data until background replication catches up (eventual consistency).",
              ),
          },
          {
            label: "6 · PACELC DBs (3/4) — PC / EL (Split-Safe, Fast Normal)",
            html: true,
            text:
              rpPill("PC/EL · Fast normal, safe on split", "info") +
              rpFlow("Healthy → ~5 ms local read", "Split → refuse conflicting write", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>neighborhood cafe with a phone line to HQ</b>: on normal busy mornings, the barista serves from the local menu sheet fast; if the phone line snaps, they pause refunds until HQ reconnects!",
              ) +
              rpCard(
                "what",
                "Real PC/EL examples & how they work",
                "<b>Yahoo! PNUTS</b> (famous timeline consistency — records follow one ordered history per key while serving fast local reads) and <b>leader-based DBs with async read replicas</b> (reads hit nearby fast replicas during normal traffic, while minority splits cannot promote a rogue leader).",
              ) +
              rpCard(
                "good",
                "Best fit",
                "User profiles, session preferences, and read-heavy apps that want low read latency without risking split-brain writes.",
              ),
          },
          {
            label: "6 · PACELC DBs (4/4) — PA / EC (Tunable Hybrids)",
            html: true,
            text:
              rpPill("PA/EC · Consistent normal, stays up", "warn") +
              rpFlow("Healthy → strong read", "Split → stay available / tune per query", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>dimmer switch instead of a plain light switch</b>: dial it all the way up for checkout payments (fresh &amp; safe) and dial it down for product view counts (blazing fast &amp; always online)!",
              ) +
              rpCard(
                "what",
                "Real PA/EC & tunable databases",
                "<b>MongoDB</b> (configure <code>w:majority</code> + read concern <code>linearizable</code> for strong consistency, or lower settings for speed/availability) and <b>Azure Cosmos DB</b> (offers 5 explicit consistency levels: Strong, Bounded Staleness, Session, Consistent Prefix, Eventual).",
              ) +
              rpCard(
                "why",
                "Senior interview takeaway",
                "Real-world systems rarely choose one global letter forever — they pick a tunable database and match each endpoint's setting to business risk.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "PACELC Decision Flow",
        subtitle: "Decode P-A-C-E-L-C, then answer two linked questions: what happens during a rare partition, and what happens during the 99.9% normal time.",
        chain: ["Decode P-A-C-E-L-C", "If Partition (P)", "Pick A or C", "Else Normal (E)", "Pick Latency or Consistency"],
        items: [
          {
            badge: "Decode",
            label: "Read the 6 letters in plain English",
            detail: "If Partition (P) → Availability (A) or Consistency (C); Else (E) → Latency (L) or Consistency (C).",
            tone: "info",
          },
          {
            badge: "If P",
            label: "A network partition occurs",
            detail: "Replicas cannot communicate across the broken link; the classic CAP emergency rule kicks in.",
            tone: "bad",
          },
          {
            badge: "A vs C",
            label: "Choose Availability (PA) or Consistency (PC)",
            detail: "PA keeps serving requests with possible staleness; PC rejects minority requests with HTTP 503 (Service Unavailable).",
            tone: "warn",
          },
          {
            badge: "Else (E)",
            label: "Normal healthy network (99.9% of time)",
            detail: "Packets flow normally between regions, yet speed-of-light network hops still take tens of milliseconds.",
            tone: "info",
          },
          {
            badge: "L vs C",
            label: "Choose Latency (EL) or Consistency (EC)",
            detail: "EL answers locally in ~5 ms with async replication; EC waits ~120 ms for a cross-region quorum so every read is fresh.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→5 to decode P-A-C-E-L-C, see the normal-day 5 ms vs 120 ms trade-off, and compare PC/EC, PA/EL, and hybrids."],
      learned: 3,
    }),

    base({
      short: "Real World",
      tag: "TECHNIQUE",
      title: "Real-world nuances: myths, ACID vs CAP, and per-operation tuning",
      scene: {
        kind: "cap-nuance",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real-world CAP & PACELC",
        moments: [
          {
            label: "1 · Why \"CA\" Doesn't Exist",
            html: true,
            text:
              rpPill("Myth busted · No distributed CA", "bad") +
              rpFlow("Claim: “My DB is CA”", "1 cable cut → Instantly becomes CP or AP", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Designing a <b>delivery fleet by assuming traffic jams never happen</b> — the moment one highway closes, your trucks still have to either wait (CP) or take an unverified detour (AP)!",
              ) +
              rpCard(
                "what",
                "Why CA (Consistency + Availability) is impossible in distributed systems",
                "Textbooks often label a single-node PostgreSQL server as <b>CA (Consistency + Availability)</b> because it has no network between replicas to split. The second you add a second node over a network, partitions <i>will</i> happen — so every truly distributed <b>DB (database)</b> is really <b>CP</b> or <b>AP</b> under a split.",
              ) +
              rpCard(
                "bad",
                "Interview trap",
                "Never say “we will use a CA distributed database.” Even a single-node DB goes completely offline if that one machine loses power or its network card fails.",
              ),
          },
          {
            label: "2 · CAP C ≠ ACID C",
            html: true,
            text:
              rpPill("Same word · Two meanings!", "warn") +
              rpFlow("CAP C = Linearizability", "ACID C = Schema & business rules", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "The word <b>“bank”</b> meaning both a <b>riverbank</b> and a <b>money bank</b> — same spelling, totally different concepts!",
              ) +
              rpCard(
                "what",
                "Separating CAP Consistency from ACID Consistency",
                "<b>CAP Consistency</b> means <b>linearizability (every read across all replicas sees the latest completed write)</b>. In <b>ACID (Atomicity, Consistency, Isolation, Durability)</b>, <b>Consistency</b> means a transaction preserves database invariants — like foreign keys, unique constraints, and <code>balance &gt;= 0</code>.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "An <b>ACID</b> single-node DB can enforce <code>balance &gt;= 0</code>, yet once you add an async read replica it stops being <b>CAP-consistent</b> because a reader on the lagging replica can still see an older balance.",
              ),
          },
          {
            label: "3 · Per-Operation Tuning",
            html: true,
            text:
              rpPill("Not a whole-DB binary switch", "ok") +
              rpFlow("Same DB · Two endpoints", "Checkout = Quorum (CP) · Feed = Local (AP)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing <b>registered signature mail for a passport</b> and <b>regular fast post for a birthday card</b> — both travel through the exact same postal service!",
              ) +
              rpCard(
                "what",
                "Tunable consistency per request",
                "Modern distributed databases let you tune consistency per <b>API (Application Programming Interface)</b> endpoint instead of locking the entire cluster. In <b>DynamoDB</b>, set <code>ConsistentRead=true</code> (<b>PC/EC</b>, higher latency) for balance checks and <code>ConsistentRead=false</code> (<b>PA/EL</b>, ~5 ms) for product views. In <b>Cassandra</b>, with <code>N=3</code> total replicas, writing to <code>W=2</code> and reading from <code>R=2</code> guarantees <code>W + R &gt; N</code> (<code>2 + 2 &gt; 3</code>) — so your write set and read set <b>must overlap on at least 1 replica</b> that holds the latest value, while <code>W=1, R=1</code> skips overlap for ultra-low latency.",
              ) +
              rpCard(
                "good",
                "Big win",
                "You only pay the ~120 ms cross-region quorum tax on the 5% of critical writes that truly require strict freshness.",
              ),
          },
          {
            label: "4 · Real DB Matrix",
            html: true,
            text:
              rpPill("Map real databases to PACELC", "info") +
              rpFlow("Spanner / Cockroach → PC/EC", "Cassandra / DynamoDB → PA/EL (tunable)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking a <b>vehicle from a garage</b>: an armored van (PC/EC) for cash, a courier scooter (PA/EL) for flyers, and a hybrid SUV (tunable) when one trip needs both!",
              ) +
              rpCard(
                "what",
                "Where popular databases land",
                "<b>Google Spanner &amp; CockroachDB</b>: <b>PC/EC</b> (strong quorum + synchronized clocks/Raft — shared timekeeping and leader-agreement protocol). <b>PostgreSQL (sync replica)</b>: <b>PC/EC</b>; with async read replicas: <b>PC/EL</b>. <b>MongoDB</b>: <b>PC/EC</b> by default (single primary), tunable to <b>PA/EL</b> with secondary reads. <b>Cassandra &amp; DynamoDB</b>: <b>PA/EL</b> by default (<b>BASE</b>), tunable toward stronger quorum reads per call.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Naming the exact PACELC class <i>and</i> the tunable knob (like DynamoDB <code>ConsistentRead</code> or Cassandra quorum) proves hands-on architecture depth.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Real-World Engineering Checklist",
        subtitle: "How senior engineers move from textbook CAP slogans to production database configuration.",
        chain: ["Real network splits", "Separate CAP vs ACID", "Tune per endpoint", "Pick right DB mode"],
        items: [
          {
            badge: "Reality",
            label: "Accept that partitions always happen",
            detail: "Drop the “CA distributed DB” myth — every multi-node database must define CP or AP behavior under a split.",
            tone: "bad",
          },
          {
            badge: "Clarity",
            label: "Separate CAP C from ACID C",
            detail: "CAP Consistency = linearizability across replicas; ACID Consistency = schema constraints and invariants.",
            tone: "warn",
          },
          {
            badge: "Tune",
            label: "Pick consistency per endpoint",
            detail: "Use strong quorum reads for money or seat locks, and fast ~5 ms local reads for feeds and catalogs.",
            tone: "info",
          },
          {
            badge: "Select",
            label: "Match the DB's PACELC class",
            detail: "Map Spanner/CockroachDB (PC/EC), Cassandra/DynamoDB (PA/EL, tunable), and PostgreSQL/MongoDB to your exact SLA (Service Level Agreement).",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→4 to bust the CA myth, separate CAP C from ACID C, and map real databases to PACELC."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right CAP & PACELC mode for 4 real workloads",
      scene: {
        kind: "cap-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick CAP & PACELC by workload",
        moments: [
          {
            label: "1 · Bank Ledger",
            html: true,
            text:
              rpPill("Winner: PC / EC (CP)", "info") +
              rpFlow("Transfer $500", "Quorum commit (~120 ms) · Block on split", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank vault that locks its door during a power flicker</b> rather than letting two people withdraw the same $500 bill at the same time!",
              ) +
              rpCard(
                "what",
                "Why PC/EC (Partition → Consistency / Else → Consistency) wins",
                "Double-spending is catastrophic, whereas a rare <code>HTTP 503 (Service Unavailable)</code> or an extra ~<b>120 ms</b> cross-region <b>quorum (majority vote of replicas)</b> wait is completely acceptable. Use a <b>CP</b>, <b>PC/EC</b> store like Spanner, CockroachDB, or PostgreSQL with synchronous replication.",
              ) +
              rpCard(
                "bad",
                "Why AP fails here",
                "An <b>AP (Availability + Partition Tolerance)</b> ledger would allow conflicting withdrawals during a partition, turning a 10-second network blip into a costly financial reconciliation nightmare.",
              ),
          },
          {
            label: "2 · Shopping Cart",
            html: true,
            text:
              rpPill("Winner: PA / EL (AP + CRDT)", "ok") +
              rpFlow("Add item (~5 ms)", "Never block checkout · Merge 200-byte carts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Letting a shopper <b>keep tossing groceries into their basket</b> even if the store's intercom glitches — if two baskets get merged later, seeing one extra item is easy to remove, whereas locking the cart loses the sale!",
              ) +
              rpCard(
                "what",
                "Why PA/EL (Partition → Availability / Else → Latency) wins",
                "This is the classic Amazon Dynamo paper example: an unavailable “Add to Cart” button directly loses revenue. A <b>PA/EL</b> store answers locally in ~<b>5 ms</b> and merges two diverged ~<b>200</b>-byte carts on heal using a <b>CRDT (Conflict-free Replicated Data Type)</b> — a data structure that merges concurrent edits automatically without losing items — with an <i>add-wins set</i> (if one side adds an item while another deletes or edits it, the add wins) instead of <b>LWW (Last Write Wins)</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Checkout stays 99.99% responsive worldwide, while actual payment charging switches to a strict <b>CP</b> ledger at the final step.",
              ),
          },
          {
            label: "3 · Product Catalog",
            html: true,
            text:
              rpPill("Winner: PA / EL or PC / EL", "ok") +
              rpFlow("Browse items (~5 ms)", "Serve fast local replica · Sync in seconds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing out <b>printed restaurant menus</b> while the chef updates today's soup description — a 2-second delay on a photo or description hurts nobody, and every table gets a menu instantly!",
              ) +
              rpCard(
                "what",
                "Why low-latency EL (Else → Latency) wins",
                "Catalog browsing is 99% reads where speed drives conversion. Serving from local read replicas (<b>PA/EL</b> or <b>PC/EL</b>) delivers ~<b>5 ms</b> page loads with <b>eventual consistency (replicas converge once updates arrive)</b>, while admin edits still write safely to a primary DB.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Keep the browse catalog fast (<b>EL</b>), but validate the <i>final price and stock count</i> against a strong <b>PC/EC</b> source right when the shopper clicks “Pay.”",
              ),
          },
          {
            label: "4 · Seat Booking",
            html: true,
            text:
              rpPill("Winner: Hybrid (EL browse + PC/EC lock)", "warn") +
              rpFlow("Browse map (~5 ms)", "Lock Seat 12A → Strong CP quorum (~120 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Letting <b>10,000 fans look at a stadium map at once</b> (fast), but handing the <b>one physical key for Seat 12A</b> through a single locked window so two fans never sit in the same chair!",
              ) +
              rpCard(
                "what",
                "Why a per-operation hybrid wins",
                "Do not force one label onto the whole app! Use fast <b>PA/EL</b> or <b>PC/EL</b> cached/replica reads (~<b>5 ms</b>) for browsing the seat map, and switch to strict <b>CP</b> / <b>PC/EC</b> (linearizable lock or conditional quorum write) for the 10-minute reservation hold on Seat 12A.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Splitting read browsing (<b>EL</b>) from the critical seat-lock write (<b>PC/EC</b>) is the exact pattern senior engineers use for Ticketmaster, airlines, and hotels.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see which CAP / PACELC mode wins — and why hybrid per-operation designs dominate."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain CAP & PACELC Theorems in an interview",
      scene: {
        kind: "cap-interview",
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
              rpFlow("CAP (Partition: CP vs AP)", "PACELC (Normal: Latency vs Consistency)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two rules for every distributed database</b>: an <i>emergency rule</i> when the phone line snaps (<b>CAP</b>) and a <i>daily commute rule</i> when the line is healthy (<b>PACELC</b>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In any distributed database, network partitions are unavoidable, so <b>CAP (Consistency, Availability, Partition Tolerance)</b> forces a choice during a split: <b>CP</b> rejects minority requests to preserve linearizability, while <b>AP</b> stays available with eventual consistency and merges conflicts later. For the normal healthy state, <b>PACELC</b> captures the everyday trade-off between low local <b>Latency</b> and strong cross-region <b>Consistency</b>. In real systems, I tune this per endpoint — using strict <b>PC/EC</b> for ledgers or seat locks and fast <b>PA/EL</b> for carts and catalogs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Covers CAP, unavoidable partitions, PACELC, and per-operation tuning in 30 clear seconds without falling for the “pick 2 of 3” or “CA” myths.",
              ),
          },
          {
            label: "Q1 · Why Not CA?",
            html: true,
            text:
              rpPill("Classic trap · Distributed CA", "bad") +
              rpFlow("“Pick CA” in distributed DB", "Impossible — partitions are physics", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to build an <b>outdoor wedding with a “no rain” button</b> — you cannot switch off the weather, so you must pick a tent plan (CP) or umbrellas (AP)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A distributed <b>CA (Consistency + Availability)</b> system does not exist because you cannot opt out of <b>Network Partitions (P)</b> — switches crash, fiber gets cut, and packets drop. Single-node databases are sometimes called CA only because they are not distributed; the moment you replicate across nodes, you must choose <b>CP</b> or <b>AP</b> when the link splits.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “PostgreSQL is CA so I'll shard it (split data across multiple machines) for CA at scale” — sharding or replicating immediately introduces network partitions!",
              ),
          },
          {
            label: "Q2 · CAP C vs ACID C",
            html: true,
            text:
              rpPill("Terminology check", "warn") +
              rpFlow("CAP C = Linearizability", "ACID C = Valid invariants & rules", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking whether <b>all clocks in a house show the exact same second</b> (CAP C) versus checking that <b>no clock ever shows 25:00</b> (ACID C)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“They share the letter C, but mean completely different things. <b>CAP Consistency</b> is <b>linearizability</b> — every read across all replicas sees the latest completed write as if there were one copy. <b>ACID (Atomicity, Consistency, Isolation, Durability) Consistency</b> means every transaction leaves the database obeying its schema rules and invariants, like foreign keys or non-negative balances.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Separates candidates who actually understand distributed replication from those who memorized acronyms.",
              ),
          },
          {
            label: "Q3 · Why PACELC?",
            html: true,
            text:
              rpPill("Normal-time latency vs freshness", "info") +
              rpFlow("If P → A or C", "Else (healthy) → Latency or Consistency", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Judging an airline not just on <b>emergency landings</b> (CAP), but on whether it flies <b>nonstop or makes a long layover on every normal flight</b> (PACELC)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“CAP only describes behavior during a rare network partition. <b>PACELC (if Partition → Availability or Consistency; Else → Latency or Consistency)</b> explains the everyday trade-off when the network is healthy: either replicate synchronously across regions for strong <b>Consistency (EC)</b> at higher latency, or answer immediately from a local replica for low <b>Latency (EL)</b> with eventual consistency.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Shows you think about cross-region user latency and replication cost even when nothing is broken.",
              ),
          },
          {
            label: "Q4 · Mix CP & AP",
            html: true,
            text:
              rpPill("Real-world hybrid architecture", "ok") +
              rpFlow("One app · Two guarantees", "AP/EL for browse & carts · CP/EC for money", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport using fast self-scan kiosks for boarding info</b> (AP/EL) and a <b>strict passport booth for border control</b> (CP/EC) inside the exact same terminal!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Yes — almost every large system mixes <b>CP</b> and <b>AP</b> by operation, not just one label for the whole app. In an e-commerce or ticket-booking platform, I serve the product catalog and shopping cart with fast <b>PA/EL</b>, and switch to strict <b>PC/EC</b> quorum writes for inventory deduction, seat locking, and payment ledgers. After a partition heals on the <b>AP</b> side, I avoid plain <b>LWW (Last Write Wins)</b> where server clock drift can silently drop edits, and instead reconcile diverged carts with a <b>CRDT (Conflict-free Replicated Data Type)</b> or set-union merge.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Demonstrates pragmatic system design: paying the latency and availability cost of strong consistency only where business correctness demands it.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on CAP, PACELC, ACID vs CAP, and hybrid CP/AP systems."],
      learned: 5,
    }),
  ],
};
