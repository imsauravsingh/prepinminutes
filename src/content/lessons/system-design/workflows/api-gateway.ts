import type { MapEvent, MapLink, MapTrip, Stop, WorkflowMap } from "@/components/workflow/mapTypes";

/*
 * API gateway at four levels: one request, the gateway that handles it, the system around it, and what happens when parts fail.
 * Same shop as the lesson: web, mobile and partner clients; Users, Orders and Payments services. All numbers are illustrative.
 * Every answer follows from the rules below (token present, partner calls left, service in time), never from a hand-written result.
 */
type Service = "users" | "orders" | "payments";
type Call = { from: "web" | "mobile" | "partner"; path: string; to: Service; noToken?: boolean; slow?: boolean };

export const PARTNER_LIMIT = 3;
const REFILL = 16;
export const TIMEOUT = 3;
const STAGE = 0.62;
/** Time between two requests on one gateway copy. */
const EVERY = 3.4;
export const DOWN = { from: 41.3, to: 50 };

const order = (from: Call["from"], n: number, more: Partial<Call> = {}): Call => ({
  from,
  path: `/orders/${n}`,
  to: "orders",
  ...more,
});
const user = (from: Call["from"], n: number): Call => ({ from, path: `/users/${n}`, to: "users" });
const pay = (from: Call["from"], more: Partial<Call> = {}): Call => ({ from, path: "/payments", to: "payments", ...more });

const main: Call[] = [
  order("mobile", 42),
  user("web", 7),
  order("partner", 42, { noToken: true }),
  pay("web"),
  order("partner", 43),
  order("partner", 44),
  order("partner", 45),
  order("partner", 46),
  user("mobile", 9),
  pay("mobile", { slow: true }),
  order("web", 47),
  user("partner", 3),
  pay("web"),
  order("mobile", 48),
  user("web", 5),
  order("partner", 49, { noToken: true }),
  pay("mobile"),
  order("web", 50),
];
/** Requests the load balancer gives to the second copy. They are only on screen at the last level. */
const second: Call[] = [
  user("web", 11),
  order("mobile", 51),
  pay("web"),
  order("web", 52),
  user("mobile", 12),
  order("mobile", 53),
  pay("web"),
  user("web", 13),
  order("web", 54),
  order("mobile", 55),
  user("mobile", 14),
  pay("web"),
  order("mobile", 56),
  user("web", 15),
  order("web", 57),
  pay("mobile"),
];

const names = { users: "Users", orders: "Orders", payments: "Payments" };
const rowOf = { users: 0, orders: 1, payments: 2 };
const CLOSE: [number, number] = [0, 1];
const FAR: [number, number] = [2, 3];
const LAST: [number, number] = [3, 3];

let left = PARTNER_LIMIT;
let filled = 0;
const events: MapEvent[] = [{ t: 0, set: { limit: { count: PARTNER_LIMIT } } }];
/** A token bucket for the partner: one call back every REFILL seconds, never more than the limit. */
const takeToken = (t: number): boolean => {
  while (filled + REFILL <= t) {
    filled += REFILL;
    if (left < PARTNER_LIMIT) {
      left++;
      events.push({ t: filled, add: { limit: { count: 1 } } });
    }
  }
  if (left === 0) return false;
  left--;
  return true;
};

