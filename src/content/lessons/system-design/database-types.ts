import type { DatabaseFrame, DatabaseLesson, DatabaseTable } from "@/components/database/types";

/*
 * Database Types & When to Use Them: the PrepDB scenes. One scene per database type, always the same five sections:
 * 1 The job · 2 How it works · 3 Why it is fast · 4 In the food app · 5 If you pick another type.
 * Every scene uses the food-order app. Product names are examples only. All numbers are illustrative.
 */

type Cell = string | number | null;
export type Row = [id: string, ...cells: Cell[]];

/** One table. `role: "result"` is an answer or a note table; a stored table is the default. */
export const tbl = (
  name: string,
  columns: string[],
  rows: Row[],
  o: Partial<DatabaseTable> = {},
): DatabaseTable => ({ name, zoneLabel: name, columns, rows: rows.map(([id, ...cells]) => ({ id, cells })), ...o });

type Part = { label: string; frames: [string, ...string[]] };
export const frame = (f: Omit<DatabaseFrame, "explain"> & { explain: string[] }): DatabaseFrame => ({
  ...f,
  explain: f.explain.join("\n\n"),
});

/** Builds a scene from five sections, each with its frames. `from` of each section is worked out here. */
export function typeScene(
  title: string,
  query: string,
  sections: [string, DatabaseFrame[]][],
): DatabaseLesson {
  const frames: DatabaseFrame[] = [];
  const stages = sections.map(([label, list], i) => {
    const from = frames.length;
    frames.push(...list.map((f): DatabaseFrame => ({ ...f, layout: "chain" })));
    return { label: `${i + 1} · ${label}`, from };
  });
  uniqueShapes(frames);
  return {
    kind: "database",
    title,
    panel: "clean",
    plain: { query, picker: "Part", events: "Steps", stages },
    scenarios: [{ title: "", frames: frames as [DatabaseFrame, ...DatabaseFrame[]] }],
  };
}


/**
 * PrepDB lays tables out by name, one shape per name. When the same name comes back with other columns (every "answer"
 * is different), the later one gets invisible extra characters, and its flights, callouts and links follow.
 */
function uniqueShapes(frames: DatabaseFrame[]) {
  const shapes = new Map<string, string>();
  for (const f of frames) {
    const rename = new Map<string, string>();
    f.tables.forEach((t, i) => {
      let name = t.name;
      for (;;) {
        const key = t.columns.join("|");
        const seen = shapes.get(name);
        if (seen === undefined || seen === key) {
          shapes.set(name, key);
          break;
        }
        name += "\u200b";
      }
      if (name !== t.name) {
        rename.set(t.name, name);
        f.tables[i] = { ...t, name, zoneLabel: t.zoneLabel ?? t.name };
      }
    });
    const fix = (key: string) => {
      const at = key.lastIndexOf("/");
      const table = key.slice(0, at);
      return rename.has(table) ? `${rename.get(table)}${key.slice(at)}` : key;
    };
    f.flights = f.flights?.map((x) => ({ from: fix(x.from), to: fix(x.to) }));
    f.callouts = f.callouts?.map((c) => ({ ...c, at: rename.get(c.at) ?? c.at }));
    f.tables.forEach((t, i) => {
      if (t.linkFrom) f.tables[i] = { ...t, linkFrom: t.linkFrom.map(fix) };
    });
  }
}

export const SECTIONS = ["The job", "How it works", "Why it is fast", "In the food app", "If you pick another type"] as const;

/* ------------------------------------------------------------------ family tree */

