/*
 * Decide scripts: for each incident, two short stories (the tempting fix and the better fix). Each story is a list of beats.
 * A beat is one still picture: the edges and what they hold, who asks, who answers, and how busy the origin is.
 */
export type Tone = "good" | "bad" | "old" | "empty";
export type Chip = { t: string; tone: Tone };
export type Beat = {
  cap: string;
  pops: { name: string; chips: Chip[] }[];
  users: { name: string; bad?: boolean }[];
  flow: "none" | "edge" | "shield" | "origin";
  shield?: boolean;
  origin: { load: number; big?: boolean };
  badge?: string;
};
export type Story = { tempting: Beat[]; better: Beat[] };
export type CaseId = "stale" | "viral" | "ratio" | "private";

const c = (t: string, tone: Tone): Chip => ({ t, tone });
const one = (chips: Chip[]) => [{ name: "Edge", chips }];
const crowd = [{ name: "Users" }];
const fans = [{ name: "Fans" }, { name: "Fans" }, { name: "Fans" }];
const video = (tone: Tone) => ["Delhi", "Paris", "New York"].map((name) => ({ name, chips: [c("new video", tone)] }));
const files = (tone: Tone) => [c("app.js", tone), c("logo.png", tone), c("style.css", tone), c("font.woff", tone)];
const tags = (n: number) => ["a", "b", "c", "d", "e"].slice(0, n).map((g) => c(`dish.jpg?utm=${g}`, "good"));

