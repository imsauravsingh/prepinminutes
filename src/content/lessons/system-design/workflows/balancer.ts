import type { BalanceWaitSpec } from "@/components/workflow/balanceRules";

/*
 * Load balancer. One food app, three Order servers (App 1, 2, 3) and six orders; orders 1 and 4 may be heavy (slow).
 * The same four moments in both Compare lanes. All numbers are illustrative.
 */
export const balancerCompareScene: BalanceWaitSpec = {
  kind: "balance-wait",
  topic: "both",
  heading: "Round robin vs least connections, on six orders",
  choices: [],
  say: {
    start: {
      title: "Orders arrive",
      text: "Six orders are coming, and there are three servers. Round robin will take turns. Least connections will look at how many jobs each server has open.",
    },
    one: {
      title: "Order 1 is heavy",
      text: "Order 1 is a big one and takes a long time. It goes to App 1 in both lanes. Orders 2 and 3 are small and finish fast on App 2 and App 3.",
    },
    four: {
      title: "Order 4 is heavy too",
      text: "This is where they split. Round robin: it is App 1's turn again, so order 4 joins order 1 on App 1. Least connections: App 1 is still busy and App 2 has nothing open, so order 4 goes to App 2.",
    },
    load: {
      title: "Who is waiting",
      text: "Round robin: App 1 has two heavy jobs, while App 2 and App 3 are nearly idle. Least connections: the heavy jobs sit on different servers and the rest go to the freest one.",
    },
  },
  out: {
    both: {
      title: "How they differ",
      why: [
        "How it picks: round robin takes turns and never looks. Least connections counts the open jobs of each server.",
        "A heavy order: round robin can put two on one server. Least connections sends the next one to a free server.",
        "When it matters: if every order costs the same, both work. If orders differ a lot, or connections stay open long, least connections wins.",
      ],
      cost: "Round robin is simple and fast and needs no counting. Least connections must keep a count for every server",
    },
  },
  tools: [
    "Round robin (also called plain rotation) is the default in Nginx and HAProxy (roundrobin).",
    "Least connections: least_conn in Nginx, leastconn in HAProxy. Good for long-lived connections.",
    "Weighted versions give a bigger server a bigger share. IP hash sends one user to the same server.",
  ],
};

const four = {
  id: "four",
  label: "Order 4 is",
  options: [
    ["heavy", "Heavy"],
    ["light", "Light"],
  ] as [string, string][],
  start: "heavy",
};

export const roundRobinScene: BalanceWaitSpec = {
  kind: "balance-wait",
  topic: "rr",
  heading: "Round robin: take turns",
  choices: [four],
  say: {
    start: {
      title: "Orders arrive",
      text: "Six orders are coming. The balancer will send them to App 1, App 2, App 3, then App 1 again. It does not look at anything else.",
    },
    one: {
      title: "Order 1 is heavy",
      text: "Order 1 goes to App 1 and takes a long time. Orders 2 and 3 go to App 2 and 3 and finish fast. The next turn is App 1 again.",
    },
    four: {
      title: "Order 4 goes to App 1",
      text: "It is App 1's turn, so order 4 goes there, even though App 1 is still busy. If order 4 is heavy, App 1 now has two heavy jobs.",
    },
    load: {
      title: "Who is waiting",
      text: "Orders 5 and 6 go to App 2 and App 3 by turn. Each server got two orders, but not the same amount of work.",
    },
  },
  out: {
    "rr-heavy": {
      title: "Equal turns, unequal work",
      why: [
        "Each server got the same number of orders, but App 1 got both heavy ones.",
        "The balancer never looked at how busy App 1 was.",
      ],
      cost: "Nothing to track, so it is simple and fast, but one server can be swamped while others are idle",
    },
    "rr-light": {
      title: "Fine when orders are alike",
      why: ["Order 4 is light, so App 1 copes.", "Round robin is a good choice when every request costs about the same."],
      cost: "Nothing to track, so it is simple and fast. It only works well while the orders stay alike",
    },
  },
  tools: [
    "Nginx uses round robin by default. HAProxy: balance roundrobin.",
    "Weighted round robin gives a bigger server more turns.",
    "DNS round robin does the same by rotating the addresses it returns.",
  ],
};

