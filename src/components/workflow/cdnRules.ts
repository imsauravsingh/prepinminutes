/*
 * CdnWait: the rules. One food app, one dish photo. The origin is in Mumbai. Users sit in Delhi (near) and New York (far).
 * A CDN keeps copies at edges close to users. Plain data in, the picture model and the strip facts out.
 * CdnWait.tsx runs the stages; CdnArt.tsx draws. Topics: compare (no CDN vs CDN), path (edge hit or miss), fresh (wait, purge,
 * new name), kind (what to cache), shield (origin shield).
 * Illustrative numbers: Delhi to origin 40 ms, edge hit 5 ms, edge miss 50 ms. New York to origin 250 ms, edge hit 10 ms.
 */
import type { PromiseChoice } from "./promiseRules";
import type { Said } from "./sceneTypes";

export type CdnOut = { title: string; why: string[]; cost: string };
export type CdnWaitSpec = {
  kind: "cdn-wait";
  topic: "compare" | "path" | "fresh" | "kind" | "shield";
  heading: string;
  choices: PromiseChoice[];
  say: Record<string, Said>;
  out: Record<string, CdnOut>;
  tools: string[];
  /** Stages that are the key moment: the picture gets an outline. */
  key?: string[];
};
export type CdnFact = { name: string; value: string; bad?: boolean };
export type CdnRun = { stages: string[]; outcome: string; caseLine: string };

export type Leg = "go" | "hot" | "stop" | "idle";
/** What an edge holds: nothing, an empty shelf, a good copy, a copy just saved, an old copy, or a copy just removed. */
export type Copy = "none" | "empty" | "fresh" | "new" | "stale" | "gone";
export type Place = {
  users: 0 | 1 | 3;
  edge: Copy;
  /** A short word inside the edge: how long it keeps the copy, or "old". */
  tag?: string;
  /** The time the user waited. */
  ms?: string;
  bad?: boolean;
  ue: Leg;
  eo: Leg;
};
export type Scene = {
  cdn: boolean;
  shield?: boolean;
  del: Place;
  ny: Place;
  so: Leg;
  origin: { st: "ok" | "hot" | "down"; load: number; asks?: string; file: "v1" | "v2" };
  note: string;
};

const NEAR = { name: "Delhi", km: "1,150 km", origin: 40, hit: 5, miss: 50 };
const FAR = { name: "New York", km: "12,500 km", origin: 250, hit: 10, miss: 250 };
const ms = (n: number) => `${n} ms`;

const STAGES: Record<CdnWaitSpec["topic"], string[]> = {
  compare: ["first", "again", "far", "rush", "change"],
  path: ["ask", "edge", "origin", "reply"],
  fresh: ["cached", "change", "ask", "later"],
  kind: ["ask", "edge", "reply"],
  shield: ["viral", "miss", "filled"],
};

export function runCdn(spec: CdnWaitSpec, pick: Record<string, string>): CdnRun {
  const caseLine = spec.choices.map((c) => c.options.find(([v]) => v === pick[c.id])?.[1] ?? pick[c.id]).join(" · ");
  if (spec.topic === "path") {
    const hit = pick.edge === "hit";
    return { stages: hit ? ["ask", "edge", "reply"] : STAGES.path, outcome: `path-${pick.edge}`, caseLine };
  }
  const outcome =
    spec.topic === "compare"
      ? "both"
      : spec.topic === "fresh"
        ? `fresh-${pick.fix}`
        : spec.topic === "kind"
          ? `kind-${pick.file}`
          : `shield-${pick.shield}`;
  return { stages: STAGES[spec.topic], outcome, caseLine };
}

const place = (p: Partial<Place> = {}): Place => ({ users: 0, edge: "empty", ue: "idle", eo: "idle", ...p });
const bare = (): Scene => ({
  cdn: true,
  del: place(),
  ny: place(),
  so: "idle",
  origin: { st: "ok", load: 0, file: "v1" },
  note: "",
});