export const STORIES: Record<CaseId, Story> = {
  stale: {
    tempting: [
      { cap: "Before the deploy the edge holds every file. Users get them in about 5 ms.", pops: one(files("good")), users: crowd, flow: "edge", origin: { load: 0.05 }, badge: "Hit ratio 95%" },
      { cap: "You deploy and press Purge everything. Every copy at the edge is thrown away.", pops: one(files("empty")), users: crowd, flow: "none", origin: { load: 0.05 } },
      { cap: "The next users find nothing, so all of them ask the origin at once. This is a miss storm.", pops: one(files("empty")), users: crowd, flow: "origin", origin: { load: 1 }, badge: "Hit ratio 0%" },
      { cap: "Everything is slow until the edge fills up again. The next deploy does it all again.", pops: one([c("app.js", "good"), c("logo.png", "empty"), c("style.css", "empty"), c("font.woff", "empty")]), users: crowd, flow: "origin", origin: { load: 0.6 }, badge: "Hit ratio 25%" },
    ],
    better: [
      { cap: "The fix: put a fingerprint (a hash of the content) in the file name, like app.7c21.js. Each file is cached for a year. The HTML page is cached for only 1 minute.", pops: one([c("index.html", "good"), c("app.7c21.js", "good")]), users: crowd, flow: "edge", origin: { load: 0.05 } },
      { cap: "You deploy. The changed file gets a new fingerprint, so a new name: app.9e4b.js. To the cache it is a different file. Nothing is purged.", pops: one([c("index.html", "old"), c("app.7c21.js", "good"), c("app.9e4b.js", "empty")]), users: crowd, flow: "none", origin: { load: 0.05 } },
      { cap: "After 1 minute the edge fetches the HTML again. It now points to app.9e4b.js. Only this one new file comes from the origin.", pops: one([c("index.html", "good"), c("app.7c21.js", "good"), c("app.9e4b.js", "good")]), users: crowd, flow: "origin", origin: { load: 0.1 } },
      { cap: "Old and new files live side by side. Pages that still use the old name keep working. No miss storm, and nobody runs stale JS.", pops: one([c("index.html", "good"), c("app.7c21.js", "good"), c("app.9e4b.js", "good")]), users: crowd, flow: "edge", origin: { load: 0.05 }, badge: "Hit ratio 95%" },
    ],
  },
  viral: {
    tempting: [
      { cap: "A new video goes viral. No edge has it yet.", pops: video("empty"), users: fans, flow: "none", origin: { load: 0.1 } },
      { cap: "Every edge misses and asks the origin for the same video. Here 3 asks; a real CDN has hundreds of edges.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 1 } },
      { cap: "You buy a bigger origin. It copes a little better, but it still gets one ask from every edge, and it costs more.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 0.7, big: true } },
      { cap: "The next viral video does the same again. A bigger box only moves the limit.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 0.9, big: true } },
    ],
    better: [
      { cap: "Same video, same three edges. Now a shield sits between the edges and the origin.", pops: video("empty"), users: fans, flow: "none", shield: true, origin: { load: 0.1 } },
      { cap: "Every edge misses, so each asks the shield first, not the origin.", pops: video("empty"), users: fans, flow: "shield", shield: true, origin: { load: 0.1 } },
      { cap: "The shield sends one ask to the origin for all of them. This is request collapsing.", pops: video("empty"), users: fans, flow: "origin", shield: true, origin: { load: 0.15 } },
      { cap: "The video now sits at every edge. The origin saw one request, not hundreds.", pops: video("good"), users: fans, flow: "edge", shield: true, origin: { load: 0.1 } },
    ],
  },
  ratio: {
    tempting: [
      { cap: "The same photo is kept 4 times, once for each tracking tag. Only 30% of asks are hits.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%" },
      { cap: "You raise the TTL to 1 day. Each copy now stays much longer.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "TTL 1 day" },
      { cap: "But the next link has a new tag. A new tag is a new key, so it is a miss again. The ratio stays near 30%.", pops: one(tags(5)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%" },
    ],
    better: [
      { cap: "The same 4 links, 4 copies, 30% hits.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%" },
      { cap: "Drop the tracking tag from the cache key. Every tag now means the same key.", pops: one([c("dish.jpg", "good")]), users: crowd, flow: "edge", origin: { load: 0.3 }, badge: "Key = path only" },
      { cap: "One copy serves every link. Most asks are hits and the origin is quiet.", pops: one([c("dish.jpg", "good")]), users: crowd, flow: "edge", origin: { load: 0.1 }, badge: "Hit ratio 90%" },
    ],
  },
  private: {
    tempting: [
      { cap: "Ann opens her account page. The origin answers with her private JSON.", pops: one([]), users: [{ name: "Ann" }, { name: "Bob" }], flow: "origin", origin: { load: 0.1 } },
      { cap: "The edge keeps a copy, because nobody told it not to.", pops: one([c("Ann's data", "bad")]), users: [{ name: "Ann" }, { name: "Bob" }], flow: "none", origin: { load: 0.1 } },
      { cap: "Bob asks for the same URL. The edge hands him Ann's data. This is a leak.", pops: one([c("Ann's data", "bad")]), users: [{ name: "Ann" }, { name: "Bob", bad: true }], flow: "edge", origin: { load: 0.1 } },
      { cap: "If you only wait for the TTL, it stays there for the whole hour. The leak goes on.", pops: one([c("Ann's data", "bad")]), users: [{ name: "Ann" }, { name: "Bob", bad: true }], flow: "edge", origin: { load: 0.1 }, badge: "TTL 1 hour" },
    ],
    better: [
      { cap: "Ann's data is on the edge, and other users can get it.", pops: one([c("Ann's data", "bad")]), users: [{ name: "Ann" }, { name: "Bob", bad: true }], flow: "edge", origin: { load: 0.1 } },
      { cap: "Purge it. The edge copy is deleted now, so the leak stops.", pops: one([]), users: [{ name: "Ann" }, { name: "Bob" }], flow: "none", origin: { load: 0.1 } },
      { cap: "Then fix the header: the origin sends private (or no-store). The edge will keep nothing of this page.", pops: one([]), users: [{ name: "Ann" }, { name: "Bob" }], flow: "origin", origin: { load: 0.1 }, badge: "Cache-Control: private" },
      { cap: "Bob's request goes to the origin and he gets his own data. Nothing shared is stored.", pops: one([]), users: [{ name: "Ann" }, { name: "Bob" }], flow: "origin", origin: { load: 0.1 }, badge: "Cache-Control: private" },
    ],
  },
};

export type Phase = "problem" | "why" | "fix";
const WHY: Record<CaseId, Beat> = {
  stale: {
    cap: "Why it happens: the old and the new file are both called app.js. The edge cannot tell they differ, so the only safe move is to delete everything, even files that did not change.",
    pops: one([c("app.js = old", "old"), c("app.js = new", "good")]),
    users: crowd,
    flow: "none",
    origin: { load: 0.05 },
  },
  viral: {
    cap: "Why it happens: each edge works alone. None of them knows another edge already asked, so all of them ask the origin for the same video at the same moment.",
    pops: video("empty"),
    users: fans,
    flow: "origin",
    origin: { load: 1 },
  },
  ratio: {
    cap: "Why it happens: the key is the whole URL, tag included. ?utm=a and ?utm=b look like different files to the cache, although the photo is the same.",
    pops: one(tags(4).map((x) => c(x.t, "bad"))),
    users: crowd,
    flow: "none",
    origin: { load: 0.7 },
    badge: "4 keys, 1 photo",
  },
  private: {
    cap: "Why it happens: the origin did not say private, so the edge assumes the page is the same for everyone and serves the stored copy to the next user.",
    pops: one([c("Ann's data", "bad")]),
    users: [{ name: "Ann" }, { name: "Bob", bad: true }],
    flow: "edge",
    origin: { load: 0.1 },
    badge: "No private header",
  },
};

/** One continuous story: the problem, why it happens, then the fix. */
export function fullStory(id: CaseId): { beat: Beat; phase: Phase }[] {
  const s = STORIES[id];
  return [
    ...s.tempting.map((beat) => ({ beat, phase: "problem" as Phase })),
    { beat: WHY[id], phase: "why" as Phase },
    ...s.better.map((beat) => ({ beat, phase: "fix" as Phase })),
  ];
}
