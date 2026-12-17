import type { CacheWaitSpec } from "@/components/workflow/cacheRules";

/*
 * Caching on one food-app job: a user asks for the Pizza price. The cache answers in 2 ms, the database in 100 ms.
 * The database can answer 300 reads a second. All numbers are illustrative.
 */
export const cachingCompareScene: CacheWaitSpec = {
  kind: "cache-wait",
  topic: "compare",
  heading: "A cache, on one pizza price",
  choices: [],
  key: ["change"],
  say: {
    first: {
      title: "First ask",
      text: "A user asks for the pizza price. With no cache, the app asks the database: 100 ms. With a cache, the cache is empty (a miss), so the app asks the database too, then saves a copy.",
    },
    again: {
      title: "Ask again",
      text: "Another user asks for the same price. No cache: the database again, 100 ms. With a cache: the copy is there (a hit). 2 ms, and the database is not asked.",
    },
    change: {
      title: "The price changes",
      text: "The restaurant changes the price to ₹250. No cache: the next user reads the database and sees ₹250. With a cache: the copy still says ₹200. Fast, but old.",
    },
    rush: {
      title: "Rush hour",
      text: "1,000 users ask at once. No cache: all of them hit the database, which cannot keep up. With a cache: nearly all are hits, and the database stays calm.",
    },
    empty: {
      title: "The cache empties",
      text: "The cache restarts empty, or a very popular copy expires. Everyone misses at the same moment and the database takes the full rush. A cache protects the database only while it is warm. The fix: let one request rebuild the copy while the others wait, and give copies different expiry times.",
    },
  },
  out: {
    both: {
      title: "How they differ",
      why: [
        "Speed: a hit is about 50 times faster than the database, and it takes load off the database.",
        "Truth: the database is always right. The cache is a copy, so it can be old.",
        "Risk: if the cache is cold or gone, the database must take everything.",
      ],
      cost: "A cache buys speed and a calmer database. It costs freshness, and one more thing to run and keep in step",
    },
  },
  tools: [
    "A cache is a fast, small copy of data that is slow to get. Redis and Memcached are common caches.",
    "A hit is found in the cache. A miss is not found, so the app asks the database.",
    "Also at other layers: browsers, CDNs, and inside the database itself.",
  ],
};

const outcomes = (a: string, b: string, c: string) => ({ title: a, why: [b], cost: c });

export const cachingRatioScene: CacheWaitSpec = {
  kind: "cache-wait",
  topic: "ratio",
  heading: "Hit ratio: how often the cache has it",
  choices: [
    {
      id: "ratio",
      label: "Hit ratio",
      options: [
        ["50", "50%"],
        ["90", "90%"],
        ["99", "99%"],
      ],
      start: "50",
    },
  ],
  say: {
    quiet: { title: "Quiet hour", text: "10 reads a second. The database is calm at any hit ratio. You cannot tell a good cache from a poor one yet." },
    rush: {
      title: "Rush hour",
      text: "1,000 reads a second. Only misses reach the database, and it can answer 300 a second. Now the hit ratio decides everything.",
    },
  },
  out: {
    "ratio-50": outcomes(
      "50%: half still reach the database",
      "500 reads a second hit a database that can answer 300. It is overloaded, even with a cache.",
      "A low hit ratio barely helps, and the extra cache step still costs time",
    ),
    "ratio-90": outcomes(
      "90%: the database is fine",
      "100 reads a second reach the database. It is calm, and the average read is about 12 ms.",
      "Good for most apps. Each extra 1% of hits now matters more",
    ),
    "ratio-99": outcomes(
      "99%: almost nothing reaches the database",
      "10 reads a second reach the database, and the average read is about 3 ms.",
      "Hard to reach: it needs hot data, enough memory and a sensible TTL",
    ),
  },
  tools: [
    "Hit ratio = hits ÷ all reads. Watch it as a number in your monitoring.",
    "Average speed = ratio × 2 ms + (1 − ratio) × 100 ms.",
    "Misses cost more than hits save, so going from 90% to 99% matters more than 50% to 90%.",
  ],
};

