import type { InfographicSpec } from "@/components/infographic/types";
import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Horizontal vs Vertical Scaling — Fundamentals System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Scale Up vs Out · Scale Up (Vertical) vs Scale Out (Horizontal) side by side
 *   2 Scale Up        · Small Box → Upgrade RAM/CPU → Hardware Ceiling → Single Failure (SPOF)
 *   3 Scale Out       · Add Copies → Load Balancer → Stateless Rule → One Box Dies → Auto Grow
 *   4 Capacity Plan   · Interactive 5K RPS + N+1 + 20× Budget planner (4× Medium 10× vs 3× Large 18×)
 *   5 Choose          · Early DB, Flash Sale, Nightly Job, and Global API
 *   6 Interview       · Interactive 3-branch whiteboard + 5 synced tabs + copyable 30s pitch
 *
 * All numbers are illustrative, in relative units (1x = one Small machine).
 */

/** A small drawing for one side of the infographic: a row of labelled boxes joined by arrows. */
const pic = (label: string, fill: string, words: string[]) =>
  `<svg viewBox="0 0 440 70" aria-label="${label}">${words
    .map(
      (w, i) =>
        `<rect x="${i * 115 + 4}" y="14" width="86" height="40" rx="9" fill="${fill}" stroke="#2a2622" stroke-width="1.5"/>` +
        `<text x="${i * 115 + 47}" y="39" text-anchor="middle" font-size="14" font-weight="700">${w}</text>` +
        (i < words.length - 1 ? `<path d="M${i * 115 + 93} 34h20m-7-6l7 6l-7 6" fill="none" stroke="#2a2622" stroke-width="2"/>` : ""),
    )
    .join("")}</svg>`;

type Chips = [label: string, tip: string][];
const lists = (
  tint: "blue" | "pink",
  name: string,
  title: string,
  lead: string,
  does: { words: string[]; chips: Chips },
  well: { words: string[]; chips: Chips },
): InfographicSpec["panels"][number] => ({
  kind: "split",
  tint,
  kicker: `${name} IN TWO LISTS`,
  title,
  lead,
  sides: [
    {
      label: "FUNCTIONAL",
      title: `What ${name} does`,
      sub: "The jobs it takes on.",
      tint: "blue",
      svg: pic(does.words.join(", "), "#cfe0f5", does.words),
      chips: does.chips.map(([label, tip]) => ({ label, tip })),
    },
    {
      label: "NON-FUNCTIONAL",
      title: "How well it does it",
      sub: "The quality you get, and what it costs.",
      tint: "pink",
      svg: pic(well.words.join(", "), "#f5d3e1", well.words),
      chips: well.chips.map(([label, tip]) => ({ label, tip })),
    },
  ],
});

export const SCALING_INFOGRAPHIC: InfographicSpec = {
  domain: "system-design",
  slug: "horizontal-vs-vertical-scaling",
  title: "Horizontal vs Vertical Scaling",
  panels: [
    lists(
      "blue",
      "SCALE UP",
      "Scale up: a bigger machine",
      "Swapping the shop's Small machine for a Large one. Tap any chip.",
      {
        words: ["more CPU", "more RAM", "same code"],
        chips: [
          ["Adds power to one machine", "More CPU and memory in the same box."],
          ["Keeps the design", "No balancer and no code change."],
          ["Needs a restart", "Resizing a machine usually means a short outage."],
        ],
      },
      {
        words: ["simple", "limited"],
        chips: [
          ["Easy first move", "Nothing else in the system changes."],
          ["Hard ceiling", "The biggest machine is the end of the road."],
          ["Price rises faster", "Large gives 4x the room for 6x the price."],
          ["One failure", "One machine is a single point of failure."],
        ],
      },
    ),
    lists(
      "pink",
      "SCALE OUT",
      "Scale out: more machines",
      "Six Small machines share the load. Tap any chip.",
      {
        words: ["add", "balance", "share"],
        chips: [
          ["Adds machines", "Same size, as many as the traffic needs."],
          ["Spreads the traffic", "A load balancer sends each request to a healthy machine."],
          ["Keeps a spare", "N+1: one more than the peak needs."],
        ],
      },
      {
        words: ["grows", "survives"],
        chips: [
          ["No ceiling", "Add more machines until the database gives out."],
          ["Survives a crash", "Lose one machine, keep serving."],
          ["Needs a balancer", "One more part to run, and it needs a spare too."],
          ["Needs stateless servers", "Keep user data out of one machine's memory."],
        ],
      },
    ),
    {
      kind: "when",
      tint: "pink",
      kicker: "WHEN TO USE, WHEN NOT",
      title: "Which one, where?",
      columns: [
        {
          title: "Use it",
          tint: "blue",
          items: [
            { place: "A small new product", pick: "Scale up", why: "Simplest. Nothing else changes yet." },
            { place: "The main database", pick: "Scale up first", why: "Many machines holding one dataset is hard." },
            { place: "Web and app servers", pick: "Scale out", why: "Add machines behind a balancer." },
            { place: "A site that must stay up", pick: "Scale out", why: "One crash must not mean an outage." },
          ],
        },
        {
          title: "Do not, or not enough",
          tint: "pink",
          items: [
            { place: "Traffic keeps growing", pick: "Not only scale up", why: "You will hit the biggest machine." },
            { place: "Servers keep user data", pick: "Not out yet", why: "Make them stateless first." },
            { place: "Two machines, one balancer", pick: "Not enough", why: "The balancer is still one box." },
            { place: "A crash at peak", pick: "Plan a spare", why: "Without N+1 a crash leaves too little room." },
          ],
        },
      ],
    },
  ],
};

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