/** The picture of one moment. `lane` only matters for the compare topic: "none" has no CDN. */
export function cdnScene(spec: CdnWaitSpec, pick: Record<string, string>, stage: string, lane: "none" | "cdn" = "cdn"): Scene {
  const s = bare();
  if (spec.topic === "compare") {
    if (lane === "none") {
      s.cdn = false;
      s.del.edge = s.ny.edge = "none";
      if (stage === "first" || stage === "again") {
        s.del = place({ users: 1, edge: "none", ue: "go", ms: ms(NEAR.origin) });
        s.origin = { st: "ok", load: stage === "first" ? 8 : 16, asks: stage === "first" ? "1 ask" : "asked again", file: "v1" };
        s.note = stage === "first" ? "The photo comes from Mumbai. 40 ms." : "Again from Mumbai. 40 ms. The origin works for every user.";
      }
      if (stage === "far") {
        s.ny = place({ users: 1, edge: "none", ue: "go", ms: ms(FAR.origin), bad: true });
        s.origin = { st: "ok", load: 16, asks: "1 ask", file: "v1" };
        s.note = "Across the world. 250 ms. Distance cannot be beaten.";
      }
      if (stage === "rush") {
        s.del = place({ users: 3, edge: "none", ue: "hot", ms: "slow", bad: true });
        s.ny = place({ users: 3, edge: "none", ue: "hot", ms: "slow", bad: true });
        s.origin = { st: "down", load: 100, asks: "1M asks", file: "v1" };
        s.note = "Everyone asks Mumbai. The origin cannot keep up.";
      }
      if (stage === "change") {
        s.del = place({ users: 1, edge: "none", ue: "go", ms: ms(NEAR.origin) });
        s.origin = { st: "ok", load: 16, asks: "1 ask", file: "v2" };
        s.note = "The photo changed. The next user sees the new one at once.";
      }
      return s;
    }
    if (stage === "first") {
      s.del = place({ users: 1, edge: "new", tag: "1 year", ue: "go", eo: "go", ms: ms(NEAR.miss) });
      s.origin = { st: "ok", load: 8, asks: "1 ask", file: "v1" };
      s.note = "Miss: the edge has nothing. It asks Mumbai, then keeps a copy.";
    } else if (stage === "again") {
      s.del = place({ users: 1, edge: "fresh", tag: "1 year", ue: "go", ms: ms(NEAR.hit) });
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v1" };
      s.note = "Hit: the edge has the copy. Mumbai is not asked.";
    } else if (stage === "far") {
      s.del = place({ edge: "fresh", tag: "1 year" });
      s.ny = place({ users: 1, edge: "new", tag: "1 year", ue: "go", eo: "go", ms: ms(FAR.miss), bad: true });
      s.origin = { st: "ok", load: 16, asks: "1 ask", file: "v1" };
      s.note = "The first user pays for distance. After that, a copy waits nearby: 10 ms.";
    } else if (stage === "rush") {
      s.del = place({ users: 3, edge: "fresh", tag: "1 year", ue: "go", ms: ms(NEAR.hit) });
      s.ny = place({ users: 3, edge: "fresh", tag: "1 year", ue: "go", ms: ms(FAR.hit) });
      s.origin = { st: "ok", load: 4, asks: "a few asks", file: "v1" };
      s.note = "Edges answer almost everything. The origin stays calm.";
    } else {
      s.del = place({ users: 1, edge: "stale", tag: "old", ue: "go", ms: ms(NEAR.hit) });
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v2" };
      s.note = "The edge still holds the old photo. Fast, but old.";
    }
    return s;
  }

  if (spec.topic === "path") {
    const hit = pick.edge === "hit";
    const p = pick.place === "del" ? NEAR : FAR;
    const key = pick.place === "del" ? "del" : "ny";
    const near = (o: Partial<Place>) => (s[key] = place({ users: 1, edge: hit ? "fresh" : "empty", tag: hit ? "1 year" : undefined, ...o }));
    if (stage === "ask") {
      near({ ue: "go" });
      s.note = "A user asks for the photo. The request goes to the nearest edge.";
    } else if (stage === "edge") {
      near({ ue: "go" });
      s.note = hit ? "Hit: the edge has the photo." : "Miss: the edge has nothing yet.";
    } else if (stage === "origin") {
      near({ ue: "go", eo: "go" });
      s.origin = { st: "ok", load: 10, asks: "1 ask", file: "v1" };
      s.note = `The edge asks Mumbai. ${p.km} away.`;
    } else if (hit) {
      near({ ue: "go", ms: ms(p.hit) });
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v1" };
      s.note = `Photo from the edge. ${p.hit} ms. Mumbai is not asked.`;
    } else {
      near({ edge: "new", tag: "1 year", ue: "go", eo: "go", ms: ms(p.miss), bad: key === "ny" });
      s.origin = { st: "ok", load: 10, asks: "1 ask", file: "v1" };
      s.note = "The photo comes back and the edge keeps a copy for the next user.";
    }
    return s;
  }

  if (spec.topic === "fresh") {
    const fix = pick.fix;
    const d = (o: Partial<Place>) => (s.del = place({ users: 1, ...o }));
    if (stage === "cached") {
      d({ edge: "fresh", tag: "old", ue: "go", ms: ms(NEAR.hit) });
      s.del.tag = "1 day";
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v1" };
      s.note = "The edge keeps the photo. Fast.";
    } else if (stage === "change") {
      s.origin = { st: "ok", load: 0, file: "v2" };
      if (fix === "purge") {
        d({ edge: "gone", tag: "removed" });
        s.note = "The restaurant uploads a new photo. You tell the CDN to purge the old copy.";
      } else if (fix === "rename") {
        d({ edge: "fresh", tag: "1 year" });
        s.note = "The new photo gets a new file name: dish-v2.jpg. The old name is simply never asked for again.";
      } else {
        d({ edge: "stale", tag: "old" });
        s.note = "The restaurant uploads a new photo. The edge does not know. It keeps the old one.";
      }
    } else if (stage === "ask") {
      if (fix === "wait") {
        d({ edge: "stale", tag: "old", ue: "go", ms: ms(NEAR.hit), bad: true });
        s.origin = { st: "ok", load: 0, asks: "not asked", file: "v2" };
        s.note = "A user asks. The edge answers fast, with the old photo.";
      } else {
        d({ edge: "new", tag: "new", ue: "go", eo: "go", ms: ms(NEAR.miss) });
        s.origin = { st: "ok", load: 8, asks: "1 ask", file: "v2" };
        s.note = "The edge has no copy of this file, so it asks Mumbai and keeps the new photo.";
      }
    } else if (fix === "wait") {
      d({ edge: "new", tag: "new", ue: "go", eo: "go", ms: ms(NEAR.miss) });
      s.origin = { st: "ok", load: 8, asks: "1 ask", file: "v2" };
      s.note = "The timer ends. The old copy expires, so the edge fetches the new photo.";
    } else {
      d({ edge: "fresh", tag: "new", ue: "go", ms: ms(NEAR.hit) });
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v2" };
      s.note = "Everyone nearby now gets the new photo in 5 ms.";
    }
    return s;
  }

  if (spec.topic === "kind") {
    const f = pick.file;
    const tag = f === "photo" ? "1 year" : f === "menu" ? "60 s" : "never";
    const edge: Copy = f === "cart" ? "none" : stage === "ask" ? "empty" : "fresh";
    const d = (o: Partial<Place>) => (s.del = place({ users: 1, edge, tag: stage === "ask" ? undefined : tag, ...o }));
    if (stage === "ask") {
      d({ ue: "go" });
      s.note = f === "photo" ? "A dish photo: the same for everyone." : f === "menu" ? "The menu page: the same for everyone." : "Your cart: it belongs to you only.";
    } else if (stage === "edge") {
      if (f === "cart") {
        d({ ue: "go", eo: "go", tag: "never" });
        s.origin = { st: "ok", load: 10, asks: "1 ask", file: "v1" };
        s.note = "The edge must not keep this. It passes the request to Mumbai.";
      } else {
        d({ ue: "go" });
        s.note = f === "photo" ? "The edge keeps it for a long time." : "The edge keeps it for a short time, then asks again.";
      }
    } else if (f === "cart") {
      d({ ue: "go", eo: "go", ms: ms(NEAR.origin), tag: "never" });
      s.origin = { st: "ok", load: 10, asks: "1 ask", file: "v1" };
      s.note = "Always from Mumbai. Slower, but private and always right.";
    } else {
      d({ ue: "go", ms: ms(NEAR.hit) });
      s.origin = { st: "ok", load: 0, asks: "not asked", file: "v1" };
      s.note = "Next user: from the edge, 5 ms.";
    }
    return s;
  }

  // shield
  const on = pick.shield === "on";
  s.shield = on;
  const both = (o: Partial<Place>) => {
    s.del = place({ users: 3, ...o });
    s.ny = place({ users: 3, ...o });
  };
  if (stage === "viral") {
    both({ ue: "go" });
    s.note = "A new video goes viral. Every edge is empty.";
  } else if (stage === "miss") {
    both({ ue: "go", eo: on ? "go" : "hot" });
    s.so = on ? "go" : "idle";
    s.origin = on
      ? { st: "ok", load: 15, asks: "1 ask", file: "v1" }
      : { st: "hot", load: 70, asks: "2 asks", file: "v1" };
    s.note = on ? "Every edge misses at once. The shield asks Mumbai only once." : "Every edge misses at once. Each one asks Mumbai.";
  } else {
    both({ edge: "fresh", tag: "1 day", ue: "go", ms: "fast" });
    s.origin = { st: "ok", load: 2, asks: on ? "asked once" : "asked twice", file: "v1" };
    s.note = "Every edge now has a copy. The origin is calm again.";
  }
  return s;
}

