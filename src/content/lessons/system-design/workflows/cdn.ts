import type { CdnWaitSpec } from "@/components/workflow/cdnRules";

/*
 * CDN and edge caching on one food-app job: users open a dish photo. The origin is in Mumbai. Delhi is near (1,150 km),
 * New York is far (12,500 km). Edge hit: 5 ms in Delhi, 10 ms in New York. Origin: 40 ms and 250 ms. Illustrative numbers.
 */
const single = (title: string, why: string[], cost: string) => ({ title, why, cost });

export const cdnCompareScene: CdnWaitSpec = {
  kind: "cdn-wait",
  topic: "compare",
  heading: "A CDN, on one dish photo",
  choices: [],
  key: ["again", "change"],
  say: {
    first: {
      title: "First in Delhi",
      text: "A user in Delhi opens the photo. With a CDN, the edge has no copy yet (a miss). It asks Mumbai, then keeps a copy.",
    },
    again: {
      title: "Next in Delhi",
      text: "Another user in Delhi opens the same photo. The edge has the copy (a hit): 5 ms, and Mumbai is not asked.",
    },
    far: {
      title: "New York",
      text: "A user in New York. The photo must cross the world: 250 ms. With a CDN only the first user pays. Then a copy waits nearby.",
    },
    rush: {
      title: "Rush hour",
      text: "A million users open the photo. Without a CDN, all reach Mumbai. With a CDN, the edges answer almost all of them.",
    },
    change: {
      title: "The photo changes",
      text: "The restaurant uploads a new photo. Without a CDN, the next user sees it at once. The edge still holds the old copy until it expires or you purge it.",
    },
  },
  out: {
    both: single(
      "How they differ",
      [
        "Distance: a nearby edge is much faster than Mumbai, most of all for far users.",
        "Load: the edges take the rush, so a small origin can serve millions.",
        "Truth: the origin is always right. An edge copy can be old.",
      ],
      "A CDN buys speed and a calm origin. It costs freshness, and one more layer to run",
    ),
  },
  tools: [
    "A CDN is a cache placed close to users. Cloudflare, CloudFront, Akamai and Fastly are CDNs.",
    "An edge (a PoP) is one CDN site near users. The origin is your own server.",
    "Best for files that are the same for everyone: images, video, CSS, JavaScript.",
  ],
};

export const edgePathScene: CdnWaitSpec = {
  kind: "cdn-wait",
  topic: "path",
  heading: "One request, from the user to the edge",
  choices: [
    {
      id: "place",
      label: "The user is in",
      options: [
        ["del", "Delhi (near)"],
        ["ny", "New York (far)"],
      ],
      start: "ny",
    },
    {
      id: "edge",
      label: "The edge",
      options: [
        ["miss", "Has no copy"],
        ["hit", "Has a copy"],
      ],
      start: "miss",
    },
  ],
  say: {
    ask: { title: "User asks", text: "The user opens the photo. The request goes to the nearest edge, not to Mumbai." },
    edge: { title: "Edge looks", text: "The edge checks its own shelf for the photo. Found is a hit. Not found is a miss." },
    origin: { title: "Edge asks Mumbai", text: "On a miss, the edge asks the origin. This trip is the slow part, and only one user pays for it." },
    reply: { title: "User gets it", text: "The user gets the photo. On a miss, the edge also keeps a copy for the next user." },
  },
  out: {
    "path-hit": single(
      "A hit is close, fast and free for the origin",
      ["The photo comes from the edge, not from across the world.", "The origin does not even know the user came."],
      "The copy may be old until it expires",
    ),
    "path-miss": single(
      "The first user pays, the rest do not",
      ["One trip to the origin fills the edge for everyone nearby.", "The origin decides how long a copy may live (Cache-Control)."],
      "The first request at each edge is slower, and each edge keeps its own copy",
    ),
  },
  tools: [
    "DNS or anycast sends each user to a nearby edge.",
    "The cache key decides what counts as the same file (the URL, and sometimes headers).",
  ],
};

