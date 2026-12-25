import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { TraceSim } from "@/components/sim/types";

/*
 * Consistent Hashing & Virtual Nodes (CMP024).
 * Engines per step:
 *   1 consistent-hashing-pillars (white overview: What is Consistent Hashing + Virtual Nodes & where used)
 *   2 ring (the idea) · 3 ring (lookup + wrap) · 4 ring (add a node) · 5 ring (lose a node)
 *   6 ring (one point per node) · 7 ring (virtual nodes)
 *   8 consistent-hashing-tuning (white stage: mod N 4→5 + 1/10/100 pts + node C dies + 2× weight)
 *   9 comparison board ("Real Systems": Dynamo / Cassandra, memcached ketama, Envoy ring hash)
 *  10 flip ("Say it": 60-second answer)
 * All numbers are illustrative and recomputed in consistent-hashing.check.mjs from seeded generators.
 * MODN_SIM and POINTS_SIM remain exported so all seeded math tests stay intact.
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

/** Block colours of the ring (same palette the scene uses). */
const CA = "#a6c0f0";
const CB = "#f2b27e";
const CC = "#b9dea0";
const CD = "#d3c3f0";
const CE = "#f1b5c6";

/** Seeded 8 keys (mulberry32, seed 2024), then the 10,000-key total. Recomputed in consistent-hashing.check.mjs. */
export const MODN_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Cache goes from 4 servers to 5: hash mod 4 → hash mod 5 (illustrative keys)",
  pace: 3,
  vars: [
    { id: "key", label: "Key" },
    { id: "h", label: "hash" },
    { id: "old", label: "mod 4 → server" },
    { id: "new", label: "mod 5 → server" },
    { id: "moved", label: "Keys moved" },
  ],
  frames: [
    {
      vars: { key: "—", h: "—", old: "—", new: "—", moved: "0 of 0" },
      hot: "key",
      note: "Four cache servers, numbered 0–3. A key goes to server <code>hash(key) mod 4</code>. Now we add a fifth server, so the rule becomes <code>mod 5</code>. Which keys change server?",
    },
    {
      vars: { key: "k1", h: "81176", old: "server 0", new: "server 1", moved: "1 of 1" },
      hot: "new",
      tone: "bad",
      note: "81176 mod 4 = 0, but 81176 mod 5 = 1. <b>k1 moves.</b> Its cached value is now on the wrong server.",
    },
    {
      vars: { key: "k2", h: "71082", old: "server 2", new: "server 2", moved: "1 of 2" },
      hot: "new",
      tone: "good",
      note: "71082 mod 4 = 2 and mod 5 = 2. <b>k2 stays.</b> Lucky.",
    },
    {
      vars: { key: "k3", h: "65052", old: "server 0", new: "server 2", moved: "2 of 3" },
      hot: "new",
      tone: "bad",
      note: "65052 mod 4 = 0, mod 5 = 2. <b>k3 moves.</b>",
    },
    {
      vars: { key: "k4", h: "68532", old: "server 0", new: "server 2", moved: "3 of 4" },
      hot: "new",
      tone: "bad",
      note: "68532 mod 4 = 0, mod 5 = 2. <b>k4 moves.</b>",
    },
    {
      vars: { key: "k5", h: "51894", old: "server 2", new: "server 4", moved: "4 of 5" },
      hot: "new",
      tone: "bad",
      note: "51894 mod 4 = 2, mod 5 = 4. <b>k5 moves.</b>",
    },
    {
      vars: { key: "k6", h: "66560", old: "server 0", new: "server 0", moved: "4 of 6" },
      hot: "new",
      tone: "good",
      note: "66560 mod 4 = 0 and mod 5 = 0. <b>k6 stays.</b>",
    },
    {
      vars: { key: "k7", h: "36034", old: "server 2", new: "server 4", moved: "5 of 7" },
      hot: "new",
      tone: "bad",
      note: "36034 mod 4 = 2, mod 5 = 4. <b>k7 moves.</b>",
    },
    {
      vars: { key: "k8", h: "15878", old: "server 2", new: "server 3", moved: "6 of 8" },
      hot: "new",
      tone: "bad",
      note: "15878 mod 4 = 2, mod 5 = 3. <b>k8 moves.</b> Six of the first eight keys changed server.",
    },
    {
      vars: { key: "10,000 keys", h: "seeded", old: "—", new: "—", moved: "8,062 of 10,000" },
      hot: "moved",
      tone: "bad",
      note: "Over 10,000 seeded keys, <b>8,062 move (about 81%)</b>. A key only stays if <code>h mod 4 = h mod 5</code>, which is 4 hash values out of every 20. Expect about N/(N+1) = 4/5 to move.",
    },
    {
      vars: { key: "cache", h: "—", old: "—", new: "—", moved: "~80% miss" },
      hot: "moved",
      tone: "warn",
      note: "For a cache, a moved key is a <b>miss</b>. Right after adding one server, about 4 in 5 reads miss and fall through to the database. The cache goes cold exactly when you needed more capacity.",
    },
  ],
};

