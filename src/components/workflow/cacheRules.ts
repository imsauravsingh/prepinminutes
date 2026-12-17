/*
 * CacheWait: the rules. One food app: a user asks the App for the Pizza price. The App can ask a Cache (fast, 2 ms) or the Database
 * (slow, 100 ms). Plain data in, the picture model and the strip facts out. CacheWait.tsx runs the stages; CacheArt.tsx draws.
 * Topics: compare (no cache vs cache), ratio (hit ratio), ttl (expiry and delete), write (cache-aside vs write-through), evict (LRU vs LFU).
 * All numbers are illustrative: hit 2 ms, miss 100 ms, the database can answer 300 reads a second.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type CacheOut = { title: string; why: string[]; cost: string };
export type CacheWaitSpec = {
  kind: "cache-wait";
  topic: "compare" | "ratio" | "ttl" | "write" | "evict";
  heading: string;
  choices: PromiseChoice[];
  say: Record<string, Said>;
  out: Record<string, CacheOut>;
  tools: string[];
  /** Stages that are the key moment: the picture gets an outline. */
  key?: string[];
};
export type CacheFact = { name: string; value: string; bad?: boolean };
export type CacheRun = { stages: string[]; outcome: string; caseLine: string };

export type Leg = "go" | "hot" | "stop" | "idle";
export type Cell = { k: string; v?: string; s: "fresh" | "stale" | "empty" | "out" | "new"; ttl?: number; use?: string; ago?: string };
export type Scene = {
  users: 1 | 3;
  usersLabel?: string;
  app: "ok" | "hot" | "down";
  cacheOn: boolean;
  cacheSt: "ok" | "hot" | "down";
  cells: Cell[];
  cacheMs?: string;
  dbSt: "ok" | "hot" | "down";
  dbValue: string;
  dbLoad?: number;
  dbMs?: string;
  u: Leg;
  c: Leg;
  d: Leg;
  note: string;
};

const DB_CAP = 300;
const HIT = 2;
const MISS = 100;
const P0 = "₹200";
const P1 = "₹250";

const STAGES: Record<CacheWaitSpec["topic"], string[]> = {
  compare: ["first", "again", "change", "rush", "empty"],
  ratio: ["quiet", "rush"],
  ttl: ["fill", "change", "ask", "later"],
  write: ["read", "write", "again"],
  evict: ["full", "new", "ask"],
};
export const TTL_NAME: Record<string, string> = { "10s": "10 seconds", "5m": "5 minutes", "1h": "1 hour" };
const TTL_PER_HOUR: Record<string, number> = { "10s": 360, "5m": 12, "1h": 1 };

export function runCache(spec: CacheWaitSpec, pick: Record<string, string>): CacheRun {
  const caseLine = spec.choices.map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id]).join(" · ");
  const outcome =
    spec.topic === "compare"
      ? "both"
      : spec.topic === "ratio"
        ? `ratio-${pick.ratio}`
        : spec.topic === "ttl"
          ? `ttl-${pick.change}`
          : spec.topic === "write"
            ? `write-${pick.pattern}`
            : `evict-${pick.rule}`;
  return { stages: STAGES[spec.topic], outcome, caseLine };
}

const bare = (): Scene => ({
  users: 1,
  app: "ok",
  cacheOn: true,
  cacheSt: "ok",
  cells: [{ k: "Pizza", s: "empty" }],
  dbSt: "ok",
  dbValue: `Pizza ${P0}`,
  u: "go",
  c: "idle",
  d: "idle",
  note: "",
});
const pizza = (s: Cell["s"], v = P0, extra: Partial<Cell> = {}): Cell => ({ k: "Pizza", v, s, ...extra });