export const scalingLesson: Lesson = {
  slug: "horizontal-vs-vertical-scaling",
  title: "Horizontal vs Vertical Scaling",
  subtitle:
    "Bigger machine or more machines? Master Vertical Scaling (Scale Up), Horizontal Scaling (Scale Out), and N+1 capacity planning that survives a crash.",
  level: "Beginner",
  minutes: 15,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Compare Vertical Scaling (Scale Up) vs Horizontal Scaling (Scale Out) at a glance",
    "Spot the 3 limits of Scaling Up: hardware ceiling, rising cost curve, and SPOF (Single Point Of Failure)",
    "Design a Scaling Out fleet with a LB (Load Balancer), stateless app servers, and shared DB (Database)",
    "Calculate N+1 crash-safe capacity (5,000 RPS target: 4× Medium at 10x cost vs 3× Large at 18x)",
    "Pick the right scaling strategy for early databases, flash sales, nightly jobs, and global APIs",
    "Deliver a crisp, structured 30-second scaling answer in system design interviews",
  ],
  steps: [
    base({
      short: "Scale Up vs Out",
      tag: "PROBLEM",
      title: "Bigger machine or more machines?",
      scene: {
        kind: "scaling-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scale Up vs Scale Out",
        moments: [
          {
            label: "1 · Scale Up",
            html: true,
            text:
              rpPill("Vertical scaling · 1 bigger box", "info") +
              rpFlow("1 Small server overloaded", "Upgrade CPU + RAM on same box", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Swapping a <b>small delivery hatchback for a huge freight truck</b>: you still have one driver and one vehicle, so nothing about your routes changes — you just carry way more boxes per trip!",
              ) +
              rpCard(
                "what",
                "What Scale Up (Vertical Scaling) means",
                "<b>Vertical Scaling (Scale Up)</b> adds more <b>CPU (Central Processing Unit)</b> cores, more <b>RAM (Random Access Memory)</b>, or faster storage to a single existing server. You keep the exact same code and need zero extra networking components.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Eventually you hit the biggest machine on the market, top-end hardware costs more per <b>RPS (Requests Per Second)</b>, and one machine is always a <b>SPOF (Single Point Of Failure)</b>.",
              ),
          },
          {
            label: "2 · Scale Out",
            html: true,
            text:
              rpPill("Horizontal scaling · Many boxes", "ok") +
              rpFlow("Growing user traffic", "LB splits RPS across a fleet", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Running a <b>fleet of five regular delivery vans</b> instead of one giant truck: if one van breaks down on the highway, the other four keep delivering packages on time!",
              ) +
              rpCard(
                "what",
                "What Scale Out (Horizontal Scaling) means",
                "<b>Horizontal Scaling (Scale Out)</b> adds more identical servers behind a <b>LB (Load Balancer)</b> that distributes incoming <b>RPS (Requests Per Second)</b> evenly. Capacity and cost grow in a straight line, and losing one box does not take your app offline.",
              ) +
              rpCard(
                "why",
                "Why real teams love it",
                "Once your app servers are <b>stateless</b> (keeping user data in a shared <b>DB (Database)</b> or cache), you can add or remove machines on demand with zero downtime.",
              ),
          },
        ],
      },
      text: ["Click each strategy to compare upgrading one machine (Scale Up) vs adding more machines behind a Load Balancer (Scale Out)."],
      learned: 1,
    }),

    base({
      short: "Scale Up",
      tag: "TECHNIQUE",
      title: "Scale up: upgrade one machine until it hits its limits",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Vertical Scaling (Scale Up) lifecycle",
        subtitle: "How one server grows from a calm Small box to a maxed-out Large box — and where vertical scaling stops.",
        chain: ["Start on Small box", "Upgrade CPU & RAM", "Hit hardware ceiling", "Single failure (SPOF)"],
        items: [
          {
            badge: "Step 1",
            label: "Start on a Small box",
            detail: "One Small server (1,000 RPS capacity, 1x relative cost) easily serves an illustrative 500 RPS at 50% CPU load.",
            tone: "ok",
          },
          {
            badge: "Step 2",
            label: "Upgrade CPU (Central Processing Unit) & RAM (Random Access Memory)",
            detail: "Swap to Medium (2x capacity for 2.5x cost) or Large (4x capacity for 6x cost) with zero code changes, though resizing requires a brief restart.",
            tone: "info",
          },
          {
            badge: "Step 3",
            label: "Hit the hardware ceiling",
            detail: "Once traffic passes 4,000 RPS (for example 7,200 RPS), even the biggest box hits 100% CPU and drops requests.",
            tone: "warn",
          },
          {
            badge: "Step 4",
            label: "Single Point Of Failure (SPOF)",
            detail: "If that one server crashes or reboots for maintenance, 100% of users see an outage.",
            tone: "bad",
          },
        ],
      },
      scene: {
        kind: "scaling-up",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scaling Up one server",
        moments: [
          {
            label: "1 · Small Box",
            html: true,
            text:
              rpPill("Calm baseline · 50% load", "ok") +
              rpFlow("500 RPS arriving", "1× Small (1,000 RPS cap) · OK", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>cozy neighborhood coffee shop with one barista</b> on a quiet Tuesday morning: orders come in steadily, everyone gets served fast, and there is zero reason to rent a second building yet!",
              ) +
              rpCard(
                "what",
                "Why every startup begins here",
                "In this illustrative example, one <b>Small</b> server handles <b>1,000 RPS (Requests Per Second)</b> for <b>1x</b> relative cost. At 500 RPS, <b>CPU (Central Processing Unit)</b> sits at 50%, latency is ~120 ms, and architecture stays dead simple.",
              ) +
              rpCard(
                "good",
                "Big win",
                "No <b>LB (Load Balancer)</b>, no distributed deployment scripts, and the lowest possible monthly bill while you validate your product.",
              ),
          },
          {
            label: "2 · Upgrade RAM/CPU",
            html: true,
            text:
              rpPill("Rising cost per 1K RPS", "info") +
              rpFlow("3,600 RPS traffic", "Upgrade to Large (4K cap · 6x cost)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying a <b>luxury sports engine</b> for double the horsepower — you get the speed without changing the car frame, but top-tier parts cost way more per horsepower than standard ones!",
              ) +
              rpCard(
                "what",
                "Bigger box, steeper price curve",
                "Upgrading <b>CPU (Central Processing Unit)</b> and <b>RAM (Random Access Memory)</b> fixes overload with zero code edits. Watch the illustrative cost curve: <b>Medium</b> gives <b>2x</b> capacity (2,000 RPS) for <b>2.5x</b> cost, and <b>Large</b> gives <b>4x</b> capacity (4,000 RPS) for <b>6x</b> cost — so cost per 1,000 RPS climbs from <code>1x → 1.25x → 1.5x</code>.",
              ) +
              rpCard(
                "bad",
                "Hidden catch",
                "Resizing a single virtual machine usually requires a brief <b>restart</b>, causing a short dip in availability.",
              ),
          },
          {
            label: "3 · Hardware Ceiling",
            html: true,
            text:
              rpPill("Hard physical limit", "warn") +
              rpFlow("7,200 RPS surge", "Large maxes at 4,000 · 3,200 dropped", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to fit <b>500 passengers into one bus</b> — even the biggest double-decker bus ever built runs out of seats and leaves people stranded at the curb!",
              ) +
              rpCard(
                "what",
                "Every machine hits a wall",
                "At an illustrative <b>7,200 RPS (Requests Per Second)</b>, even the largest machine (<b>4,000 RPS</b> cap) pins at 100% <b>CPU (Central Processing Unit)</b> and drops 3,200 requests every second. There is simply no bigger box left to rent.",
              ) +
              rpCard(
                "why",
                "Interview takeaway",
                "Name the <b>hard hardware ceiling</b> as the #1 reason high-traffic web tiers cannot rely on vertical scaling alone.",
              ),
          },
          {
            label: "4 · Single Failure",
            html: true,
            text:
              rpPill("SPOF · 100% Outage", "bad") +
              rpFlow("1 server crashes", "0 / 1 healthy · Entire app down", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having <b>only one bridge into an island town</b> — it does not matter how wide you pave it; if that one bridge closes for repairs, zero cars can cross!",
              ) +
              rpCard(
                "what",
                "What a SPOF (Single Point Of Failure) means",
                "A single upgraded server is still a <b>SPOF (Single Point Of Failure)</b>. One bad memory stick, kernel crash, or routine reboot takes <b>100%</b> of your users offline until the box comes back.",
              ) +
              rpCard(
                "why",
                "How to fix it",
                "To survive hardware failures and grow past one machine, you must move to <b>Horizontal Scaling (Scale Out)</b> — next step!",
              ),
          },
        ],
      },
      text: ["Walk through all 4 moments of vertical scaling to see why it is the easiest first move — and exactly where it breaks down."],
      learned: 2,
    }),

    base({
      short: "Scale Out",
      tag: "TECHNIQUE",
      title: "Scale out: add more machines behind a load balancer",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Horizontal Scaling (Scale Out) architecture",
        subtitle: "How traffic flows through a Load Balancer to stateless app copies backed by shared storage — surviving crashes and spikes.",
        chain: ["Add server copies", "Add Load Balancer", "Keep apps stateless", "Survive 1 crash", "Auto-scale fleet"],
        items: [
          {
            badge: "Step 1",
            label: "Add identical copies",
            detail: "Run 3 Small servers instead of 1 giant box: capacity (3,000 RPS) and cost (3x) grow in a straight line.",
            tone: "ok",
          },
          {
            badge: "Step 2",
            label: "Put a LB (Load Balancer) in front",
            detail: "Users call one public address; the LB distributes requests evenly and runs as a redundant pair so it is not a SPOF.",
            tone: "info",
          },
          {
            badge: "Step 3",
            label: "Keep app servers stateless",
            detail: "Store user sessions and uploads in a shared DB (Database) or Redis cache so any app server can answer any request.",
            tone: "warn",
          },
          {
            badge: "Step 4",
            label: "Survive crashes & auto-grow",
            detail: "Health checks remove a crashed server automatically while N+1 spares carry traffic, and auto-scaling adds nodes for spikes.",
            tone: "ok",
          },
        ],
      },
      scene: {
        kind: "scaling-out",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Scaling Out a fleet",
        moments: [
          {
            label: "1 · Add Copies",
            html: true,
            text:
              rpPill("Linear capacity & cost", "ok") +
              rpFlow("3 × Small servers", "3,000 RPS capacity for 3x cost", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Opening <b>three checkout lanes at a grocery store</b> instead of training one superhuman cashier: three normal cashiers cost 3x and scan 3x the groceries smoothly!",
              ) +
              rpCard(
                "what",
                "Straight-line growth",
                "With <b>Horizontal Scaling (Scale Out)</b>, you clone the exact same commodity machine. In our illustrative units, <b>3 Small boxes</b> give <code>3 × 1,000 = 3,000 RPS (Requests Per Second)</code> for <b>3x</b> cost — avoiding the steep luxury pricing of giant servers.",
              ) +
              rpCard(
                "good",
                "No app-tier ceiling",
                "Need 10,000 RPS? Run 10 copies. Need 50,000 RPS? Run 50 copies.",
              ),
          },
          {
            label: "2 · Load Balancer",
            html: true,
            text:
              rpPill("One front door · HA pair", "info") +
              rpFlow("Users → 1 public URL", "LB splits 2,400 RPS → 800 each", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant host standing at the front door</b>: guests only walk to one desk, and the host seats each party at whichever open table has room!",
              ) +
              rpCard(
                "what",
                "What the LB (Load Balancer) does",
                "A <b>LB (Load Balancer)</b> gives users one stable address, checks which servers are healthy, and spreads <b>RPS (Requests Per Second)</b> evenly across App 1, App 2, and App 3.",
              ) +
              rpCard(
                "bad",
                "Do not create a new SPOF",
                "One lone LB would itself be a <b>SPOF (Single Point Of Failure)</b> — in production, always run the LB as a redundant active/standby pair.",
              ),
          },
          {
            label: "3 · Stateless Rule",
            html: true,
            text:
              rpPill("Mandatory prerequisite", "warn") +
              rpFlow("Any request → any app box", "Sessions & data in Shared DB/Cache", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Hotel receptionists sharing one central computer</b> instead of keeping sticky notes in their own pockets: any receptionist can help you check out because your bill is in the shared system!",
              ) +
              rpCard(
                "what",
                "Why servers must be stateless",
                "Because the <b>LB (Load Balancer)</b> may send click #1 to App 1 and click #2 to App 3, app servers must store <b>zero user state in local RAM (Random Access Memory)</b>. Keep login sessions, carts, and files in a shared <b>DB (Database)</b> or Redis cache.",
              ) +
              rpCard(
                "bad",
                "Watch the shared bottleneck",
                "Adding 50 app servers will not speed up a slow SQL query — eventually your shared <b>DB (Database)</b> becomes the next bottleneck to scale.",
              ),
          },
          {
            label: "4 · One Box Dies",
            html: true,
            text:
              rpPill("Zero downtime · N+1", "ok") +
              rpFlow("App 2 crashes ⚡", "LB routes to App 1 & 3 · Still UP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>twin-engine airplane designed to fly safely on one engine</b>: losing an engine is an alert for the crew, not a disaster for passengers!",
              ) +
              rpCard(
                "what",
                "How N+1 crash survival works",
                "When App 2 fails, the <b>LB (Load Balancer)</b> stops sending it traffic within seconds and shifts load to App 1 and App 3. Planning <b>N+1</b> capacity (one extra server beyond peak) guarantees zero dropped <b>RPS (Requests Per Second)</b> during a crash.",
              ) +
              rpCard(
                "good",
                "Bonus: zero-downtime deploys",
                "You can also upgrade code one server at a time (rolling deploys) without ever showing a maintenance page.",
              ),
          },
          {
            label: "5 · Auto Grow",
            html: true,
            text:
              rpPill("Elastic fleet · Pay for use", "ok") +
              rpFlow("Traffic spikes → 3,500 RPS", "Auto-scaler adds App 4 & App 5", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>theme park opening extra ticket booths on Saturday afternoon</b> and closing them on quiet Monday mornings so you never overpay for empty booths!",
              ) +
              rpCard(
                "what",
                "Elastic scaling on demand",
                "When average <b>CPU (Central Processing Unit)</b> crosses a threshold (like 70%), an auto-scaler launches new stateless servers behind the <b>LB (Load Balancer)</b> automatically — and removes them when traffic cools down.",
              ) +
              rpCard(
                "why",
                "Boot-time tip",
                "New servers take seconds to boot and warm up, so always keep <b>N+1</b> headroom ready for sudden spikes.",
              ),
          },
        ],
      },
      text: ["Step through how a Load Balancer, stateless servers, and shared storage unlock linear growth and crash survival."],
      learned: 3,
    }),

    base({
      short: "Capacity Plan",
      tag: "TECHNIQUE",
      title: "Plan capacity that survives a crash inside budget",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "N+1 Capacity Planning walkthrough",
        subtitle: "Size a fleet for 5,000 RPS (Requests Per Second) that survives losing any 1 server inside a 20x relative budget.",
        chain: ["Set 5K RPS goal", "Test 4× Medium (10x)", "Crash 1 box (83%)", "Compare 3× Large (18x)"],
        items: [
          {
            badge: "Step 1",
            label: "Lock the 3 constraints",
            detail: "Peak traffic = 5,000 RPS, must survive losing any 1 server (N+1), and total relative cost must stay at or under 20x.",
            tone: "info",
          },
          {
            badge: "Step 2",
            label: "Try 4× Medium (10x cost)",
            detail: "4 × 2,000 = 8,000 RPS total capacity for 4 × 2.5 = 10x cost — well under the 20x budget.",
            tone: "ok",
          },
          {
            badge: "Step 3",
            label: "Crash 1 Medium box (83% load)",
            detail: "3 surviving Medium boxes still provide 3 × 2,000 = 6,000 RPS; 5,000 / 6,000 = 83% load with zero errors!",
            tone: "warn",
          },
          {
            badge: "Step 4",
            label: "Compare against 3× Large (18x cost)",
            detail: "3 × Large (12,000 RPS total, 8,000 RPS after 1 crash) also passes, but costs 3 × 6 = 18x — 80% more expensive than 4× Medium.",
            tone: "info",
          },
        ],
      },
      scene: {
        kind: "scaling-plan",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "N+1 Capacity Calculator",
        moments: [
          {
            label: "1 · 5K RPS Goal",
            html: true,
            text:
              rpPill("3 rules · 5K RPS · N+1 · ≤20x", "bad") +
              rpFlow("1× Small (1,000 RPS)", "4,000 RPS dropped · Fails N+1", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Booking <b>shuttle buses for 500 wedding guests</b> with a rule that even if one bus gets a flat tire, every single guest still gets a seat without blowing the budget!",
              ) +
              rpCard(
                "what",
                "The capacity formula",
                "Our illustrative target is <b>5,000 RPS (Requests Per Second)</b>, budget <b>20x</b>, and crash resilience: <code>(servers - 1) × capacity_per_box ≥ 5,000</code>. Try clicking Size and Boxes in the chart on the left to test combinations live!",
              ) +
              rpCard(
                "why",
                "Why Small boxes miss here",
                "Even 4 Small boxes only give 3,000 RPS after a crash — we need a <b>hybrid</b> mix of bigger boxes + multiple copies.",
              ),
          },
          {
            label: "2 · 4× Medium (10×)",
            html: true,
            text:
              rpPill("Best passing plan · 10x cost", "ok") +
              rpFlow("4 × Medium (2K cap, 2.5x each)", "8,000 RPS cap · 10x cost ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Picking <b>four mid-size minivans instead of one limousine or eight bicycles</b> — you hit the sweet spot where capacity is roomy and cost stays low!",
              ) +
              rpCard(
                "what",
                "Why 4× Medium wins",
                "Each <b>Medium</b> box handles <b>2,000 RPS (Requests Per Second)</b> at <b>2.5x</b> cost. Four Medium servers give <code>4 × 2,000 = 8,000 RPS</code> total capacity (a relaxed 63% normal load) for just <code>4 × 2.5 = 10x</code> — half of our 20x budget!",
              ) +
              rpCard(
                "good",
                "Hybrid scaling in action",
                "You scaled <i>up</i> from Small to Medium AND scaled <i>out</i> to 4 boxes.",
              ),
          },
          {
            label: "3 · Lose One (83%)",
            html: true,
            text:
              rpPill("Crash test passed · 83% load", "warn") +
              rpFlow("1 Medium dies → 3 left (6K cap)", "5,000 / 6,000 = 83% load ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>4-person kitchen crew when 1 chef calls in sick</b>: the remaining 3 chefs work at a brisk 83% pace, and every customer still gets hot food on time!",
              ) +
              rpCard(
                "what",
                "Check the crash math",
                "With 1 Medium server crashed, <b>3</b> healthy servers remain: <code>3 × 2,000 = 6,000 RPS</code>. Dividing 5,000 by 6,000 gives <b>83%</b> load — below 100%, so zero requests drop while the auto-scaler replaces the dead box.",
              ) +
              rpCard(
                "good",
                "Interview gold",
                "Showing <code>(N - 1)</code> crash math proves you design for real cloud failures, not just sunny-day averages.",
              ),
          },
          {
            label: "4 · 3× Large (18×)",
            html: true,
            text:
              rpPill("Also passes · 80% pricier", "info") +
              rpFlow("3 × Large (4K cap, 6x each)", "12K cap · 18x cost (vs 10x)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting <b>three giant tour buses</b> when four minivans already fit everyone comfortably — both work, but one burns almost double the budget!",
              ) +
              rpCard(
                "what",
                "Compare both passing answers",
                "<b>3× Large</b> also passes N+1 (2 survivors = 8,000 RPS at 63% load) and fits under 20x, but costs <code>3 × 6 = 18x</code> because Large machines carry a steeper price per 1,000 <b>RPS (Requests Per Second)</b>. Between two passing designs, pick <b>4× Medium (10x)</b> and save 8x!",
              ) +
              rpCard(
                "why",
                "Rule of thumb",
                "Never blindly buy the biggest instance SKU — compare total cost at N+1 before committing.",
              ),
          },
        ],
      },
      text: ["Use the interactive calculator or step through the 4 presets to verify how 4× Medium (10x) beats 3× Large (18x) on N+1 cost."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which scaling strategy fits each real-world workload?",
      scene: {
        kind: "scaling-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right strategy",
        moments: [
          {
            label: "1 · Early DB",
            html: true,
            text:
              rpPill("Pick: Scale Up First", "info") +
              rpFlow("Primary relational DB", "Bigger CPU/RAM → Read Replicas next", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>one master library catalog</b> in a bigger binder before splitting it across five buildings — finding and updating records stays fast and accurate!",
              ) +
              rpCard(
                "what",
                "Why databases scale up first",
                "A primary <b>DB (Database)</b> handles stateful writes that must stay consistent. Scaling up <b>CPU (Central Processing Unit)</b> and <b>RAM (Random Access Memory)</b> avoids painful cross-node sharding early on; once reads grow, add read replicas before ever sharding writes.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Still run a standby replica for automatic failover so your primary DB is not an unprotected <b>SPOF (Single Point Of Failure)</b>.",
              ),
          },
          {
            label: "2 · Flash Sale",
            html: true,
            text:
              rpPill("Pick: Scale Out (Elastic)", "ok") +
              rpFlow("10× traffic surge for 2 hours", "LB + Auto-scaling stateless fleet", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring <b>extra holiday cashiers for Black Friday weekend</b> and scaling back down on Tuesday so you never pay for idle registers all year!",
              ) +
              rpCard(
                "what",
                "Why horizontal scaling wins spikes",
                "A 10× drop blows past any single server's hardware ceiling and vanishes hours later. <b>Horizontal Scaling (Scale Out)</b> behind a <b>LB (Load Balancer)</b> absorbs the surge with zero restarts and shrinks back down afterward.",
              ) +
              rpCard(
                "why",
                "Pro tip",
                "Pre-warm extra servers minutes before the countdown starts so boot lag never slows the first wave of shoppers.",
              ),
          },
          {
            label: "3 · Nightly Job",
            html: true,
            text:
              rpPill("Pick: Scale Up", "info") +
              rpFlow("2 AM billing script (15 min)", "1 bigger worker · Zero LB needed", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting <b>one bigger moving van for a single Saturday morning</b> instead of coordinating a convoy of five drivers!",
              ) +
              rpCard(
                "what",
                "Simple beats clever for offline batch",
                "An internal nightly script has no live user traffic and does not need a <b>LB (Load Balancer)</b> or instant failover. Giving one worker more <b>RAM (Random Access Memory)</b> and <b>CPU (Central Processing Unit)</b> is the cheapest, cleanest choice.",
              ) +
              rpCard(
                "bad",
                "When to switch later",
                "If the job outgrows one machine's memory or time window, split tasks across a horizontal worker queue.",
              ),
          },
          {
            label: "4 · Global API",
            html: true,
            text:
              rpPill("Pick: Hybrid (Up + Out)", "ok") +
              rpFlow("Always-on 5,000+ RPS API", "4× Medium stateless + redundant LB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airline flying multiple medium-sized jets</b> on a busy route instead of one giant plane or 50 tiny prop planes — balanced cost, high reliability, easy scheduling!",
              ) +
              rpCard(
                "what",
                "Why real production systems combine both",
                "An always-on public <b>API (Application Programming Interface)</b> scales <i>up</i> to a cost-efficient node size (like Medium) and scales <i>out</i> behind a redundant <b>LB (Load Balancer)</b> with <b>N+1</b> spare capacity.",
              ) +
              rpCard(
                "good",
                "Interview win",
                "Saying “real systems are hybrid — right-size each box, then scale out statelessly with N+1” immediately signals production experience.",
              ),
          },
        ],
      },
      text: ["Click each of the 4 real-world workloads to see why Vertical, Horizontal, or Hybrid scaling wins."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Horizontal vs Vertical Scaling in an interview",
      scene: {
        kind: "scaling-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview Whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("3-branch whiteboard · 30s pitch", "ok") +
              rpFlow("Growing traffic + uptime goal", "Up vs Out → Stateless → Hybrid N+1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Drawing a <b>3-step road map on a napkin</b>: start on one bigger car while small, switch to a stateless van fleet when busy, and always carry one spare van for flat tires!",
              ) +
              rpCard(
                "what",
                "How to structure your answer",
                "Open by naming both levers — <b>Vertical Scaling (Scale Up)</b> and <b>Horizontal Scaling (Scale Out)</b> — then state your default rule: scale up first for simplicity (and primary databases), scale out stateless app tiers behind a <b>LB (Load Balancer)</b> with <b>N+1</b> crash headroom.",
              ) +
              rpCard(
                "good",
                "Use the copy button",
                "Practice the 30-second pitch on the left until it feels natural — keep numbers illustrative and clear.",
              ),
          },
          {
            label: "Q1 · Difference",
            html: true,
            text:
              rpPill("Q1 · Core definition", "info") +
              rpFlow("Scale Up vs Scale Out", "Bigger box vs More boxes + LB", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Upgrading one chef's stove vs hiring three chefs</b> — one is simpler today, the other handles a packed dining room and survives someone calling in sick!",
              ) +
              rpCard(
                "what",
                "Crisp 1-sentence contrast",
                "<b>Vertical Scaling (Scale Up)</b> adds more <b>CPU (Central Processing Unit)</b> and <b>RAM (Random Access Memory)</b> to one server (zero code change, but hard ceiling and <b>SPOF (Single Point Of Failure)</b>). <b>Horizontal Scaling (Scale Out)</b> adds more servers behind a <b>LB (Load Balancer)</b> for linear growth and crash survival.",
              ) +
              rpCard(
                "good",
                "Bonus phrase",
                "Mention that resizing a single box vertically usually requires a restart, while adding boxes horizontally has zero downtime.",
              ),
          },
          {
            label: "Q2 · Stateless",
            html: true,
            text:
              rpPill("Q2 · Scale-out rule", "warn") +
              rpFlow("LB routes any click anywhere", "Zero local RAM state → Shared DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Bank tellers looking up your balance in one shared ledger</b> so you can walk up to whichever teller window opens first!",
              ) +
              rpCard(
                "what",
                "Why statelessness is non-negotiable",
                "If App 1 stores a user's login session in local <b>RAM (Random Access Memory)</b> and the <b>LB (Load Balancer)</b> sends the next request to App 2, the user gets logged out. Externalizing sessions to Redis or a shared <b>DB (Database)</b> lets any box serve any request.",
              ) +
              rpCard(
                "bad",
                "Avoid sticky sessions as a crutch",
                "Pinning users to one server breaks clean failover if that box crashes.",
              ),
          },
          {
            label: "Q3 · Limits",
            html: true,
            text:
              rpPill("Q3 · Trade-offs & bottlenecks", "bad") +
              rpFlow("App tier scales out", "Shared DB & LB become next limits", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Adding <b>ten checkout lanes feeding into one tiny bagging counter</b> — the checkout lines fly, but everyone piles up at the shared counter!",
              ) +
              rpCard(
                "what",
                "Name limits on BOTH sides",
                "<b>Scale Up</b> stops at the largest hardware SKU, rising top-end cost per <b>RPS (Requests Per Second)</b>, and <b>SPOF (Single Point Of Failure)</b>. <b>Scale Out</b> removes the app-tier ceiling, but shifts pressure onto the shared <b>DB (Database)</b> (solved next with caching, read replicas, or sharding) and requires a redundant <b>LB (Load Balancer)</b>.",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "They want to hear that scaling out is not magic — you know where the next bottleneck moves.",
              ),
          },
          {
            label: "Q4 · Hybrid Plan",
            html: true,
            text:
              rpPill("Q4 · Production N+1 math", "ok") +
              rpFlow("Example 5,000 RPS + N+1", "4× Medium (10x · 83% on crash) ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Packing <b>four mid-size vans instead of three giant buses</b> so even if one van breaks down, the other three carry everyone at 83% full for almost half the rental fee!",
              ) +
              rpCard(
                "what",
                "Combine Up + Out + N+1",
                "In production, right-size each machine vertically first, then scale out horizontally with <b>N+1</b> spare room. In our illustrative <b>5,000 RPS (Requests Per Second)</b> example, <b>4× Medium</b> costs <b>10x</b> and survives losing 1 box at <b>83%</b> load (<code>5,000 / 6,000</code>), beating <b>3× Large</b> at <b>18x</b>.",
              ) +
              rpCard(
                "good",
                "Strong closing line",
                "Add auto-scaling on top so the fleet expands for peaks and shrinks at night to control cloud spend.",
              ),
          },
        ],
      },
      text: ["Walk through all 5 whiteboard tabs and practice the 30-second answer so you can explain scaling clearly under interview pressure."],
      learned: 6,
    }),
  ],
};