export const leastConnScene: BalanceWaitSpec = {
  kind: "balance-wait",
  topic: "lc",
  heading: "Least connections: pick the freest",
  choices: [four],
  say: {
    start: {
      title: "Orders arrive",
      text: "Six orders are coming. For each one, the balancer asks: which server has the fewest jobs open right now?",
    },
    one: {
      title: "Order 1 is heavy",
      text: "Order 1 goes to App 1 and stays open. Orders 2 and 3 finish fast. Now App 2 and App 3 have no jobs open and App 1 has one.",
    },
    four: {
      title: "Order 4 goes to App 2",
      text: "App 1 still has a job open. App 2 has none, so order 4 goes to App 2. The balancer saw that App 1 is busy.",
    },
    load: {
      title: "Who is waiting",
      text: "Orders 5 and 6 go to App 3, the freest. The heavy jobs sit on different servers, so waits are about the same for everyone.",
    },
  },
  out: {
    "lc-heavy": {
      title: "The next order goes to the freest",
      why: ["A busy server gets fewer new orders.", "Two heavy orders did not pile up on one server."],
      cost: "The balancer must count the open jobs of every server, which is a little more work",
    },
    "lc-light": {
      title: "Same result, with a little more work",
      why: ["Order 4 is light, so round robin would also be fine here.", "Least connections still picked a free server."],
      cost: "A count for every server. It pays off only when orders differ a lot, or connections stay open long",
    },
  },
  tools: [
    "Nginx: least_conn. HAProxy: balance leastconn.",
    "Best for long-lived connections such as chat or file uploads.",
    "Cloud balancers have a similar rule (for example least outstanding requests).",
  ],
};

export const healthScene: BalanceWaitSpec = {
  kind: "balance-wait",
  topic: "health",
  heading: "Health checks: skip the dead server",
  choices: [
    {
      id: "hc",
      label: "Health checks",
      options: [
        ["off", "Off"],
        ["on", "On"],
      ],
      start: "off",
    },
  ],
  say: {
    ok: {
      title: "All three work",
      text: "The balancer shares orders over App 1, 2 and 3. With health checks on, it also asks each one every few seconds: are you alive?",
    },
    crash: {
      title: "App 3 crashes",
      text: "App 3 stops answering. With checks off, the balancer cannot tell and keeps sending it 1 order in 3. With checks on, a few orders fail until the next check.",
    },
    errors: {
      title: "Nobody notices",
      text: "The balancer keeps sending orders to the dead server. Users get errors until a person finds the problem.",
    },
    out: {
      title: "App 3 is taken out",
      text: "The check gets no answer, twice in a row. App 3 is removed from the list. All orders go to App 1 and App 2.",
    },
    back: {
      title: "App 3 comes back",
      text: "App 3 is restarted and passes the check again. The balancer adds it back with no person needed.",
    },
  },
  out: {
    "hc-off": {
      title: "A dead server keeps its share",
      why: [
        "A balancer only spreads traffic. It does not know who is alive.",
        "One crashed server turns into errors for a third of your users.",
      ],
      cost: "Nothing extra to run, but every failure hurts users until a person fixes it",
    },
    "hc-on": {
      title: "Failure becomes small and automatic",
      why: [
        "The balancer finds the dead server by itself and stops sending to it.",
        "A restarted server is added back when it passes the check.",
      ],
      cost: "A few seconds of errors before the check notices, and a health endpoint to build. A bad check can also remove healthy servers",
    },
  },
  tools: [
    "A health endpoint such as /health that answers 200 when the app can do its work.",
    "AWS target groups, Nginx and HAProxy all support health checks.",
    "Check often enough to be fast, but not so often that you load the server.",
  ],
};
