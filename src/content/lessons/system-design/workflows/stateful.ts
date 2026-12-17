import type { StateWaitSpec } from "@/components/workflow/stateRules";

/*
 * Stateful vs stateless on one food-app shopper with a cart, behind a load balancer. The same four moments in both lanes:
 * add to cart, the next click goes to another server, a server crashes, traffic grows. All numbers are illustrative.
 */
export const statefulCompareScene: StateWaitSpec = {
  kind: "state-wait",
  topic: "both",
  heading: "Stateful vs stateless, on one shopper's cart",
  choices: [],
  say: {
    add: {
      title: "Add to cart",
      text: "You add a pizza to your cart. Stateful: the cart is saved inside App 1. Stateless: the cart is saved outside the servers, in a shared store (Redis).",
    },
    next: {
      title: "Click lands on App 2",
      text: "This is where they split. The balancer sends your next click to App 2. Stateful: App 2 has no cart for you, so you see an empty cart. Stateless: App 2 reads the cart from Redis, so it is there.",
    },
    crash: {
      title: "App 1 crashes",
      text: "Stateful: the cart lived only in App 1's memory, so it is lost with it. Stateless: App 1 held nothing. App 2 serves you and the cart is safe in Redis.",
    },
    grow: {
      title: "Add App 3",
      text: "Stateful: users stay pinned to the server with their cart, so App 1 is full and App 3 sits empty. Stateless: App 3 works from its first request and the load is even.",
    },
  },
  out: {
    both: {
      title: "How they differ",
      why: [
        "Where the cart lives: stateful keeps it in one server. Stateless keeps it outside, so every server is the same.",
        "A crash: stateful loses the carts on that server. Stateless loses nothing.",
        "Growing: stateful pins users to servers. Stateless lets you add or replace servers freely.",
      ],
      cost: "Stateful is simple and fast. Stateless needs a shared store to run and keep alive, and one more call for each request",
    },
  },
  tools: [
    "Stateful: the server remembers you between requests (sessions in memory). Sticky sessions pin a user to one server.",
    "Stateless: the server keeps nothing. State lives in a shared store like Redis, or in a signed token.",
  ],
};

const next = {
  id: "next",
  label: "The next click goes to",
  options: [
    ["app1", "App 1"],
    ["app2", "App 2"],
  ] as [string, string][],
  start: "app2",
};
const crash = {
  id: "crash",
  label: "A server crashes",
  options: [
    ["no", "No"],
    ["yes", "Yes"],
  ] as [string, string][],
  start: "yes",
};

export const statefulScene: StateWaitSpec = {
  kind: "state-wait",
  topic: "stateful",
  heading: "Stateful: the cart lives in one server",
  choices: [next, crash],
  say: {
    add: { title: "Add to cart", text: "You add a pizza. The balancer picks App 1. App 1 keeps your cart in its own memory." },
    next: {
      title: "Click picks a server",
      text: "Your next click reaches the balancer again. If it picks App 1, it finds your cart. If it picks App 2, App 2 has no cart for you and shows an empty one.",
    },
    crash: { title: "App 1 crashes", text: "App 1 restarts and its memory is empty. Every cart that was only in App 1 is gone." },
    grow: {
      title: "Traffic grows",
      text: "A new App 3 starts empty. Users stay pinned to the server with their cart (sticky sessions), so App 1 stays full and App 3 gets almost nothing.",
    },
  },
  out: {
    "sf-ok": {
      title: "It works, only on the same server",
      why: ["Your cart lives in one machine's memory.", "As long as every click reaches App 1, all is well."],
      cost: "Simple code, but every user is tied to one server",
    },
    "sf-split": {
      title: "A different server does not know you",
      why: ["The balancer cannot send a click to just any server.", "Sticky sessions fix this, but then one server holds you."],
      cost: "Scaling out and replacing servers both hurt",
    },
    "sf-crash": {
      title: "One server, one cart, one failure",
      why: ["The cart is only as safe as one server's memory.", "A crash logs people out and empties their carts."],
      cost: "Fast and simple, but fragile and hard to scale out",
    },
  },
  tools: [
    "Sticky sessions (a cookie, or IP hash on the load balancer) pin a user to one server.",
    "In-memory sessions in a framework are stateful by default.",
    "Chat and game servers are often stateful on purpose: they hold a live connection.",
  ],
};

export const statelessScene: StateWaitSpec = {
  kind: "state-wait",
  topic: "stateless",
  heading: "Stateless: the server keeps nothing",
  choices: [
    {
      id: "where",
      label: "Where the cart lives",
      options: [
        ["redis", "Shared store (Redis)"],
        ["token", "Signed token"],
      ],
      start: "redis",
    },
    next,
    crash,
  ],
  say: {
    add: {
      title: "Add to cart",
      text: "You add a pizza. App 1 does not keep the cart. It saves it outside the server: in Redis, or in a signed token that you carry.",
    },
    next: {
      title: "Click picks a server",
      text: "The balancer may pick any server. The server reads the cart from Redis, or from your token. The cart is there either way.",
    },
    crash: { title: "App 1 crashes", text: "App 1 held nothing, so nothing is lost. The balancer skips it and App 2 serves you." },
    grow: { title: "Traffic grows", text: "A new App 3 starts empty and works from the first request. Nothing needs to be copied to it." },
  },
  out: {
    "sl-redis": {
      title: "Any server will do, with one more hop",
      why: ["Servers keep nothing, so they are equal and can be replaced at will.", "The state moved to one shared place."],
      cost: "A store to run and keep alive, and one more call for each request. It must not become a single point of failure",
    },
    "sl-token": {
      title: "Any server will do, with no lookup",
      why: ["The token carries the cart, and a signature proves it was not changed.", "Any server can check it. Nothing is stored."],
      cost: "Every request is bigger, and a token is hard to cancel before it expires",
    },
  },
  tools: [
    "JWT is a signed token. The server only checks the signature.",
    "Redis or Memcached hold shared sessions for many app servers.",
    "Twelve-factor apps keep servers stateless so they can start and stop freely.",
  ],
};
