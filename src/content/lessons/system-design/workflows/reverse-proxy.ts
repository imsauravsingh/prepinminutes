import { at, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * Reverse proxy at four levels: the same shop while it still has one app server. Every answer follows from three rules: is there a
 * saved copy, may this path be saved, and is the app server up. All numbers are illustrative.
 */
type Path = "/images/logo" | "/products/42" | "/products/7" | "/cart";
const RULE: Record<Path, number> = { "/images/logo": 0, "/products/42": 1, "/products/7": 1, "/cart": 2 };
const CELL: Partial<Record<Path, number>> = { "/images/logo": 0, "/products/42": 1, "/products/7": 2 };
const CELL_NAME = ["logo", "#42", "#7"];
const PUBLIC = "shop.com";
export const APP_DOWN = { from: 23.6, to: 38.5 };

const saved = new Set<Path>();
const STAGE = 0.65;

const visit = (start: number, from: "laptop" | "phone", path: Path, through: "proxy" | "copy"): MapTrip => {
  const main = through === "proxy";
  const steps: Step[] = [
    [from, 0.1],
    ["balancer", 0, undefined, { travel: 0.45 }],
  ];
  const home = (code: string, tone: "ok" | "bad", result: number, say: string[], more: Step[3] = {}): Step[] => [
    ...(main
      ? ([
          ["proxy.back", 0.05, say, { travel: 0.5, label: code, tone, ...more }],
          ["proxy.reply", 0.05, undefined, { travel: 0.6 }],
        ] as Step[])
      : ([["copy", 0.1, undefined, { travel: 0.6, label: code, tone, ...more }]] as Step[])),
    ["balancer", 0, undefined, { travel: 0.35 }],
    [from, 0, undefined, { travel: 0.45, add: { results: { [result]: 1 } } }],
  ];
  const finish = (rest: Step[]) => trip(start, path, `${path} from a ${from}`, [...steps, ...rest], main ? [0, 3] : [3, 3]);

  // Seconds until the request reaches the app server.
  const reach = start + 0.1 + 0.45 + (main ? 0.4 + 4 * STAGE + 3 * 0.3 + 0.6 : 0.4 + 0.9 + 0.6);
  const up = reach < APP_DOWN.from || reach > APP_DOWN.to;
  const cell = CELL[path];

  if (!main) steps.push(["copy", 0.9, undefined, { travel: 0.4 }]);
  else {
    const hit = saved.has(path);
    steps.push(
      ["proxy.0", STAGE, "n: HTTPS: the proxy opens the secure connection.", { travel: 0.4, mark: "ok", lights: ["cert"] }],
      [
        "proxy.1",
        STAGE,
        `n: Path: ${path} ${cell === undefined ? "is personal, so it is never saved." : "may be saved and reused."}`,
        { travel: 0.3, mark: "ok", lights: ["rules", `rules.${RULE[path]}`] },
      ],
      [
        "proxy.2",
        STAGE,
        hit ? "n!: Cache: a saved copy is here. No need to ask the app." : "n: Cache: no saved copy, so the app must answer.",
        { travel: 0.3, mark: hit ? "ok" : undefined, lights: hit ? ["saved", `saved.${cell}`] : ["saved"] },
      ],
    );
    if (hit)
      return finish(
        home("200", "ok", 0, [
          "n: The saved copy goes back, compressed.",
          up ? `f: The proxy answered ${path} by itself.` : `f!: ${path} still opens: the proxy has a saved copy.`,
        ]),
      );
    steps.push([
      "proxy.3",
      STAGE,
      up ? "n: Forward: sent to the app’s private address." : "n!: Forward: the app server does not answer.",
      { travel: 0.3, mark: up ? "ok" : "bad", lights: ["private"] },
    ]);
  }

  if (!up)
    return finish(
      home(
        "502",
        "bad",
        2,
        main
          ? ["n!: No app and no saved copy, so the answer is 502.", `f!: ${path} needs the app, so the proxy answers 502.`]
          : [],
      ),
    );
  const keep = main && cell !== undefined;
  if (keep) saved.add(path);
  return finish([
    ["app", 0.3, undefined, { travel: 0.6, add: { app: { count: 1 } } }],
    ["db", 0.35, undefined, { travel: 0.35 }],
    ["app", 0.15, undefined, { travel: 0.35 }],
    ...home(
      "200",
      "ok",
      1,
      main
        ? [
            keep ? "n!: The app answered. The proxy keeps a copy." : "n: The app answered. The proxy passes it on.",
            `f: The app answered ${path}.`,
          ]
        : [],
      keep ? { set: { saved: { [cell!]: CELL_NAME[cell!] } } } : {},
    ),
  ]);
};

const EVERY = 4.4;
const asks: ["laptop" | "phone", Path][] = [
  ["phone", "/images/logo"],
  ["laptop", "/images/logo"],
  ["laptop", "/products/42"],
  ["phone", "/cart"],
  ["phone", "/products/42"],
  ["laptop", "/products/42"],
  ["laptop", "/cart"],
  ["phone", "/products/7"],
  ["laptop", "/products/7"],
  ["phone", "/products/7"],
  ["phone", "/cart"],
];
const trips = [
  ...asks.map(([from, path], i) => visit(0.4 + i * EVERY, from, path, "proxy")),
  ...[2.4, 14.4, 30.4, 40.4].map((t, i) => visit(t, i % 2 ? "phone" : "laptop", "/cart", "copy")),
];

export const reverseProxyWorkflow = makeMap({
  manual: true,
  title: "A reverse proxy, from one page to the whole site",
  begin: "Shoppers open pages of the shop.",
  follow: "proxy",
  nodes: {
    laptop: { title: "Laptop", icon: "browser", show: [2, 3] },
    phone: { title: "Phone", icon: "phone", show: [2, 3] },
    balancer: { title: "Load balancer", icon: "balancer", w: 40, h: 40, th: 36, show: [3, 3] },
    proxy: {
      title: "Reverse proxy",
      icon: "shield",
      w: 368,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "the answer is compressed on its way back",
        items: [
          { name: "HTTPS", note: "opens it" },
          { name: "Path", note: "may it be saved?" },
          { name: "Cache", note: "have a copy?" },
          { name: "Forward", note: "asks the app" },
        ],
      },
    },
    cert: { title: "Certificate", icon: "lock", body: { type: "fact", text: PUBLIC }, show: [1, 1] },
    rules: {
      title: "Page rules",
      icon: "route",
      show: [1, 1],
      body: {
        type: "rows",
        rows: [
          ["/images", "1 hour"],
          ["/products", "1 minute"],
          ["/cart", "never"],
        ],
      },
    },
    saved: {
      title: "Saved copies",
      icon: "cache",
      w: 204,
      h: 88,
      th: 115,
      body: { type: "blocks", cols: 3, cells: ["", "", ""] },
      show: [1, 3],
    },
    private: { title: "App address", icon: "key", body: { type: "fact", text: "10.0.0.5, private" }, show: [1, 1] },
    copy: {
      title: "Proxy copy 2",
      short: "Copy 2",
      icon: "shield",
      w: 368,
      body: { type: "fact", text: "same rules", short: "same rules" },
      show: [3, 3],
    },
    results: {
      title: "Who answered",
      icon: "chart",
      show: [2, 3],
      body: {
        type: "rows",
        rows: [
          ["saved copy", "0"],
          ["app server", "0"],
          ["502 error", "0"],
        ],
      },
    },
    app: { title: "App server", icon: "service", body: { type: "count", unit: "answered" }, show: [2, 3] },
    db: { title: "Database", icon: "database", show: [2, 3] },
    inside: { title: "Private network", body: { type: "group", of: ["app", "db"] }, show: [2, 3] },
  },
  wide: ["laptop|phone", "balancer", "rules saved|proxy|cert private / results saved|proxy|copy", "app|db"],
  tall: ["laptop phone / cert private", "balancer", "proxy*5 copy*2", "app db / rules", "results saved"],
  gaps: [84, 40],
  links: [
    "laptop>balancer@3-4",
    "phone>balancer@3-4",
    "balancer>proxy@3-4",
    "balancer>copy",
    "proxy>app",
    "copy>app",
    "app>db",
    "cert~proxy.0",
    "rules~proxy.1",
    "saved~proxy.2",
    "private~proxy.3",
  ],
  trips,
  events: [
    at(APP_DOWN.from, "f!: The app server stopped.", { set: { app: { status: "down", text: "down" } } }),
    at(APP_DOWN.to, "f!: The app server is back.", { set: { app: { status: "up", text: "" } } }),
  ],
  levels: [
    {
      name: "One page",
      short: "Page",
      text: "The browser talks to the proxy, never to the app. If the proxy has a saved copy, the page goes back at once. If not, the proxy asks the app server.",
      parts: [
        {
          at: "proxy.0",
          name: "HTTPS",
          text: "Opens the secure connection for the app.",
          watch: "The app server does not have to do this work.",
        },
        {
          at: "proxy.1",
          name: "Path",
          text: "Looks up whether this page may be saved.",
          watch: "A cart is personal, so it is never saved.",
        },
        {
          at: "proxy.2",
          name: "Cache",
          text: "Looks for a saved copy.",
          watch: "A tick means the copy was found and the request turns back.",
        },
        { at: "proxy.3", name: "Forward", text: "Asks the app server.", watch: "Only pages with no saved copy get here." },
      ],
    },
    {
      name: "Inside the proxy",
      short: "Proxy",
      adds: "Give it rules",
      text: "The proxy knows hosts and paths, not what an API call means. It has no token check and no limit for each client. Those are the extra jobs of an API gateway.",
      parts: [
        {
          at: ["cert", "proxy.0"],
          name: "Certificate",
          text: `Proves that this is ${PUBLIC}.`,
          watch: "It lights up in the HTTPS step.",
        },
        {
          at: ["rules", "proxy.1"],
          name: "Page rules",
          text: "How long each kind of page may be kept.",
          watch: "One row is used for each request.",
        },
        {
          at: ["saved", "proxy.2"],
          name: "Saved copies",
          text: "Pages the app already made once.",
          watch: "An empty place fills after the first visit.",
        },
        {
          at: ["private", "proxy.3"],
          name: "App address",
          text: "Only the proxy knows where the app is.",
          watch: "Shoppers never see this address.",
        },
      ],
    },
    {
      name: "One app behind it",
      short: "System",
      adds: "Put it in place",
      text: `Shoppers know only ${PUBLIC}. The app server and the database stay in a private network. The proxy answers repeated pages, so the app has less to do.`,
      parts: [
        {
          at: ["laptop", "phone"],
          name: "Shoppers",
          text: "They reach the proxy only.",
          watch: "No line goes straight to the app.",
        },
        {
          at: "inside",
          name: "Private network",
          text: "The app and its data, hidden from the internet.",
          watch: "Only the proxy’s line goes in.",
        },
        {
          at: "results",
          name: "Who answered",
          text: "Saved copies against the app server.",
          watch: "Repeated pages add to the saved copies.",
        },
      ],
    },
    {
      name: "When the app stops",
      short: "Failure",
      adds: "Plan for trouble",
      text: "Saved pages still open while the app is down; the rest get a clear 502. The proxy needs a second copy too. When one app grows into many services that need tokens and limits, move to an API gateway.",
      parts: [
        {
          at: "app",
          name: "App server",
          text: "Stops for a while in this story.",
          watch: "When it turns red, product 42 still opens but the cart does not.",
        },
        {
          at: "saved",
          name: "Saved copies",
          text: "Cover for the app for a short time.",
          watch: "They help only with pages that were saved before.",
        },
        {
          at: "copy",
          name: "Second proxy",
          text: "Keeps the site reachable if one proxy stops.",
          watch: "It takes a share of the requests all the time.",
        },
        {
          at: "balancer",
          name: "Load balancer",
          text: "Shares requests between the two proxies.",
          watch: "Some cards go down to copy 2.",
        },
      ],
    },
  ],
});
