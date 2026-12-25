import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Quorum Reads & Writes — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Idea    · Quorum Rule (W + R > N) and Sloppy Quorum & Repair
 *   2 Voting Math  · What, Why & Where, Write (W=2), Read (R=2), Strong (W+R>N), Stale (W+R<=N), Edge Cases
 *   3 Repairs      · Why Repair, Read Repair, Anti-Entropy, Sloppy Quorum, Hinted Handoff, Failures
 *   4 Real Configs · Balanced (N=3,W=2,R=2), Fast Reads (W=3,R=1), Fast Writes (W=1,R=3), Real DBs
 *   5 Choose       · Bank Balance, Product Catalog, Sensor Ingest, Node Outage
 *   6 Interview    · Full flow, Q1 · W+R>N?, Q2 · Sloppy Risk, Q3 · Repair Types, Q4 · Tail Latency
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

export const quorumReadsWritesLesson: Lesson = {
  slug: "quorum-reads-writes",
  title: "Quorum Reads & Writes",
  subtitle:
    "Tune N (total replicas), W (write quorum), and R (read quorum) to balance freshness, latency, and fault tolerance in leaderless distributed databases — plus read repair, anti-entropy, and sloppy quorums.",
  level: "Advanced",
  minutes: 16,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Apply the quorum overlap formula W + R > N using N (total replicas), W (write quorum), and R (read quorum) to trade consistency against latency",
    "Explain why W + R > N alone does not guarantee strict linearizability when concurrent writes, clock skew, or sloppy quorums occur",
    "Combine read repair for hot keys with anti-entropy Merkle trees for cold keys so lagging replicas heal automatically",
    "Use sloppy quorum and hinted handoff to preserve write availability during outages, while recognizing the stale-read risk",
    "Pick real-world N/W/R configurations across Apache Cassandra, Amazon DynamoDB, Riak KV, and MongoDB in system design interviews",
  ],
  steps: [
    base({
      short: "Core Idea",
      tag: "PROBLEM",
      title: "Two ideas that keep leaderless databases fast, fault-tolerant, and fresh",
      scene: {
        kind: "quorum-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Quorum core pillars",
        moments: [
          {
            label: "1 · Quorum Rule",
            html: true,
            text:
              rpPill("Overlap math · W + R &gt; N", "info") +
              rpFlow("Write W=2 + Read R=2 on N=3", "At least 1 replica overlaps with latest", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Three <b>roommates sharing a grocery list</b>: if you tell at least <b>2 roommates</b> whenever you add milk, and later ask at least <b>2 roommates</b> before shopping, at least <b>1 person you ask MUST know about the milk</b> — even if the third roommate is asleep!",
              ) +
              rpCard(
                "what",
                "What the quorum rule solves",
                "In a leaderless replicated <b>DB (Database)</b> with <b>N (total replicas)</b> storing copies of each key, waiting for every single node makes one slow machine stall the whole request. Instead, you choose a <b>W (write quorum)</b> — minimum nodes that must confirm a write — and an <b>R (read quorum)</b> — minimum nodes queried on a read. Whenever <code>W + R &gt; N</code> (for example, <code>2 + 2 &gt; 3</code>), the write set and read set are guaranteed to share at least one up-to-date replica.",
              ) +
              rpCard(
                "why",
                "Why teams love this knob",
                "You do not need a single leader bottleneck, and one crashed or slow replica never blocks traffic — you simply tune <code>W</code> and <code>R</code> to match your workload.",
              ),
          },
          {
            label: "2 · Sloppy & Repair",
            html: true,
            text:
              rpPill("Heal drift · Survive outages", "warn") +
              rpFlow("Replica lags or drops offline", "Repair in background or hand off hints", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving a <b>parcel with a friendly neighbor</b> when your roommate is away (<i>sloppy quorum + hinted handoff</i>), and <b>syncing notebooks</b> the moment they get back home (<i>read repair &amp; anti-entropy</i>)!",
              ) +
              rpCard(
                "what",
                "Why voting alone is not enough",
                "Because a <code>W=2</code> write succeeds without waiting for the third replica, lagging nodes inevitably fall behind. Production clusters pair quorum voting with two safety nets: <b>repair loops</b> (<i>read repair</i> on live reads plus background <i>anti-entropy</i>) to bring stale copies up to date, and <b>sloppy quorum with hinted handoff</b> to keep accepting writes even when multiple home replicas are unreachable.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Sloppy quorum keeps writes available during an outage, but temporarily breaks the <code>W + R &gt; N</code> freshness guarantee until the hints return home.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how quorum overlap (W + R > N) and repair / sloppy handoff work together."],
      learned: 1,
    }),

    base({
      short: "Voting Math",
      tag: "TECHNIQUE",
      title: "Quorum voting math: how N, W, and R decide freshness vs speed",
      scene: {
        kind: "quorum-voting",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Quorum voting mechanics",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("3 numbers · N, W, and R", "info") +
              rpFlow("N replicas · W write votes · R read votes", "Coordinator merges highest version", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>3-officer student club</b> where you do not need all 3 officers in the room to pass a rule — as long as a <b>majority vote (2 of 3)</b> signs the ledger, the decision is official!",
              ) +
              rpCard(
                "what",
                "Plain-English definition of N, W, and R",
                "In Dynamo-style leaderless databases, every key is copied to <b>N (total replicas)</b> (commonly <code>N=3</code> or <code>N=5</code>). Any node can act as the <b>coordinator</b> for a client request:<br/>• <b>N (total replicas)</b>: how many database nodes store a copy of the key.<br/>• <b>W (write quorum)</b>: how many replicas must confirm a write before returning success.<br/>• <b>R (read quorum)</b>: how many replicas must answer a read before returning the newest version.",
              ) +
              rpCard(
                "good",
                "Key insight",
                "Every value carries a version number or timestamp (such as <code>v1</code>, <code>v2</code>) so the coordinator knows which replica holds the freshest write.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("No single leader · Tunable per query", "ok") +
              rpFlow("Leader fails in primary DB → pause", "Leaderless quorum → zero failover stall", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a kitchen with <b>3 co-chefs instead of 1 head chef</b>: if one co-chef steps out, the other two keep taking orders without waiting for a new boss to be elected!",
              ) +
              rpCard(
                "what",
                "Why leaderless quorums exist & where we use them",
                "Single-leader databases stall writes whenever the primary crashes and a failover election runs. Leaderless quorum systems eliminate the single write bottleneck and let engineers tune consistency per <b>API (Application Programming Interface)</b> call. You will see quorum math powering <b>Apache Cassandra</b>, <b>ScyllaDB</b>, <b>Amazon DynamoDB</b>, and <b>Riak KV</b> for globally distributed profiles, carts, messaging, and telemetry.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Quorum tuning is the bridge between abstract CAP (Consistency, Availability, Partition Tolerance) theory and the exact knobs you configure in a production <b>DB (Database)</b>.",
              ),
          },
          {
            label: "3 · Write (W=2)",
            html: true,
            text:
              rpPill("Parallel fan-out · Fast 2-of-3 ack", "ok") +
              rpFlow("Write v2 ($80) to R1, R2, R3", "R1 + R2 ack (~12 ms) → Success!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Texting <b>3 friends the new dinner spot</b> and walking out the door the second <b>2 of them reply “got it”</b> — you do not wait for the friend whose phone is on silent!",
              ) +
              rpCard(
                "what",
                "Step-by-step write with N=3, W=2",
                "A client updates <code>balance = $80</code> (tagged <code>v2</code>). The coordinator sends the write to all <code>N=3</code> replicas (<code>R1</code>, <code>R2</code>, <code>R3</code>) in parallel. <code>R1</code> and <code>R2</code> persist <code>v2</code> and acknowledge within ~<b>12 ms (milliseconds)</b>. Since <code>W=2</code> confirmations arrived, the coordinator immediately replies <code>OK</code> — even while <code>R3</code> is slow or unreachable and still holds <code>v1 ($100)</code>.",
              ) +
              rpCard(
                "good",
                "Fault tolerance win",
                "Because you only waited for 2 of 3 replicas, a single dead or garbage-collecting node never slows down or fails the write.",
              ),
          },
          {
            label: "4 · Read (R=2)",
            html: true,
            text:
              rpPill("Ask 2 replicas · Pick newest version", "info") +
              rpFlow("Read R2 (v2=$80) + R3 (v1=$100)", "Compare versions → Return v2 ($80)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>2 classmates for tonight's math homework page</b>: one shows Monday's sheet (<code>v1</code>) and the other shows Tuesday's updated sheet (<code>v2</code>) — you immediately trust the newer date!",
              ) +
              rpCard(
                "what",
                "Step-by-step read with N=3, R=2",
                "The coordinator sends parallel read requests to <code>R=2</code> replicas — suppose it hits <code>R2</code> (which has <code>v2 = $80</code>) and lagging <code>R3</code> (which still has <code>v1 = $100</code>). Instead of guessing, the coordinator compares their version numbers, picks the higher version <code>v2 ($80)</code>, and returns it to the client in ~<b>12 ms (milliseconds)</b>.",
              ) +
              rpCard(
                "why",
                "Bonus side effect",
                "Seeing <code>R3</code> return stale <code>v1</code> gives the coordinator a free chance to trigger <b>read repair</b> in the background (covered in Step 3).",
              ),
          },
          {
            label: "5 · Strong (W+R>N)",
            html: true,
            text:
              rpPill("Guaranteed overlap · Pigeonhole rule", "ok") +
              rpFlow("W=2 + R=2 = 4 &gt; N=3", "At least 1 replica has v2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting <b>2 blue stickers</b> (writes) and <b>2 green stickers</b> (reads) onto <b>3 lockers</b>: no matter which lockers you pick, at least <b>1 locker MUST hold both colors</b>!",
              ) +
              rpCard(
                "what",
                "Why W + R &gt; N guarantees fresh overlap",
                "By the pigeonhole principle, whenever <code>W + R &gt; N</code>, the subset of <code>W</code> replicas that accepted the latest write and the subset of <code>R</code> replicas queried on the next read <b>must intersect on at least 1 replica</b>. With <code>N=3, W=2, R=2</code>, you get <code>2 + 2 = 4 &gt; 3</code>: fresh reads on every normal query while still tolerating <b>1 full node failure</b> for both reads and writes.",
              ) +
              rpCard(
                "good",
                "Tolerance formula",
                "A cluster tolerates <code>N - W</code> failed nodes on writes and <code>N - R</code> failed nodes on reads. For <code>N=5, W=3, R=3</code>, you survive <b>2 simultaneous node failures</b>.",
              ),
          },
          {
            label: "6 · Stale (W+R<=N)",
            html: true,
            text:
              rpPill("No overlap · Eventual consistency", "warn") +
              rpFlow("W=1 + R=1 = 2 &lt;= N=3", "Write R1 (v2) · Read R3 (stale v1)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Telling <b>only Roommate A</b> you moved the keys to the hallway, then asking <b>only Roommate C</b> where the keys are — C confidently gives you yesterday's location!",
              ) +
              rpCard(
                "what",
                "What happens when W + R &lt;= N",
                "If you set <code>W=1, R=1</code> on <code>N=3</code> (<code>1 + 1 = 2 &lt;= 3</code>), the write set and read set can be completely disjoint. A write hits <code>R1</code> (<code>v2</code>) and returns in ~<b>5 ms (milliseconds)</b>, while a read moments later hits <code>R3</code> and receives stale <code>v1</code> until asynchronous replication catches up.",
              ) +
              rpCard(
                "why",
                "When teams choose this on purpose",
                "You get ultra-low latency (~<b>5 ms</b>) and survive 2 downed nodes — ideal for view counters, social feeds, or sensor streams where brief staleness is harmless.",
              ),
          },
          {
            label: "7 · Edge Cases",
            html: true,
            text:
              rpPill("W+R&gt;N ≠ strict linearizability!", "bad") +
              rpFlow("W=2, R=2, N=3", "4 subtle ways stale reads still slip through", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>2 of 3 referees agree on a score</b> — yet still getting a mix-up if two goals happen in the same split second, one referee's stopwatch runs fast, or a referee writes down a goal before the whistle cancels it!",
              ) +
              rpCard(
                "what",
                "4 classic edge cases even when W + R &gt; N",
                "Even with <code>W + R &gt; N</code>, leaderless quorums do <i>not</i> guarantee strict linearizability:<br/>• <b>Sloppy quorum</b>: writes land on fallback nodes outside the home set, breaking overlap.<br/>• <b>Concurrent writes + LWW (Last-Write-Wins)</b>: two simultaneous writes rely on server wall clocks that can drift, silently dropping one update (use version vectors or a <b>CRDT (Conflict-free Replicated Data Type)</b> when you cannot lose writes).<br/>• <b>Partial failed write</b>: a write succeeds on 1 replica then fails <code>W=2</code>; it is <i>not</i> rolled back, so later reads can still see that “failed” value.<br/>• <b>Read during in-flight write or node disk loss</b>: a read can see the new value before all <code>W</code> acks finish, or a rebooted node with a wiped disk drops the count below <code>W</code>.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Calling out these edge cases shows you understand why true linearizability needs consensus (like Raft or Paxos) — not just <code>W + R &gt; N</code>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Quorum Voting Math Lifecycle",
        subtitle: "How N (total replicas), W (write quorum), and R (read quorum) govern parallel writes, versioned reads, overlap, and edge cases.",
        chain: ["Set N, W, R", "Fan out write (W)", "Fan out read (R)", "Check W+R>N", "Guard edge cases"],
        items: [
          {
            badge: "Setup",
            label: "Choose N, W, and R",
            detail: "Pick N (total replicas), W (write quorum), and R (read quorum) per table or per query.",
            tone: "info",
          },
          {
            badge: "Write",
            label: "Wait for W confirmations",
            detail: "Coordinator writes to all N replicas in parallel and returns OK as soon as W acknowledge.",
            tone: "ok",
          },
          {
            badge: "Read",
            label: "Query R replicas & compare versions",
            detail: "Coordinator reads R replicas in parallel and returns the value with the newest version.",
            tone: "info",
          },
          {
            badge: "Overlap",
            label: "W + R > N guarantees fresh intersection",
            detail: "At least one queried replica saw the latest write; W + R <= N trades freshness for lower latency.",
            tone: "ok",
          },
          {
            badge: "Caveats",
            label: "Watch concurrent writes & partial failures",
            detail: "Sloppy quorums, LWW (Last-Write-Wins) clock skew, and non-rolled-back partial writes break strict linearizability.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to master N/W/R voting math, write and read flows, overlap guarantees, and the 4 hidden edge cases."],
      learned: 2,
    }),

    base({
      short: "Repairs",
      tag: "TECHNIQUE",
      title: "Keeping replicas in sync: read repair, anti-entropy, and hinted handoff",
      scene: {
        kind: "quorum-repair",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Replica repair & sloppy quorum",
        moments: [
          {
            label: "1 · Why Repair",
            html: true,
            text:
              rpPill("Entropy always creeps in", "warn") +
              rpFlow("Node reboots or drops packets", "Replica stays stuck on stale v1", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Three <b>printed copies of a team playbook</b> where one binder was locked in a car during Tuesday's practice — unless someone actively photocopies the new page into it, that binder stays outdated forever!",
              ) +
              rpCard(
                "what",
                "Why leaderless clusters need active repair",
                "Because a <code>W=2</code> write succeeds without waiting for <code>R3</code>, any brief network blip, garbage-collection pause, or server restart leaves <code>R3</code> missing updates. Over time, if another replica also drops a write, your cluster accumulates silent drift (<b>entropy</b>) until even a quorum read risks returning old data.",
              ) +
              rpCard(
                "why",
                "Two complementary fixes",
                "Dynamo-style databases combine <b>read repair</b> (instant healing for hot keys) with <b>anti-entropy</b> (background sweeps for cold keys).",
              ),
          },
          {
            label: "2 · Read Repair",
            html: true,
            text:
              rpPill("Hot keys · Piggybacks on reads", "ok") +
              rpFlow("Read sees R2=v2, R3=v1", "Return v2 · Async write v2 → R3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spotting that your <b>friend's calendar still shows the old 2 PM meeting</b> while confirming the 3 PM time with them — you immediately forward the updated invite right then and there!",
              ) +
              rpCard(
                "what",
                "How read repair heals lagging replicas",
                "During a normal <code>R=2</code> read, the coordinator notices <code>R2</code> returned <code>v2</code> while <code>R3</code> returned stale <code>v1</code>. It immediately returns <code>v2</code> to the client and fires an asynchronous background write of <code>v2</code> to <code>R3</code>. On the very next read, <code>R3</code> is completely up to date.",
              ) +
              rpCard(
                "bad",
                "Limitation to know",
                "Read repair only fixes keys that users <i>actually read</i>. Cold data written once and untouched for months stays stale unless anti-entropy runs.",
              ),
          },
          {
            label: "3 · Anti-Entropy",
            html: true,
            text:
              rpPill("Cold keys · Merkle tree sync", "info") +
              rpFlow("Compare root hashes (~1 RTT)", "Drill down → Sync only differing keys", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Comparing <b>two 1,000-page encyclopedias</b> by checking the <b>fingerprint of each volume and chapter</b> first — if Volumes 1–9 match, you skip them and only copy the single paragraph that changed in Volume 10!",
              ) +
              rpCard(
                "what",
                "Background anti-entropy with Merkle trees",
                "A background process periodically compares replicas using a <b>Merkle tree</b> (a binary hash tree where each leaf hashes a key range and each parent hashes its children). Replicas exchange just the top root hash in 1 <b>RTT (Round-Trip Time)</b>: if the roots match, the datasets are identical; if not, they walk down only the mismatched branches and stream the missing keys.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Repairs millions of rarely-read cold keys using tiny network bandwidth instead of scanning and copying terabytes across the cluster.",
              ),
          },
          {
            label: "4 · Sloppy Quorum",
            html: true,
            text:
              rpPill("High write availability · Fallback nodes", "warn") +
              rpFlow("Home nodes R2 &amp; R3 down", "Write to temp node R4 instead of HTTP 503", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your <b>apartment building lobby is locked</b> during a storm, so the courier leaves your package with the <b>friendly reception desk next door</b> instead of driving away with your order!",
              ) +
              rpCard(
                "what",
                "How sloppy quorum keeps writes alive",
                "With a <b>strict quorum</b> (<code>N=3, W=2</code>), if 2 home replicas go down during a partition, writes fail with <b>HTTP (Hypertext Transfer Protocol)</b> <code>503 (Service Unavailable)</code>. A <b>sloppy quorum</b> relaxes that rule: the coordinator accepts the write on healthy fallback nodes outside the key's home set (like <code>R4</code>) so the write still collects <code>W=2</code> acks and succeeds.",
              ) +
              rpCard(
                "bad",
                "The catch",
                "Because the write lives on <code>R4</code> instead of home nodes <code>R2</code> or <code>R3</code>, a reader querying home nodes with <code>R=2</code> will <b>not see the new write</b> until the partition heals — sloppy quorum increases write availability at the cost of temporary staleness.",
              ),
          },
          {
            label: "5 · Hinted Handoff",
            html: true,
            text:
              rpPill("Temporary storage · Auto-return home", "ok") +
              rpFlow("R4 stores v2 + hint (for R3)", "R3 recovers → R4 replays v2 &amp; deletes hint", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your neighbor slapping a <b>bright yellow sticky note (“For Apt 3B”)</b> on your parcel and walking it over to your door the moment your lights turn back on!",
              ) +
              rpCard(
                "what",
                "How hinted handoff completes sloppy quorum",
                "When fallback node <code>R4</code> accepts a sloppy-quorum write meant for offline home node <code>R3</code>, it stores the payload alongside a <b>hint</b> (metadata naming <code>R3</code> as the true owner). <code>R4</code> watches cluster health via gossip; the moment <code>R3</code> comes back online, <code>R4</code> streams the hinted writes to <code>R3</code> and deletes its local copy.",
              ) +
              rpCard(
                "good",
                "Fast recovery",
                "Short blips (a 2-minute deploy or reboot) heal automatically within seconds without waiting for a heavy full anti-entropy scan.",
              ),
          },
          {
            label: "6 · Failures",
            html: true,
            text:
              rpPill("When repair itself breaks", "bad") +
              rpFlow("R4 crashes or 3-hour hint window expires", "Hints lost → Run anti-entropy repair", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Going on a <b>two-week vacation</b> while your neighbor holds your mail — if their hallway fills up and they stop accepting boxes (or move out), you need a <b>full post-office inventory check</b> when you return!",
              ) +
              rpCard(
                "what",
                "Failure modes of hinted handoff & repair",
                "Hinted handoff is best-effort, not magic:<br/>• <b>Hint window cap</b>: databases cap how long they store hints (e.g., Cassandra defaults to <b>3 hours</b>) so a dead node does not fill every neighbor's disk.<br/>• <b>Fallback node crash</b>: if <code>R4</code> dies permanently before handing off, those hints vanish.<br/>• <b>Long outage</b>: if <code>R3</code> is dead for days, you must run full <b>anti-entropy (Merkle tree) repair</b> — or bootstrap a fresh replacement node — before trusting quorum reads again.",
              ) +
              rpCard(
                "why",
                "Production best practice",
                "Always schedule periodic anti-entropy repairs (such as Cassandra <code>nodetool repair</code>) before tombstones (delete markers) expire, or deleted rows can resurrect as “zombies”!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Replica Repair & Hinted Handoff Flow",
        subtitle: "How leaderless clusters stay available during outages and heal stale replicas across hot and cold keys.",
        chain: ["Replica drifts", "Read repair (hot)", "Anti-entropy (cold)", "Sloppy quorum", "Hinted handoff"],
        items: [
          {
            badge: "Drift",
            label: "Missed writes create stale replicas",
            detail: "Brief network drops or reboots leave a lagging replica holding an older version.",
            tone: "bad",
          },
          {
            badge: "Hot keys",
            label: "Read repair heals on the fly",
            detail: "Coordinator spots a stale reply during a read and pushes the newer version asynchronously.",
            tone: "ok",
          },
          {
            badge: "Cold keys",
            label: "Anti-entropy compares Merkle trees",
            detail: "Background hash-tree checks find and stream only the missing key ranges in minimal RTT (Round-Trip Time).",
            tone: "info",
          },
          {
            badge: "Outage",
            label: "Sloppy quorum + hinted handoff",
            detail: "Fallback nodes accept writes with a target hint and replay them once the home node recovers.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to see how read repair, Merkle-tree anti-entropy, sloppy quorums, and hinted handoff keep clusters healthy."],
      learned: 3,
    }),

    base({
      short: "Real Configs",
      tag: "TECHNIQUE",
      title: "Real-world N/W/R presets and how production databases expose them",
      scene: {
        kind: "quorum-configs",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Quorum configurations",
        moments: [
          {
            label: "1/4 · Balanced (N=3,W=2,R=2)",
            html: true,
            text:
              rpPill("Default sweet spot · Strong overlap", "ok") +
              rpFlow("N=3, W=2, R=2 (2+2 &gt; 3)", "Survives 1 node down · ~12 ms local", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>3-person approval committee where any 2 signatures</b> can approve or verify an expense — fast, safe, and still works smoothly when 1 member is on vacation!",
              ) +
              rpCard(
                "what",
                "Balanced majority quorum (N=3, W=2, R=2)",
                "This is the industry default for general-purpose workloads. Because <code>2 + 2 = 4 &gt; 3</code>, reads overlap with the latest write, while both reads and writes survive <b>1 downed node</b> and ignore <b>1 slow straggler</b> (keeping <code>p99</code> (99th percentile) tail latency around ~<b>12 ms (milliseconds)</b> inside a single region, or ~<b>120 ms</b> cross-region).",
              ) +
              rpCard(
                "good",
                "Best fit",
                "User profiles, order status, account balances, and most SaaS (Software as a Service) APIs that need both freshness and high uptime.",
              ),
          },
          {
            label: "2/4 · Fast Reads (W=3,R=1)",
            html: true,
            text:
              rpPill("Read-heavy · Ultra-fast ~5 ms reads", "info") +
              rpFlow("N=3, W=3, R=1 (3+1 &gt; 3)", "Instant local read · 1 down node blocks writes!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Updating <b>all 3 café chalkboards every morning</b> so every customer can glance at just <b>1 board</b> instantly — but if even 1 chalkboard falls off the wall, you cannot publish a menu change!",
              ) +
              rpCard(
                "what",
                "Write-all, read-one (N=3, W=3, R=1)",
                "Because <code>3 + 1 = 4 &gt; 3</code>, every single replica holds the latest value, so a read hits just <b>1 local node</b> in ~<b>5 ms (milliseconds)</b> with zero version merging and survives up to <b>2 downed nodes</b> on reads. The trade-off: writes must wait for the <i>slowest</i> of all 3 replicas (hurting tail latency) and <b>fail immediately if even 1 node is unreachable</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "In production, teams often soften this to <code>W=2, R=1</code> when brief staleness is okay so a single server reboot never breaks admin writes.",
              ),
          },
          {
            label: "3/4 · Fast Writes (W=1,R=3)",
            html: true,
            text:
              rpPill("Write-heavy · Ultra-fast ~5 ms writes", "warn") +
              rpFlow("N=3, W=1, R=3 (1+3 &gt; 3)", "Blazing ingest · 1 down node blocks reads!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tossing receipts into <b>whichever of 3 cash drawers is closest</b> so checkout lines fly, then checking <b>all 3 drawers</b> at closing time to tally the exact total!",
              ) +
              rpCard(
                "what",
                "Write-one, read-all (N=3, W=1, R=3)",
                "Writes return in ~<b>5 ms (milliseconds)</b> after just <b>1 replica</b> acknowledges, tolerating up to <b>2 downed nodes</b> during traffic spikes. To still satisfy <code>W + R &gt; N</code>, reads must query <b>all 3 replicas</b> — meaning reads wait for the slowest node and fail if any single replica is offline.",
              ) +
              rpCard(
                "why",
                "Real-world usage",
                "Great for high-volume write ingestion where reads are rare batch audits; for live dashboards, teams often relax reads to <code>R=1</code> or <code>R=2</code> and accept eventual consistency.",
              ),
          },
          {
            label: "4/4 · Real DBs",
            html: true,
            text:
              rpPill("Production DB quorum knobs", "info") +
              rpFlow("Cassandra / DynamoDB / Riak / MongoDB", "Same math · Different API names", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Four <b>cameras from different brands</b> — one calls it “Sports Mode,” another calls it “1/1000s Shutter,” yet every single dial adjusts the exact same speed-vs-sharpness physics!",
              ) +
              rpCard(
                "what",
                "How real databases configure quorums",
                "• <b>Apache Cassandra &amp; ScyllaDB</b>: choose consistency per query — <code>ONE</code>, <code>QUORUM</code>, <code>LOCAL_QUORUM</code> (majority inside the local datacenter to avoid cross-region <b>RTT (Round-Trip Time)</b>), or <code>ALL</code>.<br/>• <b>Amazon DynamoDB</b>: stores <code>N=3</code> copies across availability zones; writes replicate to a majority, while reads toggle between <code>ConsistentRead=true</code> (strong) and <code>ConsistentRead=false</code> (fast ~<b>5 ms</b> eventual).<br/>• <b>Riak KV</b>: classic Dynamo <code>N, W, R</code> knobs plus sloppy quorum, hinted handoff, and dotted version vectors.<br/>• <b>MongoDB</b>: single-primary replica sets using <code>w: &quot;majority&quot;</code> and <code>readConcern: &quot;majority&quot;</code> so committed writes survive primary failover.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Mentioning Cassandra <code>LOCAL_QUORUM</code> for multi-region latency control immediately signals production experience.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing Your Quorum Preset",
        subtitle: "Match N, W, and R to your read/write ratio, latency budget, and fault-tolerance requirements.",
        chain: ["Balanced (2,2)", "Fast Reads (3,1)", "Fast Writes (1,3)", "Map to Real DB"],
        items: [
          {
            badge: "Balanced",
            label: "N=3, W=2, R=2",
            detail: "Strong overlap, survives 1 node failure for both reads and writes, ~12 ms local latency.",
            tone: "ok",
          },
          {
            badge: "Read-Heavy",
            label: "N=3, W=3, R=1",
            detail: "Ultra-fast ~5 ms local reads, but any 1 failed node blocks writes.",
            tone: "info",
          },
          {
            badge: "Write-Heavy",
            label: "N=3, W=1, R=3",
            detail: "Ultra-fast ~5 ms writes, but reads wait on all 3 nodes and fail if 1 is down.",
            tone: "warn",
          },
          {
            badge: "Real DBs",
            label: "Tune per query in production",
            detail: "Use Cassandra LOCAL_QUORUM, DynamoDB ConsistentRead, Riak N/W/R, or MongoDB majority.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare the 3 classic N=3 quorum presets and see how Cassandra, DynamoDB, Riak KV, and MongoDB expose them."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right quorum configuration for 4 real-world scenarios",
      scene: {
        kind: "quorum-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick quorum by workload",
        moments: [
          {
            label: "Bank Balance",
            html: true,
            text:
              rpPill("Winner: Strict N=3, W=2, R=2 (no sloppy)", "info") +
              rpFlow("Debit $500 → Strict quorum", "Fresh balance · Never trust fallback hints", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Requiring <b>2 bank tellers inside the vault</b> to verify your balance before handing out cash — you would never let a neighbor next door approve a withdrawal on a sticky note!",
              ) +
              rpCard(
                "what",
                "Why strict majority quorum (or consensus) wins",
                "Reading a stale bank balance can trigger overdrafts or double-spending. Use strict <code>N=3, W=2, R=2</code> (<code>W + R &gt; N</code>) with <b>sloppy quorum disabled</b> so isolated nodes fail safely with <b>HTTP (Hypertext Transfer Protocol)</b> <code>503 (Service Unavailable)</code> rather than serving stale balances — and pair with conditional transactions or Raft consensus for atomic transfers.",
              ) +
              rpCard(
                "bad",
                "Why W=1 or sloppy quorum fails here",
                "A single-node write or fallback hint breaks overlap, letting a customer see yesterday's balance milliseconds after a withdrawal.",
              ),
          },
          {
            label: "Product Catalog",
            html: true,
            text:
              rpPill("Winner: Fast Reads (R=1 · W=3 or W=2)", "ok") +
              rpFlow("99% shopper reads (~5 ms)", "Single local replica · Rare admin updates", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Printing <b>hundreds of store menus</b> once a morning so every diner reads instantly in 1 glance without calling the kitchen to double-check every line!",
              ) +
              rpCard(
                "what",
                "Why R=1 wins for read-heavy catalogs",
                "E-commerce browse pages are ~99% reads where every extra millisecond hurts conversion. Set <code>R=1</code> for ~<b>5 ms (milliseconds)</b> single-replica reads: pair with <code>W=3</code> if admin edits are rare and must appear everywhere immediately, or <code>W=2, R=1</code> if catalog updates must still succeed during a node outage (accepting 1–2 seconds of eventual consistency while read repair catches up).",
              ) +
              rpCard(
                "good",
                "Pro hybrid tip",
                "Keep catalog browsing at <code>R=1</code> for speed, then verify final price and inventory with <code>W=2, R=2</code> at checkout.",
              ),
          },
          {
            label: "Sensor Ingest",
            html: true,
            text:
              rpPill("Winner: Fast Writes (W=1 · R=3 or R=1)", "warn") +
              rpFlow("100k IoT pings/sec (~5 ms)", "Ack on 1 node · Never drop telemetry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Weather stations <b>scribbling temperatures onto the nearest clipboard</b> every second so zero readings are lost, while scientists gather all clipboards at midnight to plot the chart!",
              ) +
              rpCard(
                "what",
                "Why W=1 wins for high-volume telemetry",
                "<b>IoT (Internet of Things)</b> sensors, clickstreams, and log collectors fire huge write bursts where blocking on multiple replicas causes backpressure and dropped events. Setting <code>W=1</code> commits in ~<b>5 ms (milliseconds)</b> and survives 2 downed nodes; use <code>R=3</code> if rare compliance audits need every copy, or <code>R=1</code>/<code>R=2</code> for fast streaming dashboards.",
              ) +
              rpCard(
                "why",
                "Trade-off accepted",
                "If the 1 replica that acked a ping immediately burns its disk before async replication finishes, losing 1 sensor reading out of millions is far cheaper than stalling the whole pipeline.",
              ),
          },
          {
            label: "Node Outage",
            html: true,
            text:
              rpPill("1 down → W=2,R=2 · 2 down → Sloppy", "warn") +
              rpFlow("1 replica dies → Zero impact", "2 replicas die → Fail (strict) vs Hints (sloppy)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A store with a <b>backup generator when 1 power line snaps</b> (<code>W=2, R=2</code> keeps running seamlessly), plus a <b>paper receipt book if 2 lines snap</b> (sloppy quorum keeps sales alive until power returns)!",
              ) +
              rpCard(
                "what",
                "How to survive 1-node vs 2-node outages",
                "With <code>N=3, W=2, R=2</code>, losing <b>1 replica</b> causes zero downtime and preserves <code>W + R &gt; N</code> freshness. If <b>2 home replicas</b> fail simultaneously, your <b>SLA (Service Level Agreement)</b> decides the rule: keep <b>strict quorum</b> (return <code>HTTP 503</code>) for money or inventory, or enable <b>sloppy quorum + hinted handoff</b> for shopping carts so users keep checking out while fallback nodes hold the writes.",
              ) +
              rpCard(
                "good",
                "Recovery checklist",
                "Once the downed nodes return, hinted handoff replays short outages automatically; if a node stayed down past the hint window, trigger anti-entropy Merkle-tree repair.",
              ),
          },
        ],
      },
      text: ["Click each scenario to match N/W/R and strict vs sloppy quorums to real latency, freshness, and outage goals."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Quorum Reads & Writes cleanly in a system design interview",
      scene: {
        kind: "quorum-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch", "ok") +
              rpFlow("W + R &gt; N overlap", "Read repair + Merkle trees + Sloppy handoff", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>3-copy ledger with a majority-vote rule</b> (<code>W + R &gt; N</code>), <b>automatic notebook syncing</b> (read repair &amp; anti-entropy), and a <b>neighbor drop-off plan</b> when two roommates are away (sloppy quorum)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In leaderless distributed databases like Cassandra or DynamoDB, every key is copied to <b>N (total replicas)</b>. By choosing a <b>W (write quorum)</b> and <b>R (read quorum)</b> such that <code>W + R &gt; N</code> — typically <code>N=3, W=2, R=2</code> — every read overlaps with at least one replica holding the latest version while still tolerating a node outage. To heal lagging nodes, we pair <b>read repair</b> for hot keys with <b>Merkle-tree anti-entropy</b> for cold keys, and optionally enable <b>sloppy quorum with hinted handoff</b> when write availability matters more than strict freshness.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits voting math, fault tolerance, background repair, and availability trade-offs in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · W+R>N?",
            html: true,
            text:
              rpPill("Classic trap · Not linearizable!", "bad") +
              rpFlow("Does W + R &gt; N = strict consistency?", "No — 4 subtle edge cases break it", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two of three <b>umpires agreeing on a score</b> — still vulnerable if two plays happen at the exact same millisecond or one umpire's clock is running 2 seconds fast!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“No — <code>W + R &gt; N</code> guarantees replica overlap in the steady state, not strict linearizability. Stale or lost data can still happen due to: (1) <b>sloppy quorum</b> writing to fallback nodes outside the home set, (2) concurrent writes resolved by clock-based <b>LWW (Last-Write-Wins)</b> silently dropping an edit instead of merging with a <b>CRDT (Conflict-free Replicated Data Type)</b>, (3) a write that succeeds on 1 node before failing <code>W=2</code> without rolling back, and (4) a read catching an in-flight write or a node rebooting with a wiped disk.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Immediately separates engineers who memorized a formula from senior engineers who understand distributed failure modes.",
              ),
          },
          {
            label: "Q2 · Sloppy Risk",
            html: true,
            text:
              rpPill("Availability vs freshness trade-off", "warn") +
              rpFlow("Sloppy quorum + hinted handoff", "Writes stay 200 OK · Reads can go stale", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving a <b>parcel with your next-door neighbor</b> so delivery never fails — but when your roommate checks your own doorstep, they think nothing arrived yet!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Sloppy quorum and hinted handoff boost write availability during outages by storing writes on healthy fallback nodes until home nodes recover. The risk is twofold: first, it breaks <code>W + R &gt; N</code> overlap because readers query the home replicas and miss writes sitting on fallback nodes; second, hints are best-effort — if a fallback node crashes or the outage outlasts the hint window (like 3 hours), writes can be lost until a full anti-entropy repair runs. I use it for shopping carts, never for bank ledgers.”</i>",
              ) +
              rpCard(
                "good",
                "Strong follow-up",
                "State explicitly which endpoints disable sloppy quorum (payments, locks) and which allow it (carts, telemetry).",
              ),
          },
          {
            label: "Q3 · Repair Types",
            html: true,
            text:
              rpPill("Hot keys vs cold keys", "info") +
              rpFlow("Read repair (on-demand)", "Anti-entropy Merkle trees (background)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Wiping spills as you walk past them</b> (read repair) plus doing a <b>weekly deep-clean of every closet you rarely open</b> (anti-entropy) — you need both to keep a house clean!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Read repair is cheap and fast because it piggybacks on live reads: when the coordinator spots a stale replica, it asynchronously pushes the newer version. However, read repair never touches cold keys that nobody queries. Anti-entropy fills that gap by running in the background with <b>Merkle trees</b> — comparing root hashes in a few <b>RTT (Round-Trip Time)</b> hops to pinpoint and stream only the missing key ranges without scanning the whole disk.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus point",
                "Mention running scheduled anti-entropy before tombstone expiration so deleted keys do not reappear on lagging nodes.",
              ),
          },
          {
            label: "Q4 · Tail Latency",
            html: true,
            text:
              rpPill("Taming p99 latency spikes", "ok") +
              rpFlow("W=3 waits for slowest of 3", "W=2,R=2 + LOCAL_QUORUM ignores stragglers", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Waiting for <b>2 of 3 runners to cross the finish line</b> instead of waiting for the one runner who stopped to tie their shoe — your race finishes way faster!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A quorum operation finishes only when the k-th fastest replica responds. Setting <code>W=3</code> or <code>R=3</code> forces every request to wait for the slowest node, amplifying <code>p99</code> tail latency whenever one server hits garbage collection or packet loss. To tame tail latency while keeping overlap, I use <code>N=3, W=2, R=2</code> so 1 slow straggler is ignored, pick <code>LOCAL_QUORUM</code> to keep <b>RTT (Round-Trip Time)</b> inside one region (~<b>12 ms (milliseconds)</b> instead of ~<b>120 ms</b> cross-region), and enable speculative retries (hedged reads) when a replica stalls.”</i>",
              ) +
              rpCard(
                "good",
                "Why interviewers love this",
                "Connects quorum math directly to real <b>SLA (Service Level Agreement)</b> tail-latency engineering.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups on W+R>N edge cases, sloppy risk, repairs, and tail latency."],
      learned: 5,
    }),
  ],
};
