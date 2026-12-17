import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { StageWaitSpec } from "@/components/workflow/stageRules";
import { down, fact, idle, ok, plain, wait } from "./stageKit";

/* Caching. One job in every scene: users open the Menu page of a restaurant. The database takes 100 ms, the cache 2 ms. Illustrative. */
export const cachingCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "Many users open the same restaurant menu",
  lanes: [
    { name: "No cache", what: "Every request asks the database" },
    { name: "With a cache", what: "A fast copy sits in front" },
  ],
  steps: [
    {
      name: "First user",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Asks the database", text: "The app reads the menu from the database. 100 ms." }],
          say: "A normal request.",
        },
        {
          lines: [],
          facts: [{ head: "Miss, then save a copy", text: "The cache is empty. The app reads the database (100 ms), and saves the menu in the cache." }],
          say: "A little slower: it does one more step.",
        },
      ],
    },
    {
      name: "Same menu again",
      differs: "They split here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Asks the database again", text: "Same menu, same work. 100 ms.", tone: "bad" }],
          say: "No memory of the last time.",
        },
        {
          lines: [],
          facts: [{ head: "Hit", text: "The menu is in the cache. 2 ms. The database is not asked.", tone: "ok" }],
          say: "50 times faster.",
        },
      ],
    },
    {
      name: "1,000 users at once",
      lanes: [
        {
          lines: [],
          facts: [{ head: "1,000 database reads", text: "The database does all the work. It may slow down or fall over.", tone: "bad" }],
          say: "The database is the bottleneck.",
        },
        {
          lines: [],
          facts: [{ head: "1 database read, 999 hits", text: "Almost everything is served from the cache.", tone: "ok" }],
          say: "The database stays calm.",
        },
      ],
    },
    {
      name: "The price changes",
      differs: "They split again",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Always fresh", text: "The next read gets the new price at once.", tone: "ok" }],
          say: "Always the truth.",
        },
        {
          lines: [],
          facts: [{ head: "Old copy", text: "The cache still holds the old price until it expires or is deleted.", tone: "bad" }],
          say: "Cost: stale data. You must decide how old is fine.",
        },
      ],
    },
  ],
  sections: [
    { title: "No cache", lines: ["Every request goes to the source.", "Food app: every menu view reads the database."] },
    { title: "With a cache", lines: ["Keep a copy of popular answers close and fast.", "Food app: the menu is kept in memory for a while."] },
    { title: "How they differ", lines: ["A cache trades freshness for speed and less load.", "The question to answer: how stale can this data be?"] },
  ],
};

export const readPathScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "The cache read path",
  choices: [
    {
      id: "r",
      label: "The menu is",
      options: [
        ["miss", "Not in the cache yet"],
        ["hit", "Already in the cache"],
      ],
      start: "miss",
    },
  ],
  key: ["r"],
  cases: {
    miss: {
      stages: [
        {
          title: "Ask the cache",
          text: "A user opens the menu. The app first asks the cache. It is fast.",
          cols: [[plain("User", "Opens the menu")], [ok("App")], [wait("Cache", "Looking…"), idle("Database", "Not asked yet")]],
          facts: [fact("Cache asked", "First"), fact("Time so far", "2 ms"), fact("Database asked", "Not yet")],
        },
        {
          title: "Miss",
          text: "The cache does not have the menu. This is a miss. The app must go to the database.",
          cols: [[plain("User", "Waiting")], [ok("App", "Cache missed")], [down("Cache", "Not found", { tag: "miss", tone: "bad" }), wait("Database", "Reading the menu")]],
          facts: [fact("Result", "Miss", true), fact("Database", "100 ms"), fact("Time so far", "102 ms")],
        },
        {
          title: "Save a copy",
          text: "The app puts the menu in the cache for next time, and answers the user.",
          cols: [[plain("User", "Gets the menu")], [ok("App", "Saves the copy")], [ok("Cache", "Menu saved", { tag: "new", tone: "good" }), ok("Database", "Done")]],
          facts: [fact("Time for user", "about 104 ms"), fact("Cache now holds", "The menu"), fact("Next request", "Will be a hit")],
        },
      ],
      out: {
        title: "A miss costs a little extra, once",
        why: ["The first request pays the full price and fills the cache.", "Every request after it is fast, until the copy expires."],
        cost: "The first request is slightly slower than with no cache, and the cache needs memory",
      },
    },
    hit: {
      stages: [
        {
          title: "Ask the cache",
          text: "A user opens the menu. The app first asks the cache.",
          cols: [[plain("User", "Opens the menu")], [ok("App")], [wait("Cache", "Looking…"), idle("Database", "Not asked")]],
          facts: [fact("Cache asked", "First"), fact("Time so far", "2 ms"), fact("Database asked", "No")],
        },
        {
          title: "Hit",
          text: "The cache has the menu. This is a hit. The app answers at once. The database is never asked.",
          cols: [[plain("User", "Gets the menu")], [ok("App", "Answers now")], [ok("Cache", "Found it", { tag: "hit", tone: "good" }), idle("Database", "Not asked")]],
          facts: [fact("Result", "Hit"), fact("Time for user", "about 4 ms"), fact("Database load", "None")],
        },
      ],
      out: {
        title: "A hit is fast and free for the database",
        why: ["About 4 ms here, against more than 100 ms with a miss.", "The more hits, the less work for the database. The share of hits is the hit ratio."],
        cost: "The copy may be old, and the cache takes memory and has to be kept alive",
      },
    },
  },
  tools: [
    "Redis and Memcached are common caches. Browsers and CDNs cache too.",
    "This pattern (check the cache, on a miss read the source and save) is cache-aside.",
    "Hit ratio: hits divided by all requests. Above 90% is a good sign for a cache.",
  ],
};

