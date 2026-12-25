import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Disaster Recovery (RPO, RTO & DR Tiers) — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 RPO vs RTO       · RPO (Data Loss) and RTO (Downtime) side by side
 *   2 Timelines & PITR · What, Why, RPO Timeline, RTO Timeline, PITR Logs, 3-2-1 Backups, and Cost Curve
 *   3 4 DR Tiers       · 4 DR Tiers, Backup/Restore, Pilot Light, Warm Standby, Multi-Site, Ransomware, and Restore Test
 *   4 Tier Matrix      · Side-by-side drills across all 4 DR tiers (Backup/Restore, Pilot Light, Warm Standby, Multi-Site Active)
 *   5 Choose           · Internal Wiki, E-Commerce Store, Global Payments, and Medical Records
 *   6 Interview        · Interactive whiteboard Q&As (Full flow, RPO vs RTO, Backup Untested, Ransomware, Game Day)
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

export const disasterRecoveryLesson: Lesson = {
  slug: "disaster-recovery-rpo-rto",
  title: "Disaster Recovery",
  subtitle:
    "Master DR (Disaster Recovery), RPO (Recovery Point Objective), RTO (Recovery Time Objective), PITR (Point-In-Time Recovery), and the 4 cloud DR tiers to survive regional outages and ransomware.",
  level: "Advanced",
  minutes: 16,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Separate RPO (Recovery Point Objective — max data loss looking backward) from RTO (Recovery Time Objective — max downtime looking forward)",
    "Design PITR (Point-In-Time Recovery) with WAL (Write-Ahead Log) archiving and 3-2-1 backups to recover to the exact second before a mistake",
    "Compare the 4 DR (Disaster Recovery) tiers — Backup & Restore, Pilot Light, Warm Standby, and Multi-Site Active-Active — by cost, RPO, and RTO",
    "Defend backups against ransomware with immutable WORM (Write Once, Read Many) storage, air-gapped accounts, and scheduled restore drills",
    "Pick the right DR tier for wikis, e-commerce stores, global payments, and medical records, and answer senior interview follow-ups cleanly",
  ],
  steps: [
    base({
      short: "RPO vs RTO",
      tag: "PROBLEM",
      title: "Two clocks every Disaster Recovery plan must answer",
      scene: {
        kind: "dr-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "RPO vs RTO",
        moments: [
          {
            label: "1 · RPO (Data Loss)",
            html: true,
            text:
              rpPill("Looks backward · Max data loss", "warn") +
              rpFlow("Last saved backup (11:45 AM)", "Crash at 12:00 PM → 15 min data lost", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Pressing <b>Save while writing an essay</b> before your laptop battery dies: if your last autosave was 15 minutes ago, those 15 minutes of typing are gone forever — that gap is your <b>RPO (Recovery Point Objective)</b>!",
              ) +
              rpCard(
                "what",
                "What RPO (Recovery Point Objective) measures",
                "<b>RPO (Recovery Point Objective)</b> is the maximum age of files or database transactions a business can afford to lose when a disaster strikes. It looks <b>backward in time</b> from the moment of the crash to the last safely replicated or backed-up copy. Tight RPO (seconds or zero) requires continuous replication; loose RPO (hours) can rely on periodic snapshots.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "High availability inside one data center does <i>not</i> protect your RPO against a dropped table or a full-region outage — a bad write replicates to every local replica in milliseconds!",
              ),
          },
          {
            label: "2 · RTO (Downtime)",
            html: true,
            text:
              rpPill("Looks forward · Max downtime", "info") +
              rpFlow("Crash at 12:00 PM", "Service back online (12:30 PM) → 30 min RTO", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant kitchen losing power</b> during dinner rush: <b>RTO (Recovery Time Objective)</b> is how many minutes guests wait in the dark before the backup generator kicks on and hot food starts coming out again!",
              ) +
              rpCard(
                "what",
                "What RTO (Recovery Time Objective) measures",
                "<b>RTO (Recovery Time Objective)</b> is the maximum acceptable downtime from the moment an outage begins until the system is restored and serving users again. It looks <b>forward in time</b> — covering detection, decision-making, server bootup, database restore, and <b>DNS (Domain Name System)</b> traffic cutover.",
              ) +
              rpCard(
                "why",
                "Why RPO and RTO are independent",
                "You can have a <b>0-second RPO</b> (zero lost data) with a <b>4-hour RTO</b> (slowly restoring a 10 <b>TB (terabytes)</b> backup), or a <b>1-minute RTO</b> (fast failover) with a <b>15-minute RPO</b> (older replica). Always specify both numbers!",
              ),
          },
        ],
      },
      text: ["Click each pillar to see how RPO looks backward at data loss while RTO looks forward at downtime."],
      learned: 1,
    }),

    base({
      short: "Timelines & PITR",
      tag: "TECHNIQUE",
      title: "How timelines, PITR logs, 3-2-1 backups, and cost work together",
      scene: {
        kind: "dr-metrics",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Timelines, PITR & backups",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Disaster Recovery fundamentals", "info") +
              rpFlow("Region outage / bug / attack", "Restore data + shift traffic safely", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fire escape plan for a whole office building</b> — not just a band-aid for one paper cut, but a practiced route to evacuate everyone and reopen across town if the entire building burns down!",
              ) +
              rpCard(
                "what",
                "What DR (Disaster Recovery) really is",
                "<b>DR (Disaster Recovery)</b> is the architecture, backup pipeline, and human runbook that brings your system back after a catastrophic failure — a full cloud region outage, accidental table deletion, or ransomware encryption. Unlike everyday single-server failover, <b>DR (Disaster Recovery)</b> assumes your primary data center or primary database state is gone or corrupted.",
              ) +
              rpCard(
                "good",
                "Core goal",
                "Meet the business <b>SLA (Service Level Agreement)</b> for both <b>RPO (Recovery Point Objective)</b> and <b>RTO (Recovery Time Objective)</b> without bankrupting the company on idle standby hardware.",
              ),
          },
          {
            label: "2 · Why",
            html: true,
            text:
              rpPill("Why single-region HA isn't enough", "bad") +
              rpFlow("Bad migration or region fire", "Primary + local replicas both hit", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>two copies of your house keys on the exact same keyring</b> — if you drop the keyring in a lake, having two keys on it does not help you get inside!",
              ) +
              rpCard(
                "what",
                "Why HA (High Availability) ≠ DR (Disaster Recovery)",
                "Running replicas in two rooms of the same region protects against a dead disk or power rack, not against a hurricane, a bad <code>DELETE FROM orders</code> query replicated everywhere in 5 <b>ms (milliseconds)</b>, or an attacker wiping your primary cloud account. True <b>DR (Disaster Recovery)</b> isolates both <b>geography</b> and <b>failure blast radius</b>.",
              ) +
              rpCard(
                "why",
                "Business impact",
                "For a payment processor or hospital, an unplanned 8-hour outage can mean millions in lost revenue, regulatory fines, and permanent customer churn.",
              ),
          },
          {
            label: "3 · RPO Timeline",
            html: true,
            text:
              rpPill("Backward window · Data at risk", "warn") +
              rpFlow("Backup at 11:00 → Crash at 11:20", "20 min of writes lost forever", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>security camera that only snaps one photo every 15 minutes</b> — if a thief enters at minute 14, everything between the last photo and the break-in is missing from the record!",
              ) +
              rpCard(
                "what",
                "Reading the RPO (Recovery Point Objective) timeline",
                "Place the disaster at <code>T = 0</code>. Look <b>left (backward)</b> to the most recent durable backup or replicated commit. That gap is your actual data loss. Daily nightly snapshots give a 24-hour <b>RPO (Recovery Point Objective)</b>; streaming <b>WAL (Write-Ahead Log)</b> segments every 60 seconds cuts it to 1 minute; synchronous cross-region commits reach 0 seconds.",
              ) +
              rpCard(
                "good",
                "Design lever",
                "To shrink <b>RPO (Recovery Point Objective)</b>, increase backup or replication frequency — moving from nightly dumps to continuous transaction log shipping.",
              ),
          },
          {
            label: "4 · RTO Timeline",
            html: true,
            text:
              rpPill("Forward window · Total recovery time", "info") +
              rpFlow("Detect + Decide + Restore + DNS", "Total minutes = Actual RTO", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a <b>tow truck after a flat tire</b> — your real wait time is not just swapping the wheel (5 minutes), it is noticing the flat, making the call, waiting for the truck, swapping the wheel, and merging back onto the highway!",
              ) +
              rpCard(
                "what",
                "What actually fills the RTO (Recovery Time Objective) clock",
                "Freshers often assume <b>RTO (Recovery Time Objective)</b> is only database restore speed. In reality, it is the sum of <b>4 phases</b>: (1) alert & detection, (2) human go/no-go decision, (3) provisioning servers + restoring <b>TB (terabytes)</b> of data, and (4) flipping <b>DNS (Domain Name System)</b> records and warming caches.",
              ) +
              rpCard(
                "bad",
                "Hidden bottleneck",
                "Copying 5 <b>TB (terabytes)</b> of backups from object storage at 500 <b>MB/s (megabytes per second)</b> takes nearly 3 hours on its own — plus index rebuilds! Never promise a 15-minute RTO on a cold restore.",
              ),
          },
          {
            label: "5 · PITR Logs",
            html: true,
            text:
              rpPill("Rewind to the exact second", "ok") +
              rpFlow("Base Snapshot + WAL stream", "Replay up to 11:59:58 AM (before bug)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>video game with a saved level plus a button-by-button replay tape</b> — instead of restarting the whole chapter, you load the morning save and fast-forward the replay tape to 1 second before you fell off the cliff!",
              ) +
              rpCard(
                "what",
                "How PITR (Point-In-Time Recovery) works",
                "<b>PITR (Point-In-Time Recovery)</b> combines a periodic full base backup (e.g., once a day) with a continuous archive of every database change stored in the <b>WAL (Write-Ahead Log)</b> — an append-only journal of every write before it touches data pages. To recover from an accidental <code>DROP TABLE</code> at 12:00:00, you restore the base snapshot and replay the <b>WAL (Write-Ahead Log)</b> up to 11:59:59.",
              ) +
              rpCard(
                "good",
                "Why PITR beats snapshots alone",
                "You get near-zero <b>RPO (Recovery Point Objective)</b> (often under 5 seconds) against <i>human errors and bad deploys</i>, where live replication would have obediently copied the mistake!",
              ),
          },
          {
            label: "6 · 3-2-1 Backups",
            html: true,
            text:
              rpPill("Golden backup durability rule", "ok") +
              rpFlow("3 copies · 2 media · 1 offsite", "Plus 1 immutable WORM copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Protecting your <b>family photo album</b>: keep one on your laptop, one on an external hard drive in a drawer, and one in a fireproof safe at your parents' house across the country!",
              ) +
              rpCard(
                "what",
                "The 3-2-1 (and 3-2-1-1) backup rule",
                "Never trust a single backup file. Follow the classic <b>3-2-1 rule</b>:<br/>• <b>3 total copies</b> of your data (1 live primary + 2 backups).<br/>• <b>2 different storage media</b> (e.g., live block volumes + separate object storage).<br/>• <b>1 offsite copy</b> in a different geographic region.<br/>Modern teams extend this to <b>3-2-1-1</b> by adding <b>1 immutable WORM (Write Once, Read Many)</b> copy that not even an admin can delete early.",
              ) +
              rpCard(
                "why",
                "Why offsite matters",
                "A regional flood, power substation fire, or cloud control-plane outage can knock out every rack inside one region at once.",
              ),
          },
          {
            label: "7 · Cost Curve",
            html: true,
            text:
              rpPill("Exponential cost near zero", "warn") +
              rpFlow("Hours (1x) → Minutes (3x)", "Seconds / Zero (10x+ cost & complexity)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Airport luggage insurance vs chartering a second empty plane</b> flying beside yours just in case — cutting recovery time from 2 hours to 0 seconds multiplies your bill exponentially!",
              ) +
              rpCard(
                "what",
                "The RPO / RTO cost curve",
                "Shrinking <b>RPO (Recovery Point Objective)</b> and <b>RTO (Recovery Time Objective)</b> from 24 hours to 1 hour is relatively cheap (automated snapshots + scripts). Pushing them below 1 minute requires always-on cross-region replicas, synchronous replication adding ~60–120 <b>ms (milliseconds)</b> per write, and active-active routing — often <b>5x to 10x</b> the infrastructure bill.",
              ) +
              rpCard(
                "good",
                "Senior architect habit",
                "Always balance <b>cost of downtime per hour</b> against <b>cost of the DR tier per year</b> — never over-engineer an internal tool with a million-dollar active-active setup.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "End-to-end DR timeline & backup pipeline",
        subtitle: "How backups, WAL logs, and recovery clocks fit together during an outage",
        chain: [
          "Write to Primary DB",
          "Ship WAL + 3-2-1 Backups",
          "Disaster Strikes (T=0)",
          "Replay PITR to T-1s",
          "Cutover DNS & Verify",
        ],
        items: [
          {
            badge: "Backup",
            label: "Base snapshot + WAL (Write-Ahead Log)",
            detail: "Take daily full snapshots and stream transaction logs continuously to a second region so RPO (Recovery Point Objective) stays in seconds.",
            tone: "ok",
          },
          {
            badge: "3-2-1-1",
            label: "Isolate & lock backup copies",
            detail: "Store 3 copies across 2 media types, 1 offsite region, and 1 immutable WORM (Write Once, Read Many) vault.",
            tone: "info",
          },
          {
            badge: "RPO",
            label: "Measure backward data loss",
            detail: "Check the exact gap between the crash (T=0) and the last durable WAL segment or replicated transaction.",
            tone: "warn",
          },
          {
            badge: "RTO",
            label: "Execute recovery & DNS cutover",
            detail: "Detect the outage, decide to fail over, restore/promote the database, and shift DNS (Domain Name System) traffic within your SLA (Service Level Agreement).",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to see how RPO/RTO timelines, PITR logs, 3-2-1 backups, and the cost curve shape every DR design."],
      learned: 2,
    }),

    base({
      short: "4 DR Tiers",
      tag: "TECHNIQUE",
      title: "The 4 Disaster Recovery tiers — plus ransomware defense and restore tests",
      scene: {
        kind: "dr-tiers",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "4 DR tiers & resilience",
        moments: [
          {
            label: "1 · 4 DR Tiers",
            html: true,
            text:
              rpPill("From cold backups to live twins", "info") +
              rpFlow("Backup/Restore → Pilot Light", "Warm Standby → Multi-Site Active", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Four ways to prepare for a car breakdown</b>: keep bus fare in your wallet (Backup/Restore), keep a spare car parked with the engine off (Pilot Light), keep a compact rental idling in the driveway (Warm Standby), or drive two cars in convoy (Multi-Site)!",
              ) +
              rpCard(
                "what",
                "The standard 4-tier DR (Disaster Recovery) ladder",
                "Cloud architects group <b>DR (Disaster Recovery)</b> into <b>4 classic tiers</b> ranked from lowest cost / longest downtime to highest cost / near-zero downtime: <b>(1) Backup & Restore</b>, <b>(2) Pilot Light</b>, <b>(3) Warm Standby</b>, and <b>(4) Multi-Site Active-Active</b>. Moving up one tier trades monthly standby dollars for faster <b>RTO (Recovery Time Objective)</b> and tighter <b>RPO (Recovery Point Objective)</b>.",
              ) +
              rpCard(
                "why",
                "Why knowing all 4 matters",
                "Every system design interview expects you to name the exact tier, state its RPO/RTO range, and justify why you did not pick the cheaper or more expensive neighbor.",
              ),
          },
          {
            label: "2 · Backup/Restore",
            html: true,
            text:
              rpPill("Tier 1 · Lowest cost · Hours RTO", "warn") +
              rpFlow("Primary dies", "Provision servers + restore TB backup (4–24h)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>printed blueprints and canned food in a storage unit</b> — super cheap to rent every month, but if your house floods, it takes hours to unpack and rebuild before you can move in!",
              ) +
              rpCard(
                "what",
                "How Backup & Restore works",
                "No compute servers run in the backup region during normal days. You only ship snapshots and <b>WAL (Write-Ahead Log)</b> files to cross-region object storage. When disaster hits, automated <b>IaC (Infrastructure as Code)</b> templates spin up fresh servers, pull the backup, restore the database, and update <b>DNS (Domain Name System)</b>. Illustrative targets: <b>RPO 15 min–24 hours</b>, <b>RTO 2–24 hours</b>.",
              ) +
              rpCard(
                "good",
                "Best fit",
                "Internal dashboards, batch analytics pipelines, dev/staging environments, and low-priority wikis where a half-day outage is annoying but not fatal.",
              ),
          },
          {
            label: "3 · Pilot Light",
            html: true,
            text:
              rpPill("Tier 2 · DB live, compute off", "info") +
              rpFlow("Continuous DB replica running", "Outage → Boot app servers (10–30 min)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "The <b>tiny pilot flame inside a gas water heater</b> — the big burners stay off to save money, so you only pay for a tiny flame (the live database), and when cold water hits, the full burner roars to life in minutes!",
              ) +
              rpCard(
                "what",
                "How Pilot Light works",
                "The core data layer (your <b>DB (database)</b> replica) runs continuously in the secondary region, receiving live asynchronous replication so your data is already warm and ready. Stateless app servers remain <b>turned off</b> (or scaled to zero). On failover, you promote the database replica, boot app containers from pre-baked images, and switch <b>DNS (Domain Name System)</b>. Illustrative targets: <b>RPO minutes</b>, <b>RTO 10–30 minutes</b>.",
              ) +
              rpCard(
                "good",
                "Sweet spot",
                "Avoids the multi-hour pain of restoring <b>TB (terabytes)</b> of database backups while keeping compute bills near zero during normal operation.",
              ),
          },
          {
            label: "4 · Warm Standby",
            html: true,
            text:
              rpPill("Tier 3 · Scaled-down live copy", "ok") +
              rpFlow("Mini replica stack running (10–25%)", "Outage → Scale up + flip DNS (1–10 min)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>backup restaurant branch already open with 2 chefs on duty</b> — if the flagship branch loses power, you immediately send guests over and call in the extra chefs to ramp up to full capacity in minutes!",
              ) +
              rpCard(
                "what",
                "How Warm Standby works",
                "A complete, working — but <b>scaled-down</b> — copy of your entire stack (database replica, app servers, caches, load balancers) runs 24/7 in the secondary region. You can even send synthetic health checks or internal traffic to prove it works every minute. On disaster, you promote the database, auto-scale compute to 100%, and cut over <b>DNS (Domain Name System)</b>. Illustrative targets: <b>RPO seconds–minutes</b>, <b>RTO 1–10 minutes</b>.",
              ) +
              rpCard(
                "why",
                "Why mid-to-large apps love this",
                "Balances strong business continuity with ~25–40% standby cost — far cheaper than running a full duplicate fleet.",
              ),
          },
          {
            label: "5 · Multi-Site",
            html: true,
            text:
              rpPill("Tier 4 · Active-Active · Near-zero", "ok") +
              rpFlow("Region A + Region B both serve live traffic", "Region A dies → Region B absorbs in seconds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two twin bridges across the same river</b> both carrying cars every day — if one bridge closes for repairs, traffic signs route every car onto the second bridge immediately with zero setup delay!",
              ) +
              rpCard(
                "what",
                "How Multi-Site Active-Active works",
                "Both regions run at full production scale and serve live users simultaneously behind global <b>DNS (Domain Name System)</b> or Anycast routing. Data replicates continuously (synchronous quorum for zero <b>RPO (Recovery Point Objective)</b> at ~80–120 <b>ms (milliseconds)</b> write latency, or async multi-primary with conflict resolution). Illustrative targets: <b>RPO 0–seconds</b>, <b>RTO seconds–under 1 minute</b>.",
              ) +
              rpCard(
                "bad",
                "Hidden trap",
                "Costs 2x+ infrastructure and requires extra headroom in each region (running below 50% capacity) so one surviving region does not melt when it absorbs 100% of global traffic!",
              ),
          },
          {
            label: "6 · Ransomware",
            html: true,
            text:
              rpPill("Defend against malicious deletion", "bad") +
              rpFlow("Attacker steals admin keys", "WORM vault blocks delete & encryption", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking your spare house title inside a <b>bank safety deposit box with a time-delay lock</b> — even if a burglar steals your wallet and phone at home, they cannot walk into the bank and shred the deed!",
              ) +
              rpCard(
                "what",
                "Immutable WORM (Write Once, Read Many) & air-gapped vaults",
                "Modern ransomware targets your <b>backups first</b> using stolen admin credentials. Normal cross-region replication does <i>not</i> save you because encrypted files replicate too! Defend with <b>WORM (Write Once, Read Many)</b> object lock (compliance mode prevents anyone — even root — from deleting or overwriting backups for 30–90 days) stored in a <b>separate air-gapped cloud account</b> with independent credentials.",
              ) +
              rpCard(
                "bad",
                "Fatal mistake",
                "Putting production servers and backups under the exact same admin role — one compromised credential wipes both in seconds.",
              ),
          },
          {
            label: "7 · Restore Test",
            html: true,
            text:
              rpPill("Untested backup = no backup", "warn") +
              rpFlow("Scheduled Game Day drill", "Restore into sandbox → Verify real RTO & RPO", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>school fire drill</b> — nobody waits for a real fire to discover that the emergency exit door is rusted shut and nobody knows where the extinguisher is!",
              ) +
              rpCard(
                "what",
                "Automated restore tests & Game Days",
                "Backups silently rot: corrupted snapshots, missing encryption keys, expired <b>WAL (Write-Ahead Log)</b> chains, or schema mismatches only surface during a real restore. Mature teams run <b>automated weekly restore jobs</b> into an isolated sandbox (checking row counts and checksums) plus quarterly <b>Game Days</b> that measure true end-to-end <b>RTO (Recovery Time Objective)</b> under realistic load.",
              ) +
              rpCard(
                "good",
                "Golden rule",
                "A backup is not a backup until you have successfully restored it and verified application queries against it.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing & hardening a DR tier",
        subtitle: "How to step up the 4-tier ladder and harden against ransomware and rot",
        chain: [
          "Set RPO & RTO SLA",
          "Pick 1 of 4 DR Tiers",
          "Lock WORM Vault",
          "Run Game Day Drill",
          "Measure True RTO",
        ],
        items: [
          {
            badge: "Tiers 1–2",
            label: "Backup/Restore & Pilot Light",
            detail: "Best when cost matters most: ship snapshots/WAL (Backup/Restore) or keep a live DB replica with app servers off (Pilot Light).",
            tone: "info",
          },
          {
            badge: "Tiers 3–4",
            label: "Warm Standby & Multi-Site Active",
            detail: "Best when minutes or seconds of downtime hurt: keep a scaled-down stack warm or run both regions active-active.",
            tone: "ok",
          },
          {
            badge: "Security",
            label: "WORM (Write Once, Read Many) vault",
            detail: "Isolate immutable backups in a separate cloud account so ransomware cannot encrypt or delete your recovery point.",
            tone: "bad",
          },
          {
            badge: "Verify",
            label: "Automated restores & Game Days",
            detail: "Prove your real RTO (Recovery Time Objective) and RPO (Recovery Point Objective) before a real regional outage hits.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to compare all 4 DR tiers, see how WORM vaults stop ransomware, and learn why untested backups fail."],
      learned: 3,
    }),

    base({
      short: "Tier Matrix",
      tag: "TECHNIQUE",
      title: "Side-by-side DR Tier Matrix: RPO, RTO, cost, and failover mechanics",
      scene: {
        kind: "dr-drills",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "DR tier matrix comparison",
        moments: [
          {
            label: "1/4 · Backup/Restore",
            html: true,
            text:
              rpPill("RPO: Hours · RTO: Hours · Cost: $", "warn") +
              rpFlow("0% standby compute", "Cold restore from object storage + IaC", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Storing flat-pack furniture in a warehouse</b> — almost free to store every month, but you need hours with a wrench before anyone can sit down!",
              ) +
              rpCard(
                "what",
                "Matrix profile: Backup & Restore",
                "<b>RPO (Recovery Point Objective):</b> 15 minutes to 24 hours (snapshot + <b>WAL (Write-Ahead Log)</b> interval).<br/><b>RTO (Recovery Time Objective):</b> 2 to 24 hours (provisioning + copying <b>TB (terabytes)</b> of data).<br/><b>Monthly cost:</b> Lowest (~5–10% of primary bill — storage only).<br/><b>Failover trigger:</b> Run <b>IaC (Infrastructure as Code)</b> scripts, restore database, re-point <b>DNS (Domain Name System)</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Cloud regions can hit capacity limits during a major regional outage — spinning up 200 fresh servers from zero during a panic can stall!",
              ),
          },
          {
            label: "2/4 · Pilot Light",
            html: true,
            text:
              rpPill("RPO: Minutes · RTO: 10–30m · Cost: $$", "info") +
              rpFlow("DB replica hot · App servers cold", "Promote DB + boot pre-baked app fleet", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pre-chopping all ingredients in the fridge</b> while keeping the stove off — dinner takes 15 minutes instead of 3 hours, and you don't burn gas all day!",
              ) +
              rpCard(
                "what",
                "Matrix profile: Pilot Light",
                "<b>RPO (Recovery Point Objective):</b> Seconds to minutes (live async database replication).<br/><b>RTO (Recovery Time Objective):</b> 10 to 30 minutes (booting stateless app servers + warming caches).<br/><b>Monthly cost:</b> Low-to-moderate (~15–25% of primary — database replica only).<br/><b>Failover trigger:</b> Promote read replica to primary, scale app cluster from 0 to N, flip <b>DNS (Domain Name System)</b>.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Eliminates the slowest step in recovery (copying multi-<b>TB (terabytes)</b> databases) at a fraction of Warm Standby cost.",
              ),
          },
          {
            label: "3/4 · Warm Standby",
            html: true,
            text:
              rpPill("RPO: Sec–Min · RTO: 1–10m · Cost: $$$", "ok") +
              rpFlow("Mini full stack live (10–25%)", "Promote DB + scale up + flip DNS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>second checkout lane open with one cashier</b> — when the main lane jams, shoppers switch immediately while extra cashiers jog over!",
              ) +
              rpCard(
                "what",
                "Matrix profile: Warm Standby",
                "<b>RPO (Recovery Point Objective):</b> Seconds to a few minutes.<br/><b>RTO (Recovery Time Objective):</b> 1 to 10 minutes (minimal stack already serves traffic immediately while auto-scaling).<br/><b>Monthly cost:</b> Moderate (~30–50% of primary — smaller compute + live database).<br/><b>Failover trigger:</b> Promote database, shift <b>DNS (Domain Name System)</b> weight to 100%, auto-scale compute fleet.",
              ) +
              rpCard(
                "good",
                "Operational bonus",
                "Because the standby stack is always running, continuous synthetic probes verify deployments and configuration drift every minute.",
              ),
          },
          {
            label: "4/4 · Multi-Site Active",
            html: true,
            text:
              rpPill("RPO: 0–Sec · RTO: Sec · Cost: $$$$", "ok") +
              rpFlow("Both regions 100% live", "Health check drops dead region in < 30s", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two twin power grids feeding a hospital at the same time</b> — if one grid drops, the other carries the full load seamlessly without even flickering the lights!",
              ) +
              rpCard(
                "what",
                "Matrix profile: Multi-Site Active-Active",
                "<b>RPO (Recovery Point Objective):</b> 0 seconds (synchronous quorum, ~80–120 <b>ms (milliseconds)</b> write latency) or < 5 seconds (async multi-primary).<br/><b>RTO (Recovery Time Objective):</b> Seconds (automated global load balancer / <b>DNS (Domain Name System)</b> health-check drain).<br/><b>Monthly cost:</b> Highest (2x+ full production footprint + cross-region egress).<br/><b>Failover trigger:</b> Automatic traffic shift; zero manual server startup.",
              ) +
              rpCard(
                "bad",
                "Complexity cost",
                "Must handle split-brain prevention, conflict resolution for concurrent cross-region writes, and 2x over-provisioning headroom.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Comparing all 4 DR tiers on one grid",
        subtitle: "Trade monthly standby spend against RPO, RTO, and operational complexity",
        chain: [
          "Backup/Restore (Hours · $)",
          "Pilot Light (15m · $$)",
          "Warm Standby (5m · $$$)",
          "Multi-Site (Seconds · $$$$)",
        ],
        items: [
          {
            badge: "Tier 1",
            label: "Backup/Restore — cheapest, slowest",
            detail: "Storage-only standby (~5–10% cost), hours of RPO/RTO. Great for non-critical internal tools.",
            tone: "warn",
          },
          {
            badge: "Tier 2",
            label: "Pilot Light — live DB, cold apps",
            detail: "Replicates data continuously so multi-TB restores vanish; boots app servers on demand in 10–30 minutes.",
            tone: "info",
          },
          {
            badge: "Tier 3",
            label: "Warm Standby — live mini stack",
            detail: "Always-on scaled-down replica stack absorbs traffic in 1–10 minutes while scaling up.",
            tone: "ok",
          },
          {
            badge: "Tier 4",
            label: "Multi-Site Active — zero-downtime gold",
            detail: "Both regions serve live users; surviving region absorbs 100% traffic in seconds at 2x+ cost.",
            tone: "ok",
          },
        ],
      },
      text: ["Compare all 4 DR tiers side by side across RPO, RTO, monthly cost, and exact failover mechanics."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right DR tier for 4 real-world systems",
      scene: {
        kind: "dr-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick a DR tier by workload",
        moments: [
          {
            label: "Internal Wiki",
            html: true,
            text:
              rpPill("Winner: Backup & Restore", "info") +
              rpFlow("RPO: 1–24h · RTO: 4–8h", "Lowest cost (~5% standby) + WORM snapshots", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a <b>weekly photocopied binder of office manuals</b> in a safe — if the wiki goes down for an afternoon, engineers can wait a few hours while the <b>IT (Information Technology)</b> team restores it without paying for a second live data center!",
              ) +
              rpCard(
                "what",
                "Why Backup & Restore wins",
                "An internal company wiki has zero direct revenue loss during a 4-hour outage and low write volume. Nightly snapshots plus hourly <b>WAL (Write-Ahead Log)</b> backups to an offsite <b>WORM (Write Once, Read Many)</b> bucket meet the <b>SLA (Service Level Agreement)</b> for pennies per month.",
              ) +
              rpCard(
                "bad",
                "Why Multi-Site fails here",
                "Spending 2x infrastructure budget on active-active regions for an internal wiki wastes engineering time and cloud spend better spent on customer-facing systems.",
              ),
          },
          {
            label: "E-Commerce Store",
            html: true,
            text:
              rpPill("Winner: Warm Standby (or Pilot Light)", "ok") +
              rpFlow("RPO: < 1 min · RTO: 5 min", "Mini stack live → Scale up on failover", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>popular online store keeping a smaller backup warehouse already staffed</b> — if the main warehouse loses power on Black Friday, orders reroute in 5 minutes instead of losing the whole day's sales!",
              ) +
              rpCard(
                "what",
                "Why Warm Standby wins",
                "Every minute of checkout downtime directly costs sales, yet paying 2x for full global active-active is often unnecessary for a regional storefront. A <b>Warm Standby</b> with continuous database replication + <b>PITR (Point-In-Time Recovery)</b> delivers sub-minute <b>RPO (Recovery Point Objective)</b> and ~5-minute <b>RTO (Recovery Time Objective)</b> at ~35% standby cost.",
              ) +
              rpCard(
                "good",
                "Smart hybrid upgrade",
                "Keep the storefront on <b>Warm Standby</b> most of the year, and pre-scale it closer to full capacity during peak holiday sales.",
              ),
          },
          {
            label: "Global Payments",
            html: true,
            text:
              rpPill("Winner: Multi-Site Active-Active", "ok") +
              rpFlow("RPO: 0 sec · RTO: < 30 sec", "Synchronous quorum (~100 ms) + live twin", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Visa or a global card network running twin clearinghouses on two continents</b> — losing even 5 seconds of settled transactions or going offline for 10 minutes is completely unacceptable!",
              ) +
              rpCard(
                "what",
                "Why Multi-Site Active-Active wins",
                "Financial ledgers cannot tolerate lost committed transactions (<b>RPO = 0</b>) or multi-minute global checkout blackouts (<b>RTO < 30 seconds</b>). Run active-active regions with synchronous cross-region consensus (accepting ~80–120 <b>ms (milliseconds)</b> write latency) and automated <b>DNS (Domain Name System)</b> / Anycast health-check failover.",
              ) +
              rpCard(
                "why",
                "Still keep PITR + WORM",
                "Active-active protects against regional fires, <i>not</i> buggy deploys or ransomware — always layer <b>PITR (Point-In-Time Recovery)</b> and <b>WORM (Write Once, Read Many)</b> backups underneath!",
              ),
          },
          {
            label: "Medical Records",
            html: true,
            text:
              rpPill("Winner: Warm Standby + Air-Gapped WORM", "warn") +
              rpFlow("RPO: < 1 min · RTO: 5–15 min", "PITR + immutable WORM against ransomware", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hospital pharmacy with both a backup power generator AND a locked vault of paper prescriptions</b> — doctors need patient charts back in minutes, and ransomware gangs specifically target hospitals!",
              ) +
              rpCard(
                "what",
                "Why Warm Standby + WORM (Write Once, Read Many) wins",
                "Hospitals face strict legal retention rules and are the number-one target for ransomware. Pair <b>Warm Standby</b> (fast ~5–15 minute <b>RTO (Recovery Time Objective)</b> and continuous <b>WAL (Write-Ahead Log)</b> shipping for near-zero <b>RPO (Recovery Point Objective)</b>) with <b>air-gapped WORM (Write Once, Read Many)</b> backups in a separate account and monthly verified restore drills.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Calling out <b>ransomware + immutable WORM vaults</b> for healthcare workloads immediately signals production-grade security thinking.",
              ),
          },
        ],
      },
      text: ["Click each real-world system to match its business risk and budget to the right DR tier."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Disaster Recovery, RPO & RTO in an interview",
      scene: {
        kind: "dr-interview",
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
              rpFlow("RPO (Data Loss) + RTO (Downtime)", "Pick 1 of 4 DR Tiers + WORM + Game Days", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Three questions every emergency planner answers in one breath</b>: how much data can we lose (<b>RPO</b>), how fast must we reopen (<b>RTO</b>), and have we actually practiced the fire drill (<b>Game Day</b>)?",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I start every <b>DR (Disaster Recovery)</b> design by getting two numbers from the business: <b>RPO (Recovery Point Objective)</b> — how much data we can afford to lose looking backward — and <b>RTO (Recovery Time Objective)</b> — how long we can stay down looking forward. Then I map those targets to the cheapest tier on the 4-tier ladder (Backup & Restore, Pilot Light, Warm Standby, or Multi-Site Active-Active), add <b>PITR (Point-In-Time Recovery)</b> via <b>WAL (Write-Ahead Log)</b> archiving, lock backups in an air-gapped <b>WORM (Write Once, Read Many)</b> vault against ransomware, and prove our numbers with regular restore drills.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Links business SLAs directly to architecture cost, security, and operational verification in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · RPO vs RTO",
            html: true,
            text:
              rpPill("Core distinction · Backward vs Forward", "info") +
              rpFlow("RPO = Left of crash (data)", "RTO = Right of crash (time)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Rewinding a movie vs rebooting the TV</b>: RPO is how many minutes of the movie you have to rewatch from your last bookmark; RTO is how many minutes it takes to plug in the spare TV and press Play!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>RPO (Recovery Point Objective)</b> looks backward from the outage to the last durable backup or replica — it sets our replication and <b>WAL (Write-Ahead Log)</b> frequency. <b>RTO (Recovery Time Objective)</b> looks forward from the outage until users are served again — it includes detection, human decision time, restoring <b>TB (terabytes)</b> of data, and <b>DNS (Domain Name System)</b> cutover. They are independent: you can have 0-second RPO with a 4-hour RTO if restoring takes hours.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Immediately checks whether you confuse data-loss tolerance with downtime tolerance or forget detection and DNS cutover time.",
              ),
          },
          {
            label: "Q2 · Backup Untested",
            html: true,
            text:
              rpPill("Classic failure mode", "bad") +
              rpFlow("Green backup job ≠ working restore", "Automate weekly sandbox restores", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying a <b>spare tire and never checking its air pressure for 5 years</b> — the day you get a flat on the highway, you pull out a completely flat spare!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“An untested backup is a rumor, not a recovery plan. Silent corruption, missing decryption keys, broken <b>WAL (Write-Ahead Log)</b> chains, or unexpectedly slow multi-<b>TB (terabytes)</b> restore speeds only appear when you actually restore. I automate weekly restores into an isolated sandbox, run checksum and query validations, and alert if the measured restore duration exceeds our <b>RTO (Recovery Time Objective)</b> budget.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Assuming a green “Backup Succeeded” email guarantees a fast, clean database restore.",
              ),
          },
          {
            label: "Q3 · Ransomware",
            html: true,
            text:
              rpPill("Security + DR overlap", "bad") +
              rpFlow("Compromised admin key", "Air-gapped WORM vault survives intact", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing your backups in <b>permanent ink inside a locked glass case in another building</b> — even if an intruder breaks into your office and shreds every binder, they cannot erase the glass case!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Live replication does not protect against ransomware because encrypted data replicates to standby regions in <b>ms (milliseconds)</b>, and attackers use stolen admin credentials to delete standard backups first. I defend with the <b>3-2-1-1 rule</b>: store backups in a separate air-gapped cloud account with <b>WORM (Write Once, Read Many)</b> compliance lock so nobody — not even root — can delete or overwrite snapshots before their retention timer expires, plus <b>PITR (Point-In-Time Recovery)</b> to rewind before the breach.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you understand the difference between availability failures (hardware/region) and integrity attacks (ransomware or bad <b>SQL (Structured Query Language)</b>).",
              ),
          },
          {
            label: "Q4 · Game Day",
            html: true,
            text:
              rpPill("Operational maturity", "ok") +
              rpFlow("Simulated region kill", "Runbook + team + real RTO clock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Pilots practicing engine-out landings in a flight simulator</b> every few months so that if an engine really fails at 30,000 feet, every hand movement is calm muscle memory!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“A <b>Game Day</b> is a scheduled, controlled disaster drill where we intentionally simulate a region outage — failing traffic over to our secondary region, timing every step from alert to <b>DNS (Domain Name System)</b> cutover, and later failing back cleanly. It exposes hidden dependencies like hardcoded primary endpoints, missing secrets, or unscaled secondary quotas — turning a stressful 3 AM scramble into a boring, repeatable runbook.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Mentioning failback (returning to the primary region after it recovers) and hidden hardcoded dependencies shows real senior production experience.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second DR pitch and all 4 interview follow-up questions on RPO vs RTO, untested backups, ransomware, and Game Days."],
      learned: 5,
    }),
  ],
};
