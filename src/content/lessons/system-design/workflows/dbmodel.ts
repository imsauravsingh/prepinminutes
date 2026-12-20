import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { StageBox, StageWaitSpec } from "@/components/workflow/stageRules";
import { down, fact, ok, plain, wait } from "./stageKit";

/* Relational vs NoSQL. One job in every scene: the food app stores orders (a customer, a restaurant, some items). Numbers illustrative. */
export const dbCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  manual: true,
  title: "The same food orders, stored two ways",
  lanes: [
    { name: "Relational (SQL)", what: "Tables of rows, linked by ids" },
    { name: "NoSQL (document)", what: "One document per order" },
  ],
  steps: [
    {
      name: "Store an order",
      bubble: { title: "How an order is stored", parts: [{ label: "Relational (SQL)", text: "Each fact is stored once." }, { label: "NoSQL (document)", text: "The whole order sits in one place." }] },
      lanes: [
        {
          lines: [],
          facts: [{ head: "3 tables", text: "Customer in Customers, the order in Orders, each dish in Order items. Linked by ids." }],
          say: "Each fact is stored once.",
        },
        {
          lines: [],
          facts: [{ head: "1 document", text: "The order holds the customer name and the dishes inside it. Copied, not linked." }],
          say: "The whole order sits in one place.",
        },
      ],
    },
    {
      name: "Show one order",
      bubble: { title: "Reading one order", parts: [{ label: "Relational (SQL)", text: "Correct, but 3 lookups." }, { label: "NoSQL (document)", text: "One read. Fast, and it scales by key." }] },
      differs: "They split here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Join 3 tables", text: "Look up the order, its items and the customer, then put them together." }],
          say: "Correct, but 3 lookups.",
        },
        {
          lines: [],
          facts: [{ head: "Read 1 document", text: "Fetch the order by its id. Everything is inside.", tone: "ok" }],
          say: "One read. Fast, and it scales by key.",
        },
      ],
    },
    {
      name: "Add a new field",
      bubble: { title: "Adding a field later", parts: [{ label: "Relational (SQL)", text: "Careful, and planned ahead." }, { label: "NoSQL (document)", text: "No migration. The code must handle both shapes." }] },
      lanes: [
        {
          lines: [],
          facts: [{ head: "Change the schema", text: "Add a “gift note” column, with a migration, for every row.", tone: "bad" }],
          say: "Careful, and planned ahead.",
        },
        {
          lines: [],
          facts: [{ head: "Just write it", text: "New orders carry a gift note. Old ones simply do not.", tone: "ok" }],
          say: "No migration. The code must handle both shapes.",
        },
      ],
    },
    {
      name: "A new question",
      bubble: { title: "A question nobody planned", parts: [{ label: "Relational (SQL)", text: "Any question, no redesign." }, { label: "NoSQL (document)", text: "Cost: design for your questions first." }] },
      differs: "They split again",
      lanes: [
        {
          lines: [],
          facts: [{ head: "“Sales per restaurant?”", text: "One SQL query: group the orders by restaurant.", tone: "ok" }],
          say: "Any question, no redesign.",
        },
        {
          lines: [],
          facts: [{ head: "“Sales per restaurant?”", text: "The data was shaped for “show an order”. Answering this means reading every document.", tone: "bad" }],
          say: "Cost: design for your questions first.",
        },
      ],
    },
  ],
  sections: [
    { title: "Relational (SQL)", lines: ["Data in tables. Rows link to each other by id.", "Food app: Customers, Orders and Order items, joined when read."] },
    { title: "NoSQL (document)", lines: ["Data shaped for the question you ask most.", "Food app: one order document with the dishes inside."] },
    {
      title: "How they differ",
      lines: ["SQL: store once, ask anything, join to read.", "NoSQL: store the way you read, so reads are fast, but other questions are hard."],
    },
  ],
};

const table = (name: string, note: string, extra: Partial<StageBox> = {}): StageBox => ok(name, note, extra);
const tables = (lit?: string) => [
  table("Customers", "id · name", lit === "c" ? { tag: "read", tone: "good" } : {}),
  table("Orders", "id · customer · restaurant", lit === "o" ? { tag: "read", tone: "good" } : {}),
  table("Order items", "order · dish · price", lit === "i" ? { tag: "read", tone: "good" } : {}),
];
const doc = (note: string, extra: Partial<StageBox> = {}) => ok("Order document", note, extra);

