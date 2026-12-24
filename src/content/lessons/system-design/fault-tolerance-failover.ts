import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Fault Tolerance, High Availability & Failover.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Pillars     · HA vs FT, Standby & Failover, and Split-Brain & DR
 *   2 Standby & RTO · Cold / Warm / Hot, Active-Active, RTO Clock (DNS vs VIP), and RPO & Replication
 *   3 Headroom      · 2-Zone Rule (50%), 3-Zone Rule (67%), Zone A Fails, and Planned Failback
 *   4 Split-Brain   · Network Partition, Quorum (2 of 3), Fencing Tokens, and Zones to Regions
 *   5 Choose        · Real shop tier picks (Checkout web, Orders DB, Product images, Reporting DB)
 *   6 Interview     · Interactive whiteboard Q&As covering HA vs FT, RPO & RTO, Split-Brain, and Game Day & DR
 *
 * Preserved exports:
 *   FAILOVER_MODEL, ORDERS_MODEL, CAPACITY_MODEL, FAILOVER_SIM, ORDERS_SIM, CAPACITY_SIM, faultToleranceLesson.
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

/** Preserved data: failover stage timings (seconds). The check recomputes every stage total and verdict from these. */
export const FAILOVER_MODEL = { probeS: 2, misses: 3, decideS: 2, promoteS: 5, dnsS: 30, vipS: 3, targets: [60, 20] };

/** Preserved data: orders lost = rate × lag. */
export const ORDERS_MODEL = { rate: 40, lagMs: 200, semiMs: 2 };

/** Preserved data: busy % = load / capacity per zone. */
export const CAPACITY_MODEL = {
  peak: 1200,
  layouts: [
    { zones: 2, cap: 1200 },
    { zones: 3, cap: 600 },
  ],
};

export const FAILOVER_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Orders database failover, stage by stage (illustrative)",
  pace: 2.8,
  vars: [
    { id: "stage", label: "Stage", text: true },
    { id: "time", label: "This stage", text: true },
    { id: "dns", label: "Total, DNS redirect", text: true },
    { id: "vip", label: "Total, VIP redirect", text: true },
    { id: "verdict", label: "Meets RTO target?", text: true },
  ],
  frames: [
    {
      vars: { stage: "1 Detect", time: "6 s", dns: "6 s", vip: "6 s", verdict: "—" },
      hot: "time",
      note: "<b>Detect</b>: the monitor probes the primary every <b>2 s</b> and needs <b>3 misses</b> in a row. 2 s x 3 = <b>6 s</b>. Fewer misses detect sooner but raise false alarms. All numbers are illustrative.",
    },
    {
      vars: { stage: "2 Decide", time: "2 s", dns: "8 s", vip: "8 s", verdict: "—" },
      hot: "time",
      note: "<b>Decide</b>: confirm the primary is really gone (the replica cannot reach it either) and that this node may take over. <b>2 s</b>. Running total: 6 + 2 = <b>8 s</b>.",
    },
    {
      vars: { stage: "3 Promote", time: "5 s", dns: "13 s", vip: "13 s", verdict: "—" },
      hot: "time",
      note: "<b>Promote</b>: the replica stops replaying the log, finishes recovery and becomes writable. <b>5 s</b>. Running total: 8 + 5 = <b>13 s</b>. The database is ready, but nobody is talking to it yet.",
    },
    {
      vars: { stage: "4 Redirect", time: "30 s DNS · 3 s VIP", dns: "43 s", vip: "16 s", verdict: "60 s: both · 20 s: only VIP" },
      hot: "verdict",
      tone: "good",
      note: "<b>Redirect</b>: clients must reach the new primary. A DNS name with a <b>30 s TTL</b> adds <b>30 s</b>: 13 + 30 = <b>43 s</b>. A <b>virtual IP</b> that moves to the new node adds <b>3 s</b>: 13 + 3 = <b>16 s</b>. Against an RTO target of <b>60 s</b> both pass; against <b>20 s</b> only the VIP does. Caches can also outlive a TTL, so DNS can be slower still.",
    },
  ],
};

export const ORDERS_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Orders lost when the primary dies (illustrative, 40 orders/s)",
  pace: 2.8,
  vars: [
    { id: "mode", label: "Replication", text: true },
    { id: "lag", label: "Replica behind", text: true },
    { id: "commit", label: "Commit latency", text: true },
    { id: "lost", label: "Orders lost", text: true },
  ],
  frames: [
    {
      vars: { mode: "Async", lag: "200 ms", commit: "+0 ms", lost: "—" },
      hot: "lag",
      note: "<b>Async</b>: the primary confirms each order as soon as it writes it. The replica copies the log about <b>200 ms</b> behind. Commits pay nothing extra. 40 orders arrive every second (illustrative).",
    },
    {
      vars: { mode: "Async", lag: "200 ms", commit: "+0 ms", lost: "8 orders" },
      hot: "lost",
      tone: "bad",
      note: "<b>The primary dies.</b> Orders confirmed in the last 200 ms never reached the replica: 40 orders/s x 0.2 s = <b>8 orders</b> lost. That is an <b>RPO of 200 ms</b>: how much data you can lose.",
    },
    {
      vars: { mode: "Semi-sync", lag: "0 ms", commit: "+2 ms", lost: "—" },
      hot: "commit",
      note: "<b>Semi-sync</b>: the primary confirms an order only after one replica has received its log record. Each commit waits about <b>2 ms</b> longer (illustrative).",
    },
    {
      vars: { mode: "Semi-sync", lag: "0 ms", commit: "+2 ms", lost: "0 orders" },
      hot: "lost",
      tone: "good",
      note: "<b>The primary dies.</b> Every confirmed order is already on the replica: <b>0 orders</b> lost. The price is <b>+2 ms</b> on every commit, and if the replica is slow, commits slow too.",
    },
    {
      vars: { mode: "Semi-sync, replica silent", lag: "Growing", commit: "+0 ms", lost: "Up to 8 again" },
      hot: "mode",
      tone: "warn",
      note: "<b>Slow replica</b>: if no replica answers within the timeout, some databases (MySQL semi-sync does) <b>fall back to async</b> so writes keep flowing. The window reopens: with 200 ms of lag it is 8 orders again. <b>Alert on the fallback.</b>",
    },
  ],
};