type Kind = [id: string, name: string, line: string];
const GROUPS: { id: string; name: string; line: string; kinds: Kind[]; like: string; note: string }[] = [
  {
    id: "sql", name: "SQL", line: "Strict tables, always correct",
    like: "Think of a set of neat spreadsheets that point at each other. Every row has the same columns, and the database refuses data that breaks the rules.",
    note: "SQL databases keep data in tables and are strict about being correct. Two kinds:",
    kinds: [
      ["relational", "Relational", "Tables linked by id"],
      ["distributed", "Distributed SQL", "SQL spread over many machines"],
    ],
  },
  {
    id: "nosql", name: "NoSQL", line: "Other shapes, more flexible",
    like: "NoSQL means “not only SQL”. Instead of tables, data is kept as folders, tickets, long notebooks or maps. You give up some strictness and gain speed or flexibility.",
    note: "NoSQL databases choose another shape for the data. Four main kinds:",
    kinds: [
      ["document", "Document", "A folder per item"],
      ["keyvalue", "Key-value", "Give a key, get a value"],
      ["widecol", "Wide-column", "Huge writes, many machines"],
      ["graph", "Graph", "Dots and lines (links)"],
    ],
  },
  {
    id: "special", name: "Special-purpose", line: "Does just one job very well",
    like: "These are not general stores. Each is built for one job, such as being instant, adding up reports, storing readings over time, searching words or finding similar things.",
    note: "Special-purpose databases do one job very well. Five kinds:",
    kinds: [
      ["inmem", "In-memory", "Lives in RAM: instant"],
      ["columnar", "Columnar analytics", "Stored by column: fast reports"],
      ["timeseries", "Time-series", "Readings stamped with time"],
      ["search", "Search engine", "Finds words, forgives typos"],
      ["vector", "Vector", "Finds things that mean the same"],
    ],
  },
];

const topTable = (open?: number): DatabaseTable =>
  tbl("Databases", ["Family", "The idea"], [], {
    role: "result",
    zoneLabel: "All databases",
    rows: GROUPS.map((g, i) => ({ id: g.id, cells: [g.name, g.line], opens: i + 1 })),
    ...(open === undefined ? {} : { highlighted: [GROUPS[open].id] }),
  });

export const FAMILY_DB: DatabaseLesson = {
  kind: "database",
  title: "The families of databases",
  panel: "clean",
  plain: { query: "", zoom: 2, fitAll: true, compact: true, picker: "Family", events: "Families", stages: [{ label: "1 · Families", from: 0 }] },
  scenarios: [
    {
      title: "",
      frames: [
        frame({
          label: "All databases",
          sql: "",
          note: "Databases come in three families: SQL, NoSQL and special-purpose. Press Next, or tap a family, to open it.",
          explain: [
            "There are many databases, but they fall into three families. Knowing the family tells you most of what you need.",
            "Some products belong to more than one group. Redis, for example, is key-value and in-memory.",
          ],
          tables: [topTable()],
        }),
        ...GROUPS.map((g, i) =>
          frame({
            label: g.name,
            sql: "",
            note: g.note,
            explain: [g.like, `<b>Kinds of ${g.name}:</b> ${g.kinds.map((k) => k[1]).join(", ")}.`],
            tables: [
              topTable(i),
              tbl("Kinds", ["Kind", "The idea"], g.kinds.map(([id, name, line]): Row => [id, name, line]), {
                role: "result",
                zoneLabel: "Kinds inside a family",
                linkFrom: [`Databases/${g.id}`],
              }),
            ],
          }),
        ),
      ] as [DatabaseFrame, ...DatabaseFrame[]],
    },
  ],
};

/* ------------------------------------------------------------------ map: which data goes where */

