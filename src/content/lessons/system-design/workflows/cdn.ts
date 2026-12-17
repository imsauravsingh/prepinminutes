import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { StageWaitSpec } from "@/components/workflow/stageRules";
import { down, fact, idle, ok, plain, wait } from "./stageKit";

/* CDN and edge caching. One job in every scene: users open a restaurant photo (logo.jpg). The origin server is in Mumbai. Times illustrative. */
export const cdnCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "Users around the world load the same restaurant photo",
  lanes: [
    { name: "Origin only", what: "Every request goes to Mumbai" },
    { name: "With a CDN", what: "A copy waits at a nearby edge" },
  ],
  steps: [
    {
      name: "First user in Delhi",
      lanes: [
        {
          lines: [],
          facts: [{ head: "To Mumbai", text: "The photo comes from the origin in Mumbai. About 40 ms." }],
          say: "Fine: Delhi is close.",
        },
        {
          lines: [],
          facts: [{ head: "Edge miss, then keep a copy", text: "The Delhi edge has no copy. It asks Mumbai (about 50 ms) and keeps the photo." }],
          say: "A little slower, once.",
        },
      ],
    },
    {
      name: "Next user in Delhi",
      differs: "They split here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "To Mumbai again", text: "Again the origin does the work. About 40 ms.", tone: "bad" }],
          say: "Every user costs the origin a request.",
        },
        {
          lines: [],
          facts: [{ head: "Edge hit", text: "The Delhi edge answers. About 5 ms. The origin is not asked.", tone: "ok" }],
          say: "Fast, and free for the origin.",
        },
      ],
    },
    {
      name: "A user in New York",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Across the world", text: "The photo travels from Mumbai to New York. About 250 ms.", tone: "bad" }],
          say: "Distance cannot be beaten.",
        },
        {
          lines: [],
          facts: [{ head: "New York edge", text: "First time: asks Mumbai once (about 250 ms). After that, about 10 ms for everyone nearby.", tone: "ok" }],
          say: "Only the first one pays for distance.",
        },
      ],
    },
    {
      name: "A million users",
      lanes: [
        {
          lines: [],
          facts: [{ head: "1,000,000 requests", text: "All reach the origin. It needs many servers and a big bill.", tone: "bad" }],
          say: "The origin is the bottleneck.",
        },
        {
          lines: [],
          facts: [{ head: "A few thousand requests", text: "Edges answer almost everything. The origin sees only misses.", tone: "ok" }],
          say: "Cost: stale photos until expiry or purge.",
        },
      ],
    },
  ],
  sections: [
    { title: "Origin only", lines: ["Every user reaches your own server.", "Food app: photos always come from Mumbai."] },
    { title: "With a CDN", lines: ["Servers near users (edges) keep copies of files.", "Food app: the Delhi edge serves the photo after the first request."] },
    { title: "How they differ", lines: ["A CDN is a cache placed close to users.", "It cuts distance and origin load, but copies can be out of date."] },
  ],
};