export const relationalScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Relational: tables and joins",
  choices: [
    {
      id: "q",
      label: "The question is",
      options: [
        ["one", "Show one order"],
        ["sum", "Sales per restaurant"],
      ],
      start: "sum",
    },
  ],
  key: ["q"],
  cases: {
    one: {
      stages: [
        {
          title: "Data in tables",
          text: "Customers, Orders and Order items are three tables. A customer is stored once, and orders point to them by id.",
          cols: [tables()],
          facts: [fact("Copies of a customer", "1"), fact("Tables", "3"), fact("Rule", "Link by id")],
        },
        {
          title: "Ask: show order 7",
          text: "The app needs the order, its dishes and the customer's name on one screen.",
          cols: [[plain("App", "Show order 7")], tables()],
          facts: [fact("Question", "Show order 7"), fact("Needs", "3 tables"), fact("Users see", "Waiting")],
        },
        {
          title: "Join the three",
          text: "The database finds order 7, its items and the customer, and joins them. The result is always correct and up to date.",
          cols: [[plain("App", "Gets the full order")], tables("o").map((b, i) => (i === 0 ? { ...b, tag: "read", tone: "good" as const } : i === 2 ? { ...b, tag: "read", tone: "good" as const } : b))],
          facts: [fact("Lookups", "3, then joined"), fact("Result", "Always consistent"), fact("Users see", "The order")],
        },
      ],
      out: {
        title: "A join costs a little on every read",
        why: ["Data is stored once, so there is only one truth.", "The price is paid when you read: the database joins the pieces."],
        cost: "A few extra lookups on every read, and joins get harder to spread over many machines",
      },
    },
    sum: {
      stages: [
        {
          title: "Data in tables",
          text: "Customers, Orders and Order items are three tables. A customer is stored once, and orders point to them by id.",
          cols: [tables()],
          facts: [fact("Copies of a customer", "1"), fact("Tables", "3"), fact("Rule", "Link by id")],
        },
        {
          title: "Ask: sales per restaurant",
          text: "A new question nobody planned for: how much did each restaurant sell?",
          cols: [[plain("Analyst", "Sales per restaurant?")], tables()],
          facts: [fact("Question", "Sales per restaurant"), fact("Planned for?", "No"), fact("Redesign needed", "No")],
        },
        {
          title: "One SQL query answers",
          text: "Group the orders by restaurant and add up the prices. The data is not copied or reshaped. Any question works.",
          cols: [[plain("Analyst", "Gets the totals")], tables("o")],
          facts: [fact("Query", "GROUP BY restaurant"), fact("Redesign", "None"), fact("Users see", "The answer")],
        },
      ],
      out: {
        title: "SQL answers questions you did not plan for",
        why: ["Because data is stored once and linked, you can ask in many ways.", "The query language does the work."],
        cost: "The same flexibility makes each read do a little more work, and joins are hard to spread across many machines",
      },
    },
  },
  tools: [
    "PostgreSQL, MySQL and SQL Server are relational. Rows, columns, joins, transactions.",
    "Use it by default when data is linked and correctness matters: money, orders, accounts.",
    "Indexes make the joins and lookups fast.",
  ],
};

export const documentScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "NoSQL: shaped for the question",
  choices: [
    {
      id: "q",
      label: "The question is",
      options: [
        ["one", "Show one order"],
        ["sum", "Sales per restaurant"],
      ],
      start: "sum",
    },
  ],
  key: ["q"],
  cases: {
    one: {
      stages: [
        {
          title: "One document per order",
          text: "Each order is one document: the customer's name and the dishes are inside it. This copies the customer name into every order.",
          cols: [[doc("customer, items inside", { tag: "order 7" }), doc("customer, items inside", { tag: "order 8" })]],
          facts: [fact("Copies of a customer", "One per order"), fact("Collections", "1"), fact("Rule", "Shape it like the screen")],
        },
        {
          title: "Ask: show order 7",
          text: "The app asks for order 7 by its id.",
          cols: [[plain("App", "Show order 7")], [doc("customer, items inside", { tag: "order 7" })]],
          facts: [fact("Question", "Show order 7"), fact("Planned for?", "Yes"), fact("Needs", "1 read")],
        },
        {
          title: "One read, done",
          text: "One read by key returns the whole order. No joins. The data can spread over many machines by key.",
          cols: [[plain("App", "Gets the full order")], [doc("Read once", { tag: "order 7", tone: "good" })]],
          facts: [fact("Lookups", "1"), fact("Joins", "None"), fact("Users see", "The order, fast")],
        },
      ],
      out: {
        title: "A question planned for is very cheap",
        why: ["The data was shaped for this exact read, so there is nothing to put together.", "It spreads easily across machines, because each order stands alone."],
        cost: "Copied data: when a customer changes their name, every order holds the old one unless you update them all",
      },
    },
    sum: {
      stages: [
        {
          title: "One document per order",
          text: "Each order is one document: the customer's name and the dishes are inside it. It was shaped for “show an order”.",
          cols: [[doc("customer, items inside", { tag: "order 7" }), doc("customer, items inside", { tag: "order 8" })]],
          facts: [fact("Copies of a customer", "One per order"), fact("Collections", "1"), fact("Shaped for", "Show an order")],
        },
        {
          title: "Ask: sales per restaurant",
          text: "A new question nobody planned for. The documents are not grouped by restaurant.",
          cols: [[plain("Analyst", "Sales per restaurant?")], [doc("not grouped by restaurant", { tag: "?" })]],
          facts: [fact("Question", "Sales per restaurant"), fact("Planned for?", "No", true), fact("Needs", "Every document", true)],
        },
        {
          title: "Scan every document",
          text: "The only way is to read all the orders and add them up. This gets slower as orders grow.",
          cols: [[wait("Analyst", "Waiting")], [down("Every order document", "Read one by one", { fill: 100, hot: true })]],
          facts: [fact("Reads", "All of them", true), fact("Gets slower", "As data grows", true), fact("Users see", "Slow", true)],
        },
        {
          title: "Fix: design for the question",
          text: "Keep a second collection that holds a running total per restaurant, updated on every order. Now the question is one read. But data is copied again.",
          cols: [[plain("Analyst", "Gets totals fast")], [doc("running totals", { tag: "new", tone: "good" }), doc("orders")]],
          facts: [fact("Reads", "1"), fact("Extra to keep right", "The totals copy"), fact("Users see", "Fast")],
        },
      ],
      out: {
        title: "NoSQL: list your questions before you design",
        why: ["Each question you must answer fast needs data shaped for it.", "Questions you did not plan for are slow or need a new copy of the data."],
        cost: "Every copy must be kept in step by your code, and extra questions need extra design work",
      },
    },
  },
  tools: [
    "MongoDB and DynamoDB are document or key-value stores. Cassandra is wide-column.",
    "Typical use: huge scale, simple known reads, or data whose shape changes often.",
    "In an interview, say “what are the access patterns?” before you pick one.",
  ],
};
