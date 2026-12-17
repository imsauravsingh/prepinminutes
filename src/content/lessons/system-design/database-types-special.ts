import type { DatabaseFrame, DatabaseTable } from "@/components/database/types";
import { frame, SECTIONS, tbl, typeScene, type Row } from "./database-types";

/*
 * Database Types & When to Use Them: the special-purpose types (In-memory, Columnar analytics, Time-series, Search, Vector).
 * Same five sections as Relational (see database-types.ts). Food-order app, illustrative numbers, example products only.
 */

type Extra = Pick<DatabaseFrame, "flights" | "callouts">;
const F = (label: string, sql: string, note: string, explain: string[], tables: DatabaseTable[], extra: Extra = {}): DatabaseFrame =>
  frame({ label, sql, note, explain, tables, ...extra });
const res = (name: string, columns: string[], rows: Row[], o: Partial<DatabaseTable> = {}) =>
  tbl(name, columns, rows, { role: "result", ...o });

/* ------------------------------------------------------------------ In-memory */

const ram = (rows: Row[], mark: string[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl("memory (RAM)", ["key", "value"], rows, { highlighted: mark, ...o });

export const INMEMORY_DB = typeScene("In-memory: kept in RAM for instant answers", "Redis", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- Instant answers, small and temporary",
        "An in-memory database keeps its data in RAM. It is like a sticky note on your desk: instant to read, but small and easy to lose.",
        [
          "<b>Job:</b> answer in a fraction of a millisecond, for data that changes very often or is only needed for a short time.",
          "<b>Use for:</b> counters, rate limits, live state, leaderboards. <b>Examples:</b> Redis, SAP HANA.",
        ],
        [ram([["k1", "tries:phone91", 3], ["k2", "rate:ana", 41], ["k3", "rider:7:position", "Oak Rd"]])],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Count a try",
        "INCR tries:phone91",
        "Each failed login adds one to a counter. The change happens right in memory.",
        ["There is no table to load and no disk to wait for. The number just goes up."],
        [ram([["k1", "tries:phone91", 4], ["k2", "rate:ana", 41], ["k3", "rider:7:position", "Oak Rd"]], ["k1"])],
      ),
      F(
        "Block when over the limit",
        "INCR tries:phone91   -- now 6\nEXPIRE tries:phone91 600",
        "At 6 tries in 10 minutes the app blocks the phone. The counter clears itself after the 10 minutes.",
        ["A rate limit is just a counter with a timer. Both are one command."],
        [ram([["k1", "tries:phone91", 6]], ["k1"], { wrong: ["k1"] })],
        { callouts: [{ at: "memory (RAM)", text: "over 5: blocked", tone: "warn" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "RAM beats disk",
        "-- one read, three places",
        "Reading from memory is far quicker than from disk. Counters change thousands of times a second, so this matters.",
        ["<b>Why it is fast:</b> nothing is read from a disk and nothing is searched. Numbers below are illustrative."],
        [
          res("time to read one value", ["where", "time"], [["a", "RAM", "0.0001 ms"], ["b", "SSD disk", "0.1 ms"], ["c", "Spinning disk", "10 ms"]], {
            highlighted: ["a"],
          }),
        ],
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Top dishes right now",
        "ZINCRBY topdishes 1 ramen\nZREVRANGE topdishes 0 2",
        "Every order adds 1 to its dish. The top list is always ready, with no report to run.",
        ["A live leaderboard changes with every order. Keeping it in memory means no waiting."],
        [tbl("top dishes", ["dish", "orders"], [["a", "ramen", 128], ["b", "pizza", 97], ["c", "tacos", 64]], { highlighted: ["a"] })],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Only in memory",
        "-- power cut, restart",
        "RAM forgets everything when the power goes. Orders kept only in memory are gone after a restart.",
        ["That is fine for counters and caches. It is not fine for orders and payments. Keep those in SQL."],
        [
          tbl("memory (RAM)", ["key", "value"], [], { zoneLabel: "memory after restart" }),
          res("lost", ["what"], [["a", "order 7"], ["b", "order 8"], ["c", "order 9"]], { wrong: ["a", "b", "c"] }),
        ],
        { callouts: [{ at: "lost", text: "gone for good", tone: "warn" }] },
      ),
      F(
        "Too big for RAM",
        "-- 3 TB of orders, 64 GB of RAM",
        "RAM costs far more than disk and holds far less. Years of orders do not fit.",
        ["Use memory for the small, hot part of your data. Keep the rest on disk."],
        [res("size", ["what", "size"], [["a", "All orders (5 years)", "3 TB"], ["b", "One machine's RAM", "64 GB"]], { wrong: ["a"] })],
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Columnar analytics */

const col = (name: string, rows: Row[], o: Partial<DatabaseTable> = {}) => tbl(name, ["value"], rows, { zoneLabel: `${name} column`, ...o });

const SALES: Row[] = [
  ["s1", "Paris", "ramen", 18],
  ["s2", "Tokyo", "pizza", 25],
  ["s3", "Paris", "tacos", 12],
  ["s4", "Tokyo", "ramen", 18],
];
const sales = (mark: string[] = [], o: Partial<DatabaseTable> = {}) => tbl("sales (by row)", ["city", "dish", "amount"], SALES, { highlighted: mark, ...o });

export const COLUMNAR_DB = typeScene("Columnar analytics: stored by column", "SQL", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- Totals over billions of rows",
        "A columnar database stores each column on its own, like reading only the “sales” column of a giant spreadsheet.",
        [
          "<b>Job:</b> add up, count and average a few columns over a huge number of rows, quickly.",
          "<b>Use for:</b> reports, dashboards, business analytics. <b>Examples:</b> ClickHouse, Snowflake, Amazon Redshift.",
        ],
        [sales()],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Stored by column",
        "-- same data, kept column by column",
        "Instead of saving whole rows, each column is saved on its own: all cities together, all amounts together.",
        ["A normal database keeps each row together. A columnar one keeps each column together."],
        [
          col("city", [["a", "Paris"], ["b", "Tokyo"], ["c", "Paris"], ["d", "Tokyo"]]),
          col("dish", [["a", "ramen"], ["b", "pizza"], ["c", "tacos"], ["d", "ramen"]]),
          col("amount", [["a", 18], ["b", 25], ["c", 12], ["d", 18]]),
        ],
      ),
      F(
        "Add up one column",
        "SELECT city, SUM(amount)\nFROM sales\nGROUP BY city;",
        "The report needs only city and amount. The dish column is never touched.",
        ["The answer is built straight from two columns."],
        [
          col("city", [["a", "Paris"], ["b", "Tokyo"], ["c", "Paris"], ["d", "Tokyo"]], { highlighted: ["a", "b", "c", "d"] }),
          col("dish", [["a", "ramen"], ["b", "pizza"], ["c", "tacos"], ["d", "ramen"]]),
          col("amount", [["a", 18], ["b", 25], ["c", 12], ["d", 18]], { highlighted: ["a", "b", "c", "d"] }),
          res("answer", ["city", "total"], [["r1", "Paris", 30], ["r2", "Tokyo", 43]], { zoneLabel: "Answer" }),
        ],
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Read only what you need",
        "SELECT city, SUM(amount) ...",
        "A row store reads every column of every row. A column store reads just the two it needs.",
        ["<b>Why it is fast:</b> less data to read. With 50 columns and a report on 2, that is 25 times less. Numbers below are illustrative."],
        [res("data read for the report", ["store", "read"], [["a", "By row", "3 of 3 columns"], ["b", "By column", "2 of 3 columns"]], { highlighted: ["b"], wrong: ["a"] })],
      ),
      F(
        "Same values pack small",
        "-- compression",
        "A column holds similar values, so it shrinks a lot: “Paris” 500 million times becomes “Paris × 500 million”.",
        ["Smaller data means even less to read from disk."],
        [res("city column (packed)", ["value", "repeats"], [["a", "Paris", "500 million"], ["b", "Tokyo", "300 million"]], { highlighted: ["a", "b"] })],
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "The monthly report",
        "SELECT city, SUM(amount)\nFROM sales\nWHERE month = '2026-11'\nGROUP BY city;",
        "The owner asks for November sales by city, out of 3 years of orders. It comes back in seconds.",
        ["The shop keeps taking orders in SQL. Copies of the orders flow into the columnar database for reports like this."],
        [res("answer", ["city", "total"], [["r1", "Paris", "1.2 M"], ["r2", "Tokyo", "1.8 M"], ["r3", "Sydney", "0.7 M"]], { zoneLabel: "Answer" })],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Change one order",
        "UPDATE sales SET amount = 20\nWHERE id = 's1';",
        "One order lives in many column files. Changing it means touching every one of them.",
        ["Columnar is good for reading lots, bad for changing single records. Keep live orders in SQL."],
        [
          tbl("city file", ["touched"], [["a", "yes"]], { wrong: ["a"] }),
          tbl("dish file", ["touched"], [["a", "yes"]], { wrong: ["a"] }),
          tbl("amount file", ["touched"], [["a", "yes"]], { wrong: ["a"] }),
        ],
        { callouts: [{ at: "amount file", text: "3 files for 1 order", tone: "warn" }] },
      ),
      F(
        "A report in a row store",
        "SELECT city, SUM(amount)\nFROM sales ...  -- 3 years",
        "A normal SQL database must read every full row of 3 years of orders to use two columns.",
        ["It works, but it is slow and also slows the live shop while it runs."],
        [res("data read", ["to use", "must read"], [["a", "2 columns", "all columns of 5 billion rows"]], { wrong: ["a"] })],
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Time-series */

const readings = (rows: Row[], mark: string[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl("rider_speed", ["time", "rider", "km/h"], rows, { highlighted: mark, ...o });

export const TIMESERIES_DB = typeScene("Time-series: readings stamped with the time", "TimescaleDB", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "-- A reading, then the next, in time order",
        "A time-series database is a heart-rate monitor: one reading after another, each stamped with its time.",
        [
          "<b>Job:</b> take in readings all day, and answer “what happened between 2 and 3 pm?” fast.",
          "<b>Use for:</b> server metrics, stock prices, sensors, rider tracking. <b>Examples:</b> InfluxDB, TimescaleDB.",
        ],
        [readings([["a", "10:00:00", 7, 22], ["b", "10:00:01", 7, 23], ["c", "10:00:02", 7, 21]])],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Add a reading",
        "INSERT INTO rider_speed\nVALUES ('10:00:03', 7, 20);",
        "Each new reading goes at the end. Readings are never edited, only added.",
        ["Always adding at the end keeps writing quick, even at thousands of readings a second."],
        [readings([["a", "10:00:00", 7, 22], ["b", "10:00:01", 7, 23], ["c", "10:00:02", 7, 21], ["d", "10:00:03", 7, 20]], ["d"])],
      ),
      F(
        "Ask for a time range",
        "SELECT time_bucket('1 min', time), avg(km/h)\nFROM rider_speed\nWHERE rider = 7\n  AND time > now() - interval '5 min'\nGROUP BY 1;",
        "“Average speed per minute over the last 5 minutes.” Time is the question.",
        ["Time-based questions (last hour, per minute, between two moments) are what this type is made for."],
        [
          readings([["a", "10:00:00", 7, 22], ["b", "10:00:01", 7, 23], ["c", "10:00:02", 7, 21], ["d", "10:00:03", 7, 20]], ["a", "b", "c", "d"]),
          res("answer", ["minute", "avg km/h"], [["r1", "10:00", 21.5]], { zoneLabel: "Answer" }),
        ],
        { flights: [{ from: "rider_speed/a", to: "answer/r1" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Chunks by time",
        "... WHERE time > now() - interval '5 min'",
        "Data is stored in chunks by time. A question about the last 5 minutes opens only the newest chunk.",
        ["<b>Why it is fast:</b> old chunks are never even opened."],
        [
          tbl("chunk: 09:00 to 10:00", ["state"], [["a", "skipped"]]),
          tbl("chunk: 10:00 to 11:00", ["state"], [["b", "read"]], { highlighted: ["b"] }),
          tbl("chunk: 11:00 to 12:00", ["state"], [["c", "skipped"]]),
        ],
        { callouts: [{ at: "chunk: 10:00 to 11:00", text: "1 chunk of 24 per day", tone: "ok" }] },
      ),
      F(
        "Old data shrinks",
        "-- keep detail short, summaries long",
        "Second-by-second data is kept for a week. Per-minute averages for 3 months. Per-hour for years.",
        ["Old detail is rarely needed, but its trend is. Summaries keep the trend and save space."],
        [res("what is kept", ["detail", "kept for"], [["a", "every second", "7 days"], ["b", "every minute", "3 months"], ["c", "every hour", "2 years"]])],
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "A rider slows down",
        "SELECT rider, avg(km/h)\nFROM rider_speed\nWHERE time > now() - interval '2 min'\nGROUP BY rider\nHAVING avg(km/h) < 5;",
        "Rider 7 has barely moved for 2 minutes. The app can tell the customer about the delay.",
        ["The same readings power live maps, alerts and graphs."],
        [res("answer", ["rider", "avg km/h"], [["r1", 7, 3]], { zoneLabel: "Answer", wrong: ["r1"] })],
        { callouts: [{ at: "answer", text: "alert: rider stuck", tone: "warn" }] },
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "A normal table grows",
        "INSERT INTO readings ...  -- every second",
        "Readings pile up without end. A normal table's indexes get huge and everything slows down.",
        ["Numbers are illustrative: 1,000 riders, one reading a second."],
        [res("readings table", ["per", "rows"], [["a", "day", "86 million"], ["b", "year", "31 billion"]], { wrong: ["b"] })],
      ),
      F(
        "Deleting old rows",
        "DELETE FROM readings\nWHERE time < now() - interval '7 days';",
        "Deleting old rows one by one is very slow. A time-series database drops a whole old chunk at once.",
        ["Time-based chunks make cleaning up as cheap as deleting a file."],
        [res("clean-up", ["way", "work"], [["a", "Delete rows (normal SQL)", "billions of rows"], ["b", "Drop a chunk (time-series)", "1 file"]], { highlighted: ["b"], wrong: ["a"] })],
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Search engine */

const dishes = (mark: string[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl(
    "dishes",
    ["name", "description"],
    [
      ["d1", "Margherita pizza", "tomato, basil, mozzarella"],
      ["d2", "Pepperoni pizza", "spicy sausage, mozzarella"],
      ["d3", "Pad Thai", "noodles, peanuts, lime"],
    ],
    { highlighted: mark, ...o },
  );

export const SEARCH_DB = typeScene("Search engine: find words, rank the best", "Elasticsearch", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "// Find by words, best match first",
        "A search engine is the index at the back of a book, but for every word of every document.",
        [
          "<b>Job:</b> turn what a person types into the best matching items, even with typos.",
          "<b>Use for:</b> store and product search, log search, autocomplete. <b>Examples:</b> Elasticsearch, OpenSearch, Solr.",
        ],
        [dishes()],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Build a word index",
        "// done when a dish is saved",
        "When a dish is saved, its words go into an index: each word points to the dishes that contain it.",
        ["This is called an inverted index. It is built once, when the data is saved."],
        [res("word index", ["word", "dishes"], [["a", "pizza", "Margherita, Pepperoni"], ["b", "basil", "Margherita"], ["c", "spicy", "Pepperoni"], ["d", "noodles", "Pad Thai"]])],
      ),
      F(
        "Search",
        'GET dishes/_search\n{ "query": { "match": { "text": "pizza basil" } } }',
        "The words “pizza” and “basil” are looked up. Margherita has both, so it ranks first.",
        ["Results come with a score. More matching words, and rarer ones, score higher."],
        [
          res("word index", ["word", "dishes"], [["a", "pizza", "Margherita, Pepperoni"], ["b", "basil", "Margherita"]], { highlighted: ["a", "b"] }),
          res("answer", ["dish", "score"], [["r1", "Margherita pizza", 2.4], ["r2", "Pepperoni pizza", 0.9]], { zoneLabel: "Answer" }),
        ],
        { flights: [{ from: "word index/b", to: "answer/r1" }, { from: "word index/a", to: "answer/r2" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Look up the word",
        '{ "match": { "text": "basil" } }',
        "The word “basil” points straight to its dishes. Nothing else is read.",
        ["<b>Why it is fast:</b> it reads one short list per word, not every dish."],
        [res("word index", ["word", "dishes"], [["b", "basil", "Margherita"]], { highlighted: ["b"] })],
        { callouts: [{ at: "word index", text: "1 list, not 3 million dishes", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Forgive a typo",
        '{ "match": { "text": {\n  "query": "piza", "fuzziness": "AUTO" } } }',
        "The customer types “piza”. The engine still finds the pizzas.",
        ["Typos, plurals and word forms are handled for you."],
        [res("answer", ["dish", "score"], [["r1", "Margherita pizza", 1.7], ["r2", "Pepperoni pizza", 1.5]], { zoneLabel: "Answer" })],
      ),
      F(
        "Suggest as they type",
        '{ "prefix": { "name": "marg" } }',
        "After “marg” the box already shows Margherita pizza.",
        ["Autocomplete is a lookup on the start of a word."],
        [res("answer", ["suggestion"], [["r1", "Margherita pizza"]], { zoneLabel: "Answer" })],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Search in plain SQL",
        "SELECT * FROM dishes\nWHERE name LIKE '%piza%';",
        "LIKE needs the exact letters, so the typo finds nothing. And it reads every row to check.",
        ["It also cannot rank results. Good enough for a tiny list, not for a shop."],
        [dishes(["d1", "d2", "d3"], { wrong: ["d1", "d2", "d3"] }), res("answer", ["dish"], [["r1", "(nothing)"]], { zoneLabel: "Answer", wrong: ["r1"] })],
        { callouts: [{ at: "dishes", text: "read every row", tone: "warn" }] },
      ),
      F(
        "Search engine as the main store",
        "-- order saved, then searched at once",
        "New data shows up in search after about a second, and there are no strict all-or-nothing writes.",
        ["Keep orders and payments in SQL. Copy what needs searching into the search engine."],
        [res("what you need", ["need", "search engine"], [["a", "Find by words", "yes"], ["b", "Never lose a payment", "no: use SQL"]], { wrong: ["b"] })],
      ),
    ],
  ],
]);

/* ------------------------------------------------------------------ Vector */

const food = (mark: string[] = [], o: Partial<DatabaseTable> = {}) =>
  tbl(
    "dish vectors",
    ["dish", "spicy", "soupy"],
    [
      ["v1", "Pho", 0.8, 0.9],
      ["v2", "Tom yum", 0.95, 0.9],
      ["v3", "Ramen", 0.9, 0.7],
      ["v4", "Pizza", 0.2, 0.1],
    ],
    { highlighted: mark, ...o },
  );

export const VECTOR_DB = typeScene("Vector: find what is closest in meaning", "Vector search", [
  [
    SECTIONS[0],
    [
      F(
        "The job",
        "# Similar in meaning, not in spelling",
        "A vector database places every item on a map by its meaning. Similar items sit close together, and you search for the nearest.",
        [
          "<b>Job:</b> find the items closest in meaning to a photo, a sentence or an item, even with no shared words.",
          "<b>Use for:</b> “more like this”, semantic search, recommendations. <b>Examples:</b> Pinecone, Qdrant, Milvus, Weaviate.",
        ],
        [food()],
      ),
    ],
  ],
  [
    SECTIONS[1],
    [
      F(
        "Meaning becomes numbers",
        "# photo → numbers, by a model",
        "Each dish is stored as a short list of numbers that describe it. Here, just two: how spicy and how soupy.",
        ["Real systems use hundreds of numbers, made by a model. The idea is the same: close numbers, close meaning."],
        [food(), res("your photo", ["dish", "spicy", "soupy"], [["q", "photo", 0.85, 0.85]], { highlighted: ["q"] })],
      ),
      F(
        "Find the nearest",
        "search(vector=[0.85, 0.85], limit=2)",
        "The photo's numbers are compared with every dish. The two nearest are Pho and Tom yum.",
        ["The smaller the distance, the more alike the two items are."],
        [
          food(["v1", "v2"]),
          res("answer", ["dish", "distance"], [["r1", "Pho", 0.07], ["r2", "Tom yum", 0.11]], { zoneLabel: "Answer" }),
        ],
        { flights: [{ from: "dish vectors/v1", to: "answer/r1" }, { from: "dish vectors/v2", to: "answer/r2" }] },
      ),
    ],
  ],
  [
    SECTIONS[2],
    [
      F(
        "Search the right neighbourhood",
        "search(vector=[0.85, 0.85], limit=2)",
        "Dishes are grouped by closeness. The search goes to the closest group instead of comparing with every dish.",
        ["<b>Why it is fast:</b> with millions of items, it checks a small neighbourhood. The answer is very close, not guaranteed perfect."],
        [
          res("groups", ["group", "dishes", "checked"], [["a", "soups", "Pho, Tom yum, Ramen", "yes"], ["b", "pizzas", "Pizza, Calzone", "no"], ["c", "salads", "Caesar, Greek", "no"]], {
            highlighted: ["a"],
          }),
        ],
        { callouts: [{ at: "groups", text: "1 group of 3 checked", tone: "ok" }] },
      ),
    ],
  ],
  [
    SECTIONS[3],
    [
      F(
        "Dishes like this photo",
        "search(vector=photo, limit=3)",
        "The customer uploads a photo of a soup. The app shows the dishes that look and taste most like it.",
        ["No one typed “spicy noodle soup”. The meaning was enough."],
        [res("answer", ["dish"], [["r1", "Pho"], ["r2", "Tom yum"], ["r3", "Ramen"]], { zoneLabel: "Answer" })],
      ),
      F(
        "Search by meaning",
        'search(text="something warm and spicy")',
        "The words “warm” and “spicy” do not need to appear in any dish. The meaning matches.",
        ["The question becomes numbers too, and the nearest dishes win."],
        [res("answer", ["dish"], [["r1", "Tom yum"], ["r2", "Ramen"]], { zoneLabel: "Answer" })],
      ),
    ],
  ],
  [
    SECTIONS[4],
    [
      F(
        "Exact lookup",
        "search(text='order 1234')",
        "Ask a vector search for order 1234 and you get orders that are “similar”, not the exact one.",
        ["For exact facts such as an order or a payment, use SQL. Vector search is for “close”, not “exact”."],
        [res("answer", ["order", "closeness"], [["r1", "order 1243", "0.97"], ["r2", "order 1234", "0.96"]], { zoneLabel: "Answer", wrong: ["r1"] })],
        { callouts: [{ at: "answer", text: "wrong order came first", tone: "warn" }] },
      ),
      F(
        "Words in plain SQL",
        "SELECT * FROM dishes\nWHERE description LIKE '%warm and spicy%';",
        "SQL looks for those exact words. No dish description says them, so nothing comes back.",
        ["Matching meaning, not letters, is what this type adds."],
        [res("answer", ["dish"], [["r1", "(nothing)"]], { zoneLabel: "Answer", wrong: ["r1"] })],
      ),
    ],
  ],
]);