const trip = (call: Call, start: number, copy: "gateway" | "copy", id: string): MapTrip => {
  const alone = copy === "gateway";
  const show: [number, number] = alone ? [0, 3] : LAST;
  const label = call.path;
  const reply = (code: string, tone: Stop["tone"], how: Partial<Stop> = {}): Stop[] => [
    ...(alone
      ? [
          { at: "gateway.back", stay: 0.05, travel: 0.6, label: code, tone, ...how },
          { at: "gateway.reply", stay: 0.05, travel: 0.55 },
        ]
      : [{ at: "copy", stay: 0.05, travel: 0.6, label: code, tone, ...how }]),
    { at: "balancer", stay: 0, travel: 0.35 },
    {
      at: call.from,
      stay: 0,
      travel: 0.45,
      hidden: true,
      add: { monitor: { [code[0] === "2" ? 0 : code[0] === "4" ? 1 : 2]: 1 } },
    },
  ];
  const stops: Stop[] = [
    { at: call.from, stay: 0.1, hidden: true, lights: [call.from] },
    { at: "balancer", stay: 0, travel: 0.45, hidden: false },
  ];
  const about = `${call.path} from ${call.from === "partner" ? "a partner" : call.from === "web" ? "the website" : "the mobile app"}${call.noToken ? ", with no token" : ""}`;

  if (!alone) {
    // The second copy does the same work; from this distance one stop is enough.
    const hit = start + 0.1 + 0.45 + 0.4;
    stops.push({ at: "copy", stay: 1.1, travel: 0.4, lights: ["copy"] });
    if (hit < DOWN.from && hit + 1.1 > DOWN.from)
      return {
        id,
        about,
        start,
        label,
        show,
        stops: [
          ...stops.slice(0, 2),
          { ...stops[2], stay: DOWN.from - hit },
          {
            at: "balancer",
            stay: 0,
            travel: 0.5,
            label: "502",
            tone: "bad",
          },
          { at: call.from, stay: 0, travel: 0.45, hidden: true, add: { monitor: { 2: 1 } } },
        ],
      };
  } else {
    stops.push(
      {
        at: "gateway.0",
        stay: STAGE,
        travel: 0.4,
        mark: "ok",
        lights: ["cert"],
        say: { text: `TLS: the gateway opens the secure connection.`, show: CLOSE },
      },
      {
        at: "gateway.1",
        stay: STAGE,
        travel: 0.3,
        mark: "ok",
        lights: ["routes", `routes.${rowOf[call.to]}`],
        say: { text: `Route: ${call.path} belongs to the ${names[call.to]} service.`, show: CLOSE },
      },
      {
        at: "gateway.2",
        stay: STAGE,
        travel: 0.3,
        mark: call.noToken ? "bad" : "ok",
        lights: ["key"],
        say: { text: call.noToken ? "Token: missing, so the answer is 401." : "Token: the signature is valid.", show: CLOSE },
      },
    );
    if (call.noToken)
      return {
        id,
        about,
        start,
        label,
        show,
        stops: [
          ...stops,
          ...reply("401", "bad", {
            travel: 0.45,
            say: {
              text: `No token: the gateway answers 401. ${names[call.to]} never sees the request.`,
              show: FAR,
              urgent: true,
            },
          }),
        ],
      };
    const atLimit = start + 0.1 + 0.45 + 0.4 + 3 * STAGE + 3 * 0.3;
    const allowed = call.from !== "partner" || takeToken(atLimit);
    stops.push({
      at: "gateway.3",
      stay: STAGE,
      travel: 0.3,
      mark: allowed ? "ok" : "bad",
      lights: ["limit"],
      add: call.from === "partner" && allowed ? { limit: { count: -1 } } : undefined,
      say: {
        text: !allowed
          ? "Limit: the partner has no calls left, so the answer is 429."
          : call.from === "partner"
            ? `Limit: allowed. The partner has ${left} ${left === 1 ? "call" : "calls"} left.`
            : "Limit: this client is well under its limit.",
        show: CLOSE,
      },
    });
    if (!allowed)
      return {
        id,
        about,
        start,
        label,
        show,
        stops: [
          ...stops,
          ...reply("429", "bad", {
            travel: 0.45,
            say: { text: "The partner is over its limit: the gateway answers 429.", show: FAR, urgent: true },
          }),
        ],
      };
    stops.push({
      at: "gateway.4",
      stay: STAGE,
      travel: 0.3,
      mark: "ok",
      lights: ["timeout"],
      say: { text: `Forward: sent to a healthy ${names[call.to]} server, with a ${TIMEOUT} s timeout.`, show: CLOSE },
    });
  }

  const service: Stop = { at: call.to, stay: 0.7, travel: 0.65, hidden: true, lights: [call.to] };
  if (call.slow)
    return {
      id,
      about,
      start,
      label,
      show,
      stops: [
        ...stops,
        {
          ...service,
          stay: TIMEOUT,
          set: { payments: { status: "slow", text: "slow" } },
          say: { text: "Payments is slow. The gateway waits, but not for ever.", urgent: true },
        },
        ...reply("504", "bad", {
          jump: true,
          set: { payments: { status: "up", text: "" } },
          say: { text: `No answer in ${TIMEOUT} s, so the gateway returns 504 and the client can move on.`, urgent: true },
        }),
      ],
    };
  return {
    id,
    about,
    start,
    label,
    show,
    stops: [
      ...stops,
      service,
      ...reply("200", "ok", {
        add: { [call.to]: { count: 1 } },
        say: alone
          ? [
              { text: `${names[call.to]} answered. The gateway sends 200 back.`, show: CLOSE },
              { text: `${names[call.to]} answered ${call.path}.`, show: FAR },
            ]
          : undefined,
      }),
    ],
  };
};