export const changeFileScene: CdnWaitSpec = {
  kind: "cdn-wait",
  topic: "fresh",
  heading: "The photo changes. How do users see the new one?",
  choices: [
    {
      id: "fix",
      label: "To show the new photo",
      options: [
        ["wait", "Wait for it to expire"],
        ["purge", "Purge the old copy"],
        ["rename", "New file name"],
      ],
      start: "wait",
    },
  ],
  key: ["ask"],
  say: {
    cached: { title: "Edge has it", text: "The edge keeps the photo for a set time, here 1 day. The origin has the same photo." },
    change: { title: "You change it", text: "The origin now has the new photo. The edge does not know yet." },
    ask: { title: "A user asks", text: "A user opens the photo. What the edge does decides what the user sees." },
    later: { title: "A little later", text: "The edge now serves the new photo to everyone nearby." },
  },
  out: {
    "fresh-wait": single(
      "Waiting is free, but slow",
      ["Nothing to do. The old copy dies by itself.", "A short time means less stale time, but more trips to the origin."],
      "Users may see the old photo for as long as the time you set",
    ),
    "fresh-purge": single(
      "Purge is fast, but you must ask",
      ["You tell the CDN to delete the copy, so the next user gets the new one.", "Purging every edge takes a few seconds, and it is easy to forget."],
      "An extra step each time, and a rush of misses right after",
    ),
    "fresh-rename": single(
      "A new name is never stale",
      ["A new file name is a new object. No edge has it, so everyone fetches the new photo.", "The old copy is never asked for again and expires by itself."],
      "Your page must point to the new name, so every change touches your build",
    ),
  },
  tools: [
    "Cache-Control: max-age sets how long an edge may keep a copy.",
    "Purge or invalidate is an API call on the CDN. Fingerprinted names (dish.4f2a.jpg) are the usual default for static files.",
  ],
};

export const whatToCacheScene: CdnWaitSpec = {
  kind: "cdn-wait",
  topic: "kind",
  heading: "What is safe to keep at the edge?",
  choices: [
    {
      id: "file",
      label: "The user opens",
      options: [
        ["photo", "A dish photo"],
        ["menu", "The menu page"],
        ["cart", "Their own cart"],
      ],
      start: "cart",
    },
  ],
  say: {
    ask: { title: "User asks", text: "A user in Delhi opens something. Before the edge keeps it, ask: is it the same for everyone?" },
    edge: { title: "Edge decides", text: "Same for everyone: keep it, for as long as it stays true. Private to one user: never keep it." },
    reply: { title: "User gets it", text: "Kept items come from the edge next time. Private items always come from the origin." },
  },
  out: {
    "kind-photo": single(
      "Photos: keep for a long time",
      ["The same for everyone, and it rarely changes.", "Give the file a new name when it changes."],
      "Almost none",
    ),
    "kind-menu": single(
      "Menu page: keep for a short time",
      ["The same for everyone, but it changes, such as prices.", "A short time (for example 60 seconds) keeps it fresh enough."],
      "Prices can be old for up to 60 seconds",
    ),
    "kind-cart": single(
      "Cart: never keep it at the edge",
      ["It belongs to one user. A shared copy could show it to someone else.", "Send it to the origin every time, and mark it private."],
      "Slower: every request goes to Mumbai",
    ),
  },
  tools: [
    "Cache-Control: private tells shared caches such as a CDN not to keep a response.",
    "Static files and public pages go on the CDN. Logged-in pages and APIs usually do not.",
  ],
};

export const originShieldScene: CdnWaitSpec = {
  kind: "cdn-wait",
  topic: "shield",
  heading: "A viral photo: many edges miss at once",
  choices: [
    {
      id: "shield",
      label: "Origin shield",
      options: [
        ["off", "Off"],
        ["on", "On"],
      ],
      start: "off",
    },
  ],
  key: ["miss"],
  say: {
    viral: { title: "It goes viral", text: "A new photo is shared everywhere. Every edge is empty, and users arrive at all of them." },
    miss: {
      title: "Every edge misses",
      text: "Each edge asks for the photo at the same moment. Without a shield, each one asks Mumbai. A real CDN has hundreds of edges. With a shield, they ask one shared layer, and it asks Mumbai once.",
    },
    filled: { title: "Edges are filled", text: "Every edge now has a copy, and the origin is calm again." },
  },
  out: {
    "shield-off": single(
      "Without a shield, every edge asks Mumbai",
      ["Two edges here is two asks. With 200 edges, it is 200 asks for one photo.", "A new popular file can still hurt the origin."],
      "A burst of requests at the origin each time a file is new",
    ),
    "shield-on": single(
      "With a shield, Mumbai is asked once",
      ["The edges ask a shield layer first. It asks the origin once and shares the answer.", "This is also called request collapsing."],
      "One extra hop for a miss, and one more layer to pay for",
    ),
  },
  tools: [
    "Cloudflare Tiered Cache, CloudFront Origin Shield and Fastly shielding do this.",
    "Request collapsing: many users want the same missing file, and only one request goes to the origin.",
  ],
};
