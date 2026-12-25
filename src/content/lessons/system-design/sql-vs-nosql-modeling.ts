import type { Lesson } from "@/components/lessons/types";
import { CHOOSE_DB, FAMILY_DB, MAP_DB, RELATIONAL_DB } from "./database-types";
import { DISTRIBUTED_DB, DOCUMENT_DB, GRAPH_DB, KEYVALUE_DB, WIDECOL_DB } from "./database-types-sql-nosql";
import { COLUMNAR_DB, INMEMORY_DB, SEARCH_DB, TIMESERIES_DB, VECTOR_DB } from "./database-types-special";

type RpKind = "what" | "why" | "good" | "bad" | "tip";
type RpTone = "ok" | "bad" | "warn" | "info";
const rpCard = (kind: RpKind, label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: RpTone = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${tone !== "info" ? ` class="rp-out-${tone}"` : ""}>${right}</code></div>`;
const rpPill = (text: string, tone: RpTone = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

/*
 * Database Types & When to Use Them (slug kept: sql-vs-nosql-modeling).
 * Every step is one PrepDB scene (database-types.ts): a map first, then one step per database type, SQL first and the
 * NoSQL types right after it. No diagram nodes. Product names are examples only; numbers are illustrative.
 */

export {
  CHOOSE_DB,
  FAMILY_DB,
  MAP_DB,
  RELATIONAL_DB,
  DISTRIBUTED_DB,
  DOCUMENT_DB,
  KEYVALUE_DB,
  WIDECOL_DB,
  GRAPH_DB,
  INMEMORY_DB,
  COLUMNAR_DB,
  TIMESERIES_DB,
  SEARCH_DB,
  VECTOR_DB,
};

export const sqlNosqlLesson: Lesson = {
  slug: "sql-vs-nosql-modeling",
  title: "Database Types & When to Use Them",
  subtitle:
    "One food app, many kinds of data. Learn SQL (Structured Query Language), NoSQL (Not Only SQL), and special-purpose databases — how each works and when to pick it.",
  level: "Beginner",
  minutes: 25,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "The three database families: SQL (Structured Query Language), NoSQL (Not Only SQL), and Special-purpose",
    "Which data goes where inside one real-world food-delivery app",
    "Relational SQL and Distributed SQL with ACID (Atomicity, Consistency, Isolation, Durability) guarantees",
    "Document, KV (Key-Value), Wide-column, and Graph NoSQL with BASE (Basically Available, Soft state, Eventual consistency) trade-offs",
    "In-memory, Columnar OLAP (Online Analytical Processing), and Time-series stores",
    "Full-text Search engines and Vector similarity databases",
    "How to choose the right database from your access patterns in an interview",
  ],
  steps: [
    {
      short: "Families",
      tag: "PROBLEM",
      title: "The families of databases",
      show: [],
      metrics: {},
      database: FAMILY_DB,
      flowOverview: {
        buttonLabel: "View 3 families",
        title: "The Three Database Families at a Glance",
        subtitle: "Every modern database fits into one of three broad families based on its rules and data shape",
        chain: ["SQL (Strict Tables)", "NoSQL (Flexible Shapes)", "Special-Purpose (One Job)"],
        items: [
          {
            badge: "1",
            label: "SQL (Structured Query Language)",
            detail:
              "Strict tables with fixed columns, cross-table JOIN queries, and ACID (Atomicity, Consistency, Isolation, Durability) transactions — Relational and Distributed SQL.",
            tone: "ok",
          },
          {
            badge: "2",
            label: "NoSQL (Not Only SQL)",
            detail:
              "Flexible non-table shapes (Document, KV — Key-Value, Wide-column, Graph) that often trade strictness for scale using BASE (Basically Available, Soft state, Eventual consistency).",
            tone: "info",
          },
          {
            badge: "3",
            label: "Special-purpose databases",
            detail:
              "Built to excel at one workload: In-memory RAM caches, Columnar OLAP (Online Analytical Processing), Time-series, Search engines, and Vector similarity.",
            tone: "warn",
          },
        ],
      },
      text: [
        rpPill("BIG PICTURE · 3 Database Families", "info"),
        rpFlow("Your data's shape + rules", "SQL · NoSQL · Special-purpose", "ok"),
        rpCard(
          "what",
          "What you are looking at",
          "Databases split into three families: <b>SQL (Structured Query Language)</b> for strict tables, <b>NoSQL (Not Only SQL)</b> for flexible non-table shapes, and <b>Special-purpose</b> engines tuned for one specific job. Open each family on the left to inspect the types inside it.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Organizing a kitchen. You do not store soup, spices, and frozen peas in the same container — you pick jars, trays, or a freezer based on what goes inside and how fast you need to grab it.",
        ),
        rpCard(
          "why",
          "ACID vs BASE in plain English",
          "<b>SQL (Structured Query Language)</b> databases prioritize <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> so money and orders are never half-saved. Many <b>NoSQL (Not Only SQL)</b> stores choose <b>BASE (Basically Available, Soft state, Eventual consistency)</b> to stay fast and online across many machines even if copies catch up a moment later.",
        ),
      ],
      learned: 1,
    },
    {
      short: "The map",
      tag: "PROBLEM",
      title: "Which data goes where",
      show: [],
      metrics: {},
      database: MAP_DB,
      flowOverview: {
        buttonLabel: "View app data map",
        title: "One Food App, Many Specialized Databases",
        subtitle: "Real systems use polyglot persistence — pairing each feature with the store built for its queries",
        chain: ["User Action", "Pick Store by Query Shape", "Fast + Correct Result"],
        items: [
          {
            badge: "SQL",
            label: "Orders, wallets, and payments",
            detail: "Needs ACID (Atomicity, Consistency, Isolation, Durability) and relational JOIN links so balances never drift.",
            tone: "ok",
          },
          {
            badge: "NoSQL",
            label: "Menus, shopping carts, rider pings, social links",
            detail: "Uses Document JSON (JavaScript Object Notation), KV (Key-Value) with TTL (Time To Live), Wide-column, and Graph stores.",
            tone: "info",
          },
          {
            badge: "Special",
            label: "Rate limits, revenue reports, dish search, recommendations",
            detail: "Uses In-memory RAM, Columnar OLAP (Online Analytical Processing), Time-series, Search, and Vector engines.",
            tone: "warn",
          },
        ],
      },
      text: [
        rpPill("POLYGLOT PERSISTENCE · Right tool per job", "info"),
        rpFlow("1 Food-Delivery App", "10+ different data access patterns", "ok"),
        rpCard(
          "what",
          "Why one database is rarely enough at scale",
          "A single food-delivery app handles strict bank-like payments, messy restaurant menus, live rider locations, typo-tolerant dish search, and monthly revenue dashboards. Tap any row on the left to see which database type matches that job.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A hospital. One building houses a pharmacy, an X-ray room, and a billing desk. Each room uses specialized equipment because a billing computer cannot take an X-ray.",
        ),
        rpCard(
          "good",
          "Beginner rule of thumb",
          "Start a new project with one solid <b>SQL (Structured Query Language)</b> database first. Only add a <b>NoSQL (Not Only SQL)</b> or special-purpose store when a specific workload — like sub-millisecond caching or full-text search — clearly outgrows it.",
        ),
      ],
      learned: 2,
    },
    {
      short: "Relational",
      tag: "TECHNIQUE",
      title: "Relational (SQL): tables, keys and joins",
      show: [],
      metrics: {},
      database: RELATIONAL_DB,
      flowOverview: {
        buttonLabel: "View SQL flow",
        title: "How Relational SQL Keeps Data Linked and Safe",
        subtitle: "The default backbone for OLTP (Online Transaction Processing) workloads",
        chain: ["Fixed Schema Tables", "Link by ID (JOIN)", "ACID Transaction", "Safe Commit"],
        items: [
          {
            badge: "1",
            label: "Structured tables",
            detail: "Data lives in rows and columns with strict types — every customer and order follows the same rules.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Keys and JOIN queries",
            detail: "Tables link by ID (Identifier) instead of duplicating customer info; a JOIN combines matching rows on the fly.",
            tone: "info",
          },
          {
            badge: "3",
            label: "ACID (Atomicity, Consistency, Isolation, Durability)",
            detail: "Multi-step updates (like deducting a wallet and creating an order) succeed together or roll back completely.",
            tone: "ok",
          },
        ],
      },
      text: [
        rpPill("SQL · Default choice for OLTP", "ok"),
        rpFlow("Tables linked by ID + JOIN", "Strict ACID correctness", "ok"),
        rpCard(
          "what",
          "How Relational SQL (Structured Query Language) works",
          "Data sits in neat tables linked by an <b>ID (Identifier)</b>. When you need data from two tables — like an order and its customer — a <b>JOIN</b> stitches matching rows together so you never store duplicate copies that can go out of sync.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A set of linked spreadsheets with a strict accountant watching every edit. If you try to save an order for a customer who does not exist, or deduct money without recording the receipt, the accountant blocks the save.",
        ),
        rpCard(
          "good",
          "Best fit: OLTP (Online Transaction Processing)",
          "Use it for everyday live transactions — orders, payments, user accounts, and inventory — where <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> guarantees matter most.",
        ),
        rpCard(
          "bad",
          "Where it struggles",
          "Very high write volumes on one machine, deeply nested constantly changing shapes, or huge multi-hop graph traversals that require many expensive <b>JOIN</b> steps.",
        ),
      ],
      learned: 3,
    },
    {
      short: "Distributed SQL",
      tag: "TECHNIQUE",
      title: "Distributed SQL: SQL on many machines",
      show: [],
      metrics: {},
      database: DISTRIBUTED_DB,
      flowOverview: {
        buttonLabel: "View Distributed SQL flow",
        title: "Scaling SQL Across Cities Without Losing ACID",
        subtitle: "Shard rows horizontally while keeping replicas in agreement before saying done",
        chain: ["Global Query", "Route to Slice (Shard)", "Quorum Replicas Agree", "ACID Commit"],
        items: [
          {
            badge: "1",
            label: "Split rows into slices",
            detail: "Rows are partitioned across machines in different regions so each user reads from a nearby copy.",
            tone: "info",
          },
          {
            badge: "2",
            label: "Replicate for survival",
            detail: "Each slice keeps 3 copies; a majority agrees before a write finishes so a dead server or city does not lose data.",
            tone: "ok",
          },
          {
            badge: "3",
            label: "Cross-machine ACID transactions",
            detail: "Even when two wallets live in Tokyo and Paris, COMMIT ensures both update together or neither changes.",
            tone: "warn",
          },
        ],
      },
      text: [
        rpPill("DISTRIBUTED SQL · Global ACID at scale", "info"),
        rpFlow("SQL tables + Many cities", "Horizontal scale + ACID", "ok"),
        rpCard(
          "what",
          "What Distributed SQL (Structured Query Language) solves",
          "Traditional relational databases eventually hit the ceiling of one server. Distributed SQL splits tables across many machines in multiple regions while still letting you write normal <b>SQL (Structured Query Language)</b> with full <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> safety.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A global bank with branches in Tokyo, Paris, and Sydney that all call each other before stamping a transfer receipt. Customers get a local branch nearby, and no dollar is ever double-spent.",
        ),
        rpCard(
          "good",
          "When to choose it",
          "Global financial ledgers, multi-region <b>OLTP (Online Transaction Processing)</b> systems, and high-growth apps that must survive an entire data center going offline.",
        ),
        rpCard(
          "bad",
          "The hidden cost",
          "Getting machines in different cities to agree takes network round trips, so cross-region writes are slower and more expensive than a single-region database.",
        ),
      ],
      learned: 3,
    },
    {
      short: "Document",
      tag: "TECHNIQUE",
      title: "Document: one folder per item",
      show: [],
      metrics: {},
      database: DOCUMENT_DB,
      text: [
        rpPill("NoSQL · Flexible JSON folders", "info"),
        rpFlow("1 item = 1 JSON document", "Read whole item in 1 fetch", "ok"),
        rpCard(
          "what",
          "How a Document database works",
          "Instead of splitting one item across five tables, a Document store (a <b>NoSQL (Not Only SQL)</b> database) saves each item as a self-contained <b>JSON (JavaScript Object Notation)</b> document. Every document can have different fields — a pizza can have crust options while a drink has ice level.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A filing cabinet where every restaurant menu item has its own paper folder. You pull one folder and have everything you need right in your hand — no stapling five separate sheets together with a <b>JOIN</b>.",
        ),
        rpCard(
          "good",
          "When it shines",
          "Product catalogs, restaurant menus, user profiles, and content management systems where fields evolve quickly and you usually read or write one whole item at a time.",
        ),
        rpCard(
          "bad",
          "Watch out for",
          "Many-to-many relationships where the same shared data is copied into thousands of documents — updating it everywhere becomes painful and error-prone compared to a relational <b>JOIN</b>.",
        ),
      ],
      learned: 4,
    },
    {
      short: "Key-value",
      tag: "TECHNIQUE",
      title: "Key-value: give a key, get a value",
      show: [],
      metrics: {},
      database: KEYVALUE_DB,
      text: [
        rpPill("NoSQL · Simplest, fastest lookup", "ok"),
        rpFlow("GET key (e.g. cart:user42)", "Instant value + optional TTL", "ok"),
        rpCard(
          "what",
          "How a KV (Key-Value) store works",
          "A <b>KV (Key-Value)</b> database is a giant hash map on disk or in memory. You hand it an exact key (like a session token or user <b>ID (Identifier)</b>) and it hands back the stored blob — often with a <b>TTL (Time To Live)</b> timer so stale items delete themselves automatically.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A coat-check counter. Hand over ticket <code>#418</code> and the attendant grabs your exact coat in two seconds. Just do not ask them to find all blue coats — they only look up by ticket number.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Shopping carts, login sessions, feature flags, and user preferences where you always know the exact key and value <b>BASE (Basically Available, Soft state, Eventual consistency)</b> speed and uptime.",
        ),
        rpCard(
          "bad",
          "What it cannot do well",
          "Filtering or searching inside the value (like finding all carts over 50 dollars) without scanning every key.",
        ),
      ],
      learned: 4,
    },
    {
      short: "Wide-column",
      tag: "TECHNIQUE",
      title: "Wide-column: huge writes, many machines",
      show: [],
      metrics: {},
      database: WIDECOL_DB,
      text: [
        rpPill("NoSQL · Built for massive write streams", "info"),
        rpFlow("Partition key → 1 machine", "Append-only huge write throughput", "ok"),
        rpCard(
          "what",
          "How a Wide-column store works",
          "A Wide-column <b>NoSQL (Not Only SQL)</b> database groups rows by a <b>partition key</b> and spreads those partitions across dozens or hundreds of servers. Writes are appended sequentially for blistering speed, and reads are fast whenever you ask for one partition key at a time.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A row of numbered notebooks — one notebook per rider. Every time rider <code>#7</code> moves, you scribble a new line at the back of notebook <code>#7</code>. Writing is instant, and reading rider <code>#7</code>'s history means opening just one notebook.",
        ),
        rpCard(
          "good",
          "Best fit",
          "High-volume activity logs, messaging histories, and delivery event streams where availability and write scale follow <b>BASE (Basically Available, Soft state, Eventual consistency)</b>.",
        ),
        rpCard(
          "bad",
          "The modeling catch",
          "You must design your tables around your exact read queries upfront. Ad-hoc filters on non-key columns or cross-table <b>JOIN</b> queries are slow or unsupported.",
        ),
      ],
      learned: 4,
    },
    {
      short: "Graph",
      tag: "TECHNIQUE",
      title: "Graph: dots and lines",
      show: [],
      metrics: {},
      database: GRAPH_DB,
      text: [
        rpPill("NoSQL · Relationships are first-class", "info"),
        rpFlow("Start node → Follow edges", "Fast multi-hop answers", "ok"),
        rpCard(
          "what",
          "How a Graph database works",
          "A Graph <b>NoSQL (Not Only SQL)</b> database stores entities as <b>nodes</b> (dots) and relationships as direct pointers called <b>edges</b> (lines). Walking 3 or 4 hops away just follows pointers in memory instead of running slow, nested <b>SQL (Structured Query Language)</b> <b>JOIN</b> tables.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A subway map. To see how to get from Station A to Station D, your finger traces the colored lines directly — you do not cross-reference four alphabetical directories.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Social networks (friends-of-friends), fraud rings (accounts sharing the same card and address), and recommendation engines.",
        ),
        rpCard(
          "bad",
          "Not meant for",
          "Simple tabular accounting or scanning billions of rows for totals — relational <b>SQL (Structured Query Language)</b> or columnar stores handle those much better.",
        ),
      ],
      learned: 4,
    },
    {
      short: "In-memory",
      tag: "TECHNIQUE",
      title: "In-memory: kept in RAM",
      show: [],
      metrics: {},
      database: INMEMORY_DB,
      text: [
        rpPill("SPECIAL · Sub-millisecond RAM speed", "ok"),
        rpFlow("Read/Write in RAM (no disk wait)", "< 1 ms + auto-expiring TTL", "ok"),
        rpCard(
          "what",
          "How an In-memory database works",
          "Instead of waiting on an <b>SSD (Solid-State Drive)</b> or spinning disk, an In-memory store keeps all active data in <b>RAM (Random Access Memory)</b>. It supports atomic counters, sorted leaderboards, and <b>TTL (Time To Live)</b> timers in a fraction of a millisecond.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Sticky notes on your desk monitor. Glancing at a sticky note is instant compared to walking to a warehouse, but if the desk gets cleared (a power cut or restart), anything only on sticky notes is gone.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Hot caches, login rate limiters, live top-dish leaderboards, and temporary session state.",
        ),
        rpCard(
          "bad",
          "Why it cannot replace your main database",
          "<b>RAM (Random Access Memory)</b> is far more expensive per gigabyte than disk and is volatile. Always keep durable source-of-truth records like orders and payments in a disk-backed database.",
        ),
      ],
      learned: 5,
    },
    {
      short: "Columnar",
      tag: "TECHNIQUE",
      title: "Columnar analytics: stored by column",
      show: [],
      metrics: {},
      database: COLUMNAR_DB,
      text: [
        rpPill("SPECIAL · Built for OLAP reports", "info"),
        rpFlow("Read only 2 of 50 columns", "10×–100× faster analytics scans", "ok"),
        rpCard(
          "what",
          "Row-store OLTP vs Columnar OLAP",
          "Normal <b>OLTP (Online Transaction Processing)</b> databases store every field of one row together so fetching one order is fast. Columnar <b>OLAP (Online Analytical Processing)</b> databases store each column together on disk, so summing <code>amount</code> across 100 million orders skips every other column completely.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Counting total sales from a stack of receipts. A row store makes you read the customer name, address, and items on every receipt just to find the total; a columnar store puts all the totals on one neat tape.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Business intelligence dashboards, monthly revenue rollups, funnel analytics, and data warehouses.",
        ),
        rpCard(
          "bad",
          "Never use it for",
          "Single-row live updates (like editing one user's address or balance) — updating one row scattered across dozens of column files is painfully slow.",
        ),
      ],
      learned: 5,
    },
    {
      short: "Time-series",
      tag: "TECHNIQUE",
      title: "Time-series: readings over time",
      show: [],
      metrics: {},
      database: TIMESERIES_DB,
      text: [
        rpPill("SPECIAL · Timestamped append-only streams", "info"),
        rpFlow("Metric + Timestamp stream", "Compressed time-window queries", "ok"),
        rpCard(
          "what",
          "How a Time-series database works",
          "Every record is a measurement stamped with a time — like a rider's <b>GPS (Global Positioning System)</b> ping or a server's CPU temperature. Data arrives in time order, compresses tightly, rolls up into hourly averages, and drops old raw readings automatically via <b>TTL (Time To Live)</b> retention rules.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A hospital heart-rate monitor strip. New ticks are only ever drawn at the right edge, you mostly ask how the patient looked over the last 15 minutes, and last year's second-by-second paper strip gets summarized and recycled.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Server monitoring, IoT (Internet of Things) sensor feeds, stock ticks, and live delivery tracking.",
        ),
        rpCard(
          "bad",
          "Poor fit for",
          "Data that gets randomly edited in the past or needs complex relational <b>JOIN</b> queries across users and invoices.",
        ),
      ],
      learned: 5,
    },
    {
      short: "Search",
      tag: "TECHNIQUE",
      title: "Search engine: find words, rank results",
      show: [],
      metrics: {},
      database: SEARCH_DB,
      text: [
        rpPill("SPECIAL · Inverted index + relevance", "info"),
        rpFlow("User types “spciy ramn”", "Typo-tolerant ranked matches", "ok"),
        rpCard(
          "what",
          "How a Search engine works",
          "Instead of scanning every dish description from start to finish, a Search engine builds an <b>inverted index</b> — a lookup from every word to the list of item <b>ID (Identifier)</b> values that contain it. It splits words, forgives typos, handles synonyms, and ranks the best matches first.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "The index at the back of a textbook. Rather than flipping through 500 pages to find every mention of ramen, you jump straight to “R” and see the exact page numbers instantly.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Autocomplete search bars, faceted product filters (cuisine + price + rating), and log search.",
        ),
        rpCard(
          "bad",
          "Keep it as a secondary index",
          "Search engines are not <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> sources of truth. Save the real record in <b>SQL (Structured Query Language)</b> or Document storage first, then sync changes into the search index.",
        ),
      ],
      learned: 6,
    },
    {
      short: "Vector",
      tag: "TECHNIQUE",
      title: "Vector: find what is closest in meaning",
      show: [],
      metrics: {},
      database: VECTOR_DB,
      text: [
        rpPill("SPECIAL · Meaning-based similarity", "info"),
        rpFlow("Text / Image → Embedding vector", "Nearest neighbors in meaning", "ok"),
        rpCard(
          "what",
          "How a Vector database works",
          "An <b>AI (Artificial Intelligence)</b> model turns a dish, review, or photo into a list of numbers called an <b>embedding</b> (a point in space). Items with similar meaning sit close together, so a Vector database finds “warm comfort noodle soup” even when the menu only says “tonkotsu ramen”.",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "A smart grocery store where similar flavors are placed on neighboring shelves. Even if you forget the exact brand name, walking to the right aisle puts every close match within arm's reach.",
        ),
        rpCard(
          "good",
          "Best fit",
          "Semantic search, “similar dishes you might like” recommendations, image matching, and AI assistant memory retrieval.",
        ),
        rpCard(
          "bad",
          "Not for exact lookups",
          "Do not use a Vector database to check an exact order number, enforce a unique email, or run <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> financial math.",
        ),
      ],
      learned: 6,
    },
    {
      short: "How to choose",
      tag: "RECAP",
      title: "How to choose a database",
      show: [],
      metrics: {},
      database: CHOOSE_DB,
      flowOverview: {
        buttonLabel: "View decision checklist",
        title: "4-Step Interview Checklist for Choosing a Database",
        subtitle: "Always start from your access patterns and consistency needs — never from hype",
        chain: ["1 · Consistency (ACID vs BASE)", "2 · Workload (OLTP vs OLAP)", "3 · Access Pattern", "4 · Scale"],
        items: [
          {
            badge: "1",
            label: "Need strict correctness across records?",
            detail:
              "Pick Relational SQL (Structured Query Language) for ACID (Atomicity, Consistency, Isolation, Durability) — or Distributed SQL if you outgrow one region.",
            tone: "ok",
          },
          {
            badge: "2",
            label: "Live transactions (OLTP) or big reports (OLAP)?",
            detail:
              "OLTP (Online Transaction Processing) needs row/key stores; OLAP (Online Analytical Processing) needs a Columnar warehouse.",
            tone: "info",
          },
          {
            badge: "3",
            label: "What is the exact query shape?",
            detail:
              "Whole JSON (JavaScript Object Notation) folder → Document · Exact ID + TTL (Time To Live) → KV (Key-Value) · Multi-hop links → Graph · Typos/meaning → Search/Vector.",
            tone: "warn",
          },
          {
            badge: "4",
            label: "Need sub-ms speed or massive write streams?",
            detail:
              "Add In-memory RAM for hot reads/counters, Wide-column for massive partitioned writes, or Time-series for timestamped metrics.",
            tone: "info",
          },
        ],
      },
      text: [
        rpPill("INTERVIEW CHEAT SHEET · Access patterns first", "ok"),
        rpFlow("Questions your app asks", "The exact database type", "ok"),
        rpCard(
          "what",
          "The golden rule for interviews",
          "Never start by naming a brand. Start by asking four questions: Do we need strict <b>ACID (Atomicity, Consistency, Isolation, Durability)</b> or is <b>BASE (Basically Available, Soft state, Eventual consistency)</b> fine? Is this live <b>OLTP (Online Transaction Processing)</b> or analytical <b>OLAP (Online Analytical Processing)</b>? Do we need <b>JOIN</b> queries, flexible <b>JSON (JavaScript Object Notation)</b>, exact <b>KV (Key-Value)</b> lookups with <b>TTL (Time To Live)</b>, or search?",
        ),
        rpCard(
          "tip",
          "Think of it like…",
          "Buying shoes. You ask “am I running a marathon, hiking in snow, or going to a wedding?” before picking a pair — because the best marathon shoe is terrible in snow.",
        ),
        rpCard(
          "good",
          "30-second interview script",
          "Say: “I will default to <b>SQL (Structured Query Language)</b> for core orders and payments where <b>ACID</b> matters, pair it with an In-memory cache for hot reads, and only introduce a specialized <b>NoSQL (Not Only SQL)</b> or Search store where a specific access pattern demands it.”",
        ),
      ],
      learned: 7,
    },
  ],
};