type Fit = { id: string; data: string; group: string; type: string; like: string; why: string; eg: string };
const MAP: Fit[] = [
  {
    id: "orders", data: "Customers, orders, payments", group: "SQL", type: "Relational",
    like: "Think of neat spreadsheets that point at each other: an order points to its customer, a payment points to its order.",
    why: "Money must always be right. If a payment fails, the order must not stay half-saved. A relational database promises that.",
    eg: "PostgreSQL, MySQL",
  },
  {
    id: "money", data: "Payments in many countries", group: "SQL", type: "Distributed SQL",
    like: "The same neat spreadsheets, but kept on many machines in many cities at once.",
    why: "One normal SQL database lives in one place. With customers worldwide you want the same strict rules, but spread out and always available.",
    eg: "Google Spanner, CockroachDB",
  },
  {
    id: "menu", data: "Menu: each dish is different", group: "NoSQL", type: "Document",
    like: "Think of one folder per dish. The folder holds everything about that dish, and another dish can hold different things.",
    why: "A pizza has toppings, a salad has none, a drink has sizes. A fixed table forces empty boxes. A folder holds exactly what the dish needs, and you read it in one go.",
    eg: "MongoDB, CouchDB",
  },
  {
    id: "session", data: "Logins and shopping carts", group: "NoSQL", type: "Key-value",
    like: "Think of a coat check: give your ticket number, get your coat back. No searching, no questions.",
    why: "A login or a cart is always found by one id. When you only ever ask for one thing by its id, the simplest and fastest store wins.",
    eg: "DynamoDB, Redis",
  },
  {
    id: "pings", data: "Delivery pings and chat logs", group: "NoSQL", type: "Wide-column",
    like: "Think of an endless notebook with one page per rider. Every ping is a new line at the bottom of that rider's page.",
    why: "Billions of tiny writes a day is too much for one machine. This type spreads them over many machines and still reads one rider's page quickly.",
    eg: "Cassandra, Google Bigtable",
  },
  {
    id: "friends", data: "Who knows who (friends)", group: "NoSQL", type: "Graph",
    like: "Think of a map of dots joined by lines. People are dots and friendships are lines.",
    why: "Questions like 'friends of friends who ordered here' mean following many lines. In SQL every step is a slow join. A graph database just follows the line.",
    eg: "Neo4j, Amazon Neptune",
  },
  {
    id: "rate", data: "Quick counters and limits", group: "Special", type: "In-memory",
    like: "Think of a sticky note on your desk instead of a file in the cabinet: instant to read, but small, and it can be lost if the power goes.",
    why: "Counters like 'this phone tried to log in 5 times' change thousands of times a second. Memory answers in a flash. A disk is much slower.",
    eg: "Redis, SAP HANA",
  },
  {
    id: "report", data: "Sales reports over 3 years", group: "Special", type: "Columnar analytics",
    like: "Think of reading only the 'sales' column of a giant spreadsheet, instead of every full row.",
    why: "A report adds up one or two columns over billions of rows. Storing data column by column means you read only what you need.",
    eg: "ClickHouse, Snowflake, Redshift",
  },
  {
    id: "metrics", data: "Rider speed, every second", group: "Special", type: "Time-series",
    like: "Think of a heart-rate monitor: one reading after another, each stamped with its time.",
    why: "Readings are only added, always in time order, and you ask 'what happened between 2 and 3 pm?'. This type stores them compactly and answers that fast.",
    eg: "InfluxDB, TimescaleDB",
  },
  {
    id: "search", data: "Search box: 'pizza near me'", group: "Special", type: "Search engine",
    like: "Think of the index at the back of a book, but for every word: look up a word and jump to every page that has it.",
    why: "A normal database finds exact matches. A search engine copes with typos, word forms and 'best match first'.",
    eg: "Elasticsearch, OpenSearch",
  },
  {
    id: "similar", data: "Dishes that look like this photo", group: "Special", type: "Vector",
    like: "Think of placing every dish on a map by taste and look, so similar dishes sit close together. A new photo lands on the map and you read off its neighbours.",
    why: "You are searching by meaning, not by exact words. This type finds the closest items.",
    eg: "Pinecone, Qdrant, Milvus",
  },
];

/** One table: what the app keeps, and the type that fits it once that row has been opened. */
const mapTable = (shown: number, open?: number): DatabaseTable =>
  tbl("Food app data", ["What the app keeps", "Best database"], [], {
    role: "result",
    zoneLabel: "Food app data (tap a row)",
    rows: MAP.map((m, i) => ({
      id: m.id,
      cells: [m.data, i < shown ? `${m.group} · ${m.type}` : "?"],
      opens: i + 1,
    })),
    ...(open === undefined ? {} : { highlighted: [MAP[open].id] }),
  });

export const MAP_DB: DatabaseLesson = {
  kind: "database",
  title: "Which data goes where",
  panel: "clean",
  plain: { query: "", zoom: 1.7, fitAll: true, compact: true, picker: "Data", events: "Pick data", stages: [{ label: "1 · Map", from: 0 }] },
  scenarios: [
    {
      title: "",
      frames: [
        frame({
          label: "One app",
          sql: "",
          note: "A food app keeps very different kinds of data. Press Next, or tap a row, to see which database fits it.",
          explain: [
            "No single database is best at everything. Each type is good at one kind of job.",
            "<b>SQL</b> databases keep data in neat tables and are very strict about being correct. <b>NoSQL</b> means “not only SQL”: databases that use another shape, such as folders, tickets or maps, to be faster or more flexible for one job. A few more are <b>special</b>: built for just one job.",
            "Real apps use several. This one food app uses all of them.",
          ],
          tables: [mapTable(0)],
        }),
        ...MAP.map((m, i) =>
          frame({
            label: m.type,
            sql: "",
            note: `${m.data}: use a ${m.type} database (${m.group}).`,
            explain: [`${m.like}`, `<b>Why it fits:</b> ${m.why}`, `<b>Examples:</b> ${m.eg}.`],
            tables: [mapTable(i + 1, i)],
          }),
        ),
      ] as [DatabaseFrame, ...DatabaseFrame[]],
    },
  ],
};