export function cdnFacts(spec: CdnWaitSpec, pick: Record<string, string>, stage: string): CdnFact[] {
  if (spec.topic === "compare") {
    const f: Record<string, [string, string, boolean, boolean, string]> = {
      first: ["40 ms", "50 ms, then a copy is kept", false, false, "Same work · one extra step"],
      again: ["40 ms, Mumbai asked again", "5 ms, Mumbai not asked", true, false, "Origin asked every time · not asked"],
      far: ["250 ms", "250 ms once, then 10 ms", true, false, "Everyone pays for distance · only the first"],
      rush: ["Origin overloaded", "Fast, origin calm", true, false, "Slow and fragile · fast and calm"],
      change: ["New photo, always", "Old photo (stale)", false, true, "Always right, far away · fast, can be old"],
    };
    const [a, b, badA, badB, cost] = f[stage];
    return [
      { name: "No CDN: user sees", value: a, bad: badA },
      { name: "With a CDN: user sees", value: b, bad: badB },
      { name: "Cost, no CDN · CDN", value: cost },
    ];
  }
  if (spec.topic === "path") {
    const p = pick.place === "del" ? NEAR : FAR;
    const hit = pick.edge === "hit";
    const t: Record<string, [string, string]> = {
      ask: ["Waiting", "Not asked yet"],
      edge: [hit ? "Copy found" : "Waiting", "Not asked yet"],
      origin: ["Waiting", `Asked, ${p.km} away`],
      reply: hit ? [ms(p.hit), "Not asked"] : [ms(p.miss), "Asked once, copy kept"],
    };
    const [a, b] = t[stage];
    return [
      { name: "User sees", value: a, bad: !hit && stage === "reply" && p === FAR },
      { name: "Origin", value: b },
      { name: "Without a CDN", value: ms(p.origin), bad: p === FAR },
    ];
  }
  if (spec.topic === "fresh") {
    const wait = pick.fix === "wait";
    const t: Record<string, string> = {
      cached: "Photo, 5 ms",
      change: wait ? "Old photo (stale)" : "Nothing yet",
      ask: wait ? "Old photo, 5 ms" : "New photo, 50 ms",
      later: wait ? "New photo, 50 ms" : "New photo, 5 ms",
    };
    return [
      { name: "User sees", value: t[stage], bad: wait && (stage === "change" || stage === "ask") },
      { name: "Old photo can last", value: wait ? "Until the timer ends" : "No time at all", bad: wait },
      {
        name: "What you do",
        value: wait ? "Nothing, just wait" : pick.fix === "purge" ? "Ask the CDN to purge" : "Use a new file name",
      },
    ];
  }
  if (spec.topic === "kind") {
    const f = pick.file;
    return [
      { name: "Edge keeps it", value: f === "photo" ? "A long time" : f === "menu" ? "60 seconds" : "Never", bad: f === "cart" },
      { name: "Mumbai asked", value: f === "cart" ? "Every time" : stage === "reply" ? "Not asked" : "Only the first time" },
      { name: "Risk if kept", value: f === "cart" ? "Others could see your cart" : f === "menu" ? "Old prices for 60 s" : "None, if the name changes with the photo", bad: f === "cart" },
    ];
  }
  const on = pick.shield === "on";
  const t: Record<string, [string, string, boolean]> = {
    viral: ["0", "Calm", false],
    miss: on ? ["1", "Low", false] : ["2 (200 with 200 edges)", "Busy", true],
    filled: [on ? "1" : "2", "Calm", false],
  };
  const [asks, load, bad] = t[stage];
  return [
    { name: "Asks to Mumbai", value: asks, bad },
    { name: "Origin load", value: load, bad },
    { name: "Extra hop", value: on ? "Edge to shield, a few ms" : "None" },
  ];
}