/** Share of the ring each server owns, as % of keys (uniform keys). Seeded runs, recomputed in the check. */
export const POINTS_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Load per server by points per server (illustrative, seeded runs, 4 servers)",
  pace: 3.2,
  vars: [
    { id: "pts", label: "Points per server" },
    { id: "a", label: "A" },
    { id: "b", label: "B" },
    { id: "c", label: "C" },
    { id: "d", label: "D" },
    { id: "spread", label: "Busiest ÷ quietest" },
  ],
  frames: [
    {
      vars: { pts: "1", a: "46%", b: "14%", c: "33%", d: "7%", spread: "6.6×" },
      hot: "spread",
      tone: "bad",
      note: "One point each (the ring of step 6). A holds 46% of the keys, D only 7%: the busiest server carries <b>6.6×</b> the quietest.",
    },
    {
      vars: { pts: "10", a: "23%", b: "27%", c: "35%", d: "14%", spread: "2.5×" },
      hot: "spread",
      tone: "warn",
      note: "Ten random points each. Many small arcs average out, but this run still has C at 35% and D at 14%.",
    },
    {
      vars: { pts: "100", a: "23%", b: "24%", c: "25%", d: "27%", spread: "1.1×" },
      hot: "spread",
      tone: "good",
      note: "A hundred points each. Every server is within a few points of 25%. This is why real systems use tens to hundreds of points per server.",
    },
    {
      vars: { pts: "1", a: "46%", b: "14%", c: "dead", d: "40%", spread: "—" },
      hot: "d",
      tone: "bad",
      note: "Now server C dies. With one point, all of C's 33% lands on its clockwise neighbour D, which jumps from 7% to <b>40%</b>.",
    },
    {
      vars: { pts: "100", a: "32%", b: "33%", c: "dead", d: "35%", spread: "1.1×" },
      hot: "spread",
      tone: "good",
      note: "With 100 points, C's arcs sit next to arcs of A, B and D, so each survivor takes about a third of C's load (+8 to +9 points each). Nobody is flattened.",
    },
    {
      vars: { pts: "100 · D has 200", a: "20%", b: "20%", c: "19%", d: "42%", spread: "—" },
      hot: "d",
      tone: "good",
      note: "A bigger machine: give D <b>twice the points</b> (200 against 100). It now owns about twice the keys (42% against about 20%). Weight is just the number of points.",
    },
  ],
};