const trips = [
  ...main.map((c, i) => trip(c, 0.4 + i * EVERY, "gateway", `m${i}`)),
  ...second.map((c, i) => {
    const start = 2.1 + i * EVERY;
    const arrives = start + 0.95;
    // While the second copy is out, the load balancer sends its share to the first one.
    return trip(c, start, arrives >= DOWN.from + 0.3 && arrives < DOWN.to ? "gateway" : "copy", `s${i}`);
  }),
].sort((a, b) => a.start - b.start);

events.push(
  {
    t: DOWN.from,
    set: { copy: { status: "down", text: "down" } },
    say: { text: "Gateway copy 2 stopped.", show: LAST, urgent: true },
  },
  { t: DOWN.from + 1.25, say: { text: "Only the request already on that copy fails, with a 502.", show: LAST, urgent: true } },
  {
    t: DOWN.from + 2.5,
    say: { text: "The health check failed, so every new request goes to copy 1.", show: LAST, urgent: true },
  },
  {
    t: DOWN.to,
    set: { copy: { status: "up", text: "" } },
    say: { text: "Copy 2 is healthy again and takes its share.", show: LAST, urgent: true },
  },
);

const client = (y: number, x: number) => ({ wide: { x: 40, y, w: 122, h: 44 }, tall: { x, y: 26, w: 150, h: 44 } });
const service = (y: number, x: number) => ({ wide: { x: 800, y, w: 132, h: 58 }, tall: { x, y: 650, w: 150, h: 64 } });
const lookup = (from: string, stage: number, side: "top" | "bottom"): MapLink => ({
  from,
  to: `gateway.${stage}`,
  show: [1, 1],
  quiet: true,
  sides: { wide: side === "top" ? ["bottom", "top"] : ["top", "bottom"], tall: ["left", "right"] },
});
const helper = (x: number, w: number, top: boolean, i: number) => ({
  wide: { x: x - w / 2, y: top ? 106 : 372, w, h: top ? 60 : 46 },
  tall: { x: 372, y: 189 + i * 83.5, w: 150, h: 74 },
  show: [1, 1] as [number, number],
});