/* ------------------------------------------------------------------ 1. Relational */

const users = (mark: string[] = []) =>
  tbl("users", ["id", "name"], [["u1", 1, "Ana"], ["u2", 2, "Ben"]], { highlighted: mark });
const orders = (mark: string[] = [], extra: Row[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl(
    "orders",
    ["id", "user_id", "status"],
    [["o7", 7, 1, "delivered"], ["o8", 8, 2, "cooking"], ["o9", 9, 1, "cooking"], ...extra],
    { highlighted: mark, ...o },
  );
const items = (mark: string[] = []) =>
  tbl(
    "order_items",
    ["id", "order_id", "item"],
    [["i1", 1, 7, "ramen"], ["i2", 2, 7, "tea"], ["i3", 3, 8, "pizza"], ["i4", 4, 9, "soup"]],
    { highlighted: mark },
  );
const answer = (rows: Row[], cols = ["name", "order", "item"], name = "answer") => tbl(name, cols, rows, { role: "result", zoneLabel: "Answer" });

const ASK = "-- Ana's orders, with their items";

export const RELATIONAL_DB = typeScene("Relational: tables, keys and joins", "SQL", [
  [
    SECTIONS[0],
    [
      frame({
        label: "The job",
        sql: "-- Facts that link up and must stay correct",
        note: "Relational databases keep each fact once, in a table, and link tables by id.",
        explain: [
          "<b>Job:</b> store records that relate to each other, and keep them correct. Orders belong to users. Items belong to orders.",
          "<b>Use for:</b> banking, payments, inventory, order management. <b>Examples:</b> PostgreSQL, MySQL, Oracle.",
        ],
        tables: [users(), orders()],
        callouts: [{ at: "users", text: "Ana is stored once" }],
      }),
    ],
  ],
  [
    SECTIONS[1],
    [
      frame({
        label: "Linked tables",
        sql: ASK,
        note: "user_id in orders points at one row in users. order_id in order_items points at one order.",
        explain: [
          "A <b>foreign key</b> is an id that points at a row in another table. That is how tables link.",
          "Ana's name lives in one row. Her orders only carry her id, so a name change happens in one place.",
        ],
        tables: [users(["u1"]), orders(["o7", "o9"]), items(["i1", "i2", "i4"])],
        callouts: [
          { at: "orders", text: "foreign key: user_id" },
          { at: "order_items", text: "foreign key: order_id" },
        ],
      }),
      frame({
        label: "Join the orders",
        sql: `${ASK}\nSELECT u.name, o.id\nFROM users u\nJOIN orders o ON o.user_id = u.id\nWHERE u.name = 'Ana';`,
        note: "The join follows user_id. Ana's two orders come back. Order 8 is Ben's and stays behind.",
        explain: [
          "A <b>join</b> follows the keys when you ask a question. You do not plan the question in advance.",
          "That is the strength of this type: you can ask almost any question later.",
        ],
        tables: [users(["u1"]), orders(["o7", "o9"]), answer([["r1", "Ana", 7, ""], ["r3", "Ana", 9, ""]])],
        flights: [
          { from: "orders/o7", to: "answer/r1" },
          { from: "orders/o9", to: "answer/r3" },
        ],
      }),
      frame({
        label: "Join the items",
        sql: `${ASK}\nSELECT u.name, o.id, i.item\nFROM users u\nJOIN orders o ON o.user_id = u.id\nJOIN order_items i ON i.order_id = o.id\nWHERE u.name = 'Ana';`,
        note: "Three tables become one answer. The stored tables do not change.",
        explain: [
          "Order 7 has two items, so it shows twice in the answer.",
          "The tables stay small and clean. The answer is built when you ask.",
        ],
        tables: [orders(["o7", "o9"]), items(["i1", "i2", "i4"]), answer([["r1", "Ana", 7, "ramen"], ["r2", "Ana", 7, "tea"], ["r3", "Ana", 9, "soup"]])],
        flights: [
          { from: "order_items/i1", to: "answer/r1" },
          { from: "order_items/i2", to: "answer/r2" },
          { from: "order_items/i4", to: "answer/r3" },
        ],
        callouts: [{ at: "answer", text: "3 tables → 1 answer", tone: "ok" }],
      }),
    ],
  ],
  [
    SECTIONS[2],
    [
      frame({
        label: "No index",
        sql: "SELECT * FROM orders\nWHERE user_id = 1;",
        note: "Without an index the database reads every row to find Ana's orders.",
        explain: [
          "With a few rows this is fine. With 50 million orders, reading every row is slow.",
        ],
        tables: [orders(["o7", "o8", "o9"]), answer([["r1", 7, 1, "delivered"], ["r2", 9, 1, "cooking"]], ["id", "user", "status"], "Ana's orders")],
        callouts: [{ at: "orders", text: "reads all 3 rows", tone: "warn" }],
      }),
      frame({
        label: "With an index",
        sql: "CREATE INDEX ON orders (user_id);\nSELECT * FROM orders\nWHERE user_id = 1;",
        note: "An index is a sorted list of user_id values. The database jumps to Ana's rows and reads only those.",
        explain: [
          "<b>Why it is fast:</b> an index works like the index of a book. It points straight at the rows you want.",
          "It costs a little space and a little time on every write, because the index must be updated too.",
        ],
        tables: [
          tbl("index: user_id", ["user_id", "rows"], [["x1", 1, "o7, o9"], ["x2", 2, "o8"]], { highlighted: ["x1"] }),
          orders(["o7", "o9"], [], { linkFrom: ["index: user_id/x1"] }),
        ],
        callouts: [{ at: "orders", text: "reads 2 rows", tone: "ok" }],
      }),
    ],
  ],
  [
    SECTIONS[3],
    [
      frame({
        label: "Place an order",
        sql: "BEGIN;\nINSERT INTO orders ...;\nINSERT INTO payments ...;",
        note: "Ana places order 10 and pays. Two writes: the order and the payment.",
        explain: ["An order and its payment must go together. An order without payment, or a payment without an order, is a bug."],
        tables: [
          orders([], [["o10", 10, 1, "new"]], { highlighted: ["o10"] }),
          tbl("payments", ["id", "order_id", "amount"], [["p1", 1, 10, 18]], { highlighted: ["p1"] }),
        ],
      }),
      frame({
        label: "Commit",
        sql: "BEGIN;\nINSERT INTO orders ...;\nINSERT INTO payments ...;\nCOMMIT;",
        note: "COMMIT saves both rows together. Nobody ever sees one without the other.",
        explain: ["This is a <b>transaction</b>: all the writes happen, or none of them do. Real systems rely on this for money."],
        tables: [orders(["o10"], [["o10", 10, 1, "paid"]]), tbl("payments", ["id", "order_id", "amount"], [["p1", 1, 10, 18]], { highlighted: ["p1"] })],
        callouts: [{ at: "payments", text: "both saved together", tone: "ok" }],
      }),
      frame({
        label: "Payment fails",
        sql: "BEGIN;\nINSERT INTO orders ...;\nINSERT INTO payments ...; -- fails\nROLLBACK;",
        note: "The payment fails, so the database rolls back. Order 10 disappears as if it never happened.",
        explain: ["No half-saved order is left behind. That is why banks and shops use relational databases."],
        tables: [orders(), tbl("payments", ["id", "order_id", "amount"], [])],
        callouts: [{ at: "orders", text: "rolled back: nothing saved", tone: "ok" }],
      }),
    ],
  ],
  [
    SECTIONS[4],
    [
      frame({
        label: "Same question, key-value",
        sql: "GET order:7, order:9\nGET items:7, items:9\n-- then join in your own code",
        note: "A key-value store only finds a value by its key. For Ana's orders with items, the app asks four times and joins the pieces itself.",
        explain: [
          "A key-value store is great for one lookup by key. It has no joins.",
          "So you write the join in your code, and every new question needs new code.",
        ],
        tables: [
          tbl("key-value", ["key", "value"], [["k1", "order:7", "ramen, tea"], ["k2", "order:9", "soup"], ["k3", "order:8", "pizza"]], {
            highlighted: ["k1", "k2"],
          }),
        ],
        callouts: [{ at: "key-value", text: "no join: you do it in code", tone: "warn" }],
      }),
      frame({
        label: "Money without a transaction",
        sql: "SET balance:A 70\nSET balance:B 130 -- fails",
        note: "A sends 30 to B. The debit is saved, the credit fails. The total was 200 and is now 170.",
        explain: [
          "Without a transaction, a failure in the middle leaves the data wrong.",
          "Relational databases solve this for you. That is why they are the default for money.",
        ],
        tables: [
          tbl("accounts", ["account", "balance"], [["a", "A", 70], ["b", "B", 100]], { wrong: ["a"] }),
        ],
        callouts: [{ at: "accounts", text: "30 vanished", tone: "warn" }],
      }),
    ],
  ],
]);

/* ------------------------------------------------------------------ how to choose */

const CHOOSE: { id: string; ask: string; pick: string; why: string }[] = [
  {
    id: "link", ask: "Records link up, must be correct", pick: "Relational",
    why: "Orders, payments and users point at each other, and money must never be half-saved. If customers are worldwide and it must never stop, use Distributed SQL.",
  },
  {
    id: "folder", ask: "Items differ, read whole", pick: "Document",
    why: "Each item is read and written as one piece, and its fields change often, like a menu.",
  },
  {
    id: "key", ask: "Always read by one key", pick: "Key-value",
    why: "Sessions, carts and counters are found by one id. If the answer must be instant and may be temporary, keep it in memory (In-memory, such as Redis).",
  },
  {
    id: "stream", ask: "Huge stream of writes", pick: "Wide-column",
    why: "Pings and chat logs arrive faster than one machine can take. Split by one key, such as the rider or the chat, and read one partition.",
  },
  {
    id: "links", ask: "Questions about links", pick: "Graph",
    why: "“Friends of friends who ordered here” means following many links. A graph database follows them directly.",
  },
  {
    id: "totals", ask: "Totals over billions of rows", pick: "Columnar analytics",
    why: "Reports read a few columns of a huge table. Storing by column reads only what the report needs.",
  },
  {
    id: "time", ask: "Readings over time", pick: "Time-series",
    why: "Readings arrive in time order and you ask by time range: the last hour, per minute.",
  },
  {
    id: "words", ask: "Find by words, typos okay", pick: "Search engine",
    why: "People type words, spell badly, and want the best match first.",
  },
  {
    id: "meaning", ask: "Find by meaning", pick: "Vector",
    why: "You want the closest items in meaning, such as dishes like this photo, with no shared words needed.",
  },
];

const chooseTable = (shown: number, open?: number): DatabaseTable =>
  tbl("Your question", ["What the app must do", "Pick"], [], {
    role: "result",
    zoneLabel: "Start from the question (tap a row)",
    rows: CHOOSE.map((c, i) => ({ id: c.id, cells: [c.ask, i < shown ? c.pick : "?"], opens: i + 1 })),
    ...(open === undefined ? {} : { highlighted: [CHOOSE[open].id] }),
  });

export const CHOOSE_DB: DatabaseLesson = {
  kind: "database",
  title: "How to choose",
  panel: "clean",
  plain: { query: "", zoom: 1.7, fitAll: true, compact: true, picker: "Question", events: "Questions", stages: [{ label: "1 · Choose", from: 0 }] },
  scenarios: [
    {
      title: "",
      frames: [
        frame({
          label: "Start with the question",
          sql: "",
          note: "Do not start from a product name. Start from what the app must ask of its data. Press Next, or tap a row.",
          explain: [
            "The questions an app asks its data are called its <b>access patterns</b>: “find this order”, “show this rider's last 10 pings”, “total sales per city”.",
            "Write them down first. The access patterns, plus how much data and how strict it must be, point to the database type.",
            "When unsure, start with <b>Relational</b>. It can answer questions you did not plan for. Move away from it only when a clear need says so.",
          ],
          tables: [chooseTable(0)],
        }),
        ...CHOOSE.map((c, i) =>
          frame({
            label: c.pick,
            sql: "",
            note: `${c.ask}: ${c.pick}.`,
            explain: [`<b>${c.ask}</b> points to <b>${c.pick}</b>.`, c.why],
            tables: [chooseTable(i + 1, i)],
          }),
        ),
        frame({
          label: "Use more than one",
          sql: "",
          note: "Real apps use several databases, each for the job it does best.",
          explain: [
            "The food app keeps orders in SQL, carts in key-value, the menu as documents, pings in wide-column and search in a search engine.",
            "Pick per job, not once per company. Data is copied between them as needed.",
          ],
          tables: [chooseTable(CHOOSE.length)],
        }),
      ] as [DatabaseFrame, ...DatabaseFrame[]],
    },
  ],
};