export const consistentHashingLesson: Lesson = {
  slug: "consistent-hashing",
  title: "Consistent Hashing & Virtual Nodes",
  subtitle: "What consistent hashing is, where big systems use it, and how a circular ring + virtual nodes keep data balanced when servers change.",
  level: "Advanced",
  minutes: 14,
  nodes: [{ id: "ring", label: "Hash ring", shape: "ring", u: 6, v: 6, size: 2.6 }],
  links: [],
  noLegend: true,
  metricsSpec: [
    { id: "nodes", label: "Servers", icon: "server" },
    { id: "moved", label: "Keys that move", icon: "activity" },
    { id: "spread", label: "Busiest ÷ quietest", icon: "gauge" },
  ],
  learn: [
    "Why hash mod N moves most keys",
    "Put keys and servers on one ring: next clockwise owns it",
    "Add or lose a server: only about 1/N of keys move",
    "Why one point per server is uneven",
    "Virtual nodes and weights fix balance",
    "Where it is used and the trade-offs",
  ],
  steps: [
    base({
      short: "What & Where",
      tag: "PROBLEM",
      title: "Consistent Hashing & Virtual Nodes",
      text: ["Start with the big picture before any math: what consistent hashing is, where it is used, and how virtual nodes keep servers balanced."],
      scene: {
        kind: "consistent-hashing-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Overview",
        moments: [
          {
            label: "1 · Consistent Hashing",
            html: true,
            text:
              rpPill("Start Here · Core Idea", "info") +
              rpFlow("Key + Server ID", "Placed on one circle → next clockwise owns it", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A circular coat-check carousel with numbered hooks from 0 to 99. Place four attendants around the circle. Whenever a guest hands in a ticket, you walk <b>clockwise</b> to the nearest attendant and store the coat there. If one new attendant joins, only the coats right behind them need to move — almost nobody else is disturbed!",
              ) +
              rpCard(
                "what",
                "What Consistent Hashing is",
                "A smart way to spread data (like user profiles, cached pages, or database rows) across many servers arranged on an imaginary circle called a <b>hash ring</b>. When you add or remove a server, only a small slice of keys (about <code>1/N</code>) changes owner instead of reshuffling everything.",
              ) +
              rpCard(
                "why",
                "Where it is used in real life",
                "• <b>Distributed Caches</b> (Redis Cluster / memcached): keeps cache warm when scaling.<br/>• <b>Distributed DBs (Databases)</b> (DynamoDB, Cassandra): shards data across storage machines.<br/>• <b>CDNs (Content Delivery Networks) &amp; LBs (Load Balancers)</b> (Envoy): sends repeat requests for the same key to the same server.",
              ),
          },
          {
            label: "2 · Virtual Nodes",
            html: true,
            text:
              rpPill("Fix Uneven Rings &amp; Crashes", "ok") +
              rpFlow("1 physical server", "Many small ring spots (virtual nodes / tokens)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving one bartender <b>ten small shifts</b> scattered across the evening instead of one giant corner table. If one shift gets busy or they step away, the other bartenders each absorb a tiny fair slice instead of one person getting crushed!",
              ) +
              rpCard(
                "what",
                "What Virtual Nodes (vnodes) are",
                "Instead of putting each physical server at only <b>1 spot</b> on the ring, we give it <b>many spots</b> (for example, 16 tokens in Cassandra 4.0 or ~100–200 points in memcached clients). Each extra spot is just a label pointing back to the same real server.",
              ) +
              rpCard(
                "good",
                "Why teams always pair them",
                "1) <b>Even balance:</b> tiny arcs average out so no server gets stuck with 46% of keys while another gets 7%.<br/>2) <b>Safer crashes:</b> a dead server's work spreads across all survivors.<br/>3) <b>Easy weighting:</b> a 2× bigger machine simply gets 2× as many virtual nodes.",
              ),
          },
        ],
      },
      learned: 1,
    }),
    base({
      short: "The ring",
      tag: "TECHNIQUE",
      title: "Put keys and servers on one circle",
      text: [
        rpPill("Step 2 · The Circle Rule", "info") +
          rpFlow("hash(key) = 24", "Walk clockwise → Server B (at 37) owns k1", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "A <b>clock face</b> bent from 0 at the top back around to 0. Both your server names (A, B, C, D) and your data keys (<code>k1</code>, <code>user:42</code>) get stamped with a number on this same clock using the same hash function.",
          ) +
          rpCard(
            "what",
            "What this diagram shows",
            "Every key belongs to the <b>first server you meet walking clockwise</b>. Server A owns the blue stretch ending at 12, B owns the orange stretch (12 → 37), C owns green (37 → 62), and D owns purple (62 → 87). Look at highlighted dot <b>k1 at 24</b> — walking clockwise reaches <b>B</b> first, so B owns it.",
          ) +
          rpCard(
            "why",
            "Why this beats naive routing",
            "The circle is <b>only a mental map of sorted numbers</b> — the servers are not wired in a ring! Because ownership depends only on neighbors, changing one server never scrambles the whole map.",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "A", color: CA, size: 12 },
            { label: "B", color: CB, size: 25 },
            { label: "C", color: CC, size: 25 },
            { label: "D", color: CD, size: 25 },
            { label: "A", color: CA, size: 13 },
          ],
          keys: [
            0.03,
            0.08,
            0.14,
            0.19,
            { at: 0.24, tone: "focus", label: "k1" },
            0.31,
            0.34,
            0.41,
            0.46,
            0.5,
            0.54,
            0.58,
            0.6,
            0.65,
            0.72,
            0.76,
            0.81,
            0.9,
            0.94,
            0.97,
          ],
          focus: 4,
        },
      },
      metrics: { nodes: ["4"], moved: ["?", "warn"], spread: ["?", "warn"] },
      note: {
        type: "tip",
        title: "It is a hash space, not a network",
        text: "The ring only pictures hash values in order. Servers talk to clients directly. Tap Full screen to zoom in.",
      },
      learned: 2,
    }),
    base({
      short: "Lookup",
      tag: "TECHNIQUE",
      title: "Finding a key, including the wrap-around",
      text: [
        rpPill("Step 3 · Lookup &amp; Wrap-Around", "info") +
          rpFlow("hash(k2) = 94", "Past last server → wrap to 0 → Server A (12)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Looking up a time on a 12-hour clock: after <b>11 PM</b> you don't fall off the edge — you smoothly wrap back to <b>12</b>. On a hash ring, any key past the last server wraps around past 0 to the very first server.",
          ) +
          rpCard(
            "what",
            "How real code finds the owner",
            "Systems keep all server positions in a <b>sorted array</b> and run fast <b>binary search</b> to find the first server position at or after <code>hash(key)</code>. If none is larger, they simply pick index <code>0</code> (wrap around).",
          ) +
          rpCard(
            "why",
            "Look at k2 in the diagram",
            "Key <b>k2 sits at 94</b>, past server D (at 87). Wrapping past 0 hits <b>server A (at 12)</b> first — which is why blue server A appears at both the end (87 → 100) and start (0 → 12) of the circle.",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "A", color: CA, size: 12 },
            { label: "B", color: CB, size: 25 },
            { label: "C", color: CC, size: 25 },
            { label: "D", color: CD, size: 25 },
            { label: "A", color: CA, size: 13 },
          ],
          keys: [
            0.03,
            0.08,
            0.14,
            0.19,
            0.24,
            0.31,
            0.34,
            0.41,
            0.46,
            0.5,
            0.54,
            0.58,
            0.6,
            0.65,
            0.72,
            0.76,
            0.81,
            0.9,
            { at: 0.94, tone: "focus", label: "k2" },
            0.97,
          ],
          focus: 18,
        },
      },
      metrics: { nodes: ["4"], moved: ["?", "warn"], spread: ["?", "warn"] },
      note: { type: "tip", title: "Tip", text: "Tap Full screen anytime to inspect the ring labels at full size." },
      learned: 2,
    }),
    base({
      short: "Add a node",
      tag: "SOLUTION",
      title: "Add a server: only a slice moves",
      text: [
        rpPill("Step 4 · Scaling Up (4 → 5)", "ok") +
          rpFlow("Add Server E at 56", "Only 4 of 20 keys (20%) move: C → E", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Opening a <b>new checkout counter</b> between counters B and C. Only the shoppers standing right behind the new counter step over — everyone else keeps waiting in the exact same line!",
          ) +
          rpCard(
            "what",
            "What moves when E joins",
            "Server <b>E (pink)</b> drops in at position 56 and takes only the stretch between B (37) and E (56). The <b>4 red dots (41, 46, 50, 54)</b> move from C to E — <b>20%</b> of our sample keys (about <code>1/N</code> for 5 servers), while A, B, and D move <b>zero</b> keys.",
          ) +
          rpCard(
            "good",
            "Why this is a huge win (20% vs 80%)",
            "Naive <code>hash(key) mod (modulo) N</code> reshuffles roughly <b>80%</b> of keys when going from 4 to 5 servers, causing a massive cache-miss storm on your DB (Database). Consistent hashing moves only <b>20%</b> — you can verify the exact numbers side-by-side in <b>Step 8 (How many?)</b>.",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "A", color: CA, size: 12 },
            { label: "B", color: CB, size: 25 },
            { label: "E", color: CE, size: 19 },
            { label: "C", color: CC, size: 6 },
            { label: "D", color: CD, size: 25 },
            { label: "A", color: CA, size: 13 },
          ],
          keys: [
            0.03,
            0.08,
            0.14,
            0.19,
            0.24,
            0.31,
            0.34,
            { at: 0.41, tone: "moved" },
            { at: 0.46, tone: "moved" },
            { at: 0.5, tone: "moved" },
            { at: 0.54, tone: "moved" },
            0.58,
            0.6,
            0.65,
            0.72,
            0.76,
            0.81,
            0.9,
            0.94,
            0.97,
          ],
        },
      },
      metrics: { nodes: ["4 → 5"], moved: ["20%", "good"], spread: ["?", "warn"] },
      changed: ["+ Server E (one point)", "~ Keys 41, 46, 50, 54: C → E"],
      note: {
        type: "insight",
        title: "20% vs 80%",
        text: "Moving a key costs a cache miss or data copy. Consistent hashing moves ~4× fewer keys than hash mod N.",
      },
      learned: 3,
    }),
    base({
      short: "Lose a node",
      tag: "SOLUTION",
      title: "Lose a server: the neighbour absorbs it",
      text: [
        rpPill("Step 5 · Handling a Crash", "warn") +
          rpFlow("Server C dies", "6 of 20 keys (C's slice) move to D only", "warn") +
          rpCard(
            "tip",
            "Think of it like…",
            "When <b>one cashier's register breaks</b>, only their lane shifts over to the very next open cashier clockwise — customers in the other lanes aren't even touched.",
          ) +
          rpCard(
            "what",
            "What happens on the ring",
            "Starting back from 4 servers, <b>C crashes</b>. Its 6 keys (<b>41 to 60</b>, red dots) fall forward to the next live server clockwise: <b>D</b>. Servers A and B keep their exact same keys.",
          ) +
          rpCard(
            "bad",
            "The hidden trap (cascading crash)",
            "With only <b>1 point per server</b>, D suddenly owns <b>50% of the entire ring</b> (its load <b>doubles</b>!). If D gets overwhelmed and crashes too, A collapses next. Virtual nodes in <b>Step 7</b> fix this completely.",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "A", color: CA, size: 12 },
            { label: "B", color: CB, size: 25 },
            { label: "D", color: CD, size: 50 },
            { label: "A", color: CA, size: 13 },
          ],
          keys: [
            0.03,
            0.08,
            0.14,
            0.19,
            0.24,
            0.31,
            0.34,
            { at: 0.41, tone: "moved" },
            { at: 0.46, tone: "moved" },
            { at: 0.5, tone: "moved" },
            { at: 0.54, tone: "moved" },
            { at: 0.58, tone: "moved" },
            { at: 0.6, tone: "moved" },
            0.65,
            0.72,
            0.76,
            0.81,
            0.9,
            0.94,
            0.97,
          ],
        },
      },
      metrics: { nodes: ["4 → 3"], moved: ["6 of 20 (expect ~25%)", "warn"], spread: ["2×", "bad"] },
      changed: ["− Server C", "~ D now holds C's keys as well"],
      note: { type: "tip", title: "Remember", text: "Good news: only 1/N of keys moved. Bad news: one neighbor caught all of them." },
      learned: 3,
    }),
    base({
      short: "Uneven",
      tag: "PROBLEM",
      title: "One point per server is not even",
      text: [
        rpPill("Step 6 · Random Clustering Problem", "bad") +
          rpFlow("Random hashes (A=16, B=30, C=63, D=70)", "A gets 46% vs D gets 7% (6.6× gap!)", "bad") +
          rpCard(
            "tip",
            "Think of it like…",
            "Dropping <b>4 pins blindly</b> onto a pizza and cutting from each pin to the next. Odds are, one person gets almost <b>half the pizza</b> while another gets a tiny sliver!",
          ) +
          rpCard(
            "what",
            "Why this breaks in real systems",
            "Earlier we placed servers neatly by hand. Real hash functions place servers randomly. In this seeded run, <b>A owns 46%</b> (amber dots), <b>C owns 33%</b>, <b>B owns 14%</b>, and <b>D owns just 7%</b> — the busiest machine works <b>6.6× harder</b> than the quietest!",
          ) +
          rpCard(
            "bad",
            "Common interview trap",
            "Never say <i>“Consistent hashing automatically balances load.”</i> Without virtual nodes, arcs are uneven — and remember, hashing spreads <b>distinct keys</b>, not traffic to one viral celebrity key (<b>hot key</b>).",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "A", color: CA, size: 16 },
            { label: "B", color: CB, size: 14 },
            { label: "C", color: CC, size: 33 },
            { label: "D", color: CD, size: 7 },
            { label: "A", color: CA, size: 30 },
          ],
          keys: [
            { at: 0.03, tone: "hot" },
            { at: 0.08, tone: "hot" },
            { at: 0.14, tone: "hot" },
            0.19,
            0.24,
            0.31,
            0.34,
            0.41,
            0.46,
            0.5,
            0.54,
            0.58,
            0.6,
            0.65,
            { at: 0.72, tone: "hot" },
            { at: 0.76, tone: "hot" },
            { at: 0.81, tone: "hot" },
            { at: 0.9, tone: "hot" },
            { at: 0.94, tone: "hot" },
            { at: 0.97, tone: "hot" },
          ],
        },
      },
      metrics: { nodes: ["4"], moved: ["?", "warn"], spread: ["6.6×", "bad"] },
      note: {
        type: "warn",
        title: "Hot keys stay hot",
        text: "Even on a perfectly balanced ring, one viral key (like a celebrity post) still hits one server.",
      },
      learned: 4,
    }),
    base({
      short: "Virtual nodes",
      tag: "SOLUTION",
      title: "Virtual nodes: many points per server",
      text: [
        rpPill("Step 7 · The Fix (Virtual Nodes)", "ok") +
          rpFlow("1 server → 3 (or 100!) ring points", "Spread shrinks from 6.6× → ~1.5× (or 1.1×)", "ok") +
          rpCard(
            "tip",
            "Think of it like…",
            "Instead of cutting a pizza with just <b>4 random slices</b>, cut it into <b>120 tiny slices</b> and hand slices to each person in rotation. Now everyone ends up with almost the exact same amount of pizza!",
          ) +
          rpCard(
            "what",
            "What Virtual Nodes (vnodes) fix",
            "Give each physical server <b>many hashed labels</b> (like <code>A#1, A#2, A#3</code>) around the ring. Here each server gets <b>3 interleaved points</b>, shrinking the busiest ÷ quietest gap from <b>6.6× down to ~1.5×</b> (A 24%, B 20%, C 29%, D 27%).",
          ) +
          rpCard(
            "good",
            "Two bonus superpowers",
            "• <b>Fair crash recovery:</b> when C dies, its many small arcs sit next to A, B, and D — so every survivor shares the extra load.<br/>• <b>Weights for free:</b> give a 2× stronger server <b>2× more virtual nodes</b> so it automatically handles 2× the keys.",
          ),
      ],
      show: ["ring"],
      rings: {
        ring: {
          arcs: [
            { label: "C", color: CC, size: 9 },
            { label: "D", color: CD, size: 9 },
            { label: "A", color: CA, size: 7 },
            { label: "B", color: CB, size: 7 },
            { label: "D", color: CD, size: 9 },
            { label: "C", color: CC, size: 10 },
            { label: "B", color: CB, size: 7 },
            { label: "A", color: CA, size: 10 },
            { label: "B", color: CB, size: 6 },
            { label: "D", color: CD, size: 9 },
            { label: "C", color: CC, size: 10 },
            { label: "A", color: CA, size: 7 },
          ],
          keys: [],
        },
      },
      metrics: { nodes: ["4"], moved: ["—"], spread: ["1.5×", "good"] },
      changed: ["~ 1 point per server → 3", "+ Bigger machine = more points"],
      note: {
        type: "tip",
        title: "Illustrative vs real",
        text: "These 3 points per server are spaced neatly so labels stay readable. See Step 8 for truly random runs (1, 10, 100 points).",
      },
      learned: 5,
    }),
    base({
      short: "How many?",
      tag: "SOLUTION",
      title: "mod N vs ring, and how many virtual nodes?",
      text: ["Step through mod N (4→5 servers) and seeded runs of 1, 10, and 100 virtual nodes per server — plus node crashes and 2× weighting."],
      scene: {
        kind: "consistent-hashing-tuning",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Numbers & Tuning",
        moments: [
          {
            label: "1 · Why mod N Fails (4 → 5 Servers)",
            html: true,
            text:
              rpPill("Naive Modulo Rule · Big Miss Storm", "bad") +
              rpFlow("hash(key) % 4 → % 5", "8,062 of 10,000 keys (~80%) move!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Numbering students into <b>4 teams</b> by dividing their roll number by 4, then suddenly switching to <b>dividing by 5</b>. Almost every student gets reassigned to a brand-new team at once!",
              ) +
              rpCard(
                "what",
                "What the 8 sample keys show",
                "A key only stays put when <code>h mod (modulo) 4 == h mod 5</code> — which happens for just 4 out of every 20 hash values. In our seeded run, <b>6 of the first 8 keys move</b>, and over 10,000 keys <b>8,062 move (~81%)</b>! For a cache, every moved key is a cache miss hitting your DB (Database).",
              ) +
              rpCard(
                "good",
                "Why the hash ring wins",
                "Going from 4 → 5 servers on a consistent hash ring moves only about <b>1/5 (20%)</b> of keys — roughly 4× less pain!",
              ),
          },
          {
            label: "2 · 1 Point Per Server (6.6× Uneven)",
            html: true,
            text:
              rpPill("Too Few Points · Heavy Imbalance", "bad") +
              rpFlow("1 pt each (seeded run)", "A: 46% · B: 14% · C: 33% · D: 7% (6.6×)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Only <b>4 random cuts</b> on a cake — pure luck decides who gets the giant wedge and who gets crumbs.",
              ) +
              rpCard(
                "what",
                "What this chart proves",
                "Server <b>A carries 46%</b> of traffic while <b>D carries just 7%</b>. You bought 4 equal servers, yet A runs hot and might crash while D sits nearly idle.",
              ),
          },
          {
            label: "3 · 10 Points Per Server (2.5× Gap)",
            html: true,
            text:
              rpPill("Getting Better · Still Lumpy", "warn") +
              rpFlow("10 random pts each", "A: 23% · B: 27% · C: 35% · D: 14% (2.5×)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Cutting the cake into <b>40 smaller pieces</b> instead of 4. Luck starts averaging out, though C still gets a noticeably bigger pile than D.",
              ) +
              rpCard(
                "what",
                "Why teams usually go higher",
                "The busiest-to-quietest gap drops from <b>6.6× → 2.5×</b>, which is a huge improvement — yet a 2.5× spike on C can still leave money on the table during peak traffic.",
              ),
          },
          {
            label: "4 · 100 Points Per Server (1.1× Balance)",
            html: true,
            text:
              rpPill("Production Sweet Spot", "ok") +
              rpFlow("100 random pts each", "A: 23% · B: 24% · C: 25% · D: 27% (1.1×)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tossing <b>400 confetti dots</b> across the circle — every server collects almost an exact quarter (<b>25%</b>) of the ring!",
              ) +
              rpCard(
                "why",
                "The trade-off to mention in interviews",
                "More virtual nodes = smoother balance, <b>but</b> a larger ring table to store and sync across clients, plus more peer connections per node. That is why <b>Cassandra 4.0 defaults to 16 tokens</b> per node while memcached clients often use ~100–200.",
              ),
          },
          {
            label: "5 · Server C Dies (1 Point Each)",
            html: true,
            text:
              rpPill("Crash Danger · Cascading Load", "bad") +
              rpFlow("C (33%) dies with 1 pt", "D jumps from 7% → 40% alone!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "One delivery driver gets a flat tire and hands <b>their entire van</b> to the single driver right behind them.",
              ) +
              rpCard(
                "what",
                "Why 1 point hurts during failure",
                "All of C's <b>33%</b> slice slams straight onto clockwise neighbor <b>D</b> (jumping from <b>7% to 40%</b> — nearly a 6× spike!).",
              ),
          },
          {
            label: "6 · Server C Dies (100 Points Each)",
            html: true,
            text:
              rpPill("Graceful Crash Recovery", "ok") +
              rpFlow("C dies with 100 pts", "A: 32% · B: 33% · D: 35% (1.1×)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "When one driver stops, their packages are split neatly into <b>three small bags</b> for A, B, and D — nobody collapses!",
              ) +
              rpCard(
                "good",
                "Why survivors stay healthy",
                "Because C's 100 tiny arcs sit next to A, B, and D all around the ring, every survivor gains roughly <b>+8 to +9%</b> evenly.",
              ),
          },
          {
            label: "7 · Weighted Server (D Has 200 Points)",
            html: true,
            text:
              rpPill("Mixed Hardware Sizes", "ok") +
              rpFlow("A,B,C = 100 pts · D = 200 pts", "D handles 42% (~2× the others)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving a <b>double-sized truck</b> twice as many raffle tickets on the schedule — it naturally picks up twice as many deliveries!",
              ) +
              rpCard(
                "what",
                "How weights work effortlessly",
                "No special routing math needed: simply give a machine with 2× RAM (Random Access Memory) or CPU (Central Processing Unit) <b>2× the virtual nodes</b>. D owns <b>42%</b> while A, B, and C sit around <b>19–20%</b>.",
              ),
          },
        ],
      },
      learned: 5,
    }),
    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Where Consistent Hashing Is Used",
      text: [
        rpPill("Real-World Production Uses", "info") +
          rpCard(
            "tip",
            "Think of it like…",
            "One simple ring recipe powering three totally different layers: <b>databases</b> (Dynamo/Cassandra), <b>caches</b> (memcached ketama), and <b>LBs (Load Balancers)</b> (Envoy ring hash).",
          ) +
          rpCard(
            "what",
            "How to step through",
            "Press <b>Next</b> to reveal each row side-by-side: what gets spread, how many virtual nodes/points real systems use, and the clever twist each one adds. Trade-offs appear right after row 3.",
          ),
      ],
      board: {
        mode: "columns",
        prompt: "Dynamo / Cassandra, memcached clients (ketama), Envoy ring hash",
        compare: {
          rows: ["What is spread", "Points per server", "Notes"],
          reveal: true,
          guided: true,
          notes: [
            "Dynamo partitions data across storage nodes. memcached clients spread cache keys over servers. Envoy ring hash spreads requests over hosts so the same hash key hits the same host.",
            "Dynamo gives each node several virtual nodes, tuned to its capacity. Cassandra 4.0 defaults to 16 tokens per node. libketama puts each server at about 100 to 200 points. In Envoy the ring size is set, and each host gets its share of it.",
            "Each system adds its own twist: Dynamo replicates, ketama is done by the client, Envoy needs a hash key from the route.",
          ],
          summary: {
            title: "Trade-offs to mention",
            points: [
              "<b>More virtual nodes</b>: better balance, but more ring metadata and more peers per node.",
              "<b>Hot keys</b> stay hot: hashing spreads keys, not requests to one key.",
              "<b>Replicas</b> walk clockwise to N distinct physical nodes, never two virtual nodes of the same server.",
              "Every client or coordinator must know the same ring.",
              "Alternatives to name: rendezvous hashing, jump hash, and fixed partitions (later Dynamo).",
            ],
          },
        },
        columns: [
          { id: "d", label: "Dynamo / Cassandra" },
          { id: "m", label: "memcached (ketama)" },
          { id: "e", label: "Envoy ring hash" },
        ],
        cards: [
          { id: "d1", text: "Data partitions across nodes", col: "d" },
          { id: "d2", text: "Several virtual nodes each; Cassandra 4.0 default: 16", col: "d" },
          { id: "d3", text: "Replicas: next N distinct physical nodes clockwise", col: "d" },
          { id: "m1", text: "Cache keys across memcached servers", col: "m" },
          { id: "m2", text: "About 100–200 points per server", col: "m" },
          { id: "m3", text: "Done in the client library", col: "m" },
          { id: "e1", text: "Requests across hosts (same key, same host)", col: "e" },
          { id: "e2", text: "Ring size set; each host gets a share", col: "e" },
          { id: "e3", text: "Needs a hash key from the route", col: "e" },
        ],
      },
      metrics: {},
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "The answer in 60 seconds",
      text: [
        rpPill("Interview Cheatsheet", "ok") +
          rpCard(
            "tip",
            "How to practice",
            "Say each of these <b>5 core points</b> out loud before tapping the card to flip and verify your answer. Mentioning virtual nodes, replica placement, and hot keys gives you senior-level polish.",
          ),
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a",
            text: "Why not mod N?",
            sub: "1",
            back: "Changing N remaps about N/(N+1) of the keys: 80% going 4 to 5. A cache goes cold.",
          },
          {
            id: "b",
            text: "The ring",
            sub: "2",
            back: "Hash servers and keys onto one circle. A key belongs to the next server clockwise, wrapping at the end.",
          },
          {
            id: "c",
            text: "Add or lose a node",
            sub: "3",
            back: "About 1/N of keys move, only to the new node or from the dead one to its clockwise neighbour.",
          },
          {
            id: "d",
            text: "Virtual nodes",
            sub: "4",
            back: "Many points per server give an even load and spread a dead server's load. Weight = number of points.",
          },
          {
            id: "e",
            text: "Limits",
            sub: "5",
            back: "Hot keys stay hot. More vnodes mean more metadata and peers. Replicas go to distinct physical nodes.",
          },
        ],
      },
      metrics: { nodes: ["4"], moved: ["—"], spread: ["1.1×", "good"] },
      learned: 6,
    }),
  ],
};