export const apiGatewayWorkflow: WorkflowMap = {
  kind: "workflow-map",
  title: "An API gateway, from one request to the whole system",
  follow: "gateway",
  begin: "Requests arrive from the website, the mobile app and a partner.",
  nodes: {
    web: { title: "Website", icon: "browser", ...client(110, 6), show: [2, 3] },
    mobile: { title: "Mobile app", icon: "phone", ...client(240, 170), show: [2, 3] },
    partner: { title: "Partner", icon: "partner", ...client(370, 334), show: [2, 3] },
    balancer: {
      title: "Load balancer",
      icon: "balancer",
      wide: { x: 208, y: 242, w: 40, h: 40 },
      tall: { x: 227, y: 98, w: 36, h: 34 },
      show: LAST,
    },
    gateway: {
      title: "API gateway",
      icon: "gateway",
      wide: { x: 296, y: 192, w: 368, h: 148 },
      tall: { x: 66, y: 162, w: 286, h: 440 },
      show: [0, 3],
      body: {
        type: "stages",
        reply: "the answer goes back the same way",
        items: [
          { name: "TLS", note: "opens HTTPS" },
          { name: "Route", note: "finds the service" },
          { name: "Token", note: "who is calling?" },
          { name: "Limit", note: "too many calls?" },
          { name: "Forward", note: "sends it on" },
        ],
      },
    },
    cert: { title: "Certificate", icon: "lock", body: { type: "fact", text: "api.shop.com" }, ...helper(338, 112, false, 0) },
    routes: {
      title: "Route table",
      icon: "route",
      body: {
        type: "rows",
        rows: [
          ["/users", "Users"],
          ["/orders", "Orders"],
          ["/payments", "Payments"],
        ],
      },
      ...helper(409, 150, true, 1),
    },
    key: {
      title: "Public key",
      icon: "key",
      body: { type: "fact", text: "checks signatures", short: "token real?" },
      ...helper(480, 122, false, 2),
    },
    limit: {
      title: "Partner calls",
      short: "Calls left",
      icon: "chart",
      body: { type: "tokens", size: PARTNER_LIMIT },
      ...helper(551, 110, true, 3),
    },
    timeout: {
      title: "Timeout",
      icon: "timer",
      body: { type: "fact", text: `${TIMEOUT} seconds` },
      ...helper(622, 112, false, 4),
    },
    copy: {
      title: "Gateway copy 2",
      short: "Copy 2",
      icon: "gateway",
      body: { type: "fact", text: "same rules, same checks", short: "same rules" },
      wide: { x: 296, y: 392, w: 368, h: 58 },
      tall: { x: 366, y: 162, w: 118, h: 440 },
      show: LAST,
    },
    users: { title: "Users", icon: "service", body: { type: "count", unit: "served" }, ...service(103, 6), show: [2, 3] },
    orders: { title: "Orders", icon: "service", body: { type: "count", unit: "served" }, ...service(233, 170), show: [2, 3] },
    payments: {
      title: "Payments",
      icon: "service",
      body: { type: "count", unit: "served" },
      ...service(363, 334),
      show: [2, 3],
    },
    monitor: {
      title: "Logs and metrics",
      icon: "chart",
      body: {
        type: "bars",
        items: [
          { label: "2xx", tone: "ok" },
          { label: "4xx", tone: "slow" },
          { label: "5xx", tone: "bad" },
        ],
      },
      wide: { x: 296, y: 72, w: 368, h: 66 },
      tall: { x: 6, y: 742, w: 478, h: 78 },
      show: LAST,
    },
  },
  links: [
    ...(["web", "mobile", "partner"] as const).map((from) => ({ from, to: "balancer", show: FAR })),
    { from: "balancer", to: "gateway", show: FAR },
    { from: "balancer", to: "copy", show: LAST },
    ...(["users", "orders", "payments"] as const).flatMap((to) => [
      { from: "gateway", to, show: FAR },
      { from: "copy", to, show: LAST },
    ]),
    lookup("cert", 0, "bottom"),
    lookup("routes", 1, "top"),
    lookup("key", 2, "bottom"),
    lookup("limit", 3, "top"),
    lookup("timeout", 4, "bottom"),
  ],
  trips,
  events: events.sort((a, b) => a.t - b.t),
  levels: [
    {
      name: "One request",
      short: "Request",
      text: "Every request passes the same five steps, in the same order. If one step says no, the request turns back there and the answer comes from the gateway itself.",
      wide: { x: 288, y: 182, w: 384, h: 190 },
      tall: { x: 58, y: 152, w: 302, h: 490 },
      parts: [
        { at: "gateway.0", name: "TLS", text: "Ends the HTTPS connection from the client.", watch: "Every request starts here." },
        {
          at: "gateway.1",
          name: "Route",
          text: "Matches the path to a service.",
          watch: "The path on the card decides the service.",
        },
        { at: "gateway.2", name: "Token", text: "Checks who is calling.", watch: "A cross here means 401: no valid token." },
        {
          at: "gateway.3",
          name: "Limit",
          text: "Counts calls for each client.",
          watch: "A cross here means 429: too many calls.",
        },
        {
          at: "gateway.4",
          name: "Forward",
          text: "Sends the request to the service.",
          watch: "Only requests that passed every check get here.",
        },
      ],
    },
    {
      name: "Inside the gateway",
      short: "Gateway",
      adds: "Give it rules",
      text: "Each step reads one small piece of setup. The gateway knows routes, keys, limits and timeouts. It does not know prices or who owns an order; those rules stay in the services.",
      wide: { x: 268, y: 96, w: 424, h: 332 },
      tall: { x: 56, y: 152, w: 476, h: 460 },
      parts: [
        {
          at: ["cert", "gateway.0"],
          name: "Certificate",
          text: "Proves the address belongs to the shop.",
          watch: "It lights up during the TLS step.",
        },
        {
          at: ["routes", "gateway.1"],
          name: "Route table",
          text: "Says which path goes to which service.",
          watch: "One row lights up for each request.",
        },
        {
          at: ["key", "gateway.2"],
          name: "Public key",
          text: "Checks that a token was really issued by the login service.",
          watch: "The gateway does not call the login service each time.",
        },
        {
          at: ["limit", "gateway.3"],
          name: "Call counter",
          text: "Calls the partner may still make.",
          watch: "It drops with each partner call and slowly fills again.",
        },
        {
          at: ["timeout", "gateway.4"],
          name: "Timeout",
          text: "The longest the gateway waits for a service.",
          watch: "Without it, one slow service would hold clients for minutes.",
        },
      ],
    },
    {
      name: "The front door",
      short: "System",
      adds: "Put it in place",
      text: "Clients know one address. Behind it, each team runs its own service and can move or split it without changing the website, the app or the partner.",
      wide: { x: 24, y: 84, w: 924, h: 356 },
      tall: { x: -4, y: 14, w: 498, h: 712 },
      parts: [
        {
          at: ["web", "mobile", "partner"],
          name: "Clients",
          text: "The website, the app and a partner.",
          watch: "All three use the same door.",
        },
        {
          at: "gateway",
          name: "Gateway",
          text: "Does the shared checks once.",
          watch: "Red answers start here and never reach a service.",
        },
        {
          at: ["users", "orders", "payments"],
          name: "Services",
          text: "Own the business rules and the data.",
          watch: "They only count requests that passed the checks.",
        },
      ],
    },
    {
      name: "When parts fail",
      short: "Failure",
      adds: "Plan for trouble",
      text: "If the only gateway stops, every service is unreachable. So it runs as two or more copies behind a load balancer, with timeouts for slow services and numbers that show the trouble.",
      wide: { x: 4, y: 40, w: 964, h: 460 },
      tall: { x: -4, y: 14, w: 498, h: 818 },
      parts: [
        {
          at: "balancer",
          name: "Load balancer",
          text: "Shares requests and checks each copy’s health.",
          watch: "When copy 2 turns red, new requests stop going there.",
        },
        {
          at: "copy",
          name: "Second copy",
          text: "Takes over when the other one stops.",
          watch: "Only the request already inside it is lost.",
        },
        {
          at: ["gateway>payments", "payments"],
          name: "Slow service",
          text: "A timeout turns a long wait into a clear 504.",
          watch: "Payments turns yellow, then a 504 goes back.",
        },
        {
          at: "monitor",
          name: "Logs and metrics",
          text: "Count every answer from both copies.",
          watch: "Rising 5xx points to a service or the gateway. Rising 4xx points to the callers.",
        },
      ],
    },
  ],
};