export const CAPACITY_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Checkout at a 1,200 req/s peak, with and without a zone (illustrative)",
  rate: 2,
  scale: "1 dot ≈ 100 req/s",
  nodes: [
    { id: "lb", label: "Load balancer", color: "lb" },
    { id: "zoneA", label: "Zone A", color: "server" },
    { id: "zoneB", label: "Zone B", color: "server" },
    { id: "zoneC", label: "Zone C (3-zone layout)", color: "server" },
  ],
  paths: [
    { id: "toA", label: "Requests served by Zone A", weight: 600, hops: ["lb", "zoneA"], ms: 20, tone: "good" },
    { id: "toB", label: "Requests served by Zone B", weight: 600, hops: ["lb", "zoneB"], ms: 20, tone: "good" },
    { id: "toC", label: "Requests served by Zone C", weight: 0, hops: ["lb", "zoneC"], ms: 20, tone: "good" },
  ],
  counters: [
    { label: "Zone A share of traffic (%)", value: { path: "toA", as: "pct" } },
    { label: "Zone B share of traffic (%)", value: { path: "toB", as: "pct" } },
    { label: "Zone C share of traffic (%)", value: { path: "toC", as: "pct" } },
  ],
  switches: [
    {
      id: "two-up",
      label: "2 zones, all up",
      weights: { toA: 600, toB: 600, toC: 0 },
      note: "2 zones, each sized for <b>1,200 req/s</b>. The peak splits 600 and 600, so each zone is <b>50%</b> busy. Total capacity: <b>2,400 req/s</b>.",
    },
    {
      id: "two-off",
      label: "2 zones, Zone A lost",
      weights: { toA: 0, toB: 1200, toC: 0 },
      down: ["zoneA"],
      note: "Zone B now carries all <b>1,200 req/s</b> of its 1,200: <b>100%</b> busy. It survives, with no margin left.",
    },
    {
      id: "three-up",
      label: "3 zones, all up",
      weights: { toA: 400, toB: 400, toC: 400 },
      note: "3 zones, each sized for <b>600 req/s</b>. The peak splits 400, 400, 400, so each zone is <b>67%</b> busy. Total capacity: <b>1,800 req/s</b>, less than the 2-zone layout.",
    },
    {
      id: "three-off",
      label: "3 zones, Zone A lost",
      weights: { toA: 0, toB: 600, toC: 600 },
      down: ["zoneA"],
      note: "Zones B and C take <b>600 req/s</b> each of their 600: <b>100%</b> busy. Same survival as 2 zones, on 600 less total capacity.",
    },
  ],
};