export const edgePathScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "One request, edge to origin",
  choices: [
    {
      id: "r",
      label: "The photo is",
      options: [
        ["miss", "Not at the edge yet"],
        ["hit", "Already at the edge"],
      ],
      start: "miss",
    },
  ],
  key: ["r"],
  cases: {
    miss: {
      stages: [
        {
          title: "User asks the edge",
          text: "DNS sends the user in Delhi to the nearest CDN edge. The edge looks for logo.jpg.",
          cols: [[plain("User, Delhi", "Wants logo.jpg")], [wait("Delhi edge", "Looking…")], [idle("Origin, Mumbai", "Not asked yet")]],
          facts: [fact("Nearest edge", "Delhi, about 5 ms away"), fact("Copy at edge", "Checking"), fact("Origin asked", "Not yet")],
        },
        {
          title: "Edge miss",
          text: "The edge has no copy. It asks the origin in Mumbai for the photo.",
          cols: [[plain("User, Delhi", "Waiting")], [down("Delhi edge", "No copy", { tag: "miss", tone: "bad" })], [wait("Origin, Mumbai", "Sending logo.jpg")]],
          facts: [fact("Result", "Miss", true), fact("Origin asked", "Yes, once"), fact("Time", "about 50 ms more")],
        },
        {
          title: "Keep a copy",
          text: "The edge keeps a copy for the time the origin allowed (its Cache-Control), and sends the photo to the user.",
          cols: [[plain("User, Delhi", "Gets logo.jpg")], [ok("Delhi edge", "Copy kept", { tag: "new", tone: "good" })], [ok("Origin, Mumbai", "Done")]],
          facts: [fact("Time for user", "about 60 ms"), fact("Edge now holds", "logo.jpg"), fact("Next user", "Will be a hit")],
        },
      ],
      out: {
        title: "The first user pays, the rest do not",
        why: ["One trip to the origin fills the edge for everyone nearby.", "The origin decides how long the copy may live (Cache-Control: max-age)."],
        cost: "The first request at each edge is a little slower, and each edge holds its own copy",
      },
    },
    hit: {
      stages: [
        {
          title: "User asks the edge",
          text: "The user in Delhi is sent to the nearest edge, which looks for logo.jpg.",
          cols: [[plain("User, Delhi", "Wants logo.jpg")], [wait("Delhi edge", "Looking…")], [idle("Origin, Mumbai", "Not asked")]],
          facts: [fact("Nearest edge", "Delhi"), fact("Copy at edge", "Checking"), fact("Origin asked", "No")],
        },
        {
          title: "Edge hit",
          text: "The edge has a fresh copy. It answers at once. The origin in Mumbai does not even know.",
          cols: [[plain("User, Delhi", "Gets logo.jpg")], [ok("Delhi edge", "Has a copy", { tag: "hit", tone: "good" })], [idle("Origin, Mumbai", "Not asked")]],
          facts: [fact("Time for user", "about 5 ms"), fact("Origin load", "None"), fact("Result", "Hit")],
        },
      ],
      out: {
        title: "A hit is close, fast and free for the origin",
        why: ["The photo comes from a few kilometres away, not from across the country.", "A high hit ratio at the edge lets a small origin serve very many users."],
        cost: "The copy may be old until it expires or you purge it",
      },
    },
  },
  tools: [
    "Cloudflare, CloudFront, Akamai and Fastly are CDNs.",
    "Best for static files: images, video, CSS, JavaScript. Private pages need care.",
    "The cache key decides what counts as the same file (URL, and sometimes headers).",
  ],
};

