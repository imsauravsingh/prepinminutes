import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Bloom Filters & HyperLogLog (Probabilistic Data Structures) — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Two Structures · Bloom Filter (membership) vs HyperLogLog (distinct counting) side by side
 *   2 Bloom Filter   · What, Why & Where, Hash & Set Bits, Definite NO, Maybe YES, False Positives, Delete Limit
 *   3 HyperLogLog    · What, Why & Where, Coin-Flip Idea, Leading Zeros, Buckets (m=16k), Memory Saving, Merging Unions
 *   4 Real Systems   · Bloom Filters, HyperLogLog, Count-Min Sketch, and T-Digest / Top-K
 *   5 Choose         · Check Username, Unique Daily Users, Trending Hashtags, and p99 Latency Alert
 *   6 Interview      · Interactive whiteboard Q&As (Full flow, Delete in Bloom, Exact vs Approx, HLL Memory Math, Merge Shards)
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

export const probabilisticLesson: Lesson = {
  slug: "probabilistic-data-structures",
  title: "Bloom Filters & HyperLogLog",
  subtitle:
    "Trade a tiny, bounded error rate for 100×–100,000× memory savings using Bloom Filters for membership checks and HLL (HyperLogLog) for distinct counting at billion-item scale.",
  level: "Advanced",
  minutes: 16,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Explain why exact hash sets blow up RAM (Random Access Memory) at billion-key scale and when probabilistic structures win",
    "Trace Bloom Filter bit arrays, k hash functions, guaranteed Definite NO vs Maybe YES checks, false-positive tuning, and why deletion breaks standard filters",
    "Derive HLL (HyperLogLog) intuition from coin flips, leading zeros, m=16,384 buckets in 12 KB (kilobytes), and bucket-wise MAX union merges",
    "Compare Bloom Filters, HLL (HyperLogLog), CMS (Count-Min Sketch), and T-Digest / Top-K across real databases, caches, and analytics engines",
    "Answer classic system design interview questions on Counting/Cuckoo filters, exact vs approximate trade-offs, HLL memory math, and shard merging",
  ],
  steps: [
    base({
      short: "Two Structures",
      tag: "PROBLEM",
      title: "Two probabilistic powerhouses that save gigabytes of memory",
      scene: {
        kind: "prob-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Two core probabilistic structures",
        moments: [
          {
            label: "1 · Bloom Filter",
            html: true,
            text:
              rpPill("Membership check · Definite NO or Maybe YES", "info") +
              rpFlow("Exact Set (~40 GB RAM)", "Bloom Filter (~1.2 GB · 1% FP (False Positive))", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>club bouncer holding a tiny punch-card checklist</b> instead of a 10,000-page guestbook: if your punch-hole is empty, you are <b>100% definitely NOT on the list</b>; if all holes are punched, you are <b>probably on the list</b> (worth a quick check inside)!",
              ) +
              rpCard(
                "what",
                "What a Bloom Filter solves",
                "A <b>Bloom Filter</b> answers one question at blazing speed: <i>“Have I seen this item before?”</i> Storing 1 billion usernames in an exact hash set consumes ~<b>40 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>. A Bloom Filter compresses that check to ~<b>1.2 GB (gigabytes)</b> (~9.6 bits per item) with <b>zero false negatives</b> and a tunable ~<b>1% false-positive rate</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "A Bloom Filter never stores the actual keys — only flipped bits. That means you cannot list items back out, and you cannot safely delete an item from a standard Bloom Filter.",
              ),
          },
          {
            label: "2 · HyperLogLog",
            html: true,
            text:
              rpPill("Cardinality · Distinct count in 12 KB", "ok") +
              rpFlow("Exact DAU Set (~3.2 GB RAM)", "HLL (HyperLogLog) = 12 KB (~0.81% err)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Estimating <b>how many people attended a stadium concert</b> without writing down every name — instead, you ask everyone to flip a coin until tails and only record the <b>longest streak of heads</b> you heard!",
              ) +
              rpCard(
                "what",
                "What HLL (HyperLogLog) solves",
                "<b>HLL (HyperLogLog)</b> answers a different question: <i>“Roughly how many unique items have I seen?”</i> Counting 100 million <b>DAU (Daily Active Users)</b> with an exact hash set takes ~<b>3.2 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>. <b>HLL (HyperLogLog)</b> estimates that count to within <b>~0.81%</b> error using just <b>12 KB (kilobytes)</b> — a <b>260,000×</b> memory reduction!",
              ) +
              rpCard(
                "why",
                "Why interviewers love this pair",
                "Knowing when to reach for a <b>Bloom Filter</b> (membership: <i>is X in set?</i>) vs <b>HLL (HyperLogLog)</b> (cardinality: <i>how many unique X?</i>) immediately unlocks billion-scale system designs.",
              ),
          },
        ],
      },
      text: ["Compare the two flagship probabilistic data structures: Bloom Filters for fast membership checks and HLL (HyperLogLog) for ultra-compact distinct counts."],
      learned: 1,
    }),

    base({
      short: "Bloom Filter",
      tag: "TECHNIQUE",
      title: "Bloom Filter: how a tiny bit array blocks millions of wasted disk lookups",
      scene: {
        kind: "prob-bloom",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Bloom Filter internals",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Bit array + k hash functions", "info") +
              rpFlow("Array of m bits (all 0s)", "Flip k bits to 1 per inserted key", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>row of 1,000 tiny light switches</b> that all start OFF: every time a new guest arrives, three different rules pick three switches and flip them ON — without ever writing the guest's name down!",
              ) +
              rpCard(
                "what",
                "Anatomy of a Bloom Filter",
                "A <b>Bloom Filter</b> has just two parts: a compact <b>bit array</b> of <code>m</code> bits initialized to <code>0</code>, and <code>k</code> independent fast <b>hash functions</b> (for example, MurmurHash3 or xxHash). Because each slot is only <b>1 bit</b> (not a 32-byte string), millions of keys fit comfortably in <b>RAM (Random Access Memory)</b>.",
              ) +
              rpCard(
                "good",
                "Core guarantee",
                "Checking membership takes <code>O(k)</code> time — a few nanoseconds — regardless of whether you inserted 10,000 or 1 billion items.",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Shield slow DB & disk reads", "ok") +
              rpFlow("99% missing keys", "Blocked in <1 ms · Skip 10 ms disk read", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a <b>laminated 1-page menu at the restaurant door</b> before walking upstairs to ask the chef — if the dish is not on the sheet, you save a 10-minute trip every single time!",
              ) +
              rpCard(
                "what",
                "Why and where systems deploy Bloom Filters",
                "In storage engines and web backends, most lookups for a random key miss. Placing a Bloom Filter in front of a slow <b>DB (Database)</b> or disk file stops useless I/O (Input/Output) in under <b>1 ms (milliseconds)</b> instead of paying a <b>10 ms (milliseconds)</b> disk seek. Real examples: <b>RocksDB / Cassandra</b> skipping empty <b>SSTable (Sorted String Table)</b> files, <b>CDN (Content Delivery Network)</b> caches blocking one-hit-wonder pages, and <b>Chrome Safe Browsing</b> checking malicious URLs (Uniform Resource Locators).",
              ) +
              rpCard(
                "why",
                "When it shines",
                "Whenever lookups for non-existent keys are frequent and hitting the backing <b>DB (Database)</b> or network is expensive.",
              ),
          },
          {
            label: "3 · Hash & Set Bits",
            html: true,
            text:
              rpPill("Insert step · O(k) bit flips", "info") +
              rpFlow("Insert \"alice\"", "h1=2, h2=5, h3=9 → Set bits [2, 5, 9] = 1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stamping a <b>loyalty card in 3 specific squares</b> chosen by hashing the customer's name — if a square already had ink from an earlier customer, you simply leave it stamped!",
              ) +
              rpCard(
                "what",
                "How insertion works",
                "To insert <code>\"alice\"</code>, pass it through <code>k = 3</code> hash functions and take each result modulo the bit-array size <code>m</code>. Suppose the outputs are positions <code>2</code>, <code>5</code>, and <code>9</code>. We set <code>bits[2] = 1</code>, <code>bits[5] = 1</code>, and <code>bits[9] = 1</code>. Notice that bits only ever transition from <code>0</code> to <code>1</code>.",
              ) +
              rpCard(
                "good",
                "Zero collisions crash",
                "Unlike a hash table, colliding on an already-set bit requires no linked list or rehashing — it simply stays <code>1</code>.",
              ),
          },
          {
            label: "4 · Definite NO",
            html: true,
            text:
              rpPill("Zero false negatives · 100% certain", "ok") +
              rpFlow("Query \"zara\" → [1, 5, 7]", "bit[1] == 0 → 100% NOT present!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Looking for a <b>guest's 3 coat-check hooks</b> and seeing Hook #1 completely empty — since every arriving guest hangs tags on all 3 hooks, an empty hook proves with 100% certainty they never arrived!",
              ) +
              rpCard(
                "what",
                "Why a single 0 guarantees absence",
                "When querying <code>\"zara\"</code>, we compute the same <code>k = 3</code> hash positions: say <code>[1, 5, 7]</code>. Even though <code>bits[5]</code> is <code>1</code> (from <code>\"alice\"</code>), <code>bits[1]</code> is still <code>0</code>. Because inserting <code>\"zara\"</code> would have flipped <i>every</i> one of its positions to <code>1</code>, finding even one <code>0</code> proves <b>100% Definite NO</b> — no disk or <b>DB (Database)</b> read needed!",
              ) +
              rpCard(
                "good",
                "Huge latency win",
                "Every Definite NO returns in nanoseconds straight from <b>RAM (Random Access Memory)</b>.",
              ),
          },
          {
            label: "5 · Maybe YES",
            html: true,
            text:
              rpPill("All k bits = 1 · Verify on DB", "warn") +
              rpFlow("Query \"bob\" → [2, 5, 9]", "All 1s → Maybe YES (check DB)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Seeing <b>all 3 of Bob's coat hooks occupied</b> — either Bob really hung his coats there, or Alice and Charlie happened to use those same 3 hooks, so you peek into the ballroom to be sure!",
              ) +
              rpCard(
                "what",
                "Why all 1s only means Maybe YES",
                "If all <code>k</code> bit positions for <code>\"bob\"</code> read <code>1</code>, there are two possibilities: either <code>\"bob\"</code> was genuinely inserted, or other inserted keys happened to overlap and flip those exact same bits. Therefore, the filter returns <b>Maybe YES</b>, and your service performs the authoritative <b>DB (Database)</b> or disk lookup.",
              ) +
              rpCard(
                "why",
                "Why this is still a massive win",
                "With a 1% false-positive rate, 99% of non-existent lookups are still stopped cold before touching disk.",
              ),
          },
          {
            label: "6 · False Positives",
            html: true,
            text:
              rpPill("Tune m (bits) & k (hashes) for target FP (False Positive)", "warn") +
              rpFlow("1% FP rate → ~9.6 bits/key", "0.1% FP rate → ~14.4 bits/key", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>shared bulletin board that gets crowded</b>: if the board is too small or everyone pins too many sticky notes, almost every square is covered and new checks falsely look occupied!",
              ) +
              rpCard(
                "what",
                "The math behind false positives",
                "As the bit array fills up with <code>1</code>s, false-positive probability rises sharply. To target a desired false-positive rate <code>p</code> for <code>n</code> items, size the bit array using <code>m ≈ -n × ln(p) / (ln 2)²</code> and choose optimal hash count <code>k ≈ (m / n) × ln 2</code>. Rule of thumb: <b>~9.6 bits/item</b> with <code>k = 7</code> gives <b>1% false positives</b>; adding just <b>~4.8 bits/item</b> cuts false positives <b>10×</b> (to 0.1%).",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never overfill a Bloom Filter past its planned capacity <code>n</code> — once >70% of bits become <code>1</code>, false positives spike and the filter stops saving <b>DB (Database)</b> reads.",
              ),
          },
          {
            label: "7 · Delete Limit",
            html: true,
            text:
              rpPill("Cannot clear bits · Use Counting or Cuckoo", "bad") +
              rpFlow("Clear bit[5] = 0 for \"alice\"", "Breaks \"charlie\" → False Negative!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Erasing a <b>shared checkmark that two students both signed</b> — wiping it out erases the other student's attendance too, breaking the golden promise of zero false negatives!",
              ) +
              rpCard(
                "what",
                "Why standard Bloom Filters disallow deletion",
                "If <code>\"alice\"</code> and <code>\"charlie\"</code> both hash to <code>bits[5]</code>, flipping <code>bits[5]</code> back to <code>0</code> to delete <code>\"alice\"</code> silently breaks <code>\"charlie\"</code> — future lookups for <code>\"charlie\"</code> will falsely say <b>Definite NO</b>! To support deletes, use a <b>Counting Bloom Filter</b> (replace each 1-bit slot with a 4-bit counter, using 4× memory) or a <b>Cuckoo Filter</b> (stores tiny fingerprints in buckets and supports deletes cleanly).",
              ) +
              rpCard(
                "good",
                "Production alternative",
                "For append-only or expiring data (like daily caches or immutable <b>SSTable (Sorted String Table)</b> files), simply build a fresh Bloom Filter per file or time window and drop old ones.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Bloom Filter Write & Lookup Lifecycle",
        subtitle: "How a compact bit array filters out 99% of non-existent lookups before they ever touch disk or a database.",
        chain: ["Hash key k times", "Flip k bits to 1", "Check k bits on read", "Any 0 → Definite NO", "All 1s → Verify DB"],
        items: [
          {
            badge: "Insert",
            label: "Hash key with k fast functions",
            detail: "Compute k independent positions modulo m (array size) and flip each bit from 0 to 1 in O(k) time.",
            tone: "info",
          },
          {
            badge: "Definite NO",
            label: "Any bit is 0 → stop immediately",
            detail: "Guaranteed 100% absent (zero false negatives). Return in <1 ms (milliseconds) and skip the slow 10 ms (milliseconds) DB (Database) lookup.",
            tone: "ok",
          },
          {
            badge: "Maybe YES",
            label: "All k bits are 1 → verify on DB",
            detail: "Item is likely present (or collided with other keys). Perform the real disk or DB (Database) read to confirm.",
            tone: "warn",
          },
          {
            badge: "Deletes",
            label: "Never flip 1 back to 0 in standard Bloom",
            detail: "Clearing a shared bit causes false negatives. Use a Counting Bloom Filter, Cuckoo Filter, or periodic rebuild instead.",
            tone: "bad",
          },
        ],
      },
      text: ["Step through 1→7 to master Bloom Filter bit flips, Definite NO vs Maybe YES, false-positive sizing math, and why standard filters cannot delete."],
      learned: 2,
    }),

    base({
      short: "HyperLogLog",
      tag: "TECHNIQUE",
      title: "HyperLogLog: counting 100 million unique users in just 12 kilobytes",
      scene: {
        kind: "prob-hll",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "HyperLogLog internals",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("Cardinality estimator · Fixed 12 KB", "info") +
              rpFlow("Stream of 100M user IDs", "HLL (HyperLogLog) → ~100M (±0.81%) in 12 KB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Estimating <b>how many distinct fish species live in a lake</b> by only tracking the <b>rarest pattern</b> you spotted instead of keeping every single fish in a giant aquarium!",
              ) +
              rpCard(
                "what",
                "What HLL (HyperLogLog) is",
                "<b>HLL (HyperLogLog)</b> is a probabilistic algorithm that estimates <b>cardinality (the number of distinct elements in a stream)</b>. Instead of storing every unique user ID in <b>RAM (Random Access Memory)</b>, it hashes each ID into random-looking bits and tracks only the <b>maximum run of leading zeros</b> across a fixed table of tiny buckets.",
              ) +
              rpCard(
                "good",
                "Mind-blowing property",
                "Whether you count 10,000 users or 1 billion users, a Redis <b>HLL (HyperLogLog)</b> stays locked at a fixed <b>12 KB (kilobytes)</b>!",
              ),
          },
          {
            label: "2 · Why & Where",
            html: true,
            text:
              rpPill("Exact distinct counts blow up RAM", "warn") +
              rpFlow("100M user IDs in HashSet", "3.2 GB RAM → Crashes dashboard!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Trying to count <b>unique visitors to a mall</b> by photocopying every shopper's passport into filing cabinets — one holiday weekend fills the entire building, when all you needed was an approximate headcount!",
              ) +
              rpCard(
                "what",
                "Why and where HLL (HyperLogLog) is used",
                "Product analytics, ad platforms, and security monitors constantly ask: <i>“How many unique visitors saw this ad today?”</i> or <i>“How many distinct IP (Internet Protocol) addresses hit our endpoint?”</i> Storing 100 million 32-byte IDs per metric takes <b>3.2 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b> — multiply by 1,000 dashboards and you need terabytes. <b>HLL (HyperLogLog)</b> powers <b>Redis PFADD / PFCOUNT</b>, <b>BigQuery APPROX_COUNT_DISTINCT</b>, <b>ClickHouse uniqHLL12</b>, and <b>Presto / Trino</b>.",
              ) +
              rpCard(
                "why",
                "When ~1% error is completely fine",
                "Nobody makes a different product decision between <code>10,042,118</code> and <code>10,000,000</code> <b>DAU (Daily Active Users)</b> — saving 99.999% of memory is an instant win.",
              ),
          },
          {
            label: "3 · Coin-Flip Idea",
            html: true,
            text:
              rpPill("Rare streaks reveal crowd size", "info") +
              rpFlow("Max streak of k heads", "Estimated tries ≈ 2^k", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking into a room where someone tells you, <b>“I just flipped 10 heads in a row!”</b> — because 10 heads in a row only happens once in <code>2^10 = 1,024</code> tries, you immediately guess they flipped coins roughly 1,000 times!",
              ) +
              rpCard(
                "what",
                "The probability intuition",
                "For a fair coin: getting <code>1</code> head in a row has probability <code>1/2</code>; getting <code>3</code> heads in a row has probability <code>1/8</code>; getting <code>k</code> heads in a row has probability <code>1 / 2^k</code>. So if the longest streak observed across a stream of distinct visitors is <code>k</code>, roughly <code>2^k</code> distinct visitors have arrived — and duplicate visitors always produce the exact same hash, so they never inflate the streak!",
              ) +
              rpCard(
                "bad",
                "The catch with 1 tracker",
                "One lucky coin-flipper could get 10 heads on their very first try and make 1 visitor look like 1,024! That is why HLL splits traffic across thousands of independent buckets.",
              ),
          },
          {
            label: "4 · Leading Zeros",
            html: true,
            text:
              rpPill("64-bit hash = digital coin flips", "info") +
              rpFlow("hash(\"u42\") = 0000101...", "4 leading zeros → record 5 (ρ = 5)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Turning every user ID into a <b>deterministic barcode of 0s and 1s</b> where <code>0</code> means Heads and <code>1</code> means Tails — the same user always gets the exact same barcode, so repeat visits never double-count!",
              ) +
              rpCard(
                "what",
                "How bits turn into a tiny register number",
                "<b>HLL (HyperLogLog)</b> hashes each incoming item into a uniform 64-bit binary number. It uses the first <code>14</code> bits to pick a bucket index (<code>0</code> to <code>16,383</code>), and counts the <b>leading zeros</b> in the remaining <code>50</code> bits (specifically <code>ρ = leading_zeros + 1</code>, the position of the first <code>1</code>). Each bucket only stores the <i>maximum</i> value of <code>ρ</code> seen so far — a tiny integer from <code>0</code> to <code>51</code> that fits in just <b>6 bits</b>!",
              ) +
              rpCard(
                "good",
                "Idempotent by design",
                "Seeing the same user 10,000 times hashes to the exact same bucket and same <code>ρ</code>, leaving the register completely unchanged.",
              ),
          },
          {
            label: "5 · Buckets (m=16k)",
            html: true,
            text:
              rpPill("16,384 buckets + harmonic mean", "ok") +
              rpFlow("m = 16,384 buckets", "Harmonic mean → ±0.81% std error", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking <b>16,384 separate coin-flipping tables</b> instead of one person — even if one table gets wildly lucky, averaging all 16,384 tables with a <b>harmonic mean</b> cancels out the outliers!",
              ) +
              rpCard(
                "what",
                "Why harmonic mean beats arithmetic mean",
                "<b>HLL (HyperLogLog)</b> splits items across <code>m = 2^14 = 16,384</code> registers (buckets). Instead of a normal average (which one lucky outlier of <code>2^25</code> would ruin), it uses the <b>harmonic mean</b> (<code>α × m² / Σ 2^(-M[i])</code>), which naturally dampens extreme spikes. The resulting standard error is <code>1.04 / sqrt(m)</code> = <code>1.04 / 128 ≈ 0.81%</code>.",
              ) +
              rpCard(
                "why",
                "Tunable accuracy",
                "Want tighter accuracy? Quadruple the buckets (<code>m = 65,536</code>, 48 KB) to halve the error to <b>~0.41%</b>.",
              ),
          },
          {
            label: "6 · Memory Saving",
            html: true,
            text:
              rpPill("16,384 × 6 bits = 12 KB!", "ok") +
              rpFlow("Exact Set: 3.2 GB (100M users)", "HLL: 12 KB (260,000× smaller!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Replacing a <b>whole warehouse of 100 million index cards</b> with a <b>single 3-page notepad</b> — and still knowing the crowd size within 1%!",
              ) +
              rpCard(
                "what",
                "The exact 12 KB (kilobytes) math",
                "Here is the exact calculation interviewers love to see: <code>m = 2^14 = 16,384</code> buckets × <code>6 bits</code> per register = <code>98,304 bits</code> ÷ <code>8</code> = <b>12,288 bytes = 12 KB (kilobytes)</b>. Compare that to storing 100 million 32-byte user IDs in a hash set (~<b>3.2 GB (gigabytes)</b> + pointer overhead). Even tracking 10,000 separate pages or ad campaigns with HLL uses only ~<b>120 MB (megabytes)</b> total!",
              ) +
              rpCard(
                "good",
                "Fixed upper bound",
                "Even if traffic spikes 100× during a viral event, your <b>HLL (HyperLogLog)</b> never allocates a single extra byte.",
              ),
          },
          {
            label: "7 · Merging Unions",
            html: true,
            text:
              rpPill("Distributed merge · Element-wise MAX", "ok") +
              rpFlow("Day 1 HLL + Day 2 HLL", "bucket[i] = MAX(A[i], B[i]) → Weekly Unique!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Combining <b>high-score boards from 10 arcade locations</b>: for each game cabinet, you just keep the <b>higher score</b> between Location A and Location B — no need to replay any games!",
              ) +
              rpCard(
                "what",
                "How HLL (HyperLogLog) merges across shards and time",
                "You cannot add daily unique counts (<code>Mon DAU + Tue DAU</code> double-counts returning users!). With <b>HLL (HyperLogLog)</b>, merging two sketches <code>A</code> and <code>B</code> with the same bucket count <code>m</code> is trivial: for every index <code>i</code> from <code>0</code> to <code>16,383</code>, set <code>C[i] = MAX(A[i], B[i])</code>. This exact union takes microseconds (for example, Redis <code>PFMERGE</code>) and works across distributed shards, regions, or rolling 7-day / 30-day windows.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "<b>HLL (HyperLogLog)</b> merges <i>unions</i> cleanly with zero extra error, but <i>intersections</i> (using inclusion-exclusion: <code>|A| + |B| - |A ∪ B|</code>) can have large relative error when the overlap is tiny.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "HyperLogLog Estimation & Merge Pipeline",
        subtitle: "How a stream of 100 million user IDs compresses into 12 KB (kilobytes) of registers and merges cleanly across shards.",
        chain: ["64-bit hash ID", "First 14 bits → bucket", "Count leading zeros", "Keep MAX per bucket", "Harmonic mean / PFMERGE"],
        items: [
          {
            badge: "Hash",
            label: "Hash each ID into 64 random-looking bits",
            detail: "Deterministic hashing ensures duplicate visits always map to the same bucket and same bit pattern.",
            tone: "info",
          },
          {
            badge: "Bucket",
            label: "Split into 16,384 registers (12 KB)",
            detail: "First 14 bits pick 1 of 16,384 buckets; remaining 50 bits determine leading zeros (stored in 6 bits per bucket).",
            tone: "info",
          },
          {
            badge: "Estimate",
            label: "Combine buckets via harmonic mean",
            detail: "Harmonic mean suppresses lucky outliers to deliver ~0.81% standard error across millions or billions of items.",
            tone: "ok",
          },
          {
            badge: "Merge",
            label: "Union shards with element-wise MAX",
            detail: "Combine regional shards or daily HLLs into weekly/monthly counts via bucket[i] = MAX(A[i], B[i]) with zero extra error.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to build HLL (HyperLogLog) from coin-flip intuition to 12 KB (kilobytes) memory math and shard-merging unions."],
      learned: 3,
    }),

    base({
      short: "Real Systems",
      tag: "TECHNIQUE",
      title: "Four probabilistic structures powering real production systems",
      scene: {
        kind: "prob-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Production probabilistic toolkit",
        moments: [
          {
            label: "1/4 · Bloom Filters",
            html: true,
            text:
              rpPill("Membership · LSM-Trees, CDNs & Browsers", "info") +
              rpFlow("Query key across 20 SSTables", "Bloom skips 19 → 1 disk read!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>table of contents taped to the front of every storage box</b> in a garage — instead of opening 20 heavy boxes to find a wrench, you skip 19 boxes in seconds and open only the 1 likely match!",
              ) +
              rpCard(
                "what",
                "Where Bloom Filters shine in production",
                "• <b>LSM-Tree (Log-Structured Merge-Tree) databases</b> (<b>RocksDB, Cassandra, LevelDB, HBase</b>): attach a Bloom Filter to every immutable <b>SSTable (Sorted String Table)</b> file so missing keys skip disk seeks.<br/>• <b>CDN (Content Delivery Network) caches</b> (<b>Akamai, Cloudflare</b>): avoid caching “one-hit-wonder” URLs until a Bloom Filter confirms the URL was seen at least once before.<br/>• <b>Web browsers & crawlers</b>: check billions of visited URLs or malicious links locally in a few <b>MB (megabytes)</b>.",
              ) +
              rpCard(
                "good",
                "Measured impact",
                "Cuts unnecessary disk I/O (Input/Output) by <b>90–99%</b> on read-heavy key-value workloads.",
              ),
          },
          {
            label: "2/4 · HyperLogLog",
            html: true,
            text:
              rpPill("Distinct Count · Redis, BigQuery & ClickHouse", "ok") +
              rpFlow("PFADD + PFMERGE across shards", "Real-time DAU / MAU in 12 KB/metric", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Having a <b>tiny pocket clicker at every stadium gate</b> that can magically merge counts across all 10 gates without double-counting fans who walked out and re-entered!",
              ) +
              rpCard(
                "what",
                "Where HLL (HyperLogLog) shines in production",
                "• <b>Redis</b>: built-in <code>PFADD</code>, <code>PFCOUNT</code>, and <code>PFMERGE</code> use <b>12 KB (kilobytes)</b> per key for real-time unique visitor counters (<b>DAU (Daily Active Users)</b> and <b>MAU (Monthly Active Users)</b>).<br/>• <b>Analytics warehouses</b>: <b>Google BigQuery</b> (<code>APPROX_COUNT_DISTINCT</code>), <b>PostgreSQL</b> (<code>postgresql-hll</code>), <b>ClickHouse</b>, and <b>Presto / Trino</b> run billion-row <code>COUNT(DISTINCT)</code> queries in milliseconds instead of minutes.<br/>• <b>Security &amp; AdTech</b>: track unique IP (Internet Protocol) addresses per <b>DDoS (Distributed Denial of Service)</b> rule or unique ad impressions per campaign.",
              ) +
              rpCard(
                "good",
                "Roll-up superpower",
                "Store one 12 KB HLL per hour, then merge any arbitrary 24-hour, 7-day, or 30-day window on the fly.",
              ),
          },
          {
            label: "3/4 · Count-Min Sketch",
            html: true,
            text:
              rpPill("Frequency · Never underestimates", "warn") +
              rpFlow("d rows × w columns of counters", "Write: +1 all d · Read: MIN(d cells)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tracking <b>which songs are requested most at a radio station</b> using 4 separate shared tally sheets — because other songs might share a box and inflate a tally, you trust the <b>smallest tally</b> among the 4 sheets!",
              ) +
              rpCard(
                "what",
                "How CMS (Count-Min Sketch) works",
                "Think of a <b>CMS (Count-Min Sketch)</b> as a 2-dimensional Counting Bloom Filter: a grid of <code>d</code> rows (one hash function per row) by <code>w</code> columns of integer counters. On every event (e.g., hashtag <code>#worldcup</code>), increment 1 cell in each of the <code>d</code> rows. On read, return the <b>MIN</b> of those <code>d</code> cells. Because collisions only add positive noise, <b>CMS (Count-Min Sketch)</b> <i>never underestimates</i> — it only slightly overestimates low-frequency items.",
              ) +
              rpCard(
                "good",
                "Real-world uses",
                "Trending hashtags, network heavy-hitter detection, <b>DDoS (Distributed Denial of Service)</b> rate limiting, and query-frequency estimation inside <b>RedisBloom</b> and <b>Apache Spark</b>.",
              ),
          },
          {
            label: "4/4 · T-Digest / Top-K",
            html: true,
            text:
              rpPill("Percentiles & Heavy Hitters · Tiny RAM", "info") +
              rpFlow("Millions of latency samples", "T-Digest → p99 in ~10 KB (mergeable!)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Drawing a <b>zoomed-in map of a marathon</b> where you group the middle crowd into big clusters, but keep <b>razor-sharp detail on the fastest 1% and slowest 1%</b> runners!",
              ) +
              rpCard(
                "what",
                "T-Digest (percentiles) & Top-K (heavy hitters)",
                "• <b>T-Digest</b> (and <b>DDSketch</b>): compresses millions of streaming latency readings into ~<b>10 KB (kilobytes)</b> of weighted centroids — keeping coarse buckets near the median (<code>p50</code>) and tiny, high-precision buckets at the tails (<code>p99 (99th percentile)</code>, <code>p99.9</code>). Used by <b>Elasticsearch</b>, <b>Datadog</b>, and <b>Prometheus</b> to merge latency histograms across servers.<br/>• <b>Top-K (HeavyKeeper / Space-Saving)</b>: maintains a tiny fixed heap (e.g., top 100 items) alongside a sketch to list the hottest products, songs, or search queries in real time.",
              ) +
              rpCard(
                "why",
                "Why you cannot average p99s",
                "Averaging per-server <code>p99 (99th percentile)</code> numbers is mathematically wrong — merging <b>T-Digest</b> sketches across servers gives an accurate global <code>p99</code> in kilobytes!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "The 4-Structure Probabilistic Toolkit",
        subtitle: "Match the exact question your system asks to the right sub-linear memory data structure.",
        chain: ["Is X in set?", "How many unique X?", "How often did X occur?", "What is p99 / Top-K?"],
        items: [
          {
            badge: "Membership",
            label: "Bloom Filter (or Cuckoo Filter)",
            detail: "Definite NO / Maybe YES in ~10 bits/item; shields SSTable (Sorted String Table) disk reads and CDN (Content Delivery Network) caches.",
            tone: "info",
          },
          {
            badge: "Distinct",
            label: "HLL (HyperLogLog)",
            detail: "Counts billions of unique items in 12 KB (kilobytes) (~0.81% error) with instant shard/time union merges.",
            tone: "ok",
          },
          {
            badge: "Frequency",
            label: "CMS (Count-Min Sketch)",
            detail: "Estimates per-item frequency using d×w counters and MIN on read; never underestimates.",
            tone: "warn",
          },
          {
            badge: "Quantiles",
            label: "T-Digest / Top-K",
            detail: "Computes mergeable p99 (99th percentile) latency and real-time heavy hitters in a few KB (kilobytes).",
            tone: "info",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to see how Bloom Filters, HLL (HyperLogLog), CMS (Count-Min Sketch), and T-Digest / Top-K power real production infrastructure."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the right probabilistic structure for 4 real system design scenarios",
      scene: {
        kind: "prob-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick by workload",
        moments: [
          {
            label: "Check Username",
            html: true,
            text:
              rpPill("Winner: Bloom Filter + DB check", "info") +
              rpFlow("Sign up \"@saurav_99\"", "Bloom: NO (<1 ms) · YES → Confirm in DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a <b>pocket index of taken license plates</b> before calling the vehicle-registry mainframe — 99% of brand-new plates get an instant green light in under a millisecond!",
              ) +
              rpCard(
                "what",
                "Why Bloom Filter + DB (Database) confirmation wins",
                "With 500 million existing usernames, an exact in-memory set takes ~<b>20 GB (gigabytes)</b> of <b>RAM (Random Access Memory)</b>. A <b>Bloom Filter</b> (~<b>600 MB (megabytes)</b> at 1% false positives) answers available usernames (<b>Definite NO</b>) in under <b>1 ms (milliseconds)</b> with zero <b>DB (Database)</b> queries. Only when the filter returns <b>Maybe YES</b> do we query the authoritative <b>DB (Database)</b> (with a unique index) to confirm whether the name is truly taken.",
              ) +
              rpCard(
                "bad",
                "Why Bloom Filter alone is NOT enough",
                "Never reject a signup solely on a Bloom Filter's Maybe YES — a 1% false positive would falsely tell a user their unique username is taken!",
              ),
          },
          {
            label: "Unique Daily Users",
            html: true,
            text:
              rpPill("Winner: HLL (HyperLogLog)", "ok") +
              rpFlow("100M events/day across 10 shards", "12 KB HLL/shard → PFMERGE in <1 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Equipping <b>10 regional ticket gates with 12 KB smart clickers</b> that merge into one stadium-wide headcount at midnight without ever storing a single ticket stub!",
              ) +
              rpCard(
                "what",
                "Why HLL (HyperLogLog) wins for DAU (Daily Active Users)",
                "Tracking 100 million <b>DAU (Daily Active Users)</b> across 10 regional shards with exact sets requires gigabytes of <b>RAM (Random Access Memory)</b> and massive network shuffles to deduplicate. With <b>HLL (HyperLogLog)</b>, each shard keeps a <b>12 KB (kilobytes)</b> sketch; merging all 10 shards takes microseconds via bucket-wise <code>MAX</code>, giving global daily, weekly, and monthly unique counts within <b>~0.81%</b> error.",
              ) +
              rpCard(
                "good",
                "When to switch to exact",
                "Use <b>HLL (HyperLogLog)</b> for dashboards and analytics; switch to an exact <b>DB (Database)</b> ledger only when billing per unique seat or auditing legal compliance.",
              ),
          },
          {
            label: "Trending Hashtags",
            html: true,
            text:
              rpPill("Winner: CMS (Count-Min Sketch) + Top-K", "warn") +
              rpFlow("500k posts/sec stream", "CMS estimates freq · Min-heap tracks Top 50", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>DJ keeping a compact tally grid for every song request</b> and updating a <b>Top-50 leaderboard</b> whenever a song's estimated count climbs past #50!",
              ) +
              rpCard(
                "what",
                "Why CMS (Count-Min Sketch) + Top-K heap wins",
                "A Bloom Filter only says yes/no (no counts), and <b>HLL (HyperLogLog)</b> only tells you how many <i>distinct</i> hashtags exist (not which ones are hottest). Pairing a <b>CMS (Count-Min Sketch)</b> (fixed few <b>MB (megabytes)</b> of counters) with a small <b>Top-K min-heap</b> (e.g., 50 items) tracks the hottest trending hashtags in real time across millions of events per second.",
              ) +
              rpCard(
                "good",
                "Time-window trick",
                "Rotate a fresh <b>CMS (Count-Min Sketch)</b> every 5 minutes and sum the last 12 sketches to compute a sliding 1-hour trending window.",
              ),
          },
          {
            label: "p99 Latency Alert",
            html: true,
            text:
              rpPill("Winner: T-Digest / DDSketch", "info") +
              rpFlow("100 API servers streaming latency", "Merge 10 KB T-Digests → Exact global p99", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Combining <b>detailed tail-end race times from 100 checkout lanes</b> so the store manager knows the true slowest 1% wait time across the entire supermarket — without saving every receipt!",
              ) +
              rpCard(
                "what",
                "Why T-Digest wins for p99 (99th percentile) alerting",
                "Storing every raw latency measurement from 100 <b>API (Application Programming Interface)</b> servers takes gigabytes, and simply averaging each server's <code>p99 (99th percentile)</code> produces mathematically garbage alerts. Each server maintains a ~<b>10 KB (kilobytes)</b> <b>T-Digest</b> (or <b>DDSketch</b>) with high accuracy in the extreme tail, ships it to the monitoring collector every 10 seconds, and merges all 100 digests to fire reliable <code>p99 &gt; 250 ms (milliseconds)</code> alerts.",
              ) +
              rpCard(
                "why",
                "Interview standout",
                "Calling out <i>“you can't average p99s across hosts — merge T-Digest or DDSketch instead”</i> is a classic senior-level systems signal.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to match the exact workload question to Bloom Filter, HLL (HyperLogLog), CMS (Count-Min Sketch), or T-Digest."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Bloom Filters & HyperLogLog in a system design interview",
      scene: {
        kind: "prob-interview",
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
              rpFlow("Exact sets → GBs of RAM", "Bloom (membership) · HLL (distinct) · CMS (freq)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Carrying a <b>compact Swiss Army knife of 4 sketches</b> instead of hauling a 40-gigabyte toolbox — each blade trades ~1% accuracy for 100× to 100,000× less memory!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“At billion-item scale, exact hash sets exhaust <b>RAM (Random Access Memory)</b>. When a ~1% bounded error is acceptable, I pick the probabilistic structure matching the question: a <b>Bloom Filter</b> (~10 bits/item, zero false negatives) to block wasted disk or <b>DB (Database)</b> lookups on missing keys; <b>HLL (HyperLogLog)</b> — 12 kilobytes, ~0.81% error, mergeable via MAX — for distinct counts like <b>DAU (Daily Active Users)</b>; <b>CMS (Count-Min Sketch)</b> + Top-K for heavy-hitter frequencies; and <b>T-Digest</b> for mergeable <code>p99 (99th percentile)</code> latency.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Maps every data structure to its exact query type, memory footprint, and error guarantee in 30 crisp seconds.",
              ),
          },
          {
            label: "Q1 · Delete in Bloom",
            html: true,
            text:
              rpPill("Classic follow-up · Deleting keys", "bad") +
              rpFlow("Flip 1 → 0 breaks shared bits", "Use Counting Bloom, Cuckoo, or Rebuild", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Switching from a <b>shared checkbox</b> (where erasing wipes out someone else) to a <b>small tally counter</b> (increment on add, decrement on delete)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“You cannot delete from a standard <b>Bloom Filter</b> because multiple keys share the same <code>1</code> bits — flipping a bit back to <code>0</code> can break another key and create a <b>false negative</b>. If deletes are required, I use a <b>Counting Bloom Filter</b> (4-bit counters per slot, ~4× memory, guarding against counter overflow), a <b>Cuckoo Filter</b> (stores compact fingerprints and supports deletes cleanly with lower space overhead), or I rotate/rebuild immutable filters per time window or <b>SSTable (Sorted String Table)</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Bonus point",
                "Mentioning <b>Cuckoo Filter</b> alongside <b>Counting Bloom Filter</b> shows up-to-date production awareness.",
              ),
          },
          {
            label: "Q2 · Exact vs Approx",
            html: true,
            text:
              rpPill("Engineering judgment · When NOT to approximate", "warn") +
              rpFlow("Billing / Auth / Inventory → Exact", "Analytics / Cache filter / Trending → Approx", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>rough estimate for how many people watched a parade</b> (approximate is great), but using an <b>exact cent-by-cent receipt at the bank</b> (errors are unacceptable)!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I never use probabilistic structures as the sole source of truth for money, billing, authentication, or inventory — an approximate balance or false rejection is unacceptable. Instead, I use them in two safe ways: (1) as a <b>fast pre-filter</b> in front of an exact <b>DB (Database)</b> (Bloom Filter: Definite NO skips disk, Maybe YES verifies on DB), or (2) for <b>analytics, observability, and rate-limiting metrics</b> where ±1% error has zero business downside.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Using a Bloom Filter alone to reject usernames or authorize tokens without falling back to the authoritative <b>DB (Database)</b> on Maybe YES.",
              ),
          },
          {
            label: "Q3 · HLL Memory Math",
            html: true,
            text:
              rpPill("Whiteboard math · 12 KB derivation", "info") +
              rpFlow("m = 2^14 = 16,384 buckets", "16,384 × 6 bits = 12 KB · Err = 1.04/√m ≈ 0.81%", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Knowing the <b>exact dimensions of a shipping container</b> by heart — two tiny formulas prove you truly understand why HLL never runs out of memory!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Standard Redis <b>HLL (HyperLogLog)</b> uses <code>p = 14</code> index bits, giving <code>m = 2^14 = 16,384</code> buckets. The remaining 50 bits of a 64-bit hash can have at most 50 leading zeros, so the max run length fits in <b>6 bits</b> per bucket. Total memory is <code>16,384 × 6 bits ÷ 8 = 12,288 bytes = 12 KB (kilobytes)</code>. Standard error is <code>1.04 / sqrt(16,384) = 1.04 / 128 ≈ 0.81%</code> — regardless of whether we count 1 million or 1 billion unique users.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Deriving <code>12 KB</code> and <code>0.81%</code> on the whiteboard in 20 seconds proves deep understanding rather than buzzword memorization.",
              ),
          },
          {
            label: "Q4 · Merge Shards",
            html: true,
            text:
              rpPill("Distributed scale · Parallel sketch merges", "ok") +
              rpFlow("N regional shards", "HLL: MAX(A,B) · Bloom: OR(A,B) · CMS: SUM(A,B)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Combining <b>progress reports from 10 branch offices</b> in one second because every branch used the exact same form layout and hash rules!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Probabilistic sketches shine in distributed systems because they are trivially mergeable as long as every shard uses the <b>same size and hash functions</b>: for <b>HLL (HyperLogLog)</b>, take the bucket-wise <code>MAX(A[i], B[i])</code> (like Redis <code>PFMERGE</code>) to get the exact union with zero extra error; for <b>Bloom Filters</b>, compute a bitwise <code>OR</code> for union; for <b>CMS (Count-Min Sketch)</b>, add cells element-wise (<code>A[r][c] + B[r][c]</code>). This lets us aggregate billions of events across regions in milliseconds.”</i>",
              ) +
              rpCard(
                "good",
                "Senior insight",
                "Always state the prerequisite: <i>identical hash functions, seed, and dimensions (<code>m</code>, <code>k</code>)</i> across all shards before merging!",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on Bloom deletes, exact vs approximate judgment, 12 KB HLL math, and shard merging."],
      learned: 5,
    }),
  ],
};
