/*
 * CDN & Edge Caching: the Decide step data for the PIM Decide engine (src/components/decide). Four incidents, each a story:
 * the problem, why it happens, the fix. Numbers are illustrative.
 */
import type { DecideCase } from "@/components/decide/decideRules";
import type { Chip, Story, Tone } from "@/components/decide/types";

const c = (t: string, tone: Tone): Chip => ({ t, tone });
const one = (chips: Chip[]) => [{ name: "Edge", chips }];
const crowd = [{ name: "Users" }];
const fans = [{ name: "Fans" }, { name: "Fans" }, { name: "Fans" }];
const video = (tone: Tone) => ["Delhi", "Paris", "New York"].map((name) => ({ name, chips: [c("new video", tone)] }));
const files = (tone: Tone) => [c("app.js", tone), c("logo.png", tone), c("style.css", tone), c("font.woff", tone)];
const tags = (n: number, tone: Tone = "good") => ["a", "b", "c", "d", "e"].slice(0, n).map((g) => c(`dish.jpg?utm=${g}`, tone));
const duo = [{ name: "Ann" }, { name: "Bob" }];
const leak = [{ name: "Ann" }, { name: "Bob", bad: true }];

const STORIES: Record<"stale" | "viral" | "ratio" | "private", Story> = {
  stale: {
    problem: [
      { cap: "Before the deploy the edge holds every file, so users get them in about 5 ms and the origin is quiet. This is the healthy state.", pops: one(files("good")), users: crowd, flow: "edge", origin: { load: 0.05 }, badge: "Hit ratio 95%", marks: [{ on: "pop", text: "All 4 files kept here" }] },
      { cap: "You deploy and press Purge everything. Every copy at the edge is thrown away.", pops: one(files("empty")), users: crowd, flow: "none", origin: { load: 0.05 }, marks: [{ on: "pop", text: "Purge: all 4 deleted" }] },
      { cap: "The problem: the next users find nothing at the edge, so all of them ask the origin at once. This is a miss storm.", pops: one(files("empty")), users: crowd, flow: "origin", origin: { load: 1 }, badge: "Hit ratio 0%", marks: [{ on: "origin", text: "Every user asks here at once" }] },
      { cap: "Everything is slow until the edge fills up again, and the next deploy does it all again.", pops: one([c("app.js", "good"), c("logo.png", "empty"), c("style.css", "empty"), c("font.woff", "empty")]), users: crowd, flow: "origin", origin: { load: 0.6 }, badge: "Hit ratio 25%", marks: [{ on: "chip", i: 1, j: 3, text: "Still empty, still slow" }] },
    ],
    why: [
      { cap: "Why it happens: the old file and the new file are both called app.js. To the edge they are the same file.", pops: one([c("app.js = old", "old"), c("app.js = new", "good")]), users: crowd, flow: "none", origin: { load: 0.05 }, marks: [{ on: "chip", i: 0, j: 1, text: "Same name, so no way to tell" }] },
      { cap: "The edge cannot tell which file changed, so the only safe move is to delete everything, even the files that did not change.", pops: one(files("empty")), users: crowd, flow: "none", origin: { load: 0.05 }, marks: [{ on: "chip", i: 1, j: 3, text: "Unchanged, but deleted too" }] },
    ],
    fix: [
      { cap: "The fix: put a fingerprint, a hash of the content, in the file name: app.7c21.js. Each file can be cached for a year. The HTML page is cached for only 1 minute.", pops: one([c("index.html", "good"), c("app.7c21.js", "good")]), users: crowd, flow: "edge", origin: { load: 0.05 }, marks: [{ on: "chip", i: 1, text: "Hash of the content in the name" }] },
      { cap: "You deploy. The changed file gets a new fingerprint, so a new name: app.9e4b.js. To the cache it is a different file. Nothing is purged.", pops: one([c("index.html", "old"), c("app.7c21.js", "good"), c("app.9e4b.js", "empty")]), users: crowd, flow: "none", origin: { load: 0.05 }, marks: [{ on: "chip", i: 2, text: "New name = a different file" }] },
      { cap: "After 1 minute the edge fetches the HTML again. It now points to app.9e4b.js. Only this one new file comes from the origin.", pops: one([c("index.html", "good"), c("app.7c21.js", "good"), c("app.9e4b.js", "good")]), users: crowd, flow: "origin", origin: { load: 0.1 }, marks: [{ on: "chip", i: 0, text: "HTML now points to 9e4b" }, { on: "origin", text: "Only 1 file asked" }] },
      { cap: "Old and new files live side by side. Pages that still use the old name keep working. No miss storm, and nobody runs stale JS.", pops: one([c("index.html", "good"), c("app.7c21.js", "good"), c("app.9e4b.js", "good")]), users: crowd, flow: "edge", origin: { load: 0.05 }, badge: "Hit ratio 95%", marks: [{ on: "chip", i: 1, j: 2, text: "Both kept, nothing purged" }] },
    ],
  },
  viral: {
    problem: [
      { cap: "A new video goes viral. Fans in three cities ask for it, and no edge has it yet.", pops: video("empty"), users: fans, flow: "none", origin: { load: 0.1 }, marks: [{ on: "pops", text: "No edge has it yet", at: [310, 28] }] },
      { cap: "The problem: every edge misses and asks the origin for the same video. Here 3 asks; a real CDN has hundreds of edges.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 1 }, marks: [{ on: "origin", text: "Same video, asked again and again" }] },
      { cap: "You buy a bigger origin. It copes a little better, but it still gets one ask from every edge, and it costs more.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 0.7, big: true }, marks: [{ on: "origin", text: "Bigger box, same asks" }] },
      { cap: "The next viral video does the same again. A bigger box only moves the limit.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 0.9, big: true }, marks: [{ on: "origin", text: "The limit only moved" }] },
    ],
    why: [
      { cap: "Why it happens: each edge works alone. It does not know that another edge has already asked.", pops: video("empty"), users: fans, flow: "none", origin: { load: 0.1 }, marks: [{ on: "pops", text: "Edges do not talk to each other", at: [320, 28] }] },
      { cap: "So all of them ask the origin for the same video at the same moment.", pops: video("empty"), users: fans, flow: "origin", origin: { load: 1 }, marks: [{ on: "origin", text: "3 asks, 1 video, same moment" }] },
    ],
    fix: [
      { cap: "The fix: put a shield between the edges and the origin. It is one shared layer that the edges ask first.", pops: video("empty"), users: fans, flow: "none", shield: true, origin: { load: 0.1 }, marks: [{ on: "shield", text: "One shared layer", at: [317, 28] }] },
      { cap: "Every edge misses, so each asks the shield, not the origin.", pops: video("empty"), users: fans, flow: "shield", shield: true, origin: { load: 0.1 }, marks: [{ on: "shield", text: "All 3 edges ask here", at: [317, 28] }] },
      { cap: "The shield sends one ask to the origin for all of them. This is request collapsing.", pops: video("empty"), users: fans, flow: "origin", shield: true, origin: { load: 0.15 }, marks: [{ on: "origin", text: "Only 1 ask arrives" }] },
      { cap: "The video now sits at every edge. The origin saw one request, not hundreds.", pops: video("good"), users: fans, flow: "edge", shield: true, origin: { load: 0.1 }, marks: [{ on: "pops", text: "Every edge has a copy", at: [320, 28] }] },
    ],
  },
  ratio: {
    problem: [
      { cap: "The problem: the same photo is kept 4 times, once for each tracking tag. Only 30% of asks are hits.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%", marks: [{ on: "chip", i: 0, j: 3, text: "4 copies of one photo" }] },
      { cap: "You raise the TTL to 1 day. Each copy now stays much longer, but there are still 4 of them.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "TTL 1 day", marks: [{ on: "badge", text: "Copies live longer" }] },
      { cap: "The next link has a new tag. A new tag is a new key, so it is a miss again. The ratio stays near 30%.", pops: one(tags(5)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%", marks: [{ on: "chip", i: 4, text: "New tag, new miss" }] },
    ],
    why: [
      { cap: "Why it happens: the cache key is the whole URL, tag included. ?utm=a and ?utm=b look like different files, although the photo is the same.", pops: one(tags(4, "bad")), users: crowd, flow: "none", origin: { load: 0.7 }, badge: "4 keys, 1 photo", marks: [{ on: "chip", i: 0, j: 3, text: "The tag is part of the key" }] },
    ],
    fix: [
      { cap: "The same 4 links make 4 copies and 30% hits.", pops: one(tags(4)), users: crowd, flow: "origin", origin: { load: 0.7 }, badge: "Hit ratio 30%", marks: [{ on: "chip", i: 0, j: 3, text: "Before: 4 keys" }] },
      { cap: "The fix: drop the tracking tag from the cache key. Every tag now means the same key.", pops: one([c("dish.jpg", "good")]), users: crowd, flow: "edge", origin: { load: 0.3 }, badge: "Key = path only", marks: [{ on: "chip", i: 0, text: "One key for every tag" }] },
      { cap: "One copy serves every link. Most asks are hits and the origin is quiet.", pops: one([c("dish.jpg", "good")]), users: crowd, flow: "edge", origin: { load: 0.1 }, badge: "Hit ratio 90%", marks: [{ on: "badge" }, { on: "origin", text: "Quiet origin" }] },
    ],
  },
  private: {
    problem: [
      { cap: "Ann opens her account page. The origin answers with her private JSON.", pops: one([]), users: duo, flow: "origin", origin: { load: 0.1 }, marks: [{ on: "origin", text: "Answers Ann with her data" }] },
      { cap: "The edge keeps a copy, because nobody told it not to.", pops: one([c("Ann's data", "bad")]), users: duo, flow: "none", origin: { load: 0.1 }, marks: [{ on: "chip", i: 0, text: "Ann's data is stored here" }] },
      { cap: "The problem: Bob asks for the same URL, and the edge hands him Ann's data. This is a leak.", pops: one([c("Ann's data", "bad")]), users: leak, flow: "edge", origin: { load: 0.1 }, marks: [{ on: "user", i: 1 }, { on: "chip", i: 0, text: "Bob receives Ann's data" }] },
      { cap: "If you only wait for the TTL, the copy stays for the whole hour and the leak goes on.", pops: one([c("Ann's data", "bad")]), users: leak, flow: "edge", origin: { load: 0.1 }, badge: "TTL 1 hour", marks: [{ on: "badge", text: "Leaks until this ends" }] },
    ],
    why: [
      { cap: "Why it happens: the origin did not say private. Its answer has no Cache-Control: private header.", pops: one([c("Ann's data", "bad")]), users: duo, flow: "origin", origin: { load: 0.1 }, badge: "No private header", marks: [{ on: "origin", text: "Sent no private header" }] },
      { cap: "With no instruction, the edge assumes the page is the same for everyone, and serves the stored copy to the next user.", pops: one([c("Ann's data", "bad")]), users: leak, flow: "edge", origin: { load: 0.1 }, badge: "No private header", marks: [{ on: "pop", text: "Assumes the same for everyone" }] },
    ],
    fix: [
      { cap: "Ann's data is on the edge, and other users can get it. First stop the leak.", pops: one([c("Ann's data", "bad")]), users: leak, flow: "edge", origin: { load: 0.1 }, marks: [{ on: "chip", i: 0, text: "The leaking copy" }] },
      { cap: "Purge it. The edge copy is deleted now, so the leak stops.", pops: one([]), users: duo, flow: "none", origin: { load: 0.1 }, marks: [{ on: "pop", text: "Copy deleted, leak stopped" }] },
      { cap: "Then fix the header: the origin sends Cache-Control: private (or no-store). The edge will keep nothing of this page.", pops: one([]), users: duo, flow: "origin", origin: { load: 0.1 }, badge: "Cache-Control: private", marks: [{ on: "origin", text: "Now sends: private" }] },
      { cap: "Bob's request goes to the origin and he gets his own data. Nothing shared is stored.", pops: one([]), users: duo, flow: "origin", origin: { load: 0.1 }, badge: "Cache-Control: private", marks: [{ on: "user", i: 1 }, { on: "pop", text: "Keeps nothing" }] },
    ],
  },
};


export const CDN_DECIDE_CASES: DecideCase[] = [
  {
    id: "stale",
    incident: "Old JS after a deploy",
    icon: "file",
    tempting: "Purge everything on each deploy",
    better: "Fingerprinted URLs; short TTL on the HTML",
    verdict: "Version the file name; do not fight the cache.",
    steps: [
      "Purging everything sends every user to the origin at once: a miss storm.",
      "The old and the new file are both called app.js, so the edge cannot tell them apart.",
      "A fingerprint in the file name makes the new file a different file. Only it is fetched.",
    ],
    story: STORIES.stale,
  },
  {
    id: "viral",
    incident: "Viral video overloads the origin",
    icon: "fanout",
    tempting: "Buy a bigger origin",
    better: "Turn on origin shield and request collapsing",
    verdict: "Cut the number of origin requests, not just their cost.",
    steps: [
      "Every edge asks the origin for the same new video. A bigger origin does not remove those asks.",
      "Each edge works alone, so all of them ask the origin at the same moment.",
      "A shield turns many asks into one ask to the origin.",
    ],
    story: STORIES.viral,
  },
  {
    id: "ratio",
    incident: "Hit ratio stuck at 30%",
    icon: "ratio",
    tempting: "Raise the TTL",
    better: "Fix the cache key: drop tracking params",
    verdict: "Check the cache key first.",
    steps: [
      "The same photo is kept 4 times, once per tracking tag, and a longer TTL does not help.",
      "The tag is part of the cache key, so each tag looks like a new file.",
      "Drop the tag from the key. One copy serves every link.",
    ],
    story: STORIES.ratio,
  },
  {
    id: "private",
    incident: "Account JSON on the edge",
    icon: "lock",
    tempting: "Wait for the TTL to end",
    better: "Purge it, then send private or no-store",
    verdict: "Stop the leak now, then fix the header.",
    steps: [
      "Ann's private data is stored at the edge and Bob receives it: a leak.",
      "The origin did not say private, so the edge assumes the page is the same for everyone.",
      "Purge the copy, then send private so the edge keeps nothing.",
    ],
    story: STORIES.private,
  },
];