export const faultToleranceLesson: Lesson = {
  slug: "fault-tolerance-failover",
  title: "Fault Tolerance, High Availability & Failover",
  subtitle: "What happens in the seconds after a primary dies, how much data you lose, how to size headroom, and how to stop split-brain.",
  level: "Intermediate",
  minutes: 14,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Tell High Availability (HA, short recovery) from Fault Tolerance (FT, zero visible outage)",
    "Add detect, decide, promote, and redirect into an RTO (Recovery Time Objective) and compare DNS (Domain Name System) vs VIP (Virtual IP, shared address)",
    "Relate async vs semi-sync replication to RPO (Recovery Point Objective, data lost) and commit latency",
    "Size multi-zone Availability Zone (AZ) headroom with the (N-1)/N ceiling and run planned failback",
    "Prevent split-brain with a 2-of-3 quorum, fencing tokens, and STONITH (Shoot The Other Node In The Head)",
    "Pick the right Disaster Recovery (DR) tier per component and prove recovery with a Game Day",
  ],
  steps: [
    base({
      short: "3 Pillars",
      tag: "PROBLEM",
      title: "When the primary server dies at peak: 3 pillars of staying online",
      scene: {
        kind: "failover-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 pillars of resilience",
        moments: [
          {
            label: "1 · HA vs FT",
            html: true,
            text:
              rpPill("Short blink vs Zero blink", "info") +
              rpFlow("High Availability (HA) = brief gap + recover", "Fault Tolerance (FT) = zero visible outage", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>backup generator</b> that flickers the lights for 15 seconds before kicking in (<i>High Availability</i>) versus a <b>dual-engine airplane</b> that keeps flying smoothly when one engine stops (<i>Fault Tolerance</i>)!",
              ) +
              rpCard(
                "what",
                "What separates High Availability (HA) from Fault Tolerance (FT)",
                "<b>High Availability (HA)</b> means when a server fails, a spare takes over after a brief interruption (seconds to minutes). <b>Fault Tolerance (FT)</b> means users see <b>zero interruption</b> because multiple live copies are already serving every request.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "A <b>hot standby</b> (a live backup copy waiting to take over) database is <b>High Availability (HA), not Fault Tolerance (FT)</b> — promoting the standby and moving traffic still takes seconds. Most web apps aim for High Availability (HA) on databases and Fault Tolerance (FT)-like active-active on <b>stateless web servers</b> (servers that don't keep user data in their own memory / RAM).",
              ),
          },
          {
            label: "2 · Standby & Failover",
            html: true,
            text:
              rpPill("RTO (Recovery Time) & RPO (Recovery Point)", "warn") +
              rpFlow("Primary dies", "Detect → Decide → Promote → Redirect", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>head chef fainting during dinner rush</b> — how fast the sous-chef steps up is your <i>RTO (Recovery Time Objective)</i>, and how many un-written order tickets fell on the floor is your <i>RPO (Recovery Point Objective)</i>!",
              ) +
              rpCard(
                "what",
                "The two clocks every business asks",
                "<b>RTO (Recovery Time Objective)</b> is how long checkout can stay down before it works again (seconds, minutes, or hours). <b>RPO (Recovery Point Objective)</b> is how much recent data you can afford to lose (for example, 0 orders vs 200ms of orders). Your standby level (cold, warm, hot, or active-active) sets both — and your cloud bill.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Splitting failover into 4 concrete stages (<b>detect, decide, promote, redirect</b>) lets you measure every second instead of guessing.",
              ),
          },
          {
            label: "3 · Split-Brain & DR",
            html: true,
            text:
              rpPill("One leader · Tested Disaster Recovery (DR)", "bad") +
              rpFlow("2 primaries at once = corrupt data", "Quorum + Fencing + Game Day", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two pilots trying to steer the same plane in opposite directions</b> (<i>split-brain</i>) — plus running a real fire drill (<i>Game Day</i>) instead of hoping the fire exit unlocks!",
              ) +
              rpCard(
                "what",
                "Protecting data across zones and regions",
                "If a network cut hides the primary without killing it, naive failover creates <b>two primaries accepting conflicting writes (split-brain)</b>. You stop that with a <b>quorum</b> (majority vote) and <b>fencing</b> (blocking the old leader). For whole-city outages, <b>Disaster Recovery (DR)</b> adds a second region plus off-site backups.",
              ) +
              rpCard(
                "why",
                "Golden rule",
                "<b>Replication is not backup</b> — if someone accidentally deletes a table, replication happily copies that delete to every replica in milliseconds!",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how High Availability (HA) vs Fault Tolerance (FT), Standby & Failover, and Split-Brain & Disaster Recovery (DR) fit together when a primary server dies."],
      learned: 1,
    }),

    base({
      short: "Standby & RTO",
      tag: "TECHNIQUE",
      title: "Standby tiers, the 4-stage RTO (Recovery Time Objective) clock, and RPO (Recovery Point Objective) math",
      scene: {
        kind: "failover-standby",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Standby, RTO & RPO",
        moments: [
          {
            label: "1 · Cold / Warm / Hot",
            html: true,
            text:
              rpPill("Active-passive ladder", "info") +
              rpFlow("Cold (hours) → Warm (minutes) → Hot (seconds)", "Faster recovery = higher bill", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>spare car in boxes</b> (<i>Cold</i>: hours to assemble), <b>parked in the garage</b> (<i>Warm</i>: minutes to start and warm up), or <b>idling at the curb with a driver inside</b> (<i>Hot</i>: seconds to pull away)!",
              ) +
              rpCard(
                "what",
                "Three passive standby levels",
                "<b>Cold standby</b> is powered off and restored from backup (lowest cost, hours of outage, stale data). <b>Warm standby</b> runs a smaller copy that scales up on failure (medium cost, minutes). <b>Hot standby</b> runs a full-size copy staying in sync — the orders database uses this, roughly doubling server cost for seconds-long failover.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Even a <b>hot standby</b> takes no live traffic until promoted, so promotion and client redirect still cause a brief pause (High Availability / HA, not Fault Tolerance / FT).",
              ),
          },
          {
            label: "2 · Active-Active",
            html: true,
            text:
              rpPill("All copies serve live", "ok") +
              rpFlow("Load balancer → Zone A + Zone B", "1 fails → Capacity drops, 0s promotion", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three open checkout lanes at a grocery store</b> — if one cashier's register jams, the other two lanes keep scanning shoppers right away without waiting for a manager to open a closed lane!",
              ) +
              rpCard(
                "what",
                "How active-active works",
                "Every copy serves live traffic at the same time behind a load balancer. If one copy fails, the balancer simply stops sending requests to it — <b>no promotion step</b> and no visible outage, only reduced capacity.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Easy for <b>stateless web tiers</b> (like checkout servers), but hard and expensive for writable databases because two copies writing at once can create conflicting edits that must be merged.",
              ),
          },
          {
            label: "3 · RTO Clock (DNS vs VIP)",
            html: true,
            text:
              rpPill("13s + Redirect = RTO (Recovery Time)", "warn") +
              rpFlow("Detect 6s + Decide 2s + Promote 5s = 13s", "DNS (Domain Name System) 43s vs VIP (Virtual IP) 16s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving a pizza shop across the street — printing new flyers with the new address takes time (<i>DNS / Domain Name System</i>), whereas <b>forwarding the same phone number instantly</b> to the new counter gets callers through right away (<i>VIP / Virtual IP, shared address</i>)!",
              ) +
              rpCard(
                "what",
                "Where every second goes (illustrative)",
                "<b>1. Detect (6s)</b>: health checks probe every 2s and require 3 misses (fewer misses cause false alarms). <b>2. Decide (2s)</b>: confirm the primary is truly dead. <b>3. Promote (5s)</b>: replica finishes <b>log replay</b> (replaying recent saved changes to catch up) and opens writes — total <b>13s</b> so far. <b>4. Redirect</b>: updating <b>DNS</b> (Domain Name System, the internet's phonebook) with a 30s <b>TTL</b> (Time To Live, how long caches keep an old answer) adds 30s → <b>43s total</b>. Moving a <b>VIP</b> (Virtual IP, shared floating address) or switching a <b>proxy</b> (a traffic router sitting in front) adds just 3s → <b>16s total</b>.",
              ) +
              rpCard(
                "good",
                "Check against the target",
                "Against a <b>60s RTO (Recovery Time Objective) target</b>, both DNS (43s) and Virtual IP / VIP (16s) pass. Against a <b>20s target</b>, only VIP passes — and rogue DNS (Domain Name System) caches can ignore TTL (Time To Live) and stay stale even longer!",
              ),
          },
          {
            label: "4 · RPO & Replication",
            html: true,
            text:
              rpPill("Async 8 orders · Semi-sync 0", "info") +
              rpFlow("40 orders/s × 200ms lag = 8 orders lost", "Semi-sync: 0 lost (+2ms commit)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A cashier <b>handing you a receipt before photocopying it</b> (<i>Async</i>: super fast, but a fire burns the last 8 receipts) versus <b>waiting 2 extra milliseconds for the copier to grab a copy</b> (<i>Semi-sync</i>: zero lost receipts)!",
              ) +
              rpCard(
                "what",
                "Async vs Semi-sync trade-off",
                "With <b>async replication</b>, the primary confirms orders immediately while the replica trails <b>200ms</b> behind (+0ms latency). At <b>40 orders/s</b>, a sudden crash loses 40 × 0.2 = <b>8 orders</b> (<b>RPO / Recovery Point Objective = 200ms</b>). With <b>semi-sync</b> (semi-synchronous replication), the primary waits for one replica to receive the log record before confirming: <b>0 orders lost</b> at a cost of <b>+2ms</b> per commit.",
              ) +
              rpCard(
                "bad",
                "Silent fallback trap",
                "If the replica stops answering, some databases (like MySQL semi-sync) <b>fall back to async</b> after a timeout so writes don't freeze — reopening that 8-order loss window! <b>Always alert on semi-sync fallback.</b>",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "4-Stage Failover & RTO (Recovery Time Objective) Clock",
        subtitle: "How a primary crash becomes a measurable recovery time — and why Redirect is the biggest lever.",
        chain: ["Detect fail (6s)", "Decide (2s)", "Promote (5s)", "Redirect (VIP / DNS)"],
        items: [
          { badge: "Detect", label: "3 missed probes × 2s = 6s", detail: "Health monitor confirms consecutive misses instead of panicking on a single blip.", tone: "info" },
          { badge: "Decide", label: "Confirm primary is gone (+2s → 8s)", detail: "Verify via quorum or replica path so a network hiccup doesn't trigger a false failover.", tone: "warn" },
          { badge: "Promote", label: "Replica opens for writes (+5s → 13s)", detail: "Standby finishes replaying its write-ahead log (recent saved changes) and takes over as writable primary.", tone: "info" },
          { badge: "Redirect", label: "Move traffic: Virtual IP (+3s → 16s) or DNS (+30s → 43s)", detail: "Virtual IP (VIP, shared address) or proxy beats a 20s RTO (Recovery Time Objective) target; DNS (Domain Name System) with a 30s TTL (Time To Live) only passes a 60s target.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to compare standby tiers, add up the 4-stage RTO (Recovery Time Objective) clock (43s DNS vs 16s Virtual IP), and calculate RPO (Recovery Point Objective) data loss."],
      learned: 2,
    }),

    base({
      short: "Headroom",
      tag: "TECHNIQUE",
      title: "Sizing spare capacity so surviving zones don't collapse — and safe failback",
      scene: {
        kind: "failover-capacity",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Headroom & failback",
        moments: [
          {
            label: "1 · 2-Zone Rule (50%)",
            html: true,
            text:
              rpPill("2 Availability Zones (AZs) · 50% ceiling · 2,400 total", "warn") +
              rpFlow("Peak 1,200 req/s (requests/second) ÷ 2 zones", "600 each · Need 1,200 capacity/zone (2,400 total)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two elevators carrying 12 people total</b> — if you want one broken elevator not to strand anyone, each elevator must be big enough to hold all 12 people by itself (staying at most <b>50% full</b> normally)!",
              ) +
              rpCard(
                "what",
                "Why 2 zones double your server bill",
                "An <b>Availability Zone (AZ)</b> is an isolated data center building with its own power and cooling inside one region. To handle a <b>1,200 req/s</b> (requests per second) checkout peak across <b>2 zones</b>, each zone carries 600 req/s normally — but must be sized for the full 1,200 req/s if the other dies. That means <b>50% max normal load</b> and <b>2,400 req/s</b> total capacity.",
              ) +
              rpCard(
                "bad",
                "The 80% trap",
                "Two zones running at <b>80%</b> each look redundant, but losing one dumps <b>160%</b> onto the survivor — overloading it so both zones crash!",
              ),
          },
          {
            label: "2 · 3-Zone Rule (67%)",
            html: true,
            text:
              rpPill("3 Availability Zones (AZs) · 67% ceiling · 1,800 total", "ok") +
              rpFlow("Peak 1,200 req/s ÷ 3 zones", "400 each · Need 600 capacity/zone (1,800 total)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three smaller delivery vans instead of two giant trucks</b> — if one van breaks down, the other two only need to absorb half a van's boxes each, so you buy less unused space overall!",
              ) +
              rpCard(
                "what",
                "The (N-1)/N headroom formula",
                "With <b>N Availability Zones</b>, each zone may run at most <b>(N-1)/N</b> busy at peak: <b>50%</b> for 2 zones, <b>67%</b> for 3 zones. At a <b>1,200 req/s</b> (requests per second) peak across 3 zones, each carries 400 req/s and needs only 600 req/s of capacity — <b>1,800 req/s total</b>, saving 600 req/s of hardware compared to 2 zones (2,400)!",
              ) +
              rpCard(
                "why",
                "Ceiling, not a target",
                "Treat <b>(N-1)/N as a hard ceiling, not a daily target</b> — plan comfortably below it so traffic spikes or deploys during an outage don't tip survivors over 100%.",
              ),
          },
          {
            label: "3 · Zone A Fails",
            html: true,
            text:
              rpPill("Survivors hit 100% load", "bad") +
              rpFlow("Zone A offline (0 req/s)", "Zone B + C take 600 + 600 req/s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant losing one of its three kitchen stations</b> — the remaining two stations immediately run at full speed so every dinner order still goes out, with zero room left for a surprise tour bus!",
              ) +
              rpCard(
                "what",
                "What happens the moment Zone A drops",
                "The load balancer stops health-checking Availability Zone A as healthy and shifts all <b>1,200 req/s</b> (requests per second) to the survivors. In the 2-zone layout, Zone B jumps from 600 to <b>1,200 req/s (100%)</b>. In the 3-zone layout, Zones B and C jump from 400 to <b>600 req/s each (100%)</b> — same survival, 25% less hardware!",
              ) +
              rpCard(
                "good",
                "Why headroom beats autoscaling alone",
                "Spinning up fresh cloud servers takes minutes; pre-provisioned headroom absorbs a zone outage in <b>seconds</b> while autoscaling catches up.",
              ),
          },
          {
            label: "4 · Planned Failback",
            html: true,
            text:
              rpPill("Never auto-failback!", "warn") +
              rpFlow("Old primary repaired", "Re-sync as replica → Switch off-peak", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>substitute goalkeeper finishing the half</b> — even after the starter gets bandaged up on the sideline, you wait for a calm whistle to swap them back instead of switching mid-penalty-kick!",
              ) +
              rpCard(
                "what",
                "How to bring the old primary back safely",
                "When the repaired primary boots up, it missed every order written while it was down. <b>Do not fail back automatically!</b> First rejoin it as a <b>read replica</b> so it catches up completely, verify replication lag is zero, and then switch traffic back in a <b>planned, off-peak maintenance window</b>.",
              ) +
              rpCard(
                "bad",
                "Why automatic failback hurts",
                "If a flaky server keeps flapping up and down, automatic failback bounces traffic twice (or ten times!) and turns one short incident into a repeating outage.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Multi-Zone Headroom & Safe Failback",
        subtitle: "How pre-sized spare capacity absorbs a sudden Availability Zone loss without cascading overload.",
        chain: ["Keep headroom", "Zone A fails", "Survivors take load", "Re-sync & failback"],
        items: [
          { badge: "Size", label: "Stay below (N-1)/N busy ceiling", detail: "50% max for 2 Availability Zones (2,400 total) or 67% max for 3 zones (1,800 total) at 1,200 req/s (requests per second) peak.", tone: "info" },
          { badge: "Outage", label: "Zone A loses power or network", detail: "Load balancer detects failed health probes and stops routing to Zone A.", tone: "bad" },
          { badge: "Absorb", label: "Surviving zones carry 100% of peak", detail: "No cascading crash because spare capacity was already warm and waiting.", tone: "ok" },
          { badge: "Failback", label: "Re-sync repaired nodes, switch off-peak", detail: "Never auto-failback a flapping server; catch it up as a replica first.", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to compare 2-zone (50%) vs 3-zone (67%) headroom math, watch Zone A fail, and learn why failback must be planned."],
      learned: 3,
    }),

    base({
      short: "Split-Brain",
      tag: "TECHNIQUE",
      title: "Stopping two leaders at once, and scaling protection from zones to regions",
      scene: {
        kind: "failover-splitbrain",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Split-brain & DR",
        moments: [
          {
            label: "1 · Network Partition",
            html: true,
            text:
              rpPill("Split-brain danger!", "bad") +
              rpFlow("Link cut between A and B/C", "2 primaries = Diverging data!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Walkie-talkies losing signal between two store cashiers</b> — both keep selling the last concert ticket in stock because neither knows the other is still open!",
              ) +
              rpCard(
                "what",
                "How split-brain happens",
                "A <b>network partition</b> cuts the cable between Node A (the old primary) and Nodes B &amp; C. Node A is still alive, just unreachable! If Node B promotes itself without checking, <b>both A and B accept writes</b> — creating conflicting orders that are a nightmare to merge.",
              ) +
              rpCard(
                "why",
                "Why timeouts alone can't solve this",
                "From Node B's point of view, a crashed primary and a cut network cable look <b>100% identical</b>: silence. You need a mathematical rule so only one side can ever lead.",
              ),
          },
          {
            label: "2 · Quorum (2 of 3)",
            html: true,
            text:
              rpPill("Majority wins · Odd nodes", "ok") +
              rpFlow("A (1 of 3) steps down", "B + C (2 of 3) elect 1 primary", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>3-person committee that requires 2 votes to pass a rule</b> — if 1 person gets locked outside, the 2 inside still have a majority, and the lone person outside can never outvote them!",
              ) +
              rpCard(
                "what",
                "How majority quorum stops dual leaders",
                "A <b>quorum</b> is a strict majority of nodes (more than half). With <b>3 nodes</b> (or 2 database nodes + 1 cheap vote-only <b>witness</b> in Zone C), any partition puts <b>2 of 3</b> on one side and <b>1 of 3</b> on the other. Only the majority side may promote a primary; lone Node A sees no majority and must <b>step down</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Two sides of a split can <b>never both hold a majority</b> at the same time — making it mathematically impossible to elect two primaries.",
              ),
          },
          {
            label: "3 · Fencing Tokens",
            html: true,
            text:
              rpPill("Token 41 rejected · 42 wins", "info") +
              rpFlow("Old primary writes with token 41", "Storage requires 42+ → REJECTED!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel front desk issuing keycard #42 to the new guest</b> — the moment keycard #42 taps the door lock, old keycard #41 stops working forever even if the previous guest never returned it!",
              ) +
              rpCard(
                "what",
                "Fencing tokens & STONITH (Shoot The Other Node In The Head)",
                "What if Node A was frozen during a long <b>Garbage Collection (GC) pause</b> (memory-cleanup freeze) and wakes up still thinking it is primary? Every new election bumps a <b>monotonic</b> (always-increasing) <b>fencing token</b>: old primary held <b>token 41</b>, new primary gets <b>token 42</b>. Storage remembers the highest token and <b>rejects any write carrying 41</b>. Another hardware fence is <b>STONITH</b> (“Shoot The Other Node In The Head”), which powers off or cuts network access to the old node before promoting.",
              ) +
              rpCard(
                "why",
                "Quorum + Fencing together",
                "Quorum picks <b>one winner</b>; fencing guarantees the <b>loser cannot corrupt storage</b> when it wakes back up.",
              ),
          },
          {
            label: "4 · Zones to Regions",
            html: true,
            text:
              rpPill("Disaster Recovery (DR) tiers · Game Day proof", "warn") +
              rpFlow("Zones (~1ms · semi-sync) → Regions (tens of ms · async)", "Game Day: 41s vs 60s target", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a spare key <b>across the street</b> (<i>Availability Zone</i>: 1 second walk, instant sync) versus in <b>another city</b> (<i>Region</i>: takes longer to ship copies, but survives a city-wide hurricane) — and actually testing the spare key once a quarter (<i>Game Day</i>)!",
              ) +
              rpCard(
                "what",
                "4 Disaster Recovery (DR) tiers & why you run Game Days",
                "Availability Zones sit ~1ms apart (cheap semi-sync). Regions sit tens of ms apart, so cross-region copies are usually <b>async</b> (some data at risk, plus <b>data residency rules</b> — laws keeping data inside one country). The 4 <b>Disaster Recovery (DR)</b> tiers trade cost for speed: <b>Backup &amp; restore</b> (hours), <b>Pilot light</b> (just the core database replica running, app servers started on failover — tens of minutes), <b>Warm standby</b> (scaled-down copy, minutes), and <b>Active-active</b> (seconds, highest cost). Remember: <b>Replication is not backup</b> — keep isolated backups in every tier so bad deletes don't replicate!",
              ) +
              rpCard(
                "good",
                "Prove it on a Game Day",
                "Kill a primary on purpose in staging (or controlled prod) and start a stopwatch: e.g., in an example DNS (Domain Name System) failover drill, orders recover in <b>41s</b> against a <b>60s RTO (Recovery Time Objective) target</b>. <b>An untested failover is just a guess.</b>",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Split-Brain Defense & Disaster Recovery Verification",
        subtitle: "How quorum, fencing tokens, and regular Game Days guarantee one clean writer and proven recovery.",
        chain: ["Partition hits", "Quorum 2 of 3", "Fence old leader", "Verify via Game Day"],
        items: [
          { badge: "Split", label: "Network cuts Node A from B & C", detail: "Both sides are alive, creating risk of two primaries accepting conflicting writes.", tone: "bad" },
          { badge: "Vote", label: "B & C form 2-of-3 majority quorum", detail: "Majority elects one new primary; lone Node A has no quorum and steps down.", tone: "info" },
          { badge: "Fence", label: "Storage accepts token 42+, rejects 41", detail: "Fencing tokens (or STONITH — Shoot The Other Node In The Head — power-off) block any zombie write from the old leader.", tone: "ok" },
          { badge: "Drill", label: "Game Day measures real RTO (41s vs 60s)", detail: "Kill a primary on purpose and confirm Disaster Recovery (DR) backups + failover actually meet your RTO (Recovery Time Objective).", tone: "warn" },
        ],
      },
      text: ["Step through 1→4 to see how partitions trigger split-brain, how a 2-of-3 quorum and fencing token 42 stop it, and how Game Days prove Disaster Recovery (DR)."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Match each part of the shop to its right failover & Disaster Recovery (DR) tier",
      scene: {
        kind: "failover-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right tier",
        moments: [
          {
            label: "1 · Checkout web",
            html: true,
            text:
              rpPill("Active-active · 3 Availability Zones", "ok") +
              rpFlow("Stateless web servers · Must not blink", "3 Availability Zones (AZs) active-active (≤67% busy)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three identical highway tollbooths</b> — none of them stores your trip history locally, so closing one lane just sends cars smoothly into the other two!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Checkout web servers are <b>stateless</b> (no local database to promote), so active-active across <b>3 Availability Zones</b> gives near-zero visible outage on a zone failure while keeping total capacity efficient (<b>1,800 req/s</b> — requests per second — vs 2,400 for 2 zones).",
              ) +
              rpCard(
                "what",
                "When to reconsider",
                "If checkout starts storing <b>sticky session data</b> (cart state kept in one server's memory), move that state into a shared store (like Redis) first so any zone can serve any shopper.",
              ),
          },
          {
            label: "2 · Orders DB",
            html: true,
            text:
              rpPill("Hot standby · Semi-sync · Virtual IP (VIP)", "ok") +
              rpFlow("0 lost orders · Seconds of downtime", "Semi-sync (+2ms) + Witness + Virtual IP (VIP, 16s)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank vault ledger with an instant carbon-copy clerk</b> in the next building, a referee to prevent two clerks writing at once, and a single phone number that switches in 3 seconds!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "<b>Semi-sync replication</b> ensures 0 confirmed orders are lost on a primary crash (accepting <b>+2ms</b> per commit). A <b>3rd-zone witness</b> gives a 2-of-3 quorum, <b>fencing</b> blocks stale writers, and a floating <b>Virtual IP (VIP, shared address)</b> achieves ~16s <b>RTO (Recovery Time Objective)</b>. Add an async <b>warm standby</b> in a second region for regional <b>Disaster Recovery (DR)</b>.",
              ) +
              rpCard(
                "what",
                "When to reconsider",
                "If commits slow down or the replica keeps timing out and falling back to async, fire an immediate alert and inspect network or disk bottlenecks.",
              ),
          },
          {
            label: "3 · Product images",
            html: true,
            text:
              rpPill("Replicated copy + CDN (Content Delivery Network)", "info") +
              rpFlow("Large, rarely changing photos", "Cross-region object copy + CDN cache", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Printing glossy menus and keeping extra boxes at a branch store</b> — shoppers read them constantly, they rarely change, and you don't need an expensive real-time bank ledger to hold photos!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Product photos are read-heavy and change rarely. Async replication to a second region plus a <b>CDN</b> (Content Delivery Network) keeps images online cheaply, accepting a few seconds of lag on brand-new uploads.",
              ) +
              rpCard(
                "what",
                "When to reconsider",
                "If user-uploaded images become legally binding parts of order receipts, move their metadata and durability guarantees to the Orders tier.",
              ),
          },
          {
            label: "4 · Reporting DB",
            html: true,
            text:
              rpPill("Backup-restore or Pilot light", "warn") +
              rpFlow("Internal analysts · Hours OK", "Cheap off-site backups (NOT active-active!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Last month's printed sales binder in a fireproof safe</b> — if the office floods, nobody loses money waiting a few hours to reprint it, so buying a second live office just for reports wastes cash!",
              ) +
              rpCard(
                "good",
                "Why this wins",
                "Nothing customer-facing depends on internal analytics. Running active-active would cost far more than a delayed report. <b>Backup and restore</b> (hours of RTO / Recovery Time Objective) or <b>Pilot light</b> (under an hour) fits the business value.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If finance starts needing reports back within an hour, move up to <b>Pilot light</b>; if it must be back in minutes, upgrade to <b>Warm standby</b>.",
              ),
          },
        ],
      },
      text: ["Click each shop component to see why you pay for high-tier failover only where downtime or lost data costs more than the hardware."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Fault Tolerance, High Availability (HA) & Failover in an interview",
      scene: {
        kind: "failover-interview",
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
              rpFlow("Detect+Decide+Promote+Redirect = RTO (Recovery Time)", "Semi-sync RPO (Data Loss) · (N-1)/N · Quorum+Fence · Game Day", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>complete safety playbook</b> — know how fast the spare starts (RTO / Recovery Time Objective), how many orders stay safe (RPO / Recovery Point Objective), leave room for survivors (headroom), guarantee one leader (quorum + fencing), and rehearse with fire drills (Game Day)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Failover is four stages — <b>detect, decide, promote, redirect</b> — whose times add up to <b>RTO (Recovery Time Objective)</b> (16s with a floating <b>Virtual IP / VIP</b> vs 43s with 30s <b>DNS / Domain Name System TTL / Time To Live</b>). Replication mode sets <b>RPO (Recovery Point Objective)</b>: async risks ~8 orders at 40 orders/s and 200ms lag, while <b>semi-sync</b> gives 0 lost confirmed orders for +2ms (and we alert on async fallback). With N Availability Zones each stays below <b>(N-1)/N</b> busy (50% for 2, 67% for 3). A <b>2-of-3 quorum</b> and <b>fencing tokens</b> stop split-brain, failback is planned off-peak, we never treat replication as backup, and we prove RTO with a <b>Game Day</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows crisp math, real failure modes, and cost judgment instead of hand-waving “just add replicas.” Next: Circuit Breakers, Retries, Jitter &amp; Bulkheads, and Leader Election &amp; Consensus (Raft / Paxos).",
              ),
          },
          {
            label: "Q1 · HA vs FT",
            html: true,
            text:
              rpPill("Short pause vs Zero pause", "info") +
              rpFlow("Hot standby = High Availability (HA, seconds)", "Active-active = Fault Tolerance (FT)-like (0s promotion)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>backup generator that blinks the lights for 16 seconds</b> (High Availability / HA) versus <b>two live power grids feeding the building at once</b> (Fault Tolerance / FT)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>High Availability (HA)</b> accepts a short interruption while a standby takes over — even a hot standby database is HA, not fault tolerant, because detect, promote, and redirect still take ~16s. <b>Fault Tolerance (FT)</b> hides failures completely by running active-active copies, which is great for stateless checkout web servers across 3 zones but costly and complex for writable databases.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Immediately tests whether you confuse “having a hot replica” with “zero-downtime fault tolerance,” and whether you match cost to business impact (e.g., backup-restore for the reporting database).",
              ),
          },
          {
            label: "Q2 · RPO & RTO",
            html: true,
            text:
              rpPill("Time vs Data math", "warn") +
              rpFlow("RTO (Recovery Time): 13s + 3s VIP (16s) or 30s DNS (43s)", "RPO (Data Loss): Async 8 orders vs Semi-sync 0 (+2ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>How long the kitchen is closed</b> (RTO / Recovery Time Objective) versus <b>how many recent order slips got lost in the power cut</b> (RPO / Recovery Point Objective) — two totally different dials!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>RTO (Recovery Time Objective)</b> is recovery time: detect (6s) + decide (2s) + promote (5s) = <b>13s</b>, plus redirect — <b>30s DNS (Domain Name System) TTL (Time To Live)</b> gives <b>43s</b> (passes 60s, fails 20s) while a floating <b>Virtual IP (VIP, shared address) or proxy</b> adds 3s for <b>16s</b>. <b>RPO (Recovery Point Objective)</b> is data loss: async at 200ms lag and 40 orders/s loses <b>8 orders</b>; <b>semi-sync</b> loses <b>0</b> for +2ms/commit, and I alert if a silent replica triggers fallback to async.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Mixing up RTO and RPO, or assuming a low DNS (Domain Name System) TTL (Time To Live) guarantees instant failover — <b>client resolvers</b> (local DNS lookup caches) and operating system (OS) caches frequently ignore short TTLs!",
              ),
          },
          {
            label: "Q3 · Split-Brain",
            html: true,
            text:
              rpPill("2-of-3 quorum + Token 42", "bad") +
              rpFlow("Partition isolates A (1/3)", "B+C (2/3) elect leader → Token 42 fences 41", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Majority vote picks the new captain</b>, and <b>changing the bridge passcode from 41 to 42</b> ensures the old captain can't steer the ship if they walk back in!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To stop two primaries from accepting conflicting writes during a network partition, I use an odd-node <b>majority quorum (2 of 3)</b> — e.g., primary in Zone A, replica in Zone B, and a cheap vote-only witness in Zone C — so the isolated node steps down. Then I enforce <b>fencing tokens</b> (storage accepts token 42+ and rejects stale token 41) or <b>STONITH (Shoot The Other Node In The Head)</b> power-off so a returning old primary can never corrupt data.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Using only 2 nodes without a witness (neither side can prove a majority!) or enabling automatic failback when the old primary reboots, which bounces traffic twice.",
              ),
          },
          {
            label: "Q4 · Game Day & DR",
            html: true,
            text:
              rpPill("Test it · Backups separate", "ok") +
              rpFlow("Availability Zone (semi-sync) + Region (async Disaster Recovery)", "Game Day: 41s measured vs 60s target", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Actually pulling the fire alarm once a quarter</b> to time the evacuation (<i>Game Day</i>) — and keeping a locked copy of your photos off-site because syncing a folder also syncs accidental deletes!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Inside a region (~1ms between Availability Zones), I size headroom below <b>(N-1)/N</b> (67% for 3 zones = 1,800 total vs 2,400 for 2 zones) and run semi-sync. Across regions (tens of ms), I pick the cheapest <b>Disaster Recovery (DR)</b> tier matching the business RTO (Recovery Time Objective) and RPO (Recovery Point Objective) — usually async warm standby — keep isolated backups because <b>replication is not backup</b>, and run <b>Game Days</b> killing a primary on purpose to prove measured RTO (like 41s in an example DNS / Domain Name System failover drill vs a 60s target).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests production maturity: knowing that cross-region sync kills commit latency, that replication copies accidental deletes, and that an untested failover plan usually fails on the real day.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups covering High Availability (HA) vs Fault Tolerance (FT), RPO & RTO (Recovery Point & Time Objectives), Split-Brain, and Game Day & Disaster Recovery (DR)."],
      learned: 6,
    }),
  ],
};