/** Average speed of a read, and database reads a second, for a hit ratio (0..1) and a rate. */
export function ratioMath(ratio: number, rate: number) {
  const avg = ratio * HIT + (1 - ratio) * MISS;
  const dbq = Math.round(rate * (1 - ratio));
  return { avg, dbq, load: (dbq / DB_CAP) * 100 };
}
const ms = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`;

/** The picture of one moment. `lane` only matters for the compare topic: "none" has no cache. */
export function cacheScene(spec: CacheWaitSpec, pick: Record<string, string>, stage: string, lane: "none" | "cache" = "cache"): Scene {
  const s = bare();
  if (spec.topic === "compare") {
    if (lane === "none") {
      s.cacheOn = false;
      s.cells = [];
      s.d = "go";
      s.dbMs = `${MISS} ms`;
      if (stage === "first") s.note = "No cache. The app asks the database. 100 ms.";
      if (stage === "again") s.note = "Same menu again. The app asks the database again. 100 ms.";
      if (stage === "change") {
        s.dbValue = `Pizza ${P1}`;
        s.note = "The app reads the database. The user sees the new price, always.";
      }
      if (stage === "rush" || stage === "empty") {
        s.users = 3;
        s.usersLabel = "1,000 users";
        s.app = "hot";
        s.dbSt = "down";
        s.dbLoad = 100;
        s.d = "hot";
        s.dbMs = "slow";
        s.dbValue = `Pizza ${P1}`;
        s.note = "Every user asks the database. It cannot keep up.";
      }
      return s;
    }
    if (stage === "first") {
      s.cells = [pizza("new")];
      s.c = "go";
      s.d = "go";
      s.cacheMs = "miss";
      s.dbMs = `${MISS} ms`;
      s.note = "Miss: the cache is empty. The app asks the database, then saves a copy.";
    } else if (stage === "again") {
      s.cells = [pizza("fresh")];
      s.c = "go";
      s.cacheMs = `${HIT} ms`;
      s.note = "Hit: the cache has the copy. The database is not asked.";
    } else if (stage === "change") {
      s.cells = [pizza("stale", P0)];
      s.dbValue = `Pizza ${P1}`;
      s.c = "go";
      s.cacheMs = `${HIT} ms`;
      s.note = "The price changed to ₹250. The cache still holds ₹200, so the user sees the old price.";
    } else if (stage === "rush") {
      s.users = 3;
      s.usersLabel = "1,000 users";
      s.cells = [pizza("fresh", P1)];
      s.dbValue = `Pizza ${P1}`;
      s.c = "go";
      s.cacheMs = `${HIT} ms`;
      s.dbLoad = 5;
      s.note = "Almost every user is a hit. The database stays calm.";
    } else {
      s.users = 3;
      s.usersLabel = "1,000 users";
      s.app = "hot";
      s.cells = [pizza("empty", P1)];
      s.cacheMs = "empty";
      s.dbValue = `Pizza ${P1}`;
      s.dbSt = "down";
      s.dbLoad = 100;
      s.c = "go";
      s.d = "hot";
      s.dbMs = "slow";
      s.note = "The cache restarted empty, or the hot key expired. Everyone misses at once and the database takes it all.";
    }
    return s;
  }

  if (spec.topic === "ratio") {
    const r = Number(pick.ratio) / 100;
    const rate = stage === "quiet" ? 10 : 1000;
    const m = ratioMath(r, rate);
    s.users = stage === "quiet" ? 1 : 3;
    s.usersLabel = `${rate.toLocaleString("en-US")} reads/s`;
    s.cells = [pizza("fresh")];
    s.c = "go";
    s.cacheMs = `${HIT} ms`;
    s.dbMs = `${MISS} ms`;
    s.dbLoad = Math.min(100, Math.round(m.load));
    s.d = m.dbq === 0 ? "idle" : m.load > 100 ? "stop" : m.load > 60 ? "hot" : "go";
    s.dbSt = m.load > 100 ? "down" : m.load > 60 ? "hot" : "ok";
    s.app = m.load > 100 ? "hot" : "ok";
    s.note =
      stage === "quiet"
        ? `Few users: ${m.dbq} database reads a second. Any hit ratio is fine.`
        : `${pick.ratio}% hits: the database gets ${m.dbq} reads a second. It can answer ${DB_CAP}.`;
    return s;
  }

  if (spec.topic === "ttl") {
    const wait = pick.change !== "delete";
    const ttl = TTL_NAME[pick.ttl] ?? pick.ttl;
    if (stage === "fill") {
      s.cells = [pizza("new", P0, { ttl: 1 })];
      s.c = "go";
      s.d = "go";
      s.cacheMs = "miss";
      s.dbMs = `${MISS} ms`;
      s.note = `A miss fills the cache. The copy gets a time limit (TTL): ${ttl}.`;
    } else if (stage === "change") {
      s.dbValue = `Pizza ${P1}`;
      s.d = "go";
      s.u = "idle";
      s.dbMs = "write";
      s.cells = wait ? [pizza("stale", P0, { ttl: 0.6 })] : [pizza("out", P0)];
      s.c = wait ? "idle" : "go";
      s.cacheMs = wait ? undefined : "delete";
      s.note = wait
        ? "The restaurant changes the price in the database. The cache does not know."
        : "The restaurant changes the price in the database, and the app deletes the cached copy.";
    } else if (stage === "ask") {
      s.dbValue = `Pizza ${P1}`;
      if (wait) {
        s.cells = [pizza("stale", P0, { ttl: 0.5 })];
        s.c = "go";
        s.cacheMs = `${HIT} ms`;
        s.note = "A hit, so it is fast. But it is the old price, ₹200.";
      } else {
        s.cells = [pizza("new", P1, { ttl: 1 })];
        s.c = "go";
        s.d = "go";
        s.cacheMs = "miss";
        s.dbMs = `${MISS} ms`;
        s.note = "A miss, so one slow read. The new price ₹250 is saved in the cache.";
      }
    } else {
      s.dbValue = `Pizza ${P1}`;
      if (wait) {
        s.cells = [pizza("new", P1, { ttl: 1 })];
        s.c = "go";
        s.d = "go";
        s.cacheMs = "expired";
        s.dbMs = `${MISS} ms`;
        s.note = `After ${ttl} the copy expires. The next ask reads the database and gets ₹250.`;
      } else {
        s.cells = [pizza("fresh", P1, { ttl: 0.8 })];
        s.c = "go";
        s.cacheMs = `${HIT} ms`;
        s.note = "Later asks are hits again, with the new price.";
      }
    }
    return s;
  }

  if (spec.topic === "write") {
    const through = pick.pattern === "through";
    if (stage === "read") {
      s.cells = [pizza("new")];
      s.c = "go";
      s.d = "go";
      s.cacheMs = "miss";
      s.dbMs = `${MISS} ms`;
      s.note = "A read misses. The app reads the database and saves a copy in the cache.";
    } else if (stage === "write") {
      s.dbValue = `Pizza ${P1}`;
      s.u = "go";
      s.d = "go";
      s.c = "go";
      s.dbMs = "write";
      if (through) {
        s.cells = [pizza("new", P1)];
        s.cacheMs = "write";
        s.note = "Write-through: the app writes the cache and the database together. Both say ₹250.";
      } else {
        s.cells = [pizza("out", P0)];
        s.cacheMs = "delete";
        s.note = "Cache-aside: the app writes the database and deletes the cached copy.";
      }
    } else if (through) {
      s.dbValue = `Pizza ${P1}`;
      s.cells = [pizza("fresh", P1)];
      s.c = "go";
      s.cacheMs = `${HIT} ms`;
      s.note = "The next read is a hit. The copy is already fresh.";
    } else {
      s.dbValue = `Pizza ${P1}`;
      s.cells = [pizza("new", P1)];
      s.c = "go";
      s.d = "go";
      s.cacheMs = "miss";
      s.dbMs = `${MISS} ms`;
      s.note = "The copy was deleted, so this read is a miss: one slow read, then it is saved again.";
    }
    return s;
  }

  // evict: a cache that holds only 3 items
  const lru = pick.rule !== "lfu";
  const base: Cell[] = [
    { k: "Pizza", s: "fresh", use: "9 uses", ago: "10m ago" },
    { k: "Pasta", s: "fresh", use: "1 use", ago: "1m ago" },
    { k: "Soup", s: "fresh", use: "4 uses", ago: "2m ago" },
  ];
  const victim = lru ? 0 : 1;
  s.cacheSt = "hot";
  if (stage === "full") {
    s.cells = base;
    s.c = "idle";
    s.u = "idle";
    s.note = "The cache holds only 3 items, and it is full.";
  } else if (stage === "new") {
    s.cells = base.map((c, i) => (i === victim ? { ...c, s: "out" as const } : c));
    s.c = "go";
    s.d = "go";
    s.cacheMs = "full";
    s.dbMs = `${MISS} ms`;
    s.dbValue = "Salad ₹120";
    s.note = lru
      ? "Salad arrives. The cache removes Pizza: it was used longest ago."
      : "Salad arrives. The cache removes Pasta: it was used the fewest times.";
  } else {
    s.cells = base.map((c, i) => (i === victim ? { k: "Salad", s: "fresh" as const, use: "1 use", ago: "now" } : c));
    s.c = "go";
    if (lru) {
      s.d = "go";
      s.cacheMs = "miss";
      s.dbMs = `${MISS} ms`;
      s.note = "A user asks for Pizza. It was removed, so this is a slow miss, though Pizza is the favourite.";
    } else {
      s.cacheMs = `${HIT} ms`;
      s.note = "A user asks for Pizza. It stayed, so this is a fast hit.";
    }
  }
  return s;
}

/** The strip under the picture: what is true at this stage. */
export function cacheFacts(spec: CacheWaitSpec, pick: Record<string, string>, stage: string): CacheFact[] {
  if (spec.topic === "compare") {
    const f: Record<string, [string, string, boolean, boolean, string]> = {
      first: ["100 ms", "100 ms, then a copy is saved", false, false, "Same work · one extra step"],
      again: ["100 ms again", "2 ms", true, false, "Database asked each time · database not asked"],
      change: ["New price, always", "Old price ₹200 (stale)", false, true, "Always right, slow · fast, can be wrong"],
      rush: ["Database overloaded", "2 ms, database calm", true, false, "Slow and fragile · fast and calm"],
      empty: ["Database overloaded", "Database overloaded until it refills", true, true, "Same as before · the cache cannot hide it"],
    };
    const [a, b, badA, badB, cost] = f[stage];
    return [
      { name: "No cache: user sees", value: a, bad: badA },
      { name: "With cache: user sees", value: b, bad: badB },
      { name: "Cost, no cache · cache", value: cost },
    ];
  }
  if (spec.topic === "ratio") {
    const r = Number(pick.ratio) / 100;
    const m = ratioMath(r, stage === "quiet" ? 10 : 1000);
    const over = m.load > 100;
    return [
      { name: "Average speed", value: ms(m.avg) },
      { name: "Database reads a second", value: `${m.dbq} of ${DB_CAP}`, bad: over },
      { name: "Database", value: over ? "Overloaded" : m.load > 60 ? "Busy" : "Calm", bad: over },
    ];
  }
  if (spec.topic === "ttl") {
    const wait = pick.change !== "delete";
    const t: Record<string, string> = {
      fill: wait ? "Pizza ₹200" : "Pizza ₹200",
      change: wait ? "Still ₹200 (old)" : "Nothing (deleted)",
      ask: wait ? "₹200 (old)" : "₹250 (new)",
      later: "₹250 (new)",
    };
    const stale = wait && (stage === "change" || stage === "ask");
    return [
      { name: "User sees", value: t[stage], bad: stale },
      { name: "Old price can last", value: wait ? `up to ${TTL_NAME[pick.ttl]}` : "No time: deleted at once", bad: wait && pick.ttl === "1h" },
      {
        name: "Database reads a day, this item",
        value: wait ? `${TTL_PER_HOUR[pick.ttl] * 24}` : "1 for each change",
        bad: wait && pick.ttl === "10s",
      },
    ];
  }
  if (spec.topic === "write") {
    const through = pick.pattern === "through";
    const t: Record<string, [string, string, string]> = {
      read: ["100 ms (miss)", "Copy saved", "One slow read first"],
      write: through
        ? ["Write done", "Updated to ₹250", "Writes are slower: two places"]
        : ["Write done", "Copy deleted", "Fast write, simple"],
      again: through ? ["2 ms (hit)", "Fresh ₹250", "Fast, but stores items nobody reads"] : ["100 ms (miss)", "Saved again", "One slow read after each write"],
    };
    const [a, b, c] = t[stage];
    return [
      { name: "User sees", value: a, bad: a.includes("miss") && stage === "again" },
      { name: "Cache holds", value: b },
      { name: "Cost", value: c },
    ];
  }
  const lru = pick.rule !== "lfu";
  const t: Record<string, [string, string, string, boolean]> = {
    full: ["Nothing yet", lru ? "Used longest ago" : "Used the fewest times", "Cache is full", false],
    new: [lru ? "Pizza" : "Pasta", lru ? "Used longest ago" : "Used the fewest times", "Salad takes its place", false],
    ask: [
      lru ? "Pizza" : "Pasta",
      lru ? "Used longest ago" : "Used the fewest times",
      lru ? "Pizza: miss, 100 ms" : "Pizza: hit, 2 ms",
      lru,
    ],
  };
  const [a, b, c, bad] = t[stage];
  return [
    { name: "Removed", value: a },
    { name: "Rule", value: b },
    { name: "Next ask for Pizza", value: c, bad },
  ];
}
