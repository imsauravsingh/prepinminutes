import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Gossip & Membership — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Idea      · Gossip Protocol and SWIM Membership side by side
 *   2 Gossip Spread  · What, Why & Where, Round 1 (1→2), Round 2 (2→4), Round 3 (4→8), Push vs Pull, and Log(N) Speed
 *   3 SWIM Detection · What, Why & Where, Direct Ping, Indirect Ping-Req, Suspect State, Dead Broadcast, and Incarnation Fix
 *   4 Real Systems   · Cassandra / Scylla, Consul (Serf), Dynamo Ring, and Gossip vs Raft
 *   5 Choose         · 1,000-Node Mesh, Strong Config Lock, Service Discovery, and Bank Ledger
 *   6 Interview      · Interactive whiteboard Q&As (Full flow, Convergence, Suspect State, vs Heartbeats, Push vs Pull)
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

export const gossipMembershipLesson: Lesson = {
  slug: "gossip-protocols-membership",
  title: "Gossip & Membership",
  subtitle:
    "Master decentralized Gossip protocols and SWIM (Scalable Weakly-consistent Infection-style Process Group Membership) to detect failures and spread cluster state across thousands of nodes in O(log N) rounds.",
  level: "Advanced",
  minutes: 16,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why decentralized Gossip spreads cluster updates to 1,000+ servers in O(log N) rounds with constant O(1) bandwidth per node",
    "Compare Push, Pull, and Push-Pull epidemic gossip strategies and why Push-Pull converges fastest",
    "Walk through SWIM (Scalable Weakly-consistent Infection-style Process Group Membership): direct Ping, indirect Ping-Req, Suspect grace period, Dead broadcast, and Incarnation refutation",
    "Map real production systems — Apache Cassandra, ScyllaDB, HashiCorp Consul (Serf), and Amazon Dynamo — and know when to pick Gossip vs Raft",
    "Answer classic system design interview questions on convergence speed, false positives during GC (Garbage Collection) pauses, and all-to-all heartbeat storms",
  ],
  steps: [
    base({
      short: "Core Idea",
      tag: "PROBLEM",
      title: "Two decentralized building blocks that keep 1,000-node clusters alive",
      scene: {
        kind: "gossip-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Gossip vs SWIM",
        moments: [
          {
            label: "1 · Gossip Protocol",
            html: true,
            text:
              rpPill("Epidemic spread · O(log N) rounds", "info") +
              rpFlow("1 node tells random peers", "1 → 2 → 4 → 8 → 1,000 in ~10 rounds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Spreading a <b>surprise snow-day rumor across a 1,000-student campus</b>: every minute, each student who knows tells 1 random friend — with zero principal or loudspeaker needed, the entire campus knows in just 10 minutes!",
              ) +
              rpCard(
                "what",
                "What a Gossip protocol does",
                "A <b>Gossip (epidemic) protocol</b> spreads cluster information — like which servers joined, left, or changed load — with <b>no central leader</b>. Every round (for example, once every 1 second), each server picks a few random peers and exchanges a compact ~1 <b>KB (kilobytes)</b> <b>UDP (User Datagram Protocol)</b> state digest. Because the number of informed nodes doubles each round, updates reach all <code>N</code> nodes in <b>O(log N)</b> rounds while every server sends only <b>O(1)</b> constant traffic.",
              ) +
              rpCard(
                "good",
                "Why it beats a central master",
                "There is no single point of failure and no central bottleneck — even if half the network drops packets, rumors route around broken links automatically.",
              ),
          },
          {
            label: "2 · SWIM Membership",
            html: true,
            text:
              rpPill("Failure detection + piggybacked gossip", "ok") +
              rpFlow("Ping → Ping-Req → Suspect", "Piggyback updates on health probes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>neighborhood watch checking on houses</b>: instead of calling every neighbor every second, you knock on 1 random door; if nobody answers, you ask 3 friends to knock too before marking the house empty — and you mention any neighborhood news right in the same quick chat!",
              ) +
              rpCard(
                "what",
                "What SWIM membership adds",
                "<b>SWIM (Scalable Weakly-consistent Infection-style Process Group Membership)</b> solves two jobs in one lightweight protocol: <b>(1) Failure Detection</b> via a direct <b>Ping</b>, an indirect <b>Ping-Req</b> through <code>k = 3</code> random helpers, and a <b>Suspect</b> grace period before declaring a node <b>Dead</b>; and <b>(2) Dissemination</b> by <b>piggybacking</b> recent join/suspect/dead events onto those exact same Ping and <b>ACK (Acknowledgment)</b> packets.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Classic all-to-all heartbeats explode at <b>O(N²)</b> packets per second. SWIM keeps per-node load flat at <b>O(1)</b> while sharply cutting false alarms from brief network hiccups.",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how Gossip spreads state exponentially and how SWIM turns lightweight pings into scalable cluster membership."],
      learned: 1,
    }),

    base({
      short: "Gossip Spread",
      tag: "TECHNIQUE",
      title: "Epidemic Gossip: how a single update reaches 1,000 nodes in ~10 rounds",
      scene: {
        kind: "gossip-epidemic",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Gossip spread step by step",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Peer-to-peer rumor mill · Zero leader", "info") +
              rpFlow("Every 1 sec · Pick random peer", "Swap compact ~1 KB state table", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Friends at a <b>packed music festival sharing which stage has no line</b>: nobody waits for an official loudspeaker announcement — each person randomly texts 1 or 2 friends every minute until everyone has the latest tip!",
              ) +
              rpCard(
                "what",
                "What Gossip dissemination is",
                "<b>Gossip</b> is a decentralized, peer-to-peer communication style modeled on how rumors or viruses spread. Every server keeps a small local table of cluster members and version numbers. Each tick (for example, every <b>1 second</b>), a server picks <code>f</code> random peers (called the <b>fanout</b>, typically 1 to 3) and swaps recent updates over fast <b>UDP (User Datagram Protocol)</b> messages (~1 <b>KB (kilobytes)</b> each).",
              ) +
              rpCard(
                "why",
                "Key guarantee",
                "Gossip gives <b>eventual consistency</b> — not instant atomic agreement. Every healthy node learns the update with overwhelming probability in a few seconds, without ever blocking on a leader.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Beats O(N²) heartbeat storms", "warn") +
              rpFlow("All-to-all: 1,000² = 1M msgs/s", "Gossip: 1,000 × 1 = 1K msgs/s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>1,000-person group call where everyone shouts “I'm here!” to everyone else</b> (1,000,000 shouts per second!) versus each person tapping <b>just 1 random shoulder</b> per second!",
              ) +
              rpCard(
                "what",
                "Why teams use Gossip & where it shines",
                "Naive all-to-all heartbeats send <b>O(N²)</b> messages per round — at <b>1,000</b> nodes that is <b>1,000,000</b> packets every second, saturating network cards and <b>CPU (Central Processing Unit)</b>. A central heartbeat coordinator creates a single point of failure. Gossip keeps each server's work constant at <b>O(1)</b>, making it ideal for <b>peer-to-peer databases</b> (Cassandra, ScyllaDB, Dynamo), <b>service discovery meshes</b> (Consul, Serf), and <b>large cluster membership</b>.",
              ) +
              rpCard(
                "bad",
                "Where NOT to use it",
                "Never use plain Gossip for bank transfers, distributed locks, or leader election — it cannot prevent two isolated sides from disagreeing during a network split.",
              ),
          },
          {
            label: "3 · Round 1 (1→2)",
            html: true,
            text:
              rpPill("Round 1 · Seed node infects 1 peer", "info") +
              rpFlow("1 informed node (Node A)", "Picks Node C → 2 informed nodes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Alice spotting free pizza in the lobby</b> and texting Bob — now <b>2</b> people know instead of 1, doubling the spread on the very first hop!",
              ) +
              rpCard(
                "what",
                "What happens in Round 1",
                "Suppose <b>Node A</b> learns that <b>Node H</b> just joined the cluster (or changed status). At tick 1, Node A picks a random peer — say <b>Node C</b> — and sends a tiny <b>UDP (User Datagram Protocol)</b> gossip packet containing <code>{Node H: alive, v1}</code>. Node C merges the newer version into its local membership table. Informed nodes jump from <b>1 → 2</b>.",
              ) +
              rpCard(
                "why",
                "Why randomness matters",
                "Picking a <i>uniformly random</i> peer prevents fixed-ring bottlenecks: if one server crashes, the rumor simply lands on a different healthy peer.",
              ),
          },
          {
            label: "4 · Round 2 (2→4)",
            html: true,
            text:
              rpPill("Round 2 · Both nodes gossip in parallel", "info") +
              rpFlow("2 informed nodes (A, C)", "Each tells 1 peer → 4 informed nodes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Now <b>both Alice and Bob each text a friend</b> at the exact same time — two new people hear about the pizza in parallel, jumping from <b>2 to 4</b>!",
              ) +
              rpCard(
                "what",
                "Exponential doubling kicks in",
                "In Round 2, <b>Node A</b> and <b>Node C</b> both gossip independently — Node A tells <b>Node B</b> while Node C tells <b>Node E</b>. Neither coordinates with the other, yet informed nodes double again from <b>2 → 4</b>. Notice that Node A's workload stayed the exact same: still just <b>1</b> outgoing message.",
              ) +
              rpCard(
                "good",
                "Zero coordinator overhead",
                "Each newly informed node automatically becomes a broadcaster, multiplying cluster-wide dissemination power for free.",
              ),
          },
          {
            label: "5 · Round 3 (4→8)",
            html: true,
            text:
              rpPill("Round 3 · Cluster-wide saturation", "ok") +
              rpFlow("4 informed nodes", "Each tells 1 peer → 8 of 8 nodes!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "All <b>4 informed students each tap a classmate</b> in the third minute — suddenly all <b>8</b> people in the study group know, even though no single student talked to more than 3 people!",
              ) +
              rpCard(
                "what",
                "Reaching the whole 8-node cluster",
                "In Round 3, all 4 informed nodes gossip in parallel, reaching the remaining 4 nodes (<b>4 → 8</b>). In real clusters, a few random messages occasionally hit an already-informed peer (<b>duplicate gossip</b>), which adds ~1–2 extra tail rounds — a tiny price for total fault tolerance and zero central coordination.",
              ) +
              rpCard(
                "why",
                "Tail-end slowdown",
                "When 95% of nodes already know the update, random pushes mostly hit peers who already have it — which is exactly why <b>Pull</b> and <b>Push-Pull</b> matter next!",
              ),
          },
          {
            label: "6 · Push vs Pull",
            html: true,
            text:
              rpPill("Push-Pull wins · Best of both worlds", "ok") +
              rpFlow("Push (fast start) + Pull (fast finish)", "Push-Pull converges in O(log log N) tail", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling a friend to trade news</b>: early in the day you share your breaking story (<b>Push</b>), and late in the day the last uninformed friend asks “anything new?” (<b>Pull</b>) — trading both ways in one phone call finishes fastest!",
              ) +
              rpCard(
                "what",
                "Comparing Push, Pull, and Push-Pull gossip",
                "• <b>Push:</b> informed node sends its updates to a random peer. Great at the start (1→2→4), slow at the tail when 99% already know.<br/>• <b>Pull:</b> node asks a random peer “what versions am I missing?” Slow at the start (few peers know), blazing fast at the tail (an uninformed node almost always hits an informed peer).<br/>• <b>Push-Pull (used in Cassandra &amp; Dynamo):</b> both nodes swap state digests in one round trip — fast start <i>and</i> fast finish!",
              ) +
              rpCard(
                "good",
                "Production default",
                "Push-Pull cuts tail convergence latency dramatically for only one extra reply packet on the same <b>UDP (User Datagram Protocol)</b> or <b>TCP (Transmission Control Protocol)</b> exchange.",
              ),
          },
          {
            label: "7 · Log(N) Speed",
            html: true,
            text:
              rpPill("1,000 nodes ≈ 10 rounds", "ok") +
              rpFlow("N = 1,000 nodes (2¹⁰ = 1,024)", "~10 rounds × 1 sec ≈ ~10 sec total", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Folding a piece of paper in half</b>: just 10 folds multiply 1 sheet into 1,024 layers, and just 20 folds pass 1,000,000 — doubling scales effortlessly even when your cluster grows 100×!",
              ) +
              rpCard(
                "what",
                "The O(log N) convergence math",
                "With fanout <code>f = 1</code>, each round roughly doubles informed nodes: <code>2¹⁰ = 1,024</code>, so a <b>1,000-node</b> cluster converges in roughly <b>log₂(1,000) ≈ 10 rounds</b> (typically 10–15 rounds including random collisions). At a <b>1-second</b> gossip interval, every node hears an update in ~<b>10–15 seconds</b>, while each server sends only ~<b>1 KB (kilobytes)</b> per second — whether the cluster has 10 nodes or 10,000!",
              ) +
              rpCard(
                "why",
                "Interview formula to remember",
                "Rounds to converge = <b>O(log N)</b>; messages per node per round = <b>O(1)</b>; total cluster messages per round = <b>O(N)</b> (compared to <b>O(N²)</b> for all-to-all heartbeats).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Epidemic Gossip Dissemination Lifecycle",
        subtitle: "How a single state change spreads across a leaderless cluster in logarithmic rounds.",
        chain: ["Update born", "Pick random peer", "Exponential doubling", "Push-Pull tail", "O(log N) convergence"],
        items: [
          {
            badge: "Origin",
            label: "One node records a new cluster event",
            detail: "A server joins, leaves, or updates its heartbeat counter and bumps its version number.",
            tone: "info",
          },
          {
            badge: "Tick",
            label: "Pick f random peers every round",
            detail: "Every 1 second, each node chooses 1–3 random peers and sends a ~1 KB (kilobytes) UDP (User Datagram Protocol) digest.",
            tone: "info",
          },
          {
            badge: "Double",
            label: "Informed nodes double each round",
            detail: "1 → 2 → 4 → 8 → … → 1,000 nodes with constant O(1) bandwidth per server and zero leader.",
            tone: "ok",
          },
          {
            badge: "Finish",
            label: "Push-Pull closes the tail rapidly",
            detail: "Exchanging digests both ways avoids wasted duplicate pushes once most nodes are already informed.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to see how Gossip doubles each round, beats O(N²) heartbeat storms, and converges across 1,000 nodes in ~10 rounds."],
      learned: 2,
    }),

    base({
      short: "SWIM Detection",
      tag: "TECHNIQUE",
      title: "SWIM failure detection: spotting dead nodes without false-positive storms",
      scene: {
        kind: "gossip-swim",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "SWIM protocol step by step",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("O(1) failure detector + piggyback gossip", "info") +
              rpFlow("Direct Ping → Indirect Ping-Req", "Suspect grace → Dead broadcast", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>lifeguard buddy-check system at a huge pool</b>: each swimmer taps 1 random buddy every few seconds; if the buddy doesn't wave back, 3 other swimmers check from different angles before anyone blows the emergency whistle!",
              ) +
              rpCard(
                "what",
                "What SWIM is",
                "<b>SWIM (Scalable Weakly-consistent Infection-style Process Group Membership)</b> is the industry-standard membership protocol powering HashiCorp Consul and Serf. It decouples <b>failure detection</b> (probing 1 random peer per protocol period <code>T</code>) from <b>state dissemination</b> (piggybacking membership events onto those same Ping and <b>ACK (Acknowledgment)</b> packets — zero extra broadcast traffic!).",
              ) +
              rpCard(
                "good",
                "Three huge wins",
                "Constant <b>O(1)</b> network load per server, fast <b>O(log N)</b> failure spread, and dramatically fewer false alarms than raw heartbeat timeouts.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Prevents false-positive cascades", "warn") +
              rpFlow("1 dropped UDP packet ≠ Dead node", "Verify via k = 3 helpers + Suspect timer", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Not firing a coworker just because your one text failed in an elevator</b>: you ask 3 teammates on other phones to check, and wait a short grace window before reassigning all their projects!",
              ) +
              rpCard(
                "what",
                "Why raw timeouts fail & where SWIM is used",
                "In real data centers, a healthy server can miss one probe due to a brief switch hiccup, asymmetric packet drop, or a 300 <b>ms (milliseconds)</b> <b>GC (Garbage Collection)</b> pause. Marking a live database node dead triggers expensive data rebalancing across the cluster! <b>SWIM</b> is used in <b>HashiCorp Consul / Serf</b>, <b>Uber Ringpop</b>, and <b>Memberlist</b>-based microservices to confirm failures accurately at 1,000+ node scale.",
              ) +
              rpCard(
                "bad",
                "Cost of a false positive",
                "If a healthy node is falsely evicted, traffic slams the remaining nodes — causing them to pause too and sparking a cascading cluster outage.",
              ),
          },
          {
            label: "3 · Direct Ping",
            html: true,
            text:
              rpPill("Step 1 · Fast direct probe (~200 ms)", "ok") +
              rpFlow("Node A → Ping(Node B)", "Node B → ACK within 200 ms (Healthy!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Calling your friend directly on the phone</b>: if they pick up within 2 rings and say “I'm good!”, you hang up happy and move on!",
              ) +
              rpCard(
                "what",
                "How Direct Ping works",
                "At the start of protocol period <code>T</code> (for example, <b>1 second</b>), <b>Node A</b> picks one random target from its shuffled member list — <b>Node B</b> — and sends a lightweight <b>UDP (User Datagram Protocol)</b> <code>Ping</code> packet. If Node B replies with an <b>ACK (Acknowledgment)</b> before the timeout (for example, <b>200 ms (milliseconds)</b>), Node A knows Node B is healthy and piggybacks any recent cluster updates inside the same exchange.",
              ) +
              rpCard(
                "why",
                "Why round-robin over a shuffled list",
                "Instead of pure random sampling (which could ignore one node by bad luck), SWIM shuffles the list and walks it round-robin — guaranteeing every node gets probed within a bounded window.",
              ),
          },
          {
            label: "4 · Indirect Ping-Req",
            html: true,
            text:
              rpPill("Step 2 · Second opinion from k = 3 peers", "warn") +
              rpFlow("Direct Ping times out (200 ms)", "A asks k = 3 helpers → Ping-Req(B)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Your call to Bob drops on bad Wi-Fi, so you ask 3 friends on different cell carriers to call Bob for you</b> — if any one of them gets through, Bob is totally fine; only your path was flaky!",
              ) +
              rpCard(
                "what",
                "How Indirect Ping-Req routes around local glitches",
                "If Node B does not answer the direct <code>Ping</code> within <b>200 ms (milliseconds)</b>, Node A does <i>not</i> panic yet. It picks <code>k = 3</code> random helper peers (<b>Node C, Node D, Node E</b>) and sends each a <code>Ping-Req(B)</code>. Each helper pings Node B over an independent network path and forwards any <b>ACK (Acknowledgment)</b> back to Node A within ~<b>500 ms</b>.",
              ) +
              rpCard(
                "good",
                "Why this kills false positives",
                "An asymmetric link failure or congested network card on Node A no longer falsely kills Node B — if <i>even 1</i> of the 3 helpers gets an ACK, Node B stays <b>Alive</b>.",
              ),
          },
          {
            label: "5 · Suspect State",
            html: true,
            text:
              rpPill("Step 3 · Probation before eviction", "warn") +
              rpFlow("Direct + 3 indirect pings fail", "Mark B = Suspect (5 sec grace timer)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>yellow caution card in soccer instead of an instant red card</b>: Node B gets a 5-second chance to wave and prove it only paused briefly before getting kicked off the field!",
              ) +
              rpCard(
                "what",
                "What the Suspect state does",
                "If neither Node A nor any of the <code>k = 3</code> helpers hears from Node B, Node A marks Node B as <b>Suspect</b> (<i>not</i> Dead yet) and starts a suspicion grace timer (for example, <b>5 seconds</b>). Node A immediately piggybacks <code>{Node B: Suspect, inc #4}</code> onto upcoming gossip packets so the whole cluster — including Node B if it wakes up from a <b>GC (Garbage Collection)</b> pause — hears the rumor.",
              ) +
              rpCard(
                "why",
                "Why Lifeguard / SWIM tunes this timer",
                "While <b>Suspect</b>, traffic can still gracefully drain or stay cautious, yet the cluster avoids triggering an immediate, costly shard rebalance for a 400 ms pause.",
              ),
          },
          {
            label: "6 · Dead Broadcast",
            html: true,
            text:
              rpPill("Step 4 · Confirmed failure", "bad") +
              rpFlow("5 sec grace expires · No refutation", "Mark B = Dead → Gossip in O(log N)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Waiting the full 5 minutes after the final boarding call</b>: once the clock hits zero with no sign of the passenger, the gate agent marks the seat empty and announces it across the terminal!",
              ) +
              rpCard(
                "what",
                "Declaring a node Dead & spreading the news",
                "If the <b>5-second</b> suspicion timeout expires without Node B refuting it, Node A transitions Node B from <b>Suspect → Dead</b> and queues a high-priority <code>{Node B: Dead, inc #4}</code> event. That event rides piggybacked on normal Ping and <b>ACK (Acknowledgment)</b> messages, reaching all 1,000 nodes in <b>O(log N)</b> rounds so load balancers and routers remove Node B cleanly.",
              ) +
              rpCard(
                "good",
                "Bounded cleanup",
                "Each event is piggybacked at most <code>λ · log(N)</code> times (where <code>λ</code> is a small constant like 3), so old death notices expire automatically instead of clogging packets forever.",
              ),
          },
          {
            label: "7 · Incarnation Fix",
            html: true,
            text:
              rpPill("Self-defense · Refute false rumors", "ok") +
              rpFlow("B hears Suspect(inc #4)", "B broadcasts Alive(inc #5) → Wins!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Hearing a rumor that you quit your job and replying to the group chat with today's timestamped selfie</b>: your newer proof immediately overrides the stale rumor everywhere!",
              ) +
              rpCard(
                "what",
                "How Incarnation numbers resolve conflicts",
                "Every node owns a strictly increasing integer called its <b>incarnation number</b> (only that node can increment its own number). If Node B wakes up from a <b>GC (Garbage Collection)</b> pause and hears <code>{Node B: Suspect, inc #4}</code>, Node B bumps its counter to <code>#5</code> and gossips <code>{Node B: Alive, inc #5}</code>. SWIM's precedence rule is simple: <b>higher incarnation always wins</b> (and at the same incarnation, <code>Dead &gt; Suspect &gt; Alive</code>).",
              ) +
              rpCard(
                "why",
                "Why this prevents zombie-rumor wars",
                "Without incarnation numbers, an old <code>Suspect</code> packet arriving late over <b>UDP (User Datagram Protocol)</b> could endlessly flip a healthy node back and forth between Alive and Suspect.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "SWIM Failure Detection & Refutation Lifecycle",
        subtitle: "How SWIM verifies a missing peer with indirect probes, a grace window, and incarnation numbers.",
        chain: ["Direct Ping", "Indirect Ping-Req", "Suspect Timer", "Dead or Refute (Inc +1)"],
        items: [
          {
            badge: "Probe",
            label: "Send Direct Ping over UDP",
            detail: "Node A pings 1 peer from its shuffled list; an ACK (Acknowledgment) within 200 ms (milliseconds) confirms health immediately.",
            tone: "ok",
          },
          {
            badge: "Verify",
            label: "Ask k = 3 helpers for Indirect Ping-Req",
            detail: "If Direct Ping times out, 3 random peers probe the target via independent network paths within ~500 ms.",
            tone: "warn",
          },
          {
            badge: "Grace",
            label: "Mark Suspect & gossip the rumor",
            detail: "If all probes fail, mark the node Suspect for a ~5-second grace period rather than immediately evicting it.",
            tone: "warn",
          },
          {
            badge: "Resolve",
            label: "Broadcast Dead or accept Alive(inc + 1)",
            detail: "If the timer expires, gossip Dead in O(log N) rounds; if the node wakes up, it bumps its incarnation number to refute.",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1→7 to trace SWIM from Direct Ping and Indirect Ping-Req to Suspect grace timers, Dead broadcasts, and Incarnation refutation."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Gossip & SWIM in production: Cassandra, Consul, Dynamo, and Gossip vs Raft",
      scene: {
        kind: "gossip-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Production systems & trade-offs",
        moments: [
          {
            label: "1/4 · Cassandra / Scylla",
            html: true,
            text:
              rpPill("Masterless ring · Phi Accrual detector", "info") +
              rpFlow("Gossip every 1 sec (1–3 peers)", "Syncs tokens, schema & Phi suspicion", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fleet of delivery drivers sharing live location &amp; route maps peer-to-peer</b> every second — there is no central dispatch tower to crash, and a weather meter scores how likely a silent truck actually broke down!",
              ) +
              rpCard(
                "what",
                "How Apache Cassandra & ScyllaDB use Gossip",
                "Cassandra and ScyllaDB run a <b>leaderless AP (Availability + Partition Tolerance)</b> ring where every node gossips with 1–3 peers every <b>1 second</b> (starting via a few well-known <b>seed nodes</b> when a brand-new server boots). They gossip token ring ownership, rack/datacenter topology, and schema versions. Instead of a fixed binary timeout, Cassandra pairs Gossip with a <b>Phi Accrual Failure Detector</b>, which outputs a continuous suspicion score <code>φ</code> (default threshold <code>8</code>) adapted to live network jitter.",
              ) +
              rpCard(
                "why",
                "Common fresher misconception",
                "<b>Seed nodes are NOT masters!</b> They are only bootstrap phonebook contacts so a newly started server discovers the cluster; if a seed node dies, the running cluster keeps working fine.",
              ),
          },
          {
            label: "2/4 · Consul (Serf)",
            html: true,
            text:
              rpPill("SWIM + Lifeguard · LAN & WAN pools", "ok") +
              rpFlow("Serf (SWIM) for 1,000+ agents", "Raft servers for strict KV (Key-Value) & locks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>city using neighborhood gossip to track which shops are open right now</b> (thousands of agents via SWIM), while keeping <b>3–5 city-hall clerks in a locked room for official property deeds</b> (Raft consensus)!",
              ) +
              rpCard(
                "what",
                "How HashiCorp Consul & Serf use SWIM",
                "HashiCorp Consul embeds <b>Serf</b> (an enhanced <b>SWIM</b> implementation called <b>Lifeguard</b>) across every single node in a <b>LAN (Local Area Network)</b> and across datacenters over <b>WAN (Wide Area Network)</b>. Serf detects dead service instances in seconds with <b>O(1)</b> load per agent, while a tiny cluster of 3–5 Consul Server nodes runs <b>Raft</b> to store strongly consistent service catalogs and distributed locks.",
              ) +
              rpCard(
                "good",
                "Best-of-both architecture",
                "Separating SWIM membership (scales to 10,000+ agents) from Raft consensus (3–5 servers) is one of the cleanest hybrid patterns in distributed systems.",
              ),
          },
          {
            label: "3/4 · Dynamo Ring",
            html: true,
            text:
              rpPill("Consistent hashing + Gossip ring", "info") +
              rpFlow("Node joins / leaves ring", "Gossip spreads virtual-node tokens", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>circle of library shelves where every librarian keeps a pocket copy of who owns letters A–Z</b>: when a new shelf arrives, librarians pass the updated map around the circle so anyone can route a book in 1 hop!",
              ) +
              rpCard(
                "what",
                "How Amazon Dynamo uses Gossip",
                "In Amazon's classic <b>Dynamo</b> paper (and Riak), every storage node owns slices of a <b>consistent hashing ring</b> (virtual nodes). Every second, each node picks a random peer to reconcile its ring membership history over Gossip. Because every server holds a full local map of the ring, any node can act as a <b>coordinator</b> and route a client request directly to the right replica in a single network hop — zero central routing directory!",
              ) +
              rpCard(
                "bad",
                "Watch out for temporary staleness",
                "Right after a node joins, two servers may briefly disagree on ring ownership for a few seconds — Dynamo handles this with <b>hinted handoff</b> and read repair until Gossip converges.",
              ),
          },
          {
            label: "4/4 · Gossip vs Raft",
            html: true,
            text:
              rpPill("Eventual scale vs Strong agreement", "warn") +
              rpFlow("Gossip: 1,000+ nodes · Eventual (AP)", "Raft: 3–7 nodes · Strong quorum (CP)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Spreading a festival schedule by word of mouth</b> (Gossip — works for 10,000 people, briefly out of sync) versus <b>holding a formal boardroom vote with a majority roll call</b> (Raft — 100% unanimous record, but painfully slow above 7 voters)!",
              ) +
              rpCard(
                "what",
                "When to pick Gossip vs Raft",
                "• <b>Gossip / SWIM:</b> leaderless, <b>AP (Availability + Partition Tolerance)</b>, scales effortlessly to <b>1,000–10,000+</b> nodes with <b>O(1)</b> per-node traffic, converges in <b>O(log N)</b> rounds, tolerates arbitrary partitions, but gives only <i>eventual</i> membership views.<br/>• <b>Raft / Paxos:</b> leader-based, <b>CP (Consistency + Partition Tolerance)</b>, requires a majority quorum on every write, guarantees strict <i>linearizability</i> (zero split-brain), but practical clusters stay small at <b>3, 5, or 7</b> voting nodes.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "They are <b>complements, not enemies</b>: use SWIM/Gossip for large-scale liveness and topology discovery, and use a small 3–5 node Raft group for locks, leader leases, and critical metadata.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Production Systems & Gossip vs Raft Blueprint",
        subtitle: "How real-world platforms combine Gossip/SWIM with consensus protocols at scale.",
        chain: ["Cassandra / Scylla", "Consul (Serf)", "Dynamo Ring", "Pick Gossip vs Raft"],
        items: [
          {
            badge: "DB Ring",
            label: "Cassandra & ScyllaDB",
            detail: "Leaderless Gossip every 1 sec + Phi Accrual Failure Detector to spread token ring state and adapt to network jitter.",
            tone: "info",
          },
          {
            badge: "Hybrid",
            label: "HashiCorp Consul (Serf + Raft)",
            detail: "SWIM/Lifeguard tracks thousands of agents across LAN/WAN while 3–5 Raft servers own strict catalog and lock state.",
            tone: "ok",
          },
          {
            badge: "Routing",
            label: "Amazon Dynamo Ring",
            detail: "Every node gossips consistent-hashing virtual tokens so any node can route requests directly in 1 hop.",
            tone: "info",
          },
          {
            badge: "Decision",
            label: "Gossip (AP, 1,000+) vs Raft (CP, 3–7)",
            detail: "Use Gossip for massive eventually consistent membership; use Raft when split-brain is unacceptable.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to see how Cassandra, Consul, and Dynamo run Gossip/SWIM in production — and how to choose between Gossip and Raft."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose Gossip / SWIM vs Raft Consensus for 4 real workloads",
      scene: {
        kind: "gossip-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick Gossip vs Consensus",
        moments: [
          {
            label: "1,000-Node Mesh",
            html: true,
            text:
              rpPill("Winner: SWIM + Gossip", "ok") +
              rpFlow("1,000 microservices · Health & topology", "O(1) load/node · Converges in ~10 sec", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tracking <b>1,000 food-delivery bikes across a city</b>: having every bike check in with 1 random nearby rider keeps radio traffic tiny, whereas forcing all 1,000 bikes to vote together before anyone moves would freeze the city!",
              ) +
              rpCard(
                "what",
                "Why SWIM + Gossip wins",
                "At <b>1,000+ nodes</b>, all-to-all heartbeats blast 1,000,000 messages per second and Raft quorum voting collapses under latency and leader fan-out. <b>SWIM (Scalable Weakly-consistent Infection-style Process Group Membership)</b> keeps per-node work flat at <b>O(1)</b> (~1 <b>KB (kilobytes)</b> per second), filters single-packet glitches with <code>k = 3</code> indirect probes, and spreads membership updates in <b>O(log N)</b> rounds.",
              ) +
              rpCard(
                "bad",
                "Why Raft fails here",
                "A 1,000-node Raft group would need 501 acknowledgments per write — the leader's network card would saturate immediately.",
              ),
          },
          {
            label: "Strong Config Lock",
            html: true,
            text:
              rpPill("Winner: Raft / etcd (CP)", "info") +
              rpFlow("Acquire distributed lease / leader lock", "3–5 node Raft quorum · Zero split-brain", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing out the <b>single physical microphone key for an auction</b>: two people holding the key at once ruins the auction, so you require a strict 3-of-5 judge sign-off before anyone speaks!",
              ) +
              rpCard(
                "what",
                "Why Raft Consensus wins",
                "Distributed locks, leader election, and critical feature-flag coordination require strict <b>CP (Consistency + Partition Tolerance)</b> linearizability — two isolated servers must <i>never</i> believe they both hold the lock. A small 3- or 5-node <b>Raft</b> cluster (like <b>etcd</b> or <b>ZooKeeper</b>) guarantees at most one winner per term.",
              ) +
              rpCard(
                "bad",
                "Why Gossip fails here",
                "During a network partition, Gossip lets both halves keep running independently, causing immediate <b>split-brain</b> where two nodes claim the same lock.",
              ),
          },
          {
            label: "Service Discovery",
            html: true,
            text:
              rpPill("Winner: Hybrid (SWIM + Raft)", "ok") +
              rpFlow("SWIM detects dead pods fast", "Raft stores authoritative service registry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hospital using floor nurses to spot empty beds quickly</b> (SWIM across every ward) while updating the <b>central admissions desk ledger</b> (3–5 Raft servers) for official room assignments!",
              ) +
              rpCard(
                "what",
                "Why the Consul Hybrid wins",
                "Service discovery across thousands of containers needs both <b>fast, scalable health checks</b> and a <b>consistent registry</b> for <b>DNS (Domain Name System)</b> and routing config. Just like <b>HashiCorp Consul</b>, run <b>SWIM</b> agents on all 1,000+ hosts to spot crashes in seconds with <b>O(1)</b> load, and replicate the authoritative catalog across a 3–5 node <b>Raft</b> server tier.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Proposing SWIM for liveness + Raft for metadata immediately signals senior distributed-systems judgment.",
              ),
          },
          {
            label: "Bank Ledger",
            html: true,
            text:
              rpPill("Winner: Raft / Paxos DB (CP)", "info") +
              rpFlow("Debit $500 · Credit $500", "Strict quorum commit · Never eventual", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Recording a wire transfer on a notarized bank book</b> instead of whispering the new balance down a hallway rumor chain — money cannot rely on “everyone will probably hear the right balance in 10 seconds”!",
              ) +
              rpCard(
                "what",
                "Why Consensus / CP Database wins",
                "Financial ledgers demand atomic, linearizable transactions so nobody can double-spend a balance during a network split. Use a <b>CP (Consistency + Partition Tolerance)</b> consensus-backed <b>DB (database)</b> like Google Spanner, CockroachDB, or PostgreSQL with synchronous replication — never plain Gossip.",
              ) +
              rpCard(
                "bad",
                "Why Gossip fails here",
                "Gossip provides only eventual consistency with no global transaction ordering, allowing conflicting withdrawals to commit on both sides of a partition.",
              ),
          },
        ],
      },
      text: ["Click each workload to see when SWIM/Gossip shines, when Raft is mandatory, and when a hybrid wins."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Gossip & SWIM Membership in an interview",
      scene: {
        kind: "gossip-interview",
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
              rpFlow("Gossip: O(log N) spread · O(1) load", "SWIM: Ping → Ping-Req → Suspect → Inc+1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>decentralized campus rumor network paired with a 3-friend wellness check</b>: news reaches 1,000 people in ~10 hops with zero loudspeaker, and nobody gets marked missing until 3 friends double-check and a short grace timer runs out!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To track membership across 1,000+ nodes without O(N²) heartbeat storms or a central bottleneck, I use <b>Gossip</b> with <b>SWIM (Scalable Weakly-consistent Infection-style Process Group Membership)</b>. Each node probes one random peer per period over lightweight <b>UDP (User Datagram Protocol)</b> (~1 <b>KB (kilobytes)</b>), falls back to <code>k = 3</code> indirect <b>Ping-Req</b> helpers on timeout, and uses a <b>Suspect</b> grace period plus <b>incarnation numbers</b> to prevent false positives during <b>GC (Garbage Collection)</b> pauses. Membership events ride piggybacked on those same Ping and <b>ACK (Acknowledgment)</b> packets, converging in <b>O(log N)</b> rounds. For strict locks or ledgers, I pair SWIM with a small 3–5 node <b>Raft</b> tier.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits scalability math (O(1) load, O(log N) spread), false-positive defense (Ping-Req, Suspect, Incarnation), and the Gossip-vs-Raft boundary in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Convergence",
            html: true,
            text:
              rpPill("Math question · How fast?", "info") +
              rpFlow("N = 1,000 nodes · f = 1–3", "O(log N) ≈ 10–15 rounds (~10–15 sec)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Doubling pennies every second</b>: starting from 1, ten doublings reach 1,024 — so even a massive 1,000-server cluster gets the memo in roughly 10 ticks!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“With fanout <code>f</code>, informed nodes grow exponentially each round, so convergence takes <b>O(log N)</b> rounds. For <b>N = 1,000</b> nodes (<code>2¹⁰ = 1,024</code>) at a 1-second gossip period, an update reaches every healthy server in roughly <b>10–15 seconds</b> (accounting for a few duplicate random hits at the tail). Increasing fanout to <code>f = 2</code> or <code>3</code> or using <b>Push-Pull</b> cuts the tail even further while keeping per-node traffic constant at <b>O(1)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus point",
                "Mention that because growth is logarithmic, jumping from 1,000 to 1,000,000 nodes only <i>doubles</i> the round count from ~10 to ~20!",
              ),
          },
          {
            label: "Q2 · Suspect State",
            html: true,
            text:
              rpPill("False-positive defense", "warn") +
              rpFlow("GC pause or packet drop", "Suspect grace → Node refutes with Inc +1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving a <b>friend who didn't answer one knock a 5-second “just checking!” grace window</b> before cancelling their reservation — if they were just tying their shoes, they open the door and clear it up!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Without a <b>Suspect</b> state, a brief 300 <b>ms (milliseconds)</b> <b>GC (Garbage Collection)</b> pause or transient network hiccup would mark a healthy node <b>Dead</b> immediately, triggering expensive shard rebalancing or cascading overload. Instead, SWIM marks the silent node <b>Suspect</b> and gossips that suspicion during a grace window (for example, 5 seconds). If the node is still alive, it hears the rumor, increments its own <b>incarnation number</b> (for example, <code>#4 → #5</code>), and broadcasts <code>Alive(inc #5)</code> to override the stale rumor cluster-wide.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Proves you understand real-world distributed failure modes — where false positives are often more dangerous than slightly slower detection.",
              ),
          },
          {
            label: "Q3 · vs Heartbeats",
            html: true,
            text:
              rpPill("Scaling bottleneck · O(N²) vs O(1)", "bad") +
              rpFlow("All-to-all: 1,000² = 1M/s", "SWIM: 1 probe/node/round = 1K/s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Every student in an auditorium shaking hands with all 999 others every minute</b> (total chaos!) versus each student high-fiving <b>1 random person</b> per minute!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“All-to-all heartbeats send <b>O(N²)</b> packets per round — at 1,000 nodes that is 1,000,000 packets every second, burning bandwidth and <b>CPU (Central Processing Unit)</b>. Centralizing heartbeats on one master fixes O(N²) but creates a single point of failure and a hot bottleneck. <b>SWIM</b> keeps each server's probe rate fixed at <b>O(1)</b> (1 direct Ping plus occasional <code>k = 3</code> indirect Ping-Reqs) and piggybacks membership changes onto those same packets, so total cluster traffic grows only linearly at <b>O(N)</b>.”</i>",
              ) +
              rpCard(
                "good",
                "Follow-up edge",
                "Note that SWIM's <i>expected detection time</i> for a dead node is also constant — independent of cluster size <code>N</code>!",
              ),
          },
          {
            label: "Q4 · Push vs Pull",
            html: true,
            text:
              rpPill("Convergence optimization", "ok") +
              rpFlow("Push: fast start, slow tail", "Pull: slow start, fast tail → Push-Pull!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Starting a rumor by texting friends (Push)</b> when only you know, and <b>finishing by letting the last few stragglers ask “what did I miss?” (Pull)</b> — doing both in one swap gets the speed of both phases!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In pure <b>Push</b> gossip, informed nodes spread fast at the start, but once 95% of nodes already know the update, random pushes mostly collide with already-informed peers, leaving a slow tail. In pure <b>Pull</b> gossip, uninformed nodes ask peers for missing updates — slow at the start when few peers know, but super-fast at the tail (quadratic <b>O(log log N)</b> finish). Real systems like Cassandra and Dynamo use <b>Push-Pull</b>: both peers exchange compact state digests in one round trip, combining Push's fast start with Pull's fast finish.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you know not just what Gossip is, but the exact mathematical reason production databases choose Push-Pull over naive Push.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups on O(log N) convergence, Suspect + Incarnation, O(N²) heartbeats, and Push vs Pull."],
      learned: 5,
    }),
  ],
};