const ttlStart = { id: "ttl", label: "Keep a copy for" } as const;
export const cachingTtlScene: CacheWaitSpec = {
  kind: "cache-wait",
  topic: "ttl",
  heading: "Stale data: TTL or delete",
  key: ["ask"],
  choices: [
    {
      ...ttlStart,
      options: [
        ["10s", "10 seconds"],
        ["5m", "5 minutes"],
        ["1h", "1 hour"],
      ],
      start: "1h",
    },
    {
      id: "change",
      label: "When the price changes",
      options: [
        ["wait", "Wait for expiry"],
        ["delete", "Delete the copy"],
      ],
      start: "wait",
    },
  ],
  say: {
    fill: { title: "Save a copy", text: "A miss fills the cache. The copy gets a TTL: a time limit after which it is thrown away." },
    change: {
      title: "The price changes",
      text: "The restaurant changes the price in the database. Wait for expiry: the cache does not know. Delete the copy: the app also removes the cached price.",
    },
    ask: {
      title: "A user asks",
      text: "Wait for expiry: a hit, but with the old price, ₹200. Delete the copy: a miss, one slow read, and the user gets ₹250.",
    },
    later: {
      title: "Time passes",
      text: "Wait for expiry: the copy finally expires and the next ask gets ₹250. Delete the copy: later asks are fast hits with the right price.",
    },
  },
  out: {
    "ttl-wait": {
      title: "Simple, but old for up to the TTL",
      why: [
        "A short TTL shows old data for less time, but the database is asked more often.",
        "A long TTL is the opposite: fewer database reads, older data.",
      ],
      cost: "Fine for data that may be a little old, like a menu or a view count",
    },
    "ttl-delete": {
      title: "Delete on write: fresh, with one slow read",
      why: ["The app removes the copy when it changes the data, so the next read fetches the new value.", "Keep a TTL too, in case a delete is missed."],
      cost: "Your code must delete the right key every time data changes",
    },
  },
  tools: [
    "TTL (time to live): Redis EXPIRE, or a header like Cache-Control max-age.",
    "Invalidation: delete or update the cached copy when the data changes.",
    "Prices, stock and balances need short TTLs or delete-on-write.",
  ],
};

export const cachingWriteScene: CacheWaitSpec = {
  kind: "cache-wait",
  topic: "write",
  heading: "Who fills the cache: cache-aside or write-through",
  choices: [
    {
      id: "pattern",
      label: "Pattern",
      options: [
        ["aside", "Cache-aside"],
        ["through", "Write-through"],
      ],
      start: "aside",
    },
  ],
  say: {
    read: { title: "A read", text: "A read misses. The app reads the database and saves a copy. Both patterns start the same way." },
    write: {
      title: "A write",
      text: "The price changes. Cache-aside: the app writes the database and deletes the cached copy. Write-through: the app writes the cache and the database together.",
    },
    again: {
      title: "Read again",
      text: "Cache-aside: the copy was deleted, so this read is a slow miss that refills it. Write-through: the copy is already fresh, so it is a fast hit.",
    },
  },
  out: {
    "write-aside": {
      title: "Cache-aside: the app fills it on demand",
      why: ["Only data that is read gets cached.", "The first read after a write is slow."],
      cost: "Simple and the usual default. The app has two places to talk to",
    },
    "write-through": {
      title: "Write-through: the cache is always fresh",
      why: ["Every write updates both, so reads after a write are fast.", "Items that nobody reads also take space."],
      cost: "Slower writes, and more memory used",
    },
  },
  tools: [
    "Cache-aside (lazy loading) is the default with Redis or Memcached.",
    "Write-through suits data that is read right after it is written.",
    "Write-back: write the cache first, the database later. Fast, but data can be lost if the cache dies.",
  ],
};

export const cachingEvictScene: CacheWaitSpec = {
  kind: "cache-wait",
  topic: "evict",
  heading: "A full cache: what gets removed",
  choices: [
    {
      id: "rule",
      label: "When full, remove",
      options: [
        ["lru", "Used longest ago (LRU)"],
        ["lfu", "Used the fewest times (LFU)"],
      ],
      start: "lru",
    },
  ],
  say: {
    full: { title: "A full cache", text: "A cache has limited memory. Here it holds 3 items. Pizza is used a lot, but not in the last 10 minutes (10m ago)." },
    new: { title: "Something new arrives", text: "A new item, Salad, must be saved. Something has to go. The rule you pick decides what." },
    ask: { title: "A user asks for Pizza", text: "See what the rule cost: is the favourite still there?" },
  },
  out: {
    "evict-lru": {
      title: "LRU: idle things leave",
      why: ["It assumes what was used recently will be used again.", "Pizza was popular, but quiet for a while, so it left."],
      cost: "Simple and very common. A long scan of rare items can push out good ones",
    },
    "evict-lfu": {
      title: "LFU: rarely used things leave",
      why: ["It keeps what is popular overall.", "Pizza stayed. Pasta, used once, left."],
      cost: "Needs a counter for each item, and old favourites can stay too long",
    },
  },
  tools: [
    "Redis: maxmemory-policy allkeys-lru or allkeys-lfu.",
    "Evicting is normal: a cache is a copy, so nothing is lost.",
  ],
};
