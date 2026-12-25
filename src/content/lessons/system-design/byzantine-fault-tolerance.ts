import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Byzantine Fault Tolerance — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Idea        · Crash vs Byzantine faults and the 3f+1 quorum rule
 *   2 Generals Problem · What, Why & Where, Loyal Agree, Traitor Lies, 3 Nodes Fail, 4 Nodes Pass, 3f+1 Formula
 *   3 PBFT Phases      · What, Why & Where, Pre-Prepare, Prepare (2f+1), Commit (2f+1), Reply (f+1), O(n²) Cost
 *   4 Real Systems     · PBFT / Tendermint, HotStuff O(n), Nakamoto (PoW), Raft vs BFT
 *   5 Choose           · Private Microservices, Cross-Bank Settlement, Open Public Ledger, Avionics / Space Flight
 *   6 Interview        · Interactive whiteboard Q&As (Full flow, Why 3f+1?, vs Raft 2f+1, O(n²) Wall, Real App Use)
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

export const bftLesson: Lesson = {
  slug: "byzantine-fault-tolerance",
  title: "Byzantine Fault Tolerance",
  subtitle:
    "Master BFT (Byzantine Fault Tolerance), the 3f+1 quorum rule, PBFT (Practical Byzantine Fault Tolerance) phases, and when to choose CFT (Crash Fault Tolerance) like Raft instead.",
  level: "Advanced",
  minutes: 17,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Distinguish CFT (Crash Fault Tolerance) where servers simply stop from BFT (Byzantine Fault Tolerance) where faulty nodes lie or equivocate",
    "Derive why BFT requires 3f + 1 nodes (4 nodes to survive 1 traitor) while Raft only needs 2f + 1 nodes",
    "Walk through the PBFT (Practical Byzantine Fault Tolerance) pipeline: Pre-Prepare, Prepare (2f+1), Commit (2f+1), Reply (f+1), and its O(n²) message wall",
    "Compare PBFT / Tendermint, HotStuff linear O(n) consensus, Nakamoto PoW (Proof of Work), and Raft in real production systems",
    "Choose the right consensus model for private microservices, cross-bank settlement, open public ledgers, and safety-critical avionics",
  ],
  steps: [
    base({
      short: "Core Idea",
      tag: "PROBLEM",
      title: "Two failure worlds: silent crashes versus lying servers",
      scene: {
        kind: "bft-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Core Idea",
        moments: [
          {
            label: "1 · Crash vs Byzantine",
            html: true,
            text:
              rpPill("Silent stop vs active lie", "bad") +
              rpFlow("Crash fault → Silence", "Byzantine fault → Contradictory lies", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>co-worker whose phone battery dies</b> versus a <b>saboteur telling Alice “meeting at 2 PM” and Bob “meeting at 4 PM”</b> — silence is easy to spot, while two-faced lies split the team!",
              ) +
              rpCard(
                "what",
                "CFT (Crash Fault Tolerance) vs BFT (Byzantine Fault Tolerance)",
                "In <b>CFT (Crash Fault Tolerance)</b> systems like Raft or Paxos, a broken server simply freezes or stops replying — it never forges fake messages. In <b>BFT (Byzantine Fault Tolerance)</b> systems, a faulty node (due to hacking, cosmic-ray memory flips, or rogue operators) can send <b>conflicting messages</b> to different peers at the same time (called <i>equivocation</i>).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Standard Raft assumes every server is honest inside your private datacenter. One compromised or corrupted node sending fake leader logs can corrupt a plain Raft cluster.",
              ),
          },
          {
            label: "2 · 3f+1 Quorum",
            html: true,
            text:
              rpPill("Survive f traitors with 3f + 1 nodes", "info") +
              rpFlow("f = 1 traitor", "Need 3(1) + 1 = 4 nodes · Wait for 2f + 1 = 3 votes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>four-judge panel where 1 judge might be bribed</b>: even if 1 honest judge is stuck in traffic and 1 bribed judge lies, you still need enough honest judges in the room to outvote the liar!",
              ) +
              rpCard(
                "what",
                "Why BFT needs 3f + 1 total nodes",
                "To tolerate <code>f</code> Byzantine (arbitrary or lying) nodes on an asynchronous network, you need at least <code>3f + 1</code> total replicas. Why? Up to <code>f</code> nodes might be slow or offline (so you can only wait for <code>2f + 1</code> replies), and up to <code>f</code> of the replies you <i>do</i> receive might be lies — leaving at least <code>f + 1</code> honest votes to outnumber the <code>f</code> liars.",
              ) +
              rpCard(
                "good",
                "Quick memory hook",
                "<b>CFT (Crash Fault Tolerance)</b> = <code>2f + 1</code> (3 nodes survive 1 crash). <b>BFT (Byzantine Fault Tolerance)</b> = <code>3f + 1</code> (4 nodes survive 1 liar).",
              ),
          },
        ],
      },
      text: ["Click each core pillar to contrast silent crashes against Byzantine lies and see why BFT requires 3f + 1 nodes."],
      learned: 1,
    }),

    base({
      short: "Generals Problem",
      tag: "TECHNIQUE",
      title: "The Byzantine Generals Problem: why 3 nodes fail and 4 nodes pass",
      scene: {
        kind: "bft-generals",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Generals Problem",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Classic distributed consensus puzzle", "info") +
              rpFlow("Generals around a city", "All loyal generals must pick the SAME plan", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Four friends camping on opposite hills</b> trying to agree by text whether to hike or pack up — if one friend is a prankster texting different plans to everyone, how do the honest friends still stay together?",
              ) +
              rpCard(
                "what",
                "What the Byzantine Generals Problem asks",
                "Proposed by Leslie Lamport, Robert Shostak, and Marshall Pease in 1982, the problem models distributed servers as generals surrounding a city, communicating only by messengers. Some generals may be traitors who send fake orders. <b>BFT (Byzantine Fault Tolerance)</b> guarantees two things: all loyal nodes agree on the <b>exact same decision</b> (Attack or Retreat), and if the commander is loyal, every loyal lieutenant follows the commander's order.",
              ) +
              rpCard(
                "why",
                "Why it still matters today",
                "Replace “generals” with bank validators, spacecraft flight computers, or blockchain nodes, and “messengers” with network packets — it is the exact same math!",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("When servers cannot trust each other", "warn") +
              rpFlow("Untrusted peers or hardware faults", "Need BFT · Not plain CFT", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Comparing a <b>family board game at home</b> (everyone plays fair, no referee needed) against an <b>international cash-settlement table between rival banks</b> (everyone verifies every signature twice)!",
              ) +
              rpCard(
                "what",
                "Where BFT (Byzantine Fault Tolerance) is actually used",
                "You rarely need BFT inside a single company's private cloud because all servers are controlled by one team. You <i>do</i> need BFT in two real worlds: <b>multi-party networks with zero mutual trust</b> (cross-bank settlement, permissioned ledgers, public blockchains) and <b>safety-critical hardware</b> (airplane flight controllers and spacecraft computers where radiation can flip a memory bit into garbage data).",
              ) +
              rpCard(
                "good",
                "Rule of thumb",
                "One trusted owner → use <b>CFT (Crash Fault Tolerance)</b> like Raft. Rival organizations or radiation-exposed avionics → use <b>BFT (Byzantine Fault Tolerance)</b>.",
              ),
          },
          {
            label: "3 · Loyal Agree",
            html: true,
            text:
              rpPill("Baseline · All honest nodes", "ok") +
              rpFlow("Commander sends ATTACK", "Lieutenants cross-check → All pick ATTACK", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>soccer captain shouting “Press!”</b> and every teammate echoing “Press!” across the field so the whole squad moves in one synchronized wave!",
              ) +
              rpCard(
                "what",
                "How agreement works when everyone is honest",
                "When the Commander broadcasts <code>ATTACK</code>, every loyal Lieutenant receives <code>ATTACK</code> and shares what they heard with the other Lieutenants. Because every message matches, each node sees a unanimous tally (<code>ATTACK, ATTACK, ATTACK</code>) and executes the exact same action safely.",
              ) +
              rpCard(
                "good",
                "Key goal",
                "Agreement is easy when nobody lies — the real test starts the moment a traitor enters the room.",
              ),
          },
          {
            label: "4 · Traitor Lies",
            html: true,
            text:
              rpPill("Equivocation · Two-faced messages", "bad") +
              rpFlow("Traitor tells Node A: ATTACK", "Traitor tells Node B: RETREAT", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>dishonest event planner</b> texting the band “show starts at 7” and the caterer “show starts at 9” — both honest teams act on what they were told, and the whole event collapses!",
              ) +
              rpCard(
                "what",
                "Why equivocation breaks naive voting",
                "A Byzantine traitor does not just stay quiet — it <b>equivocates</b> (sends opposite values to different peers). Without cross-checking between peers, Node A believes the consensus is <code>ATTACK</code> while Node B believes it is <code>RETREAT</code>, causing a fatal split-brain state.",
              ) +
              rpCard(
                "bad",
                "Why timeouts alone cannot fix this",
                "A crash detector can notice a silent node after a timeout, but a lying node replies fast (for example, in 5 ms (milliseconds)) with valid-looking packets!",
              ),
          },
          {
            label: "5 · 3 Nodes Fail",
            html: true,
            text:
              rpPill("3 nodes · 1 traitor = IMPOSSIBLE", "bad") +
              rpFlow("N = 3, f = 1", "Honest node sees 1 ATTACK + 1 RETREAT → Stuck!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three siblings where one tells a lie</b>: Alice hears “Mom said pizza” from the leader and “Mom said tacos” from Charlie — Alice has no tie-breaker to tell whether the leader or Charlie is lying!",
              ) +
              rpCard(
                "what",
                "The classic 3-node impossibility proof",
                "With <code>N = 3</code> nodes and <code>f = 1</code> traitor, suppose loyal Lieutenant A receives <code>ATTACK</code> from the Commander and hears <code>RETREAT</code> from Lieutenant B. Two completely different worlds look <i>identical</i> to A: either <b>B is the traitor</b> lying about the Commander, or the <b>Commander is the traitor</b> who told A and B opposite orders! With a 1-vs-1 tie, loyal nodes cannot prove who lied.",
              ) +
              rpCard(
                "why",
                "Why 3 nodes work for Raft but not BFT",
                "In <b>CFT (Crash Fault Tolerance)</b>, a node never lies — so 2 honest survivors always agree. With 1 liar in 3 nodes, the liar plays tie-breaker and breaks consensus.",
              ),
          },
          {
            label: "6 · 4 Nodes Pass",
            html: true,
            text:
              rpPill("4 nodes · 1 traitor = SOLVED", "ok") +
              rpFlow("N = 4, f = 1", "Honest nodes see 2 ATTACK vs 1 RETREAT → ATTACK wins!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Adding a <b>fourth witness to the room</b>: even if one witness lies and says “tacos,” the other two honest witnesses both confirm “pizza,” giving a clean 2-to-1 majority!",
              ) +
              rpCard(
                "what",
                "How the 4th node breaks the tie",
                "With <code>N = 4</code> nodes (1 Commander + 3 Lieutenants) and <code>f = 1</code> traitor, every Lieutenant forwards what it heard to all peers. If one Lieutenant is a traitor sending <code>RETREAT</code>, the two loyal Lieutenants each collect <code>{ATTACK, ATTACK, RETREAT}</code> — <code>ATTACK</code> wins 2-to-1! And if the Commander is the traitor sending mixed orders, all 3 loyal Lieutenants compare notes, see the mismatch, and fall back to the safe default (<code>RETREAT</code>) together.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Every loyal node reaches the exact same decision — zero split-brain, even with an active adversary.",
              ),
          },
          {
            label: "7 · 3f+1 Formula",
            html: true,
            text:
              rpPill("General BFT math · N ≥ 3f + 1", "info") +
              rpFlow("f slow + f lying + (f + 1) honest", "Total = 3f + 1 nodes minimum", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Splitting a committee into <b>three buckets</b>: up to <code>f</code> members stuck in traffic, up to <code>f</code> members secretly bribed, and at least <code>f + 1</code> honest members present to outvote the bribed ones!",
              ) +
              rpCard(
                "what",
                "Deriving 3f + 1 in 2 lines",
                "1. Up to <code>f</code> nodes may crash or lag, so the protocol must make progress with <code>N - f</code> responses (it cannot wait forever for all <code>N</code> nodes).<br/>2. Inside those <code>N - f</code> responses, up to <code>f</code> could still come from traitors. For honest nodes to outnumber traitors inside that set, we need <code>(N - f) - f &gt; f</code>, which simplifies to <code>N &gt; 3f</code> — so <code>N = 3f + 1</code> minimum! That means 4 nodes tolerate 1 traitor, 7 tolerate 2, and 10 tolerate 3.",
              ) +
              rpCard(
                "why",
                "Interview gold",
                "Saying “<code>f</code> might be silent, <code>f</code> might be lying, so we need <code>f + 1</code> honest votes left over” explains <code>3f + 1</code> in 10 seconds flat.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Byzantine Generals Agreement Flow",
        subtitle: "How honest nodes detect conflicting traitor messages and prove why 3f + 1 replicas are required.",
        chain: ["Commander proposes", "Peers cross-check", "Traitor equivocates", "Tally 2f+1 votes", "Loyal nodes agree"],
        items: [
          {
            badge: "Propose",
            label: "Commander broadcasts an order",
            detail: "The leader sends its proposed decision (Attack or Retreat) to every lieutenant node over the network.",
            tone: "info",
          },
          {
            badge: "Relay",
            label: "Lieutenants exchange what they heard",
            detail: "Peers do not blindly trust the leader; they forward received values to each other to expose conflicting lies.",
            tone: "info",
          },
          {
            badge: "Attack",
            label: "Traitor sends opposite messages",
            detail: "A Byzantine node equivocates — telling Node A one value and Node B another — which stalls a 3-node cluster in a 1-vs-1 tie.",
            tone: "bad",
          },
          {
            badge: "Quorum",
            label: "Apply the 3f + 1 rule (4 nodes for f = 1)",
            detail: "With 4 nodes, honest lieutenants collect enough matching votes to outnumber any single traitor.",
            tone: "warn",
          },
          {
            badge: "Decide",
            label: "All loyal nodes commit the same value",
            detail: "Every honest replica executes the identical outcome with zero split-brain.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to understand the Byzantine Generals Problem, see why 3 nodes fail, and derive the 3f + 1 formula."],
      learned: 2,
    }),

    base({
      short: "PBFT Phases",
      tag: "TECHNIQUE",
      title: "PBFT (Practical Byzantine Fault Tolerance): 4 phases and the O(n²) wall",
      scene: {
        kind: "bft-pbft",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "PBFT Phases",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("First fast real-world BFT protocol", "info") +
              rpFlow("Client request → 3 consensus rounds", "Deterministic finality in ~200 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>notarized contract signed in three quick rounds around a conference table</b> — once the stamps are collected, the deal is 100% final with no “undo” later!",
              ) +
              rpCard(
                "what",
                "What PBFT (Practical Byzantine Fault Tolerance) is",
                "Introduced by Miguel Castro and Barbara Liskov in 1999, <b>PBFT (Practical Byzantine Fault Tolerance)</b> turned theoretical Byzantine consensus into a working protocol for real networks. Using a rotating <b>Primary (leader)</b>, <code>3f + 1</code> known replicas, and fast <b>MAC (Message Authentication Code)</b> signatures, it commits transactions in milliseconds with instant finality (no block rollbacks) and replaces a faulty Primary via a <b>View Change</b>.",
              ) +
              rpCard(
                "good",
                "Why it was a breakthrough",
                "Earlier BFT algorithms assumed synchronized clocks or exponential message rounds; PBFT runs in polynomial time on realistic asynchronous networks.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Small, known validator sets", "ok") +
              rpFlow("4 to ~50 known organizations", "High throughput · ~1,000 TPS · Instant finality", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>private clearinghouse of 12 major banks</b> where everyone knows who has a seat at the table, rather than an open street crowd of 10,000 strangers!",
              ) +
              rpCard(
                "what",
                "Where PBFT (Practical Byzantine Fault Tolerance) shines",
                "PBFT requires a <b>known membership list</b> (so every node knows exact <code>N</code> and <code>2f + 1</code>). It excels in consortium ledgers (Hyperledger Fabric variants, Tendermint / CometBFT, inter-bank clearing, supply-chain registries) where 4 to 100 validators need <b>1,000 TPS (Transactions Per Second)</b> and sub-second finality (around <b>200 ms (milliseconds)</b>) without burning electricity on mining.",
              ) +
              rpCard(
                "bad",
                "Where it does NOT fit",
                "Open permissionless networks with thousands of anonymous nodes — all-to-all messaging collapses as <code>n</code> grows!",
              ),
          },
          {
            label: "3 · Pre-Prepare",
            html: true,
            text:
              rpPill("Phase 1 · Primary assigns order", "info") +
              rpFlow("Client → Primary", "Primary broadcasts PRE-PREPARE(v, seq, digest)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant host calling out “Order #42 is Table 5’s pasta!”</b> to all chefs — it proposes a sequence number, but nobody starts plating until the other chefs confirm they heard the same Order #42!",
              ) +
              rpCard(
                "what",
                "How Pre-Prepare works",
                "The client sends a signed request (e.g., <code>Transfer $50</code>) to the current <b>Primary</b>. The Primary assigns a sequence number <code>seq</code> in the current <b>view</b> <code>v</code> and broadcasts <code>PRE-PREPARE(v, seq, digest)</code> signed with its <b>MAC (Message Authentication Code)</b> to every backup replica. Each backup checks that it has not already accepted a different request for the same <code>(v, seq)</code>.",
              ) +
              rpCard(
                "why",
                "Why 1 phase is not enough",
                "A lying Primary could send <code>Transfer $50 to Alice</code> to Replica 1 and <code>Transfer $50 to Bob</code> to Replica 2 under the same sequence number!",
              ),
          },
          {
            label: "4 · Prepare (2f+1)",
            html: true,
            text:
              rpPill("Phase 2 · All-to-all cross-check", "warn") +
              rpFlow("Every backup → All peers", "Collect 2f + 1 matching PREPAREs (Prepared!)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Every <b>chef shouting back “I heard Order #42 is pasta!”</b> to the whole kitchen — if the host lied to one chef, the mismatch is caught on the spot!",
              ) +
              rpCard(
                "what",
                "How Prepare catches a lying Primary",
                "Each backup that accepts the Pre-Prepare broadcasts a <code>PREPARE(v, seq, digest)</code> message to <b>all other replicas</b>. Once a replica collects <code>2f</code> matching Prepares from peers (plus the Primary's Pre-Prepare = <code>2f + 1</code> total), it enters the <b>Prepared</b> state. Because any two <code>2f + 1</code> quorums in a <code>3f + 1</code> cluster overlap by at least <code>f + 1</code> nodes (at least 1 honest node), no two honest replicas can prepare conflicting requests for the same sequence number!",
              ) +
              rpCard(
                "why",
                "Why we STILL need a Commit phase",
                "Prepare guarantees agreement <i>within the same view</i> — but if the Primary crashes mid-round and a <b>View Change</b> elects a new Primary, we need proof that enough honest nodes locked this order before executing.",
              ),
          },
          {
            label: "5 · Commit (2f+1)",
            html: true,
            text:
              rpPill("Phase 3 · Lock across view changes", "ok") +
              rpFlow("Prepared nodes → All peers", "Collect 2f + 1 COMMITs → Execute safely!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Every <b>chef stamping “LOCKED” on the ticket</b> and showing the stamp to the room — even if the manager quits 1 second later and a new manager walks in, the locked ticket still survives!",
              ) +
              rpCard(
                "what",
                "How Commit guarantees durability across View Changes",
                "Once a replica reaches <b>Prepared</b>, it broadcasts <code>COMMIT(v, seq, digest)</code> to all peers. When a replica gathers <code>2f + 1</code> matching Commits (including its own), it is <b>Committed-Local</b> and executes the transaction against its state machine. Because at least <code>f + 1</code> honest nodes now hold Commit certificates, any future leader chosen during a <b>View Change</b> is mathematically forced to preserve this exact committed order.",
              ) +
              rpCard(
                "good",
                "Finality achieved",
                "Once committed, the transaction can never be reversed or forked — unlike probabilistic blockchains that require waiting for multiple confirmations.",
              ),
          },
          {
            label: "6 · Reply (f+1)",
            html: true,
            text:
              rpPill("Phase 4 · Client verifies f + 1 answers", "ok") +
              rpFlow("Replicas → Client", "Client waits for f + 1 matching replies → Done!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>bank tellers for your new balance</b> when 1 teller might be a scammer — the moment <b>2 tellers</b> (<code>f + 1</code>) hand you the exact same stamped receipt, you know at least 1 honest teller confirmed it!",
              ) +
              rpCard(
                "what",
                "Why the client only needs f + 1 matching replies",
                "After executing the transaction, each replica sends a signed <code>REPLY(result)</code> directly back to the client. Since at most <code>f</code> replicas can be traitors, waiting for <code>f + 1</code> identical replies (e.g., 2 matching replies when <code>f = 1</code>) mathematically guarantees that at least <b>one honest replica</b> verified and executed the transaction.",
              ) +
              rpCard(
                "why",
                "Common interview detail",
                "Replicas need <code>2f + 1</code> votes to reach consensus internally, but the <i>client</i> only needs <code>f + 1</code> matching replies to trust the final answer!",
              ),
          },
          {
            label: "7 · O(n²) Cost",
            html: true,
            text:
              rpPill("The quadratic scaling wall", "bad") +
              rpFlow("n = 4 → ~16 msgs", "n = 100 → ~10,000 msgs per round!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>group dinner where every guest must shake hands with every other guest twice</b>: with 4 friends it takes seconds, with 100 people the hallway jams completely!",
              ) +
              rpCard(
                "what",
                "Why PBFT hits an O(n²) message explosion",
                "Both the <b>Prepare</b> and <b>Commit</b> phases are <b>all-to-all broadcasts</b>: every one of the <code>n</code> nodes sends a message to all <code>n - 1</code> peers, creating <code>O(n²)</code> network messages per block or request. At 4 nodes that is ~16 messages; at 100 nodes that explodes to ~<b>10,000 messages</b> per phase — saturating network bandwidth and capping practical PBFT clusters to roughly 10–100 validators.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "If a Primary goes silent or lies, triggering a <b>View Change</b> in classic PBFT can cost up to <code>O(n³)</code> messages — which is why modern protocols like HotStuff redesigned the collector step!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "PBFT (Practical Byzantine Fault Tolerance) Request Lifecycle",
        subtitle: "How a single client transaction achieves deterministic BFT finality across 4 phases.",
        chain: ["Client Request", "Pre-Prepare (1→n)", "Prepare (n×n, 2f+1)", "Commit (n×n, 2f+1)", "Reply (f+1 → Client)"],
        items: [
          {
            badge: "Request",
            label: "Client sends signed command to Primary",
            detail: "The client submits a transaction to the current Primary replica to start a new sequence slot.",
            tone: "info",
          },
          {
            badge: "Phase 1",
            label: "Pre-Prepare broadcasts sequence order",
            detail: "Primary assigns (view, seq) and sends PRE-PREPARE with its MAC (Message Authentication Code) to all backups.",
            tone: "info",
          },
          {
            badge: "Phase 2",
            label: "Prepare all-to-all (2f + 1 votes)",
            detail: "Backups cross-check with every peer to expose any two-faced Primary equivocation within the current view.",
            tone: "warn",
          },
          {
            badge: "Phase 3",
            label: "Commit all-to-all (2f + 1 votes)",
            detail: "Prepared nodes broadcast COMMIT so the order stays locked even if a View Change replaces the Primary.",
            tone: "ok",
          },
          {
            badge: "Phase 4",
            label: "Reply (f + 1 matching answers to Client)",
            detail: "Once the client collects f + 1 identical replies, at least one honest replica confirms execution is final.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to trace every PBFT phase from Pre-Prepare to Reply and see why all-to-all broadcasts hit the O(n²) wall."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Real-world consensus: PBFT, HotStuff, Nakamoto PoW, and Raft",
      scene: {
        kind: "bft-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Real Systems",
        moments: [
          {
            label: "1/4 · PBFT / Tendermint",
            html: true,
            text:
              rpPill("Classic & Cosmos-style BFT", "info") +
              rpFlow("Up to ~100–150 validators", "Instant finality · ~1,000 TPS · O(n²) gossip", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>boardroom council of 100 elected delegates</b> who rotate who chairs the meeting each round and lock every vote with immediate finality!",
              ) +
              rpCard(
                "what",
                "How Tendermint / CometBFT evolves PBFT",
                "<b>Tendermint (now CometBFT)</b> powers the Cosmos ecosystem and modern <b>PoS (Proof of Stake)</b> chains by adapting <b>PBFT (Practical Byzantine Fault Tolerance)</b>: it rotates the proposer every block, weights votes by staked capital instead of flat node counts, and spreads votes via gossip. You get deterministic finality in ~1–6 seconds and ~<b>1,000 TPS (Transactions Per Second)</b>, while keeping validator counts around 100–150 because of the underlying <code>O(n²)</code> vote exchange.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Consortium blockchains, cross-bank ledgers, and <b>PoS (Proof of Stake)</b> networks with a bounded set of known validators.",
              ),
          },
          {
            label: "2/4 · HotStuff O(n)",
            html: true,
            text:
              rpPill("Linear O(n) BFT · Threshold signatures", "ok") +
              rpFlow("Peers → Leader aggregates → Peers", "Drops O(n²) down to O(n)!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Instead of <b>100 guests shaking every hand in the room</b>, each guest hands their signed card to the <b>host, who bundles all 100 signatures into one compact stamp</b> and shows it back to everyone!",
              ) +
              rpCard(
                "what",
                "How HotStuff breaks the O(n²) bottleneck",
                "Used by Aptos, Sui variants, and Diem/Libra, <b>HotStuff</b> replaces all-to-all broadcasts with a <b>star topology</b>: replicas send votes only to the current leader, who combines <code>2f + 1</code> votes into one compact <b>threshold signature</b> (a Quorum Certificate) and broadcasts it back. That slashes message complexity from <code>O(n²)</code> to <b>linear <code>O(n)</code></b> — even during View Changes — and pipelines phases so new blocks stream continuously!",
              ) +
              rpCard(
                "why",
                "Trade-off to know",
                "HotStuff adds one extra round-trip phase (3 chained rounds vs PBFT's 2) to keep View Changes linear and simple, trading a few extra <b>ms (milliseconds)</b> for much higher validator scale.",
              ),
          },
          {
            label: "3/4 · Nakamoto (PoW)",
            html: true,
            text:
              rpPill("Permissionless · Open to anyone", "warn") +
              rpFlow("Solve cryptographic puzzle (PoW)", "Scales to 10,000+ nodes · ~7 TPS · Slow finality", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>global lottery where anyone on Earth can buy a ticket with real electricity</b> — you do not need a guest list, and an attacker would have to outspend half the planet to rewrite history!",
              ) +
              rpCard(
                "what",
                "How Nakamoto Consensus solves BFT without a membership list",
                "Classic PBFT fails on the open internet because an attacker can spin up 1,000 fake identities (a <i>Sybil attack</i>). Bitcoin's <b>Nakamoto Consensus</b> uses <b>PoW (Proof of Work)</b>: miners compete to solve a hard hash puzzle so voting power is tied to real-world compute instead of fake accounts. It tolerates up to ~49% malicious hash power and scales to tens of thousands of anonymous nodes — at the cost of low throughput (~<b>7 TPS (Transactions Per Second)</b>), ~10-minute blocks, high energy use, and <b>probabilistic finality</b> (wait ~6 blocks / 60 minutes to be sure).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Unlike PBFT's instant deterministic finality, a Nakamoto chain can temporarily fork until the longest chain wins.",
              ),
          },
          {
            label: "4/4 · Raft vs BFT",
            html: true,
            text:
              rpPill("The everyday engineering trade-off", "info") +
              rpFlow("Raft (CFT): 2f+1 · ~5 ms · 1 leader", "BFT: 3f+1 · ~200 ms · Untrusted peers", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Comparing an <b>internal kitchen intercom at one restaurant</b> (fast, simple, everyone works for the same boss) against a <b>sworn international treaty signing</b> (extra witnesses, cryptographic seals, higher overhead)!",
              ) +
              rpCard(
                "what",
                "Side-by-side: Raft (CFT) vs PBFT / HotStuff (BFT)",
                "<b>Raft / Paxos — CFT (Crash Fault Tolerance):</b> needs <code>2f + 1</code> nodes (3 for 1 crash), linear <code>O(n)</code> replication, ~<b>5 ms (milliseconds)</b> local-region commits, powers etcd, CockroachDB, and Kafka KRaft — assumes servers never lie.<br/><b>PBFT / HotStuff — BFT (Byzantine Fault Tolerance):</b> needs <code>3f + 1</code> nodes (4 for 1 traitor), extra voting rounds + cryptographic verification, ~<b>200 ms (milliseconds)</b> cross-org finality — survives hacked or malicious nodes.",
              ) +
              rpCard(
                "good",
                "Senior engineer rule",
                "Never pay the BFT latency and <code>3f + 1</code> node tax inside a single trusted private cloud network — use Raft for internal databases and save BFT for multi-org trust boundaries or avionics!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Consensus Spectrum: From Private Datacenters to Open Ledgers",
        subtitle: "How real-world protocols trade trust assumptions, node count, message complexity, and finality speed.",
        chain: ["Raft (CFT, 2f+1)", "PBFT / Tendermint (O(n²))", "HotStuff (O(n) BFT)", "Nakamoto PoW (Open)"],
        items: [
          {
            badge: "CFT",
            label: "Raft / Paxos for trusted datacenters",
            detail: "2f + 1 nodes, O(n) replication, ~5 ms (milliseconds) commits; survives crashes but assumes honest servers.",
            tone: "ok",
          },
          {
            badge: "PBFT",
            label: "PBFT / Tendermint for bounded consortiums",
            detail: "3f + 1 known validators, instant deterministic finality (~200 ms), bounded by O(n²) all-to-all votes.",
            tone: "info",
          },
          {
            badge: "Linear",
            label: "HotStuff scales BFT with threshold signatures",
            detail: "Leader aggregates votes into a single Quorum Certificate, dropping complexity from O(n²) to linear O(n).",
            tone: "ok",
          },
          {
            badge: "Open",
            label: "Nakamoto PoW (Proof of Work) for anonymous scale",
            detail: "No membership list needed; resists Sybil attacks via compute cost, trading speed for probabilistic finality.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare PBFT / Tendermint, HotStuff O(n), Nakamoto PoW, and Raft side by side."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right fault-tolerance model for 4 real workloads",
      scene: {
        kind: "bft-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick CFT vs BFT by workload",
        moments: [
          {
            label: "Private Microservices",
            html: true,
            text:
              rpPill("Winner: Raft / Paxos (CFT · 2f+1)", "ok") +
              rpFlow("Trusted internal cluster", "3 nodes · ~5 ms commits · Zero BFT tax", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running <b>three cash registers inside your own locked shop</b> — you protect the front door with security, so the registers just need crash backups, not mutual lie-detectors!",
              ) +
              rpCard(
                "what",
                "Why CFT (Crash Fault Tolerance) wins",
                "When your company owns all servers inside one secured network (like Kubernetes <code>etcd</code>, CockroachDB, or Kafka KRaft), machines fail by crashing or losing packets — not by conspiring against you. <b>CFT (Crash Fault Tolerance)</b> needs only <code>2f + 1</code> nodes (3 instead of 4), commits in ~<b>5 ms (milliseconds)</b>, and avoids cryptographic voting overhead.",
              ) +
              rpCard(
                "bad",
                "Why BFT is overkill here",
                "Running PBFT inside a private microservice cluster adds extra hardware (<code>3f + 1</code>), extra network rounds, and slower writes for a threat better solved by standard network security and access control.",
              ),
          },
          {
            label: "Cross-Bank Settlement",
            html: true,
            text:
              rpPill("Winner: PBFT / HotStuff (Permissioned BFT)", "info") +
              rpFlow("12–50 rival banks", "3f + 1 validators · Instant finality · ~1,000 TPS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>clearing table of 16 competing banks</b> who all know each other's identity, want settlements locked in under a second, and refuse to let any single bank hold the master spreadsheet!",
              ) +
              rpCard(
                "what",
                "Why permissioned BFT (PBFT / HotStuff) wins",
                "Competing financial institutions do not trust a single central operator, yet the validator list is strictly known and legally vetted. <b>PBFT (Practical Byzantine Fault Tolerance)</b> or <b>HotStuff</b> gives <code>3f + 1</code> Byzantine safety, ~<b>1,000 TPS (Transactions Per Second)</b>, and <b>instant deterministic finality</b> in ~<b>200 ms (milliseconds)</b> — with zero mining energy waste.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Even if one bank's server gets breached and tries to double-spend, the other honest banks reject the equivocation automatically.",
              ),
          },
          {
            label: "Open Public Ledger",
            html: true,
            text:
              rpPill("Winner: Nakamoto PoW or Staked PoS BFT", "warn") +
              rpFlow("Thousands of anonymous nodes", "Sybil resistance via PoW compute or PoS stake", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>public town square open to anyone on Earth</b> — because you cannot stop a trickster from wearing 500 fake hats, voting power must require real electricity (<b>PoW</b>) or locked money (<b>PoS</b>)!",
              ) +
              rpCard(
                "what",
                "Why open ledgers need Sybil resistance",
                "Plain PBFT breaks on an open internet because anyone can spin up thousands of fake nodes and grab more than 1/3 of the votes. Open blockchains solve this with <b>PoW (Proof of Work)</b> (Bitcoin's Nakamoto Consensus, scaling to 10,000+ anonymous nodes with probabilistic finality) or <b>PoS (Proof of Stake)</b> layered on top of BFT (like Ethereum / Tendermint, where validators lock real capital that gets slashed if they lie).",
              ) +
              rpCard(
                "why",
                "Trade-off to mention",
                "You trade raw speed and simplicity for open, permissionless participation without any central gatekeeper.",
              ),
          },
          {
            label: "Avionics / Space Flight",
            html: true,
            text:
              rpPill("Winner: Hardware BFT (3f+1 Flight Computers)", "info") +
              rpFlow("4 independent flight computers", "1 bit-flip outputs garbage → 3 honest outvote it", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Four independent pilots reading four separate altimeters in a storm</b> — if a lightning strike makes one gauge spin wildly and lie, the other three matching gauges keep the plane flying level!",
              ) +
              rpCard(
                "what",
                "Why BFT is essential with zero human hackers",
                "Byzantine faults are not only hackers! At 40,000 feet or in deep space (SpaceX Dragon, Boeing 777, and space-shuttle flight systems), <b>cosmic radiation can flip a bit in memory</b>, causing a flight computer to send corrupted sensor readings or conflicting actuator commands instead of crashing cleanly. With <code>N = 4</code> redundant computers (<code>3f + 1</code> for <code>f = 1</code>), the remaining 3 healthy computers outvote the malfunctioning unit in milliseconds.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Mentioning avionics and spacecraft proves you know BFT was invented for <b>aerospace fault-tolerant flight computers</b> decades before blockchains existed!",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to see whether CFT (Raft), permissioned BFT (PBFT/HotStuff), open PoW/PoS, or hardware BFT wins."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Byzantine Fault Tolerance in an interview",
      scene: {
        kind: "bft-interview",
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
              rpFlow("Crash (2f+1) vs Byzantine (3f+1)", "PBFT (O(n²)) → HotStuff (O(n)) → Pick by trust", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Choosing between a <b>simple team roll-call when someone might be absent</b> (Raft) and a <b>tamper-proof vote when someone in the room might be actively lying</b> (BFT)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>CFT (Crash Fault Tolerance)</b> like Raft assumes servers only crash silently, so <code>2f + 1</code> nodes suffice. <b>BFT (Byzantine Fault Tolerance)</b> handles servers that lie, equivocate, or suffer hardware corruption — requiring <code>3f + 1</code> nodes so honest replicas always outvote traitors even when <code>f</code> nodes are slow. <b>PBFT (Practical Byzantine Fault Tolerance)</b> achieves instant finality in Pre-Prepare, Prepare (<code>2f + 1</code>), Commit (<code>2f + 1</code>), and Reply (<code>f + 1</code>), but hits an <code>O(n²)</code> message wall; modern protocols like <b>HotStuff</b> aggregate votes to linear <code>O(n)</code>. In practice, I use Raft inside a trusted private datacenter and reserve BFT for multi-org ledgers, blockchains, or safety-critical avionics.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits the exact failure model, <code>3f + 1</code> proof intuition, PBFT vs HotStuff scaling, and pragmatic engineering judgment in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Why 3f+1?",
            html: true,
            text:
              rpPill("Classic math derivation", "info") +
              rpFlow("f slow + f lying + (f + 1) honest", "Total minimum = 3f + 1 nodes", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a vote where <b><code>f</code> people never show up</b>, <b><code>f</code> people who do show up tell lies</b>, so you need <b><code>f + 1</code> honest people left</b> to still hold a strict majority!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In an asynchronous network, up to <code>f</code> nodes might be offline or slow, so we can only wait for <code>N - f</code> responses to stay live. Of those <code>N - f</code> responses, up to <code>f</code> could come from Byzantine traitors who lie. For honest votes to strictly outnumber lying votes inside the quorum, we need <code>(N - f) - f &gt; f</code>, which gives <code>N ≥ 3f + 1</code>. With 3 nodes and 1 liar, an honest node faces a 1-vs-1 tie and cannot tell whether the leader or the peer lied — the 4th node breaks that tie.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you truly understand quorum intersection instead of just memorizing the formula <code>3f + 1</code>.",
              ),
          },
          {
            label: "Q2 · vs Raft 2f+1",
            html: true,
            text:
              rpPill("CFT vs BFT boundary", "warn") +
              rpFlow("Raft (2f+1) = Silent crash only", "BFT (3f+1) = Lies & equivocation", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Counting votes when <b>absent members stay quiet</b> (2 out of 3 is enough) versus when <b>1 member can forge two different ballots</b> (you need 4 people so 2 honest voters always outweigh 1 forger)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Raft is a <b>CFT (Crash Fault Tolerance)</b> protocol: it assumes every reachable node runs honest code and only fails by stopping. So with <code>2f + 1</code> nodes (3 for 1 crash), any majority of <code>f + 1</code> surviving nodes is 100% honest and shares the latest log. In <b>BFT (Byzantine Fault Tolerance)</b>, a faulty node can stay online and send conflicting messages to split the cluster, so you need an extra <code>f</code> nodes (<code>3f + 1</code>) and extra cross-check voting rounds.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Claiming “we can just add TLS (Transport Layer Security) encryption to Raft to make it BFT.” Encryption stops outside eavesdroppers, but it does <i>not</i> stop a compromised internal node with valid keys from signing conflicting messages!",
              ),
          },
          {
            label: "Q3 · O(n²) Wall",
            html: true,
            text:
              rpPill("Scaling BFT beyond ~100 nodes", "bad") +
              rpFlow("PBFT: n × n all-to-all", "HotStuff: Star leader + threshold sig → O(n)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Switching from <b>every person in a stadium emailing every other person</b> (<code>O(n²)</code>) to <b>everyone emailing one coordinator who posts one signed summary</b> (<code>O(n)</code>)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In classic <b>PBFT (Practical Byzantine Fault Tolerance)</b>, both the Prepare and Commit phases require every node to broadcast to every other node — that is <code>O(n²)</code> messages per round (around 10,000 messages at 100 nodes), which chokes the network. Modern BFT protocols like <b>HotStuff</b> fix this by routing votes through the leader, who combines <code>2f + 1</code> votes into one compact threshold signature (Quorum Certificate) and broadcasts it back, cutting complexity to linear <code>O(n)</code>. For thousands of anonymous nodes, open ledgers use <b>PoW (Proof of Work)</b> or <b>PoS (Proof of Stake)</b> committee sampling.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Shows you know not just 1999 PBFT theory, but how real modern consensus engines scale past the quadratic wall.",
              ),
          },
          {
            label: "Q4 · Real App Use",
            html: true,
            text:
              rpPill("Pragmatic architecture judgment", "ok") +
              rpFlow("Single-company app → Raft", "Multi-org / Avionics → BFT", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Not driving an <b>armored cash truck to buy groceries</b> — use lightweight Raft inside your own trusted company, and bring out heavy BFT only when crossing trust boundaries or flying rockets!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“For 95% of backend web services — like an e-commerce database, Kubernetes control plane, or payment service owned by one company — I would <b>not</b> use BFT. I would use <b>CFT (Crash Fault Tolerance)</b> like Raft (etcd, CockroachDB, Spanner) because it is faster (~5 ms vs ~200 ms), cheaper (<code>2f + 1</code> vs <code>3f + 1</code> nodes), and simpler to operate. I reach for <b>BFT (Byzantine Fault Tolerance)</b> only when independent organizations share a ledger without trusting one leader (cross-bank settlement, permissioned or public blockchains) or in safety-critical avionics where hardware bit-flips can produce arbitrary bad outputs.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Senior engineers know when <i>not</i> to use an advanced algorithm — rejecting BFT for standard private microservices is a huge green flag!",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on 3f + 1, Raft vs BFT, the O(n²) wall, and when to use BFT in production."],
      learned: 5,
    }),
  ],
};
