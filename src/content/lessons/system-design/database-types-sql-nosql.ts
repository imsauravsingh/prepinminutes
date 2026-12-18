import type { DatabaseFrame, DatabaseTable } from "@/components/database/types";
import { frame, SECTIONS, tbl, typeScene, type Row } from "./database-types";

/*
 * Database Types & When to Use Them: Distributed SQL, Document, Key-value, Wide-column and Graph.
 * Same five sections as Relational (see database-types.ts). Food-order app, illustrative numbers, example products only.
 */

type Extra = Pick<DatabaseFrame, "flights" | "callouts">;
const F = (label: string, sql: string, note: string, explain: string[], tables: DatabaseTable[], extra: Extra = {}): DatabaseFrame =>
  frame({ label, sql, note, explain, tables, ...extra });
const res = (name: string, columns: string[], rows: Row[], o: Partial<DatabaseTable> = {}) =>
  tbl(name, columns, rows, { role: "result", ...o });

/* ------------------------------------------------------------------ Distributed SQL */

const pay = (name: string, rows: Row[], mark: string[] = []) => tbl(name, ["id", "who", "amount"], rows, { highlighted: mark, zoneLabel: `${name} machine` });

export const DISTRIBUTED_DB = typeScene("Distributed SQL: one database, many machines", "SQL", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- SQL rules, but spread over many cities",
        "Distributed SQL keeps every strict rule of SQL, but stores the data on machines in many cities.",
        [
          "<b>Job:</b> serve customers all over the world with the same correct, all-or-nothing SQL, without one machine being a bottleneck or a single point of failure.",
          "<b>Use for:</b> global banking, multi-region apps, systems that must grow by adding machines. <b>Examples:</b> Google Spanner, CockroachDB, YugabyteDB.",
        ],
        [tbl("payments", ["id", "customer", "city"], [["p1", 1, "Marie", "Paris"], ["p2", 2, "Aiko", "Tokyo"], ["p3", 3, "Liam", "Sydney"]])],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Split the rows",
        "SELECT * FROM payments\nWHERE customer = 'Aiko';",
        "The rows are split over machines. The database knows Aiko's row is in Tokyo, so it asks only that machine.",
        [
          "Each machine holds a slice of the table. You still write normal SQL. The database decides which machine to ask.",
          "Adding a machine adds room and speed. That is how it grows past what one machine can do.",
        ],
        [
          pay("Paris", [["p1", 1, "Marie", 18]]),
          pay("Tokyo", [["p2", 2, "Aiko", 25]], ["p2"]),
          pay("Sydney", [["p3", 3, "Liam", 12]]),
        ],
        { callouts: [{ at: "Tokyo", text: "asked: 1 of 3 machines", tone: "ok" }] },
      ),
      F(
        "Three copies",
        "-- every slice is kept 3 times",
        "Each slice lives on 3 machines. One copy leads, the others follow. If the leader dies, a follower takes over.",
        [
          "Copies are kept in step before a write is called done. That is how SQL's “never wrong” promise survives a failure.",
          "If a whole city goes offline, the other copies keep serving.",
        ],
        [
          tbl("Tokyo slice", ["copy", "where", "role"], [["c1", 1, "Tokyo", "leader"], ["c2", 2, "Osaka", "follower"], ["c3", 3, "Seoul", "follower"]], {
            highlighted: ["c1"],
          }),
        ],
        { callouts: [{ at: "Tokyo slice", text: "any 2 of 3 agree: write is safe", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Data near you",
        "SELECT * FROM payments\nWHERE customer = 'Aiko';",
        "Aiko's slice has a copy in Tokyo, so her request travels a few kilometres, not across the world.",
        [
          "<b>Why it is fast:</b> data is kept close to the people who use it, and many machines share the work.",
          "Numbers below are illustrative round trips.",
        ],
        [
          res(
            "Time to answer Aiko",
            ["Setup", "Time"],
            [["a", "One database in Paris", "240 ms"], ["b", "Distributed, copy in Tokyo", "5 ms"]],
            { highlighted: ["b"], wrong: ["a"] },
          ),
        ],
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Pay a chef abroad",
        "BEGIN;\nUPDATE wallets SET balance = balance - 18\n  WHERE owner = 'Aiko';\nUPDATE wallets SET balance = balance + 18\n  WHERE owner = 'Chef Luc';",
        "Aiko in Tokyo pays Chef Luc in Paris. The two wallets sit on two machines in two cities.",
        ["The money must leave one wallet and arrive in the other, or neither must move."],
        [
          tbl("Tokyo machine", ["owner", "balance"], [["w1", "Aiko", 100]], { highlighted: ["w1"] }),
          tbl("Paris machine", ["owner", "balance"], [["w2", "Chef Luc", 500]], { highlighted: ["w2"] }),
        ],
      ),
      F(
        "Both machines agree",
        "...\nCOMMIT;",
        "COMMIT makes both machines agree before it says “done”. Either both wallets change, or neither does.",
        ["This is the part ordinary NoSQL cannot do across machines, and the reason this type exists."],
        [
          tbl("Tokyo machine", ["owner", "balance"], [["w1", "Aiko", 82]], { highlighted: ["w1"] }),
          tbl("Paris machine", ["owner", "balance"], [["w2", "Chef Luc", 518]], { highlighted: ["w2"] }),
        ],
        { callouts: [{ at: "Paris machine", text: "both saved together", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "One database, one city",
        "SELECT * FROM payments\nWHERE customer = 'Aiko';",
        "A normal SQL database sits in one place. Far customers wait, and if that city goes down, everyone is down.",
        ["Fine for one country. For a global app it is slow for some and risky for all."],
        [
          res(
            "Single database in Paris",
            ["Customer in", "Wait", "If Paris is down"],
            [["a", "Paris", "5 ms", "stopped"], ["b", "Tokyo", "240 ms", "stopped"], ["c", "Sydney", "290 ms", "stopped"]],
            { wrong: ["b", "c"] },
          ),
        ],
      ),
      F(
        "Plain NoSQL for money",
        "SET wallet:Aiko 82\nSET wallet:ChefLuc 518  -- fails",
        "Many NoSQL stores cannot make two machines change together. The debit is saved, the credit fails, and money vanishes.",
        ["For money across regions you want SQL's guarantee, spread out. That is Distributed SQL."],
        [tbl("wallets", ["owner", "balance"], [["a", "Aiko", 82], ["b", "Chef Luc", 500]], { wrong: ["b"] })],
        { callouts: [{ at: "wallets", text: "18 vanished", tone: "warn" }] },
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Document */

const menu = (mark: string[] = [], extra: Row[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl(
    "menu (documents)",
    ["dish", "what the document holds"],
    [
      ["d1", "Margherita", "toppings: basil, mozzarella · size: 30 cm"],
      ["d2", "Garden salad", "vegan · 350 kcal · no toppings"],
      ["d3", "Ramen", "broth: miso · spice: 2 · allergens: egg, soy"],
      ...extra,
    ],
    { highlighted: mark, ...o },
  );

export const DOCUMENT_DB = typeScene("Document: one folder per item", "MongoDB", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "// Records that differ from each other",
        "A document database keeps each item as one self-contained document. Different items can hold different fields.",
        [
          "<b>Job:</b> store records whose shape varies and changes over time, and read each one whole.",
          "<b>Use for:</b> product catalogs, menus, content, user profiles. <b>Examples:</b> MongoDB, CouchDB.",
        ],
        [menu()],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Save a document",
        'db.menu.insertOne({\n  name: "Pumpkin soup",\n  vegan: true, ends: "Dec 31"\n})',
        "A new dish is saved as one document. No table changes, and other dishes are untouched.",
        ["The shape lives in the document, not in a fixed table. A new field is just a new field."],
        [menu(["d4"], [["d4", "Pumpkin soup", "vegan · available until Dec 31"]])],
        { callouts: [{ at: "menu (documents)", text: "other dishes unchanged", tone: "ok" }] },
      ),
      F(
        "Read it whole",
        'db.menu.findOne({ name: "Ramen" })',
        "One read returns the whole dish: broth, spice and allergens together.",
        ["Everything about the dish travels together, so one read is enough."],
        [menu(["d3"]), res("answer", ["dish", "what the document holds"], [["r1", "Ramen", "broth: miso · spice: 2 · allergens: egg, soy"]], { zoneLabel: "Answer" })],
        { flights: [{ from: "menu (documents)/d3", to: "answer/r1" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Many tables",
        "SELECT * FROM dishes\nJOIN allergens ...\nJOIN photos ...",
        "In SQL the Ramen page needs three tables, so three lookups and a join.",
        ["Not slow with few rows. With millions of dishes and users, every join costs time."],
        [
          tbl("dishes", ["id", "name"], [["a", 3, "Ramen"]], { highlighted: ["a"] }),
          tbl("allergens", ["dish", "allergen"], [["b", 3, "egg"], ["c", 3, "soy"]], { highlighted: ["b", "c"] }),
          tbl("photos", ["dish", "file"], [["d", 3, "ramen.jpg"]], { highlighted: ["d"] }),
        ],
        { callouts: [{ at: "photos", text: "3 lookups + joins", tone: "warn" }] },
      ),
      F(
        "One document",
        'db.menu.findOne({ name: "Ramen" })',
        "The same page is one document: one read, no join. That is the speed of this type.",
        ["<b>Why it is fast:</b> related data is stored together, so it is read together."],
        [menu(["d3"])],
        { callouts: [{ at: "menu (documents)", text: "1 read", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Change one field",
        'db.menu.updateOne(\n  { name: "Ramen" },\n  { $set: { spice: 3 } }\n)',
        "The kitchen makes Ramen spicier. Only that field in that document changes.",
        ["Menus change all the time. With documents, a new dish or a new field never forces a change for everything else."],
        [
          tbl(
            "menu (documents)",
            ["dish", "what the document holds"],
            [
              ["d1", "Margherita", "toppings: basil, mozzarella · size: 30 cm"],
              ["d2", "Garden salad", "vegan · 350 kcal · no toppings"],
              ["d3", "Ramen", "broth: miso · spice: 3 · allergens: egg, soy"],
            ],
            { highlighted: ["d3"] },
          ),
        ],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Copied data goes stale",
        'db.users.updateOne(\n  { name: "Ana" },\n  { $set: { address: "9 New St" } }\n)',
        "If each order document holds a copy of Ana's address, changing her address leaves old copies behind.",
        [
          "Documents are great for one item read whole. They are weak when many records share the same facts.",
          "Orders, payments and users link up, so they belong in SQL.",
        ],
        [
          tbl(
            "orders (documents)",
            ["order", "customer", "address copy"],
            [["o7", 7, "Ana", "4 Old Rd"], ["o9", 9, "Ana", "4 Old Rd"]],
            { wrong: ["o7", "o9"] },
          ),
        ],
        { callouts: [{ at: "orders (documents)", text: "2 stale copies", tone: "warn" }] },
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Key-value */

const kv = (rows: Row[], mark: string[] = [], o: Partial<DatabaseTable> = {}) => tbl("store", ["key", "value"], rows, { highlighted: mark, ...o });
const KV_ROWS: Row[] = [
  ["k1", "session:9f2", "Ana, logged in"],
  ["k2", "cart:ana", "ramen x2"],
  ["k3", "stock:ramen", 14],
];

export const KEYVALUE_DB = typeScene("Key-value: give a key, get a value", "Redis", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- One key in, one value out",
        "A key-value store is like a coat check: give the ticket number (key) and get the coat (value) back.",
        [
          "<b>Job:</b> find or save one thing by its id, as fast as possible.",
          "<b>Use for:</b> login sessions, shopping carts, rate limits, small lookups. <b>Examples:</b> DynamoDB, Redis.",
        ],
        [kv(KV_ROWS)],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Save by key",
        'SET cart:ana "ramen x2, tea x1"',
        "SET stores a value under a key. Saving again with the same key replaces it.",
        ["That is the whole idea. The value can be any text or small data."],
        [kv([["k1", "session:9f2", "Ana, logged in"], ["k2", "cart:ana", "ramen x2, tea x1"], ["k3", "stock:ramen", 14]], ["k2"])],
      ),
      F(
        "Get by key",
        "GET cart:ana",
        "GET hands back exactly the value stored under that key.",
        ["One key in, one value out."],
        [
          kv([["k1", "session:9f2", "Ana, logged in"], ["k2", "cart:ana", "ramen x2, tea x1"], ["k3", "stock:ramen", 14]], ["k2"]),
          res("answer", ["value"], [["r1", "ramen x2, tea x1"]], { zoneLabel: "Answer" }),
        ],
        { flights: [{ from: "store/k2", to: "answer/r1" }] },
      ),
      F(
        "Exact keys only",
        "GET cart:an",
        "Asking for a part of a key finds nothing. The key must match exactly.",
        ["There is no searching inside values and no questions about the data. That limit is what makes it so fast."],
        [kv(KV_ROWS), res("answer", ["value"], [["r1", "(nothing)"]], { zoneLabel: "Answer", wrong: ["r1"] })],
        { callouts: [{ at: "answer", text: "no such key", tone: "warn" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "The key points to a spot",
        "GET cart:ana",
        "The key is turned into a number that points straight to one machine and one spot. No scanning, no joins.",
        ["<b>Why it is fast:</b> there is nothing to search. The database goes straight to the answer, even with billions of keys."],
        [
          res("key → place", ["key", "goes to"], [["a", "cart:ana", "machine 2"], ["b", "cart:ben", "machine 1"], ["c", "session:9f2", "machine 3"]], { highlighted: ["a"] }),
          tbl("machine 2", ["key", "value"], [["k2", "cart:ana", "ramen x2, tea x1"]], { highlighted: ["k2"], linkFrom: ["key → place/a"] }),
        ],
        { callouts: [{ at: "machine 2", text: "1 jump", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "A shopping cart",
        'SET cart:ana "ramen x2, tea x1"\nEXPIRE cart:ana 3600',
        "The cart is saved under Ana's id and forgets itself after an hour of silence.",
        ["The app needs the cart quickly, only by Ana's id, and does not need it forever. A perfect fit."],
        [tbl("store", ["key", "value", "expires in"], [["k2", "cart:ana", "ramen x2, tea x1", "60 min"]], { highlighted: ["k2"] })],
      ),
      F(
        "A login that expires",
        "GET session:9f2",
        "After 30 minutes the session key is gone, so Ana is logged out without any cleanup job.",
        ["Expiry is built in. Sessions are exactly this: look up by id, forget when old."],
        [tbl("store", ["key", "value", "expires in"], [], { zoneLabel: "store (session expired)" })],
        { callouts: [{ at: "store", text: "expired and removed", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "A question, not a key",
        "KEYS cart:*\n-- then read each cart and check for ramen",
        "“Which carts hold ramen?” is not a key lookup. The only way is to read every cart.",
        ["Key-value stores are bad at questions about the contents. If you need those questions, use a type that can answer them: Relational for tables, Search for words."],
        [
          tbl("store", ["key", "value"], [["k1", "cart:ana", "ramen x2"], ["k2", "cart:ben", "pizza x1"], ["k3", "cart:cy", "ramen x1, tea x1"]], {
            wrong: ["k1", "k2", "k3"],
          }),
        ],
        { callouts: [{ at: "store", text: "read every cart: slow", tone: "warn" }] },
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Wide-column */

const pings = (name: string, rows: Row[], mark: string[] = []) => tbl(name, ["time", "place"], rows, { highlighted: mark });

export const WIDECOL_DB = typeScene("Wide-column: huge writes, split over many machines", "CQL", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- Billions of writes a day",
        "A wide-column database is an endless notebook with one page per rider. Each new ping is a line added to that rider's page.",
        [
          "<b>Job:</b> take a huge stream of writes, spread over many machines, and still read one page quickly.",
          "<b>Use for:</b> delivery pings, chat history, IoT, activity logs. <b>Examples:</b> Cassandra, HBase, Google Bigtable.",
        ],
        [pings("page: rider 7", [["a", "10:00:01", "Main St"], ["b", "10:00:03", "2nd Ave"]])],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Add to the page",
        "INSERT INTO pings (rider, time, place)\nVALUES (7, '10:00:05', 'Oak Rd');",
        "The rider id picks the page (the partition key). The time keeps the lines in order. A new ping is added at the end.",
        ["Writes are only ever added. Nothing is searched or rearranged first."],
        [pings("page: rider 7", [["a", "10:00:01", "Main St"], ["b", "10:00:03", "2nd Ave"], ["c", "10:00:05", "Oak Rd"]], ["c"]), pings("page: rider 9", [["d", "10:00:02", "Pine St"]])],
      ),
      F(
        "Read one page",
        "SELECT * FROM pings\nWHERE rider = 7\n  AND time > '10:00:02';",
        "Asking for one rider reads one page, already in time order.",
        ["The database goes to the machine that holds rider 7 and reads one block."],
        [
          pings("page: rider 7", [["a", "10:00:01", "Main St"], ["b", "10:00:03", "2nd Ave"], ["c", "10:00:05", "Oak Rd"]], ["b", "c"]),
          res("answer", ["time", "place"], [["r1", "10:00:03", "2nd Ave"], ["r2", "10:00:05", "Oak Rd"]], { zoneLabel: "Answer" }),
        ],
        { flights: [{ from: "page: rider 7/b", to: "answer/r1" }, { from: "page: rider 7/c", to: "answer/r2" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Write without looking",
        "-- a write is added, not searched for",
        "A write goes to a log and to memory and is done. It is sorted into files later, in the background.",
        ["<b>Why it is fast:</b> a write never has to read old data first, so it stays quick however big the data grows."],
        [
          res(
            "write path",
            ["step", "what happens"],
            [["a", 1, "Append to the log (safe on disk)"], ["b", 2, "Keep in memory: done, tell the app"], ["c", 3, "Later: sort into files"]],
            { highlighted: ["a", "b"] },
          ),
        ],
        { callouts: [{ at: "write path", text: "app is told “done” after step 2", tone: "ok" }] },
      ),
      F(
        "Share the writes",
        "-- each machine takes some riders",
        "Riders are split over machines. Each machine handles its share, so more machines mean more writes per second.",
        ["Add a machine and the load spreads again. There is no single machine everything goes through."],
        [
          tbl("machine A", ["riders", "writes / s"], [["a", "1 to 3", "70,000"]]),
          tbl("machine B", ["riders", "writes / s"], [["b", "4 to 6", "70,000"]]),
          tbl("machine C", ["riders", "writes / s"], [["c", "7 to 9", "70,000"]]),
        ],
        { callouts: [{ at: "machine B", text: "210,000 writes/s in total", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Chat history",
        "SELECT * FROM messages\nWHERE chat = 'order-42'\nLIMIT 20;",
        "The chat for order 42 is one page of messages in time order. The app shows the latest ones.",
        ["Chat is the same shape as pings: very many writes, always read by one chat, in time order."],
        [tbl("page: chat order-42", ["time", "from", "text"], [["m1", "10:01", "Rider", "On my way"], ["m2", "10:03", "Ana", "Thanks!"], ["m3", "10:09", "Rider", "At your door"]], { highlighted: ["m3"] })],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Ask by something else",
        "SELECT * FROM pings\nWHERE place = 'Main St';",
        "Pages are organised by rider, not by place. Asking by place means reading every page on every machine.",
        ["You must design the pages for the questions you will ask. A question you did not plan for is refused or very slow."],
        [
          tbl("machine A", ["riders", "pages read"], [["a", "1 to 3", "all"]], { wrong: ["a"] }),
          tbl("machine B", ["riders", "pages read"], [["b", "4 to 6", "all"]], { wrong: ["b"] }),
          tbl("machine C", ["riders", "pages read"], [["c", "7 to 9", "all"]], { wrong: ["c"] }),
        ],
        { callouts: [{ at: "machine B", text: "scans everything", tone: "warn" }] },
      ),
      F(
        "One SQL machine",
        "INSERT INTO pings ...  -- 200,000 times a second",
        "A single SQL database can take far fewer writes per second than the pings arrive. The queue grows.",
        ["Numbers are illustrative. The point: past one machine's limit you must spread writes, which is this type's job."],
        [res("one SQL database", ["measure", "per second"], [["a", "Pings arrive", "200,000"], ["b", "One machine can take", "20,000"]], { wrong: ["a"] })],
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Graph */

const people = (mark: string[] = []) =>
  tbl("nodes", ["name", "kind"], [["ana", "Ana", "person"], ["ben", "Ben", "person"], ["chloe", "Chloe", "person"], ["dev", "Dev", "person"], ["ramen", "Ramen Bar", "place"], ["taco", "Taco Spot", "place"]], { highlighted: mark });
const links = (mark: string[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl(
    "lines",
    ["from", "line", "to"],
    [
      ["l1", "Ana", "FRIEND", "Ben"],
      ["l2", "Ana", "FRIEND", "Chloe"],
      ["l3", "Ben", "BOUGHT", "Ramen Bar"],
      ["l4", "Chloe", "BOUGHT", "Taco Spot"],
    ],
    { highlighted: mark, ...o },
  );

export const GRAPH_DB = typeScene("Graph: dots and lines", "Cypher", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "// The links are the question",
        "A graph database stores dots (people, places) and lines between them (friend, ordered). It is built to follow the lines.",
        [
          "<b>Job:</b> answer questions about how things are connected, even many steps away.",
          "<b>Use for:</b> social networks, recommendations, fraud rings, dependency maps. <b>Examples:</b> Neo4j, Amazon Neptune.",
        ],
        [people(), links()],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Follow one line",
        "MATCH (ana {name: 'Ana'})-[:FRIEND]->(f)\nRETURN f.name",
        "Start at the dot Ana and follow her FRIEND lines. Two friends come back.",
        ["A query is a path: start here, follow these lines."],
        [links(["l1", "l2"]), res("answer", ["friend"], [["r1", "Ben"], ["r2", "Chloe"]], { zoneLabel: "Answer" })],
        { flights: [{ from: "lines/l1", to: "answer/r1" }, { from: "lines/l2", to: "answer/r2" }] },
      ),
      F(
        "Follow two lines",
        "MATCH (ana {name: 'Ana'})-[:FRIEND]->()\n      -[:BOUGHT]->(p)\nRETURN p.name",
        "Friend, then ordered: where did Ana's friends order from? One more step is one more word in the query.",
        ["Going two or three steps is as natural as going one."],
        [links(["l1", "l2", "l3", "l4"]), res("answer", ["place"], [["r1", "Ramen Bar"], ["r2", "Taco Spot"]], { zoneLabel: "Answer" })],
        { flights: [{ from: "lines/l3", to: "answer/r1" }, { from: "lines/l4", to: "answer/r2" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "A dot already points",
        "MATCH (ana)-[:FRIEND]->(f)\nRETURN f",
        "Each dot keeps its own list of lines, so the database reads only Ana's lines, not the whole network.",
        ["<b>Why it is fast:</b> the cost depends on how many lines you follow, not on how big the whole graph is."],
        [res("Ana's lines", ["to"], [["a", "Ben"], ["b", "Chloe"]], { highlighted: ["a", "b"] })],
        { callouts: [{ at: "Ana's lines", text: "reads 2 lines out of millions", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Suggest a place",
        "MATCH (me {name: 'Ana'})-[:FRIEND]->()-[:BOUGHT]->(p)\nWHERE NOT (me)-[:BOUGHT]->(p)\nRETURN p.name",
        "Show Ana places her friends ordered from, but she has not.",
        ["“People like your friends ordered here.” A recommendation is a short walk through the graph."],
        [links(["l3", "l4"]), res("answer", ["suggest"], [["r1", "Ramen Bar"], ["r2", "Taco Spot"]], { zoneLabel: "Answer" })],
      ),
      F(
        "Spot a fraud ring",
        "MATCH (a)-[:USED_CARD]->(c)<-[:USED_CARD]-(b)\nRETURN a.name, b.name, c.id",
        "Two accounts that share one card are suspicious. In a graph that is two lines meeting at one dot.",
        ["Fraud rings hide in shared cards, phones and addresses. Following those links is what graphs do well."],
        [res("answer", ["account A", "account B", "shared card"], [["r1", "acct-81", "acct-95", "card-7"]], { zoneLabel: "Answer", wrong: ["r1"] })],
        { callouts: [{ at: "answer", text: "same card, two accounts", tone: "warn" }] },
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "The same in SQL",
        "SELECT ... FROM friends f1\nJOIN friends f2 ON f2.a = f1.b\nJOIN orders o ON o.person = f2.b",
        "SQL can do it, but each step is another join over a huge table. Four steps means four joins.",
        ["Fine for one or two steps. It slows down fast as the steps grow. That is where a graph earns its place."],
        [res("joins needed", ["steps", "joins"], [["a", "1 step", 1], ["b", "2 steps", 2], ["c", "4 steps", 4]], { wrong: ["c"] })],
        { callouts: [{ at: "joins needed", text: "each join scans a huge table", tone: "warn" }] },
      ),
    ],
  ],
]);
