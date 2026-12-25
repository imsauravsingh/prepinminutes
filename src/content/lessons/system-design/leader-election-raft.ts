import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Leader Election & Raft — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Two Jobs        · Leader Election vs Log Replication side by side
 *   2 Election Flow   · What, Why & Where, 3 Roles, Timeout 150ms, Term++ Vote, Majority 3/5, Split Vote
 *   3 Log Replication · What, Why & Where, Append Log, Majority Ack, Commit Index, Apply & Reply, Partition Safe
 *   4 Real Systems    · etcd (Kubernetes), Consul / Kafka KRaft, CockroachDB / TiKV, Raft vs Paxos
 *   5 Choose          · Cluster Config Store, Distributed SQL Shard, Stateless Web Fleet, 50-Node Global Sync
 *   6 Interview       · Full flow, Split Vote Fix, Why Odd Nodes?, Stale Leader, Raft vs Paxos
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

export const leaderElectionRaftLesson: Lesson = {
  slug: "leader-election-raft",
  title: "Leader Election & Raft",
  subtitle:
    "Master how Raft elects one leader without split-brain and replicates a Write-Ahead Log across a majority quorum so distributed clusters stay consistent even when nodes crash.",
  level: "Advanced",
  minutes: 18,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Split consensus into Raft's two clean jobs: Leader Election (picking one boss) and Log Replication (copying ordered commands safely)",
    "Trace a full election: Follower, Candidate, and Leader roles, randomized 150–300 ms (milliseconds) timeouts, monotonically rising Terms, majority 3/5 votes, and split-vote recovery",
    "Walk through log replication: appending to a WAL (Write-Ahead Log), waiting for majority ACK (Acknowledgment), advancing the Commit Index, applying to the FSM (Finite State Machine), and staying safe across partitions",
    "Map real production systems — etcd (Kubernetes), Consul, Kafka KRaft (Kafka Raft Metadata Mode), CockroachDB, and TiKV — and compare Raft vs Paxos",
    "Decide when Raft shines (cluster config stores, distributed SQL shards) vs when to skip it (stateless fleets, 50-node global sync) and answer classic interview follow-ups",
  ],
  steps: [
    base({
      short: "Two Jobs",
      tag: "PROBLEM",
      title: "Raft breaks distributed consensus into two clean, understandable jobs",
      scene: {
        kind: "raft-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Two jobs of Raft",
        moments: [
          {
            label: "1 · Leader Election",
            html: true,
            text:
              rpPill("Job 1 · Pick exactly one boss", "info") +
              rpFlow("Leader stops heartbeats", "Elect 1 new Leader via majority vote (3/5)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>five-person kitchen crew</b> where only <b>one head chef</b> can call out orders at a time — if the head chef walks out and stays silent for 150 ms (milliseconds), the cooks quickly hold a majority vote (at least 3 of 5) to crown a single new head chef!",
              ) +
              rpCard(
                "what",
                "What Leader Election does",
                "Before a cluster can safely accept writes, every node must agree on <b>one single Leader</b> for the current <b>Term (a numbered election round, like Term 1, Term 2)</b>. The Leader sends tiny periodic heartbeat <b>RPC (Remote Procedure Call)</b> messages every ~50 ms (milliseconds). If followers stop hearing heartbeats, a randomized timeout triggers a new election so at most one Leader exists per Term.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Without majority voting (more than half the cluster), a network split could produce <b>two leaders at once (split-brain)</b> — accepting conflicting writes that corrupt your <b>DB (Database)</b>.",
              ),
          },
          {
            label: "2 · Log Replication",
            html: true,
            text:
              rpPill("Job 2 · Copy commands in exact order", "ok") +
              rpFlow("Client write → Leader WAL", "Replicate to majority (3/5) → Commit & apply", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>head chef writing every order on numbered carbon-copy slips (#1, #2, #3)</b> and handing copies to the line cooks — a dish is only cooked once at least 3 of 5 cooks confirm they wrote the exact same slip!",
              ) +
              rpCard(
                "what",
                "What Log Replication does",
                "Every client write goes to the Leader, which appends it to its <b>WAL (Write-Ahead Log)</b> — an append-only ordered journal on disk — and sends <code>AppendEntries</code> <b>RPC (Remote Procedure Call)</b> messages to followers. Once a majority (e.g., 3 of 5 nodes) save the entry, it becomes <b>committed</b>, and every node applies it in the exact same order to its <b>FSM (Finite State Machine)</b> — the in-memory or on-disk state such as a <b>KV (Key-Value)</b> table.",
              ) +
              rpCard(
                "why",
                "Why Raft separates these two jobs",
                "Older consensus protocols mixed voting and replication together. By separating <b>Leader Election</b> from <b>Log Replication</b>, Raft keeps data flowing in one clean direction: <b>Leader → Followers</b>.",
              ),
          },
        ],
      },
      text: ["Click each job to see how Raft splits distributed consensus into Leader Election and Log Replication."],
      learned: 1,
    }),

    base({
      short: "Election Flow",
      tag: "TECHNIQUE",
      title: "Leader Election in action: how 5 nodes crown one Leader without split-brain",
      scene: {
        kind: "raft-election",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Raft Leader Election",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Consensus · 1 Leader per Term", "info") +
              rpFlow("5 equal nodes", "Agree on 1 Leader via majority vote", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Five air-traffic controllers sharing one runway</b>: if two controllers clear planes at the same time, planes collide — so they follow a strict voting rule that guarantees only <b>one controller holds the microphone</b> at any moment!",
              ) +
              rpCard(
                "what",
                "What Leader Election is in Raft",
                "<b>Leader Election</b> is the automatic process by which a Raft cluster chooses a single authoritative node — the <b>Leader</b> — to coordinate all writes. Time is divided into numbered epochs called <b>Terms</b> (Term 1, Term 2, Term 3…). Raft guarantees the <b>Election Safety Property</b>: <i>at most one Leader can ever be elected in a given Term</i>.",
              ) +
              rpCard(
                "why",
                "Why a single Leader simplifies everything",
                "With one Leader ordering all incoming writes, followers never have to argue with each other over which client request arrived first.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Zero human failover · Automatic", "ok") +
              rpFlow("Primary crashes at 3 AM", "Cluster self-heals in ~200 ms (milliseconds)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>relay team where the runner holding the baton trips</b> — instead of waiting for the coach to drive from home, the next runner automatically picks up the baton in a fraction of a second!",
              ) +
              rpCard(
                "what",
                "Why we need it & where it runs in production",
                "A single primary <b>DB (Database)</b> server is a single point of failure, and manual failover takes minutes of downtime. Raft Leader Election runs anywhere a cluster needs a rock-solid single source of truth: <b>etcd</b> (the brain of Kubernetes), <b>HashiCorp Consul</b> (service registry), <b>Kafka KRaft (Kafka Raft Metadata Mode)</b> (broker metadata), and distributed <b>SQL (Structured Query Language)</b> shards like <b>CockroachDB</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "No external coordinator needed — the 3 or 5 nodes elect their own Leader using pure peer-to-peer <b>RPC (Remote Procedure Call)</b> messages.",
              ),
          },
          {
            label: "3 · 3 Roles",
            html: true,
            text:
              rpPill("Follower · Candidate · Leader", "info") +
              rpFlow("Follower → Timeout", "Candidate → Majority → Leader", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>small town council</b> where every member is normally a <b>Voter (Follower)</b>, someone who raises their hand when the mayor leaves becomes a <b>Nominee (Candidate)</b>, and whoever wins over half the room becomes the <b>Mayor (Leader)</b>!",
              ) +
              rpCard(
                "what",
                "The 3 states every Raft node can be in",
                "At any instant, every node in a Raft cluster plays exactly one of three roles:<br/>• <b>Follower</b>: passive default state — answers <b>RPC (Remote Procedure Call)</b> requests from Leaders and Candidates and resets its timer on every heartbeat.<br/>• <b>Candidate</b>: active election state — asks peers for votes after its election timer expires.<br/>• <b>Leader</b>: handles all client writes, replicates log entries, and sends heartbeats every ~50 ms (milliseconds).",
              ) +
              rpCard(
                "why",
                "Clean state machine",
                "If a Candidate or Leader ever hears from a peer with a <b>higher Term number</b>, it immediately steps down to Follower.",
              ),
          },
          {
            label: "4 · Timeout 150ms",
            html: true,
            text:
              rpPill("Randomized 150–300 ms timer", "warn") +
              rpFlow("Leader silent > 150 ms", "Node B wakes first · starts election", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Five friends setting slightly different alarm clocks</b> (7:01, 7:03, 7:06, 7:08, 7:10) — instead of all five waking up at the exact same second and talking over each other, one friend wakes up first and takes charge!",
              ) +
              rpCard(
                "what",
                "How the randomized election timeout works",
                "Each Follower picks a random <b>election timeout</b> between <b>150 ms (milliseconds)</b> and <b>300 ms (milliseconds)</b>. While the Leader is healthy, it sends heartbeat <b>RPC (Remote Procedure Call)</b> pings every ~<b>50 ms (milliseconds)</b>, resetting every Follower's countdown back to zero. When the Leader crashes, the Follower with the shortest random timer (say, Node B at 150 ms) expires first and starts the election before anyone else.",
              ) +
              rpCard(
                "good",
                "Why randomness is Raft's secret weapon",
                "Staggered timers prevent all 5 nodes from becoming Candidates simultaneously, resolving most elections cleanly in a single round.",
              ),
          },
          {
            label: "5 · Term++ Vote",
            html: true,
            text:
              rpPill("Increment Term · RequestVote RPC", "info") +
              rpFlow("Term 1 → Term 2", "Vote for self + send RequestVote RPC to peers", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening a <b>fresh ballot box labeled “Round 2”</b>, dropping your own ballot inside, and calling every other council member to ask: “Have you voted in Round 2 yet, and is my logbook at least as up to date as yours?”",
              ) +
              rpCard(
                "what",
                "What happens when Node B becomes a Candidate",
                "The instant Node B's timer expires, it executes four crisp steps:<br/>1. Increments its <code>currentTerm</code> (e.g., <b>Term 1 → Term 2</b>).<br/>2. Switches role from <b>Follower → Candidate</b>.<br/>3. Votes for <b>itself</b> (1 vote so far).<br/>4. Broadcasts <code>RequestVote</code> <b>RPC (Remote Procedure Call)</b> messages in parallel to all other nodes, including its last log index and term.",
              ) +
              rpCard(
                "why",
                "Two strict voting rules",
                "Each Follower grants <b>at most one vote per Term</b> (first-come, first-served) AND rejects any Candidate whose <b>WAL (Write-Ahead Log)</b> is less up to date than its own — guaranteeing the new Leader never misses committed writes.",
              ),
          },
          {
            label: "6 · Majority 3/5",
            html: true,
            text:
              rpPill("Quorum won · New Leader crowned", "ok") +
              rpFlow("3 of 5 votes (N/2 + 1)", "Node B = Leader · broadcasts heartbeats", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Winning <b>3 out of 5 hands in a five-person room</b> — because only 2 people are left, it is mathematically impossible for anyone else to also win 3 hands in the same round!",
              ) +
              rpCard(
                "what",
                "Why majority quorum (N/2 + 1) guarantees one Leader",
                "In a 5-node cluster, a <b>quorum (strict majority)</b> is <code>floor(5/2) + 1 = 3</code> nodes. As soon as Node B collects 3 votes (itself + 2 peers), it becomes <b>Leader for Term 2</b> and immediately broadcasts empty <code>AppendEntries</code> heartbeat <b>RPC (Remote Procedure Call)</b> messages so the remaining followers reset their timers and recognize the new Leader.",
              ) +
              rpCard(
                "good",
                "Fault tolerance math",
                "A 3-node cluster tolerates <b>1</b> crash (needs 2/3); a 5-node cluster tolerates <b>2</b> crashes (needs 3/5). Any two majorities always overlap by at least 1 node!",
              ),
          },
          {
            label: "7 · Split Vote",
            html: true,
            text:
              rpPill("Tie broken by fresh random timers", "warn") +
              rpFlow("2 votes vs 2 votes (tie)", "No winner → New random timer → Term 3 wins", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two people <b>starting to speak at the exact same millisecond on a Zoom call</b> — both pause for a random beat (one waits 160 ms, the other 270 ms), and the first one back gets the floor cleanly!",
              ) +
              rpCard(
                "what",
                "How Raft recovers from a Split Vote",
                "Occasionally two Followers time out at almost the exact same moment and both become Candidates in Term 2, splitting the cluster (for example, 2 votes for Node B, 2 votes for Node D, and 1 node unreachable). Because neither reaches the <b>3/5 majority</b>, no Leader is elected in Term 2. Each Candidate simply waits for a <b>brand-new random 150–300 ms (milliseconds) timeout</b>, increments to <b>Term 3</b>, and tries again.",
              ) +
              rpCard(
                "why",
                "Why livelock almost never repeats",
                "Fresh independent random timeouts make back-to-back ties vanishingly rare — the cluster typically elects a clean Leader within 1–2 rounds (~200–400 ms).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Raft Leader Election Lifecycle",
        subtitle: "How a 5-node cluster detects a dead Leader, holds a Term-numbered vote, and crowns a single replacement without split-brain.",
        chain: ["3 Roles", "Timeout 150ms", "Term++ & Vote", "Majority 3/5", "Split-Vote Retry"],
        items: [
          {
            badge: "Roles",
            label: "Every node starts as a Follower",
            detail: "Nodes stay Followers while receiving Leader heartbeats every ~50 ms (milliseconds) via AppendEntries RPC (Remote Procedure Call).",
            tone: "info",
          },
          {
            badge: "Timeout",
            label: "Randomized 150–300 ms timer fires",
            detail: "If heartbeats stop, the Follower with the shortest random timeout wakes first instead of all nodes colliding.",
            tone: "warn",
          },
          {
            badge: "Vote",
            label: "Candidate bumps Term & requests votes",
            detail: "Increments Term (1 → 2), votes for itself, and sends RequestVote RPCs; peers grant 1 vote per Term only if the Candidate's log is up to date.",
            tone: "info",
          },
          {
            badge: "Quorum",
            label: "Majority (3/5) crowns one Leader",
            detail: "First Candidate to collect N/2 + 1 votes becomes Leader and immediately broadcasts heartbeats to assert authority.",
            tone: "ok",
          },
          {
            badge: "Tie Fix",
            label: "Split vote resets with fresh randomness",
            detail: "If votes tie (e.g., 2 vs 2), Term 2 ends with no Leader; fresh random timeouts let Term 3 elect a single winner cleanly.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to trace Raft Leader Election from the 3 roles and 150 ms randomized timeout to majority 3/5 voting and split-vote recovery."],
      learned: 2,
    }),

    base({
      short: "Log Replication",
      tag: "TECHNIQUE",
      title: "Log Replication in action: how every write becomes durable and partition-safe",
      scene: {
        kind: "raft-replication",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Raft Log Replication",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Replicated State Machine", "info") +
              rpFlow("Same ordered WAL on every node", "Same FSM result on every node", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Five accountants starting with $0 and reading the exact same numbered list of bank slips (#1 +$50, #2 −$20, #3 +$10)</b> — as long as every accountant receives the same slips in the same order, all five end up with the exact same $40 balance!",
              ) +
              rpCard(
                "what",
                "What Log Replication is in Raft",
                "In Raft, nodes do not copy giant database snapshots on every write. Instead, they replicate a compact, numbered list of commands called a <b>WAL (Write-Ahead Log)</b> — each entry stores <code>(index, term, command)</code>, such as <code>(#4, Term 2, SET x=9)</code>. Every node feeds committed entries in identical order into its <b>FSM (Finite State Machine)</b> — the state engine (like a <b>KV (Key-Value)</b> store) that produces the exact same state on all replicas.",
              ) +
              rpCard(
                "why",
                "Why an ordered log is so powerful",
                "If a crashed node reboots an hour later, the Leader simply streams the missing log entries from its last matching index to bring it 100% up to date.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Zero lost committed writes", "ok") +
              rpFlow("2 of 5 nodes lose power", "Committed data survives intact on quorum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Signing a house contract in triplicate across three safes</b> — even if one safe burns down in a fire, the other two safes still hold the identical legal copy!",
              ) +
              rpCard(
                "what",
                "Why we replicate before replying & where it's used",
                "If a Leader replied “OK!” after saving only to its own disk and then crashed 1 ms (milliseconds) later, the user's confirmed write would vanish forever. By replicating to a majority <i>before</i> committing, Raft guarantees <b>durability and linearizability</b> for critical metadata and transactional stores — including Kubernetes state in <b>etcd</b>, cluster metadata in <b>Kafka KRaft (Kafka Raft Metadata Mode)</b>, and SQL tables in <b>CockroachDB</b>.",
              ) +
              rpCard(
                "good",
                "Core guarantee",
                "Once Raft tells a client “committed,” that entry is guaranteed to be present in the log of every future Leader.",
              ),
          },
          {
            label: "3 · Append Log",
            html: true,
            text:
              rpPill("Step 1 · Uncommitted append", "info") +
              rpFlow("Client: SET x=9", "Leader appends #4 to WAL → AppendEntries RPC", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>head chef jotting “Slip #4: Pasta” in pencil</b> on their own notepad first, then shouting “Check slip #3 matches, then write Slip #4!” to the other four cooks — nobody starts cooking yet!",
              ) +
              rpCard(
                "what",
                "Appending locally and fanning out AppendEntries RPC",
                "When a client sends <code>SET x=9</code>, the Leader appends entry <code>#4 (Term 2)</code> to its own disk <b>WAL (Write-Ahead Log)</b> as <b>uncommitted</b>. It then sends parallel <code>AppendEntries</code> <b>RPC (Remote Procedure Call)</b> messages to all 4 Followers containing entry #4 plus a <b>consistency check</b> (<code>prevLogIndex=3, prevLogTerm=2</code>) so followers verify their history matches before appending.",
              ) +
              rpCard(
                "why",
                "Why the consistency check matters",
                "If a lagging Follower is missing slip #3, it rejects #4 and the Leader backs up one index at a time until it finds the exact matching prefix and repairs the Follower's log.",
              ),
          },
          {
            label: "4 · Majority Ack",
            html: true,
            text:
              rpPill("Step 2 · Quorum durability (3/5)", "ok") +
              rpFlow("Followers write WAL on disk", "2 Followers ACK + Leader = 3/5 Quorum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Waiting until <b>two other cooks yell back “Got Slip #4!”</b> — together with the head chef, 3 out of 5 people now hold the slip, so you do not have to wait for the slow cook in the back!",
              ) +
              rpCard(
                "what",
                "Waiting for majority ACK (Acknowledgment)",
                "Each reachable Follower verifies <code>prevLogIndex</code>, flushes entry #4 to its local disk <b>WAL (Write-Ahead Log)</b>, and replies with an <b>ACK (Acknowledgment)</b> over <b>RPC (Remote Procedure Call)</b>. As soon as <b>2 Followers ACK</b> (giving 3 of 5 nodes total, including the Leader), the Leader does <i>not</i> wait for the remaining slow or crashed nodes — latency is governed by the fastest majority (~1 <b>RTT (Round-Trip Time)</b>, roughly 2–10 ms inside one region).",
              ) +
              rpCard(
                "good",
                "Tail-latency win",
                "Even if 2 of 5 nodes are slow, rebooting, or experiencing disk hiccups, writes keep committing at full speed.",
              ),
          },
          {
            label: "5 · Commit Index",
            html: true,
            text:
              rpPill("Step 3 · Point of no return", "ok") +
              rpFlow("3/5 nodes hold #4", "Leader advances commitIndex 3 → 4", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>head chef stamping “FINAL” over Slip #4</b> in ink — once stamped, that order can never be erased or overwritten by any future shift!",
              ) +
              rpCard(
                "what",
                "Advancing the Commit Index safely",
                "Once a majority of nodes have persisted entry #4 from the Leader's <b>current Term</b>, the Leader increments its <code>commitIndex</code> from 3 to 4. The entry is now officially <b>committed</b>. On the very next <code>AppendEntries</code> heartbeat (~50 ms later, or piggybacked on the next write), the Leader includes <code>leaderCommit=4</code> so every Follower advances its own <code>commitIndex</code> too.",
              ) +
              rpCard(
                "bad",
                "Subtle Raft rule",
                "A Leader only commits entries from its <i>current</i> Term by counting replicas; older-Term entries get committed indirectly once a current-Term entry after them commits.",
              ),
          },
          {
            label: "6 · Apply & Reply",
            html: true,
            text:
              rpPill("Step 4 · Execute & confirm to client", "ok") +
              rpFlow("Apply #4 to FSM (x = 9)", "Reply “OK” to Client · Followers apply too", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Plating the pasta and handing the receipt to the customer</b> — the customer only hears “Order confirmed!” <i>after</i> the slip is stamped final and applied to the kitchen board!",
              ) +
              rpCard(
                "what",
                "Applying to the FSM (Finite State Machine) & replying",
                "As soon as <code>commitIndex</code> reaches 4, the Leader applies entry #4 to its local <b>FSM (Finite State Machine)</b> — updating key <code>x = 9</code> in its <b>KV (Key-Value)</b> table — and returns <code>OK</code> to the client. Followers learn <code>leaderCommit=4</code> on the next heartbeat and apply <code>x = 9</code> to their own FSMs in the exact same order, keeping every replica's state mathematically identical.",
              ) +
              rpCard(
                "why",
                "Clean separation of log vs state",
                "Writing to the <b>WAL (Write-Ahead Log)</b> makes the command durable; applying to the <b>FSM (Finite State Machine)</b> makes the result visible to reads.",
              ),
          },
          {
            label: "7 · Partition Safe",
            html: true,
            text:
              rpPill("CP · Minority cannot commit", "bad") +
              rpFlow("Split: [2 nodes] | [3 nodes]", "Old Leader stalls · Majority elects Term 3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>old head chef getting locked in the pantry with 1 cook (2/5)</b> while 3 cooks remain in the kitchen (3/5) — the pantry pair can never gather 3 signatures, so their scribbled orders are thrown away the moment the door reopens!",
              ) +
              rpCard(
                "what",
                "How Raft stays safe during a network partition",
                "Suppose a network split isolates the old Term 2 Leader with just 1 Follower (2 nodes), while the other 3 nodes form a majority partition. The 3-node side times out, elects a new <b>Term 3 Leader</b>, and keeps committing writes normally. Meanwhile, the isolated old Leader tries to replicate writes, can only reach 2/5 nodes, and <b>cannot commit</b>. When the partition heals, the old Leader sees <code>Term 3 &gt; Term 2</code>, immediately steps down to Follower, discards its uncommitted entries, and catches up from the Term 3 Leader's log!",
              ) +
              rpCard(
                "good",
                "Zero split-brain corruption",
                "Raft is a <b>CP (Consistency + Partition Tolerance)</b> protocol under <b>CAP (Consistency, Availability, Partition Tolerance)</b>: it refuses minority commits rather than ever returning diverging data.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Raft Log Replication Lifecycle",
        subtitle: "How a single client write travels from the Leader's WAL to a majority quorum, commits safely, and survives network partitions.",
        chain: ["Append WAL", "AppendEntries RPC", "Majority ACK (3/5)", "Commit & Apply FSM", "Partition Safe"],
        items: [
          {
            badge: "Append",
            label: "Leader writes uncommitted entry to WAL",
            detail: "Leader appends (index, term, command) to its local Write-Ahead Log and fans out AppendEntries RPC (Remote Procedure Call) with prevLogIndex check.",
            tone: "info",
          },
          {
            badge: "Quorum",
            label: "Majority of nodes persist & ACK",
            detail: "Once 2 Followers flush to disk and return ACK (Acknowledgment), 3/5 nodes hold the entry — no waiting for slow minority nodes.",
            tone: "ok",
          },
          {
            badge: "Commit",
            label: "Leader advances commitIndex & applies to FSM",
            detail: "Entry #4 becomes permanent; Leader executes it on its FSM (Finite State Machine) and returns OK to the client.",
            tone: "ok",
          },
          {
            badge: "Sync",
            label: "Followers apply via leaderCommit",
            detail: "Next heartbeat carries leaderCommit=4 so every Follower applies the exact same command in the exact same order.",
            tone: "info",
          },
          {
            badge: "Split",
            label: "Minority partition cannot commit",
            detail: "An isolated old Leader (< 3/5) stalls; on heal, higher Term forces it to step down and truncate uncommitted entries.",
            tone: "bad",
          },
        ],
      },
      text: ["Step through 1→7 to trace how a write flows from WAL append and majority ACK to Commit Index, FSM apply, and partition safety."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Where Raft runs in production — and how it compares to Paxos",
      scene: {
        kind: "raft-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Production Raft systems",
        moments: [
          {
            label: "1/4 · etcd (Kubernetes)",
            html: true,
            text:
              rpPill("Kubernetes cluster brain", "info") +
              rpFlow("3 or 5 etcd nodes", "Stores pods, secrets & leader locks via Raft", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>air-traffic control tower's master flight board</b> — small in size (a few gigabytes), but every single plane (Kubernetes pod) depends on it never showing two conflicting gate assignments!",
              ) +
              rpCard(
                "what",
                "How etcd uses Raft for Kubernetes",
                "<b>etcd</b> is a strongly consistent distributed <b>KV (Key-Value)</b> store written in Go that serves as the backing database for every <b>Kubernetes</b> cluster. Every pod spec, service endpoint, secret, and controller leader lock passes through a 3-node or 5-node Raft group so the cluster always agrees on desired state even if a control-plane machine dies.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "etcd is tuned for small, critical metadata (typically under ~8 GB) and low-latency disks — never dump gigabytes of raw application logs or user blobs into etcd!",
              ),
          },
          {
            label: "2/4 · Consul / Kafka KRaft",
            html: true,
            text:
              rpPill("Service discovery & broker metadata", "ok") +
              rpFlow("Bye-bye ZooKeeper", "Built-in Raft quorum for cluster metadata", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing a <b>separate external building manager with an in-house committee</b> — fewer moving parts to operate, faster failovers, and one unified playbook!",
              ) +
              rpCard(
                "what",
                "How HashiCorp Consul & Kafka KRaft use Raft",
                "<b>HashiCorp Consul</b> runs a 3-node or 5-node Raft server quorum to store service catalogs, health status, and <b>KV (Key-Value)</b> config safely across datacenter racks. Similarly, <b>Apache Kafka</b> replaced its legacy external ZooKeeper dependency with <b>KRaft (Kafka Raft Metadata Mode)</b> — an event-driven Raft quorum of controller nodes that replicates topic partitions, leader assignments, and broker registrations in milliseconds.",
              ) +
              rpCard(
                "good",
                "Big operational win",
                "<b>KRaft (Kafka Raft Metadata Mode)</b> cut Kafka controller failover from tens of seconds down to milliseconds and lets a single cluster scale to millions of partitions.",
              ),
          },
          {
            label: "3/4 · CockroachDB / TiKV",
            html: true,
            text:
              rpPill("Multi-Raft · Thousands of tiny groups", "info") +
              rpFlow("Shard DB into 64 MB ranges", "Each range = its own 3-node Raft group", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Splitting a <b>giant library into 10,000 small bookshelves, each with its own 3-librarian mini-committee</b> — instead of one bottlenecked head librarian handling every book in the world, thousands of committees work in parallel!",
              ) +
              rpCard(
                "what",
                "How Multi-Raft scales distributed SQL (Structured Query Language)",
                "A single Raft group funnels all writes through one Leader, which caps throughput to one machine. <b>CockroachDB</b> and <b>TiKV</b> (the storage engine behind TiDB) solve this with <b>Multi-Raft</b>: they slice the <b>DB (Database)</b> keyspace into small contiguous ranges (for example, 64 MB–96 MB each) and run an independent 3-node or 5-node Raft group per range, coalescing heartbeats so nodes don't drown in <b>RPC (Remote Procedure Call)</b> chatter.",
              ) +
              rpCard(
                "why",
                "Why interviewers love Multi-Raft",
                "Knowing Multi-Raft shows you understand how to keep Raft's strong consistency <i>without</i> hitting a single-leader write bottleneck.",
              ),
          },
          {
            label: "4/4 · Raft vs Paxos",
            html: true,
            text:
              rpPill("Same safety · Cleaner design", "warn") +
              rpFlow("Multi-Paxos (flexible, tricky)", "vs Raft (strong leader, readable)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Manual assembly instructions from a PhD paper (Paxos)</b> versus a <b>color-coded IKEA manual with numbered steps (Raft)</b> — both build an equally sturdy table, but Raft is far easier for engineering teams to build without subtle bugs!",
              ) +
              rpCard(
                "what",
                "Raft vs Paxos side by side",
                "Both <b>Raft</b> and <b>Multi-Paxos</b> solve the exact same fault-tolerant consensus problem with identical quorum math (<code>N/2 + 1</code>) and 1 <b>RTT (Round-Trip Time)</b> steady-state writes. The difference is design philosophy:<br/>• <b>Raft</b> enforces a <b>strong Leader</b> (entries only flow Leader → Followers), requires contiguous logs with no gaps, and ships with a complete specification for membership changes and log compaction.<br/>• <b>Paxos</b> (used in Google Spanner and Chubby) allows out-of-order log slots and leaderless variants, offering extra flexibility at the cost of much higher implementation complexity.",
              ) +
              rpCard(
                "why",
                "Interview takeaway",
                "Never say “Raft is faster than Paxos” — say “they have equivalent safety and steady-state latency; Raft was designed specifically for <b>understandability</b> and clean engineering.”",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Raft in Production Architecture",
        subtitle: "How real engineering teams deploy single-group Raft for metadata, Multi-Raft for horizontal SQL scale, and choose between Raft and Paxos.",
        chain: ["Single Raft (etcd)", "Metadata (KRaft)", "Multi-Raft (SQL)", "Raft vs Paxos"],
        items: [
          {
            badge: "Control",
            label: "Single 3/5-node Raft for cluster brains",
            detail: "etcd (Kubernetes) and Consul protect small, mission-critical KV (Key-Value) config and locks with one Raft group.",
            tone: "info",
          },
          {
            badge: "Embedded",
            label: "Embedded Raft removes external coordinators",
            detail: "Kafka KRaft (Kafka Raft Metadata Mode) embeds a Raft controller quorum directly inside Kafka instead of managing ZooKeeper.",
            tone: "ok",
          },
          {
            badge: "Scale",
            label: "Multi-Raft shards writes across thousands of Leaders",
            detail: "CockroachDB and TiKV split data into 64 MB ranges, each backed by its own 3-node Raft group for horizontal throughput.",
            tone: "info",
          },
          {
            badge: "Theory",
            label: "Raft trades Paxos flexibility for understandability",
            detail: "Same quorum safety and 1 RTT (Round-Trip Time) normal write cost, but Raft's strong-leader contiguous log is far simpler to implement correctly.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to see Raft powering etcd, Consul, Kafka KRaft, CockroachDB/TiKV Multi-Raft, and how Raft compares to Paxos."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "When to use Raft — and when a simpler architecture wins",
      scene: {
        kind: "raft-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick Raft or skip it",
        moments: [
          {
            label: "Cluster Config Store",
            html: true,
            text:
              rpPill("Winner: 3 or 5-Node Raft (etcd / Consul)", "ok") +
              rpFlow("Config, locks & leader lease", "Strong CP quorum · ~3 ms in-region", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping the <b>master key cabinet for a hotel</b> behind a 3-manager dual-signature rule — tiny storage footprint, huge disaster if two guests ever get keys to the same room!",
              ) +
              rpCard(
                "what",
                "Why a single Raft group is the textbook fit",
                "Cluster metadata — service discovery registries, feature flags, distributed locks, and shard maps — is small (megabytes to a few gigabytes) and write-moderate, yet split-brain is catastrophic. A <b>3-node or 5-node Raft cluster</b> (like <b>etcd</b> or <b>Consul</b>) gives automatic failover in ~200 ms (milliseconds) and zero split-brain.",
              ) +
              rpCard(
                "good",
                "Sizing rule",
                "Use <b>3 nodes</b> (tolerates 1 failure) for standard setups, or <b>5 nodes</b> (tolerates 2 failures) so you can still survive an unexpected crash during a planned rolling upgrade.",
              ),
          },
          {
            label: "Distributed SQL Shard",
            html: true,
            text:
              rpPill("Winner: Multi-Raft (CockroachDB / TiKV)", "info") +
              rpFlow("Terabytes of SQL rows", "1000s of 64 MB ranges · 3-node Raft each", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running <b>dozens of bank teller windows in parallel</b> instead of forcing every customer in the city into one single queue — every window still verifies balances strictly, yet total throughput scales linearly!",
              ) +
              rpCard(
                "what",
                "Why Multi-Raft beats a single Raft group here",
                "A high-volume transactional <b>SQL (Structured Query Language)</b> <b>DB (Database)</b> needs strong consistency <i>and</i> horizontal write scaling across dozens of servers. A single Raft Leader would saturate one machine's <b>CPU (Central Processing Unit)</b> and disk. <b>Multi-Raft</b> splits tables into 64 MB ranges, each running its own 3-node Raft group spread across nodes so every server leads a slice of the traffic.",
              ) +
              rpCard(
                "why",
                "When to switch later",
                "Start with a single primary SQL DB + read replicas when small; move to Multi-Raft when you outgrow one machine's write ceiling or need multi-zone automatic failover.",
              ),
          },
          {
            label: "Stateless Web Fleet",
            html: true,
            text:
              rpPill("Skip Raft · Use Load Balancer + Auto-Scaling", "bad") +
              rpFlow("50 stateless API pods", "Zero shared log needed · Round-robin HTTP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>20 supermarket checkout cashiers who don't need to vote on who scans the next banana</b> — any cashier can serve the next shopper independently, and if one cashier takes a break, the line just moves to the others!",
              ) +
              rpCard(
                "what",
                "Why Raft is pure overhead for stateless tiers",
                "Stateless <b>HTTP (Hypertext Transfer Protocol)</b> web servers and microservices hold no durable state of their own — they read and write to an external <b>DB (Database)</b> or cache. Adding Raft leader election to stateless pods creates a single-leader bottleneck and pointless <b>RPC (Remote Procedure Call)</b> chatter for zero benefit.",
              ) +
              rpCard(
                "bad",
                "Common over-engineering trap",
                "Never put Raft in front of stateless application servers — use a plain load balancer, health checks, and horizontal auto-scaling instead.",
              ),
          },
          {
            label: "50-Node Global Sync",
            html: true,
            text:
              rpPill("Skip 1 Giant Raft · Use Multi-Raft + Read Replicas", "warn") +
              rpFlow("50 nodes in 1 Raft group", "26 ACKs across oceans → 200+ ms stall!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to get <b>26 out of 50 relatives across 6 continents to sign every grocery receipt by courier</b> before you can leave the store — the paperwork delay kills you!",
              ) +
              rpCard(
                "what",
                "Why one 50-node global Raft group fails",
                "Raft's Leader must send <code>AppendEntries</code> <b>RPC (Remote Procedure Call)</b> fan-out to all 49 followers and wait for <b>26 ACKs (Acknowledgments)</b> on every single write. Across continents, each <b>RTT (Round-Trip Time)</b> is 80–150 ms (milliseconds), crushing write throughput and saturating the Leader's network card. Keep every Raft voting group small (<b>3, 5, or at most 7 voting nodes</b>), place voters in nearby regions for low RTT, and add non-voting <b>learner / read replicas</b> or regional shards for global readers.",
              ) +
              rpCard(
                "good",
                "Senior design pattern",
                "Combine small <b>3-to-5-node voting quorums</b> with async read-only followers (or Multi-Raft pinned per region) to get both safety and global speed.",
              ),
          },
        ],
      },
      text: ["Click each scenario to see when single-group Raft, Multi-Raft, or skipping Raft altogether is the right call."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Leader Election & Raft in an interview",
      scene: {
        kind: "raft-interview",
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
              rpFlow("Elect 1 Leader (Terms + 3/5)", "Replicate WAL → Majority ACK → Apply FSM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>A 5-chef kitchen with one rulebook</b>: vote on one head chef using staggered alarm clocks, write every order to a numbered carbon-copy log, and only cook once 3 of 5 chefs hold the copy!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Raft solves distributed consensus by splitting it into two jobs: <b>Leader Election</b> and <b>Log Replication</b>. Every node is a Follower, Candidate, or Leader in numbered <b>Terms</b>. If a Leader stops sending heartbeats, a Follower's randomized <b>150–300 ms (milliseconds)</b> timeout fires, it increments the Term, and requests votes via <b>RPC (Remote Procedure Call)</b> until it wins a <b>majority quorum (N/2 + 1)</b>. Once elected, all writes go to the Leader's <b>WAL (Write-Ahead Log)</b>, replicate to a majority for <b>ACK (Acknowledgment)</b>, advance the <b>Commit Index</b>, and apply in order to every node's <b>FSM (Finite State Machine)</b>. We use small 3-to-5-node Raft groups for metadata like <b>etcd</b> or <b>Kafka KRaft (Kafka Raft Metadata Mode)</b>, and <b>Multi-Raft</b> to scale distributed SQL.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits both halves of Raft, quorum safety, WAL → FSM separation, and production scaling (Multi-Raft) in one crisp, jargon-free 30-second flow.",
              ),
          },
          {
            label: "Q1 · Split Vote Fix",
            html: true,
            text:
              rpPill("Randomized timeouts break ties", "warn") +
              rpFlow("2 vs 2 tie in Term 2", "Fresh 150–300 ms random timers → Term 3 wins", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two people <b>bumping into each other in a hallway and both pausing a random fraction of a second</b> instead of stepping in lockstep forever — one moves first and clears the tie immediately!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If two Followers time out simultaneously and split the votes (say, 2 to 2 in a 5-node cluster), neither reaches the 3-node majority, so that Term ends with no Leader. Raft fixes this by giving every node a <b>fresh randomized election timeout</b> — typically 150–300 milliseconds. One Candidate's timer almost always expires first in the next Term, letting it gather a 3/5 majority before the other node even starts campaigning.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand <i>why</i> Raft's election timeout must be randomized (not a fixed 200 ms constant on every server).",
              ),
          },
          {
            label: "Q2 · Why Odd Nodes?",
            html: true,
            text:
              rpPill("Even nodes add cost, not fault tolerance", "info") +
              rpFlow("3 nodes = 1 failure · 4 nodes = still 1!", "5 nodes = 2 failures · 6 nodes = still 2!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>4-judge panel instead of 3 judges</b>: you pay for an extra judge's salary, you can still only survive 1 absent judge (need 3/4), and now you can even suffer a 2-to-2 tie!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Raft requires a strict majority of <code>floor(N/2) + 1</code> nodes. A <b>3-node</b> cluster needs 2 nodes and tolerates <b>1 failure</b>. Adding a 4th node raises the quorum to <b>3 of 4</b>, which STILL only tolerates <b>1 failure</b> — you paid for extra hardware and extra replication traffic for zero extra fault tolerance, while making 2-vs-2 split votes more likely. Similarly, 5 nodes tolerate 2 failures, and 6 nodes still only tolerate 2. So production clusters always use odd sizes: <b>3 or 5 nodes</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Saying “4 nodes is safer than 3 because there are more copies” — quorum math proves 4 nodes actually has <i>worse</i> availability than 3 because any 2 crashes take it down, just like 3, yet 4 machines have a higher chance of 2 failing at once!",
              ),
          },
          {
            label: "Q3 · Stale Leader",
            html: true,
            text:
              rpPill("Term fencing + ReadIndex / Lease", "bad") +
              rpFlow("Isolated old Leader (Term 2)", "Cannot commit writes · Must verify reads!", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fired store manager whose walkie-talkie lost signal</b>: they cannot approve new refunds (needs 3 signatures), and before answering a customer's balance question they must ping headquarters to confirm they are still the manager!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“An isolated old Leader in Term 2 can never corrupt <b>writes</b> because it cannot gather a 3/5 majority ACK (Acknowledgment), and the moment the partition heals and it sees Term 3, it steps down and discards uncommitted log entries. The subtle trap is <b>stale reads</b>: if the old Leader answers a client read directly from its local <b>FSM (Finite State Machine)</b> while partitioned, it could return outdated data! To guarantee linearizable reads, Raft Leaders use <b>ReadIndex</b> (send a quick heartbeat round to confirm majority leadership before replying) or bounded <b>Leader Leases</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Senior-level bonus point",
                "Catching the <i>stale-read</i> case (not just writes) on a partitioned old Leader is a classic bar-raiser signal in Advanced system design interviews.",
              ),
          },
          {
            label: "Q4 · Raft vs Paxos",
            html: true,
            text:
              rpPill("Same guarantees · Built for humans", "ok") +
              rpFlow("Paxos (flexible, hard to build)", "Raft (strong leader, modular & clear)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>bridges rated for the exact same weight limit</b>: Paxos lets beams be bolted in any order (clever, tricky to inspect), while Raft enforces one clean left-to-right assembly sequence so any engineer can verify it!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Raft and Multi-Paxos provide the exact same fault-tolerance and safety guarantees with the same majority quorum and 1 <b>RTT (Round-Trip Time)</b> steady-state write cost. Raft was explicitly designed for <b>understandability</b>: it decomposes consensus into Leader Election and Log Replication, enforces a strong Leader where log entries flow strictly Leader → Followers with no gaps, and specifies cluster membership changes and log snapshots out of the box. That is why modern systems like <b>etcd</b>, <b>Consul</b>, <b>Kafka KRaft (Kafka Raft Metadata Mode)</b>, <b>CockroachDB</b>, and <b>TiKV</b> choose Raft.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Confirms you know Raft isn't magic or faster than Paxos — it's an engineering triumph in decomposition and clarity.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second Raft pitch and all 4 classic interview follow-up questions: Split Vote Fix, Odd Nodes, Stale Leader, and Raft vs Paxos."],
      learned: 5,
    }),
  ],
};