export const staleScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Stale data and expiry",
  choices: [
    {
      id: "e",
      label: "The cached copy",
      options: [
        ["never", "Never expires"],
        ["ttl", "Expires after 60 s (TTL)"],
        ["del", "Deleted when data changes"],
      ],
      start: "ttl",
    },
  ],
  key: ["e"],
  cases: {
    never: {
      stages: [
        {
          title: "Price ₹200 cached",
          text: "The menu with a ₹200 dish is in the cache and in the database.",
          cols: [[plain("User")], [ok("Cache", "Dish ₹200")], [ok("Database", "Dish ₹200")]],
          facts: [fact("Cache says", "₹200"), fact("Database says", "₹200"), fact("Users see", "₹200")],
        },
        {
          title: "Owner sets ₹250",
          text: "The owner changes the price in the database. Nothing tells the cache.",
          cols: [[plain("Owner", "Saves ₹250")], [ok("Cache", "Still ₹200", { tag: "old", tone: "bad" })], [ok("Database", "Dish ₹250", { tag: "new", tone: "good" })]],
          facts: [fact("Cache says", "₹200", true), fact("Database says", "₹250"), fact("Users see", "₹200", true)],
        },
        {
          title: "Still old, for ever",
          text: "Users keep reading the cache. They see ₹200 an hour later, and a day later. It never refreshes.",
          cols: [[plain("User", "Sees ₹200")], [down("Cache", "Still ₹200")], [ok("Database", "Dish ₹250")]],
          facts: [fact("Cache says", "₹200", true), fact("How long", "No end", true), fact("Users see", "Wrong price", true)],
        },
      ],
      out: {
        title: "No expiry means wrong data for ever",
        why: ["A cached copy never learns about changes by itself.", "You need a time limit, or a delete on change."],
        cost: "Fast, but wrong. Only fine for data that never changes, like a file with a version in its name",
      },
    },
    ttl: {
      stages: [
        {
          title: "Price ₹200 cached",
          text: "The menu is cached with a 60 second life (TTL, time to live).",
          cols: [[plain("User")], [ok("Cache", "Dish ₹200. Lives 60 s")], [ok("Database", "Dish ₹200")]],
          facts: [fact("Cache says", "₹200"), fact("Database says", "₹200"), fact("Users see", "₹200")],
        },
        {
          title: "Owner sets ₹250",
          text: "The owner changes the price. The cache still has ₹200 and does not know.",
          cols: [[plain("Owner", "Saves ₹250")], [ok("Cache", "Still ₹200", { tag: "old", tone: "bad" })], [ok("Database", "Dish ₹250", { tag: "new", tone: "good" })]],
          facts: [fact("Cache says", "₹200", true), fact("Database says", "₹250"), fact("Users see", "₹200, for a while", true)],
        },
        {
          title: "The copy expires",
          text: "After at most 60 seconds the copy is thrown away. The next request misses and reads ₹250 from the database.",
          cols: [[plain("User", "Sees ₹250")], [ok("Cache", "Reloaded ₹250", { tag: "fresh", tone: "good" })], [ok("Database", "Dish ₹250")]],
          facts: [fact("Cache says", "₹250"), fact("Stale for", "up to 60 s"), fact("Users see", "₹250")],
        },
      ],
      out: {
        title: "A TTL puts a limit on how wrong it can be",
        why: ["The data may be old, but never older than the TTL.", "Short TTL: fresher, more misses. Long TTL: faster, older."],
        cost: "Users may see old data for up to the TTL, and you must choose the TTL for each kind of data",
      },
    },
    del: {
      stages: [
        {
          title: "Price ₹200 cached",
          text: "The menu is in the cache and the database.",
          cols: [[plain("User")], [ok("Cache", "Dish ₹200")], [ok("Database", "Dish ₹200")]],
          facts: [fact("Cache says", "₹200"), fact("Database says", "₹200"), fact("Users see", "₹200")],
        },
        {
          title: "Owner sets ₹250",
          text: "The app saves ₹250 in the database and, in the same step, deletes the cached menu.",
          cols: [[plain("Owner", "Saves ₹250")], [idle("Cache", "Entry deleted")], [ok("Database", "Dish ₹250", { tag: "new", tone: "good" })]],
          facts: [fact("Cache says", "Nothing"), fact("Database says", "₹250"), fact("Stale for", "No time")],
        },
        {
          title: "Next read is fresh",
          text: "The next request misses, reads ₹250 and fills the cache again.",
          cols: [[plain("User", "Sees ₹250")], [ok("Cache", "Reloaded ₹250", { tag: "fresh", tone: "good" })], [ok("Database", "Dish ₹250")]],
          facts: [fact("Cache says", "₹250"), fact("Users see", "₹250"), fact("Extra work", "One miss")],
        },
      ],
      out: {
        title: "Delete on change keeps it fresh",
        why: ["The write path removes the old copy, so no one reads it.", "Most systems also keep a TTL, as a safety net if a delete is missed."],
        cost: "Every write path must remember to delete the cache entry, and a missed delete is a bug that is hard to see",
      },
    },
  },
  tools: [
    "Redis: SET key value EX 60 sets a 60 second life. DEL key removes it.",
    "“There are only two hard things: cache invalidation and naming things.”",
    "Pick the TTL from the question: how wrong can this be, and for how long?",
  ],
};