export const changeFileScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Change a file that edges have copied",
  choices: [
    {
      id: "fix",
      label: "To show the new file",
      options: [
        ["wait", "Wait for it to expire"],
        ["purge", "Purge the old copy"],
        ["ver", "New file name (version)"],
      ],
      start: "ver",
    },
  ],
  key: ["fix"],
  cases: {
    wait: {
      stages: [
        {
          title: "Edges hold the old logo",
          text: "Edges hold logo.jpg with a 1 day life. The origin has the same file.",
          cols: [[plain("Users")], [ok("Edges", "logo.jpg (old). 1 day life")], [ok("Origin", "logo.jpg (old)")]],
          facts: [fact("Edges say", "old logo"), fact("Origin says", "old logo"), fact("Users see", "Old logo")],
        },
        {
          title: "You upload a new logo",
          text: "The origin now has the new logo. The edges do not know.",
          cols: [[plain("Users", "Still see the old one")], [ok("Edges", "Still old", { tag: "old", tone: "bad" })], [ok("Origin", "logo.jpg (new)", { tag: "new", tone: "good" })]],
          facts: [fact("Edges say", "old logo", true), fact("Origin says", "new logo"), fact("Users see", "Old logo", true)],
        },
        {
          title: "Wait up to a day",
          text: "Each edge keeps serving the old logo until its own copy expires. Edges expire at different times.",
          cols: [[plain("Users", "Some old, some new")], [wait("Edges", "Expiring one by one")], [ok("Origin", "logo.jpg (new)")]],
          facts: [fact("Stale for", "up to 1 day", true), fact("Work for you", "None"), fact("Users see", "Mixed", true)],
        },
      ],
      out: {
        title: "Waiting is free, but slow",
        why: ["Nothing to do. The old copy dies by itself.", "A short life means less stale time, but more trips to the origin."],
        cost: "Users may see the old file for as long as the life you set, and different edges disagree for a while",
      },
    },
    purge: {
      stages: [
        {
          title: "Edges hold the old logo",
          text: "Edges hold logo.jpg with a 1 day life.",
          cols: [[plain("Users")], [ok("Edges", "logo.jpg (old)")], [ok("Origin", "logo.jpg (old)")]],
          facts: [fact("Edges say", "old logo"), fact("Origin says", "old logo"), fact("Users see", "Old logo")],
        },
        {
          title: "Upload, then purge",
          text: "You upload the new logo and tell the CDN to purge logo.jpg. Every edge deletes its copy.",
          cols: [[plain("You", "Purge logo.jpg")], [idle("Edges", "Copies deleted")], [ok("Origin", "logo.jpg (new)", { tag: "new", tone: "good" })]],
          facts: [fact("Edges say", "nothing"), fact("Origin says", "new logo"), fact("Takes", "seconds to minutes")],
        },
        {
          title: "Edges refill",
          text: "The next request at each edge misses, loads the new logo and keeps it.",
          cols: [[plain("Users", "See the new logo")], [ok("Edges", "logo.jpg (new)", { tag: "fresh", tone: "good" })], [ok("Origin", "Asked once per edge")]],
          facts: [fact("Edges say", "new logo"), fact("Users see", "New logo"), fact("Cost", "A burst of misses")],
        },
      ],
      out: {
        title: "Purge is fast, but is a manual step",
        why: ["You choose the moment, and old copies go away.", "After a purge, every edge misses once, so the origin sees a short burst."],
        cost: "Someone or something must call the purge, it is not instant everywhere, and a big purge hits the origin",
      },
    },
    ver: {
      stages: [
        {
          title: "Edges hold logo.v1.jpg",
          text: "The page points to logo.v1.jpg. Edges can keep it for a year, because the file never changes.",
          cols: [[plain("Users")], [ok("Edges", "logo.v1.jpg. Life: 1 year")], [ok("Origin", "logo.v1.jpg")]],
          facts: [fact("Edges say", "logo.v1.jpg"), fact("Life", "1 year"), fact("Users see", "Old logo")],
        },
        {
          title: "Upload logo.v2.jpg",
          text: "You upload the new logo under a new name, and the page now points to logo.v2.jpg. No cache has this name, so no old copy can be served.",
          cols: [[plain("Users", "Page asks v2")], [wait("Edges", "No v2 yet")], [ok("Origin", "logo.v2.jpg", { tag: "new", tone: "good" })]],
          facts: [fact("Old copies in use", "None"), fact("Purge needed", "No"), fact("Users see", "Loading v2")],
        },
        {
          title: "v2 fills the edges",
          text: "Each edge loads v2 once and keeps it. The old v1 simply stops being asked for.",
          cols: [[plain("Users", "See the new logo")], [ok("Edges", "logo.v2.jpg", { tag: "fresh", tone: "good" })], [ok("Origin", "Asked once per edge")]],
          facts: [fact("Stale data", "None"), fact("Users see", "New logo"), fact("Cache life", "Still 1 year")],
        },
      ],
      out: {
        title: "A new name cannot be stale",
        why: ["A cache can only serve a name it has seen, so a new name always loads fresh.", "You can keep a very long life, because a file never changes under its name."],
        cost: "The build step must put a version or hash in the file name and update the page that points to it",
      },
    },
  },
  tools: [
    "Bundlers add a hash to names: app.3f9a1c.js. The page is the only thing that changes.",
    "CloudFront invalidation and Cloudflare purge delete edge copies by URL or tag.",
    "Cache-Control: max-age=31536000, immutable for versioned files.",
  ],
};
