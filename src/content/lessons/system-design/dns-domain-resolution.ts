import type { BoardCard, Lesson, LessonStep } from "@/components/lessons/types";
import { dnsView } from "@/components/lessons/rules/dns";

/*
 * DNS & Domain Resolution (FND). How example.com becomes an IP, and how DNS is used in designs.
 * Engines per step: 1 diagram · 2 diagram + tap targets · 3 diagram + Try It (rules: dns) · 4 flip · 5 comparison
 * · 6 pick · 7 sort · 8 diagram (failure) · 9 columns · 10 columns.
 */

const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const UNKNOWN: LessonStep["metrics"] = {
  lookup: ["?", "warn"],
  queries: ["?", "warn"],
  spread: ["?", "warn"],
  auth: ["?", "warn"],
};
const KNOWN: LessonStep["metrics"] = {
  lookup: ["100 ms", "warn"],
  queries: ["4", "warn"],
  spread: ["1 h", "warn"],
  auth: ["24/day", "good"],
};
const ASK = (to: string, label?: string) => ({ from: "resolver", to, kind: "lookup" as const, count: 1, speed: 0.45, label });
/** The hops already taken, as still lines (no dots): a tap target replaces the step's flows, so it lists the path so far. */
const PATH = (n: number) =>
  [
    { from: "browser", to: "resolver", kind: "lookup" as const },
    { from: "resolver", to: "root", kind: "lookup" as const },
    { from: "resolver", to: "tld", kind: "lookup" as const },
  ]
    .slice(0, n)
    .map((f) => ({ ...f, count: 0 }));

/** Step 7: problems to place on DNS or the load balancer. Exported for the checks. */
export const FIX_CARDS: BoardCard[] = [
  {
    id: "geo",
    text: "Send Indian users to the Mumbai region",
    col: "dns",
    why: "GeoDNS answers with the nearest region's IP. Picking a region is a DNS job.",
  },
  {
    id: "dead",
    text: "Stop sending traffic to a server that died 2 seconds ago",
    col: "lb",
    why: "Health checks act in seconds. DNS caches keep old answers until the TTL ends.",
  },
  {
    id: "region",
    text: "Fail over when a whole region goes down",
    col: "dns",
    why: "Point the name at the other region. Keep the TTL short so it takes effect fast.",
  },
  {
    id: "even",
    text: "Spread requests evenly across 10 app servers",
    col: "lb",
    why: "Clients cache one IP, so DNS spreads load unevenly. A load balancer sees every request.",
  },
  {
    id: "canary",
    text: "Move 5% of users to a new data centre",
    col: "dns",
    why: "Weighted records return the new IP for a share of lookups.",
  },
  {
    id: "sticky",
    text: "Keep a user's WebSocket on the same server",
    col: "lb",
    why: "Per-connection routing needs to see the connection: that's the load balancer.",
  },
  {
    id: "mail",
    text: "Tell the world which server receives email",
    col: "dns",
    why: "MX records say where mail for the domain goes.",
  },
];

export const dnsLesson: Lesson = {
  slug: "dns-domain-resolution",
  title: "DNS & Domain Resolution",
  subtitle: "How a name becomes an address, why it's cached everywhere, and how designs use it.",
  level: "Beginner",
  minutes: 10,
  noLegend: true,
  nodes: [
    { id: "browser", label: "Browser", shape: "laptop", color: "client", u: 0, v: 4, size: 1.0 },
    {
      id: "server",
      label: "example.com",
      sub: "93.184.216.34",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 0,
      v: 11,
      size: 0.9,
    },
    { id: "resolver", label: "Resolver", sub: "ISP / 8.8.8.8", shape: "hex", color: "dns", icon: "globe", u: 7, v: 4, size: 1.0 },
    { id: "root", label: "Root", sub: "13 names", shape: "hex", color: "dns", icon: "globe", u: 14, v: -3, size: 0.85 },
    { id: "tld", label: ".com", sub: "TLD", shape: "hex", color: "dns", icon: "globe", u: 14, v: 4, size: 0.85 },
    { id: "auth", label: "Authoritative", sub: "ns1.example", shape: "hex", color: "dns", icon: "key", u: 14, v: 11, size: 0.85 },
  ],
  links: [
    { a: "browser", b: "resolver" },
    { a: "browser", b: "server" },
    {
      a: "resolver",
      b: "root",
      via: [
        [10, 4],
        [10, -3],
      ],
    },
    { a: "resolver", b: "tld" },
    {
      a: "resolver",
      b: "auth",
      via: [
        [10, 4],
        [10, 11],
      ],
    },
  ],
  metricsSpec: [
    { id: "lookup", label: "Lookup time", icon: "timer" },
    { id: "queries", label: "DNS queries", icon: "activity" },
    { id: "spread", label: "Change spreads in", icon: "alert" },
    { id: "auth", label: "Auth. load", icon: "gauge" },
  ],
  config: {
    rules: "dns",
    controls: [
      { id: "browser", kind: "toggle", label: "Cached in browser", help: "You visited recently and the TTL hasn't run out." },
      { id: "resolver", kind: "toggle", label: "Cached at resolver", help: "Someone else on your ISP asked recently." },
      {
        id: "ttl",
        kind: "slider",
        label: "TTL",
        help: "How long every cache may keep the answer.",
        values: [60, 300, 3600, 86400],
      },
    ],
  },
  learn: [
    "Say why DNS exists and who asks whom",
    "Walk a lookup: browser → resolver → root → TLD → authoritative",
    "Explain caching and choose a TTL",
    "Know the main record types",
    "Use DNS for geo-routing, weighting and failover, and know its limits",
    "Answer “how does DNS work?” in 30 seconds",
  ],
  steps: [
    base({
      short: "Why DNS",
      tag: "PROBLEM",
      title: "Computers need an address, people use names",
      text: [
        "Your browser can only connect to an <b>IP address</b> like 93.184.216.34. People type <b>example.com</b>.",
        "DNS is the internet's phone book: it turns the name into the address before any request is sent.",
      ],
      show: ["browser", "resolver", "server"],
      flows: [
        { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" },
        { from: "browser", to: "server", kind: "request", count: 2, speed: 0.45, label: "connect to IP" },
      ],
      badges: { resolver: { text: "→ 93.184.216.34", tone: "good", icon: "globe" } },
      metrics: UNKNOWN,
      note: {
        type: "insight",
        title: "Why not just use IPs?",
        text: "IPs change when you move servers or regions. A name stays the same, so you can change where it points without telling anyone.",
      },
      learned: 1,
    }),
    base({
      short: "The lookup",
      tag: "TECHNIQUE",
      title: "Who asks whom",
      text: [
        "If nothing is cached, the <b>resolver</b> does the legwork. Each server only knows the next one to ask.",
        "Tap each hop.",
      ],
      show: ["browser", "resolver", "root", "tld", "auth"],
      flows: [{ from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" }],
      focus: [
        {
          id: "res",
          label: "1 · Resolver",
          view: {
            flows: [{ from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" }],
            badges: { resolver: { text: "not cached: I'll find out", tone: "warn", icon: "globe" } },
          },
          text: "The browser and OS check their own caches, then ask a recursive resolver (your ISP's, or 8.8.8.8).",
        },
        {
          id: "root",
          label: "2 · Root",
          view: { flows: [...PATH(1), ASK("root", ".com?")], badges: { root: { text: "ask the .com servers", icon: "globe" } } },
          text: "A root server doesn't know example.com. It only knows who runs each top-level domain like .com.",
        },
        {
          id: "tld",
          label: "3 · TLD",
          view: { flows: [...PATH(2), ASK("tld", "example.com?")], badges: { tld: { text: "ask ns1.example", icon: "globe" } } },
          text: "The .com servers know which name servers are authoritative for example.com.",
        },
        {
          id: "auth",
          label: "4 · Authoritative",
          view: {
            flows: [...PATH(3), ASK("auth", "A record?")],
            badges: { auth: { text: "93.184.216.34, TTL 1 h", tone: "good", icon: "key" } },
          },
          text: "The authoritative server holds the real records. It answers with the IP and a TTL: how long anyone may cache it.",
        },
      ],
      metrics: UNKNOWN,
      note: {
        type: "tip",
        title: "Recursive vs iterative",
        text: "The browser asks the resolver once (recursive). The resolver asks root, TLD and authoritative in turn (iterative).",
      },
      learned: 2,
    }),
    dnsView(
      base({
        short: "Caching & TTL",
        tag: "TECHNIQUE",
        title: "Caches make DNS fast, TTL makes it stale",
        text: [
          "A full lookup takes ~100 ms and 4 queries. A resolver cache hit takes ~10 ms; a browser cache hit takes nothing.",
          "The <b>TTL</b> is the trade-off: longer means fewer lookups, but a change takes that long to reach everyone.",
        ],
        config: { set: {}, try: { control: "resolver", text: "Turn on the resolver cache. Then slide the TTL to 1 day." } },
        metrics: UNKNOWN,
        note: {
          type: "insight",
          title: "Lower the TTL before you move",
          text: "Planning a migration? Drop the TTL to 60 s a day ahead. Then the switch spreads in a minute, not a day.",
        },
        learned: 3,
      }),
      { browser: false, resolver: false, ttl: 3600 },
    ),
    base({
      short: "Records",
      tag: "TECHNIQUE",
      title: "Record types worth knowing",
      text: ["A DNS zone is a list of records. Six cover almost every interview.", "Tap each card to check yourself."],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          { id: "a", text: "A", sub: "record", back: "Name → IPv4 address. example.com → 93.184.216.34." },
          { id: "aaaa", text: "AAAA", sub: "record", back: "Name → IPv6 address." },
          { id: "cname", text: "CNAME", sub: "record", back: "Name → another name. www.example.com → example.cdn.net." },
          { id: "mx", text: "MX", sub: "record", back: "Where email for the domain goes, with a priority order." },
          { id: "ns", text: "NS", sub: "record", back: "Which name servers are authoritative for the domain." },
          { id: "txt", text: "TXT", sub: "record", back: "Free text: domain ownership proofs, SPF and DKIM for email." },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "CNAME for CDNs",
        text: "Pointing www at a CDN is a CNAME. The CDN can then change its own IPs without you touching your records.",
      },
      learned: 4,
    }),
    base({
      short: "Short vs long TTL",
      tag: "TECHNIQUE",
      title: "Choosing a TTL",
      text: [
        "There's no right TTL, only the right one for how often the answer changes.",
        "Tap <b>Next point</b> above the table to go row by row.",
      ],
      board: {
        mode: "columns",
        prompt: "Short TTL vs long TTL",
        compare: {
          rows: ["Example", "Lookup speed", "Load on DNS", "Failover", "Use for"],
          reveal: true,
          guided: true,
          notes: [
            "A short TTL is about a minute; a long one is a day.",
            "With a short TTL answers expire often, so more lookups miss the cache. A long TTL is almost always cached.",
            "More misses means more queries to your DNS servers. A long TTL keeps that load tiny.",
            "This is the catch: with a short TTL a change reaches users in a minute. With a long TTL it can take a day.",
            "Short TTLs for things that move (failover, migrations, load-balanced endpoints). Long TTLs for records that never change (MX, NS).",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "<b>Short TTL</b>: fast changes and failover, more DNS traffic.",
              "<b>Long TTL</b>: fast, cheap lookups, but changes take up to a day.",
              "Tip: lower the TTL a day before a migration, then raise it again afterwards.",
            ],
          },
        },
        columns: [
          { id: "short", label: "Short (30–300 s)" },
          { id: "long", label: "Long (1 h – 1 day)" },
        ],
        cards: [
          { id: "s1", text: "60 s", col: "short" },
          { id: "s2", text: "More cache misses", col: "short", tone: "warn" },
          { id: "s3", text: "Higher", col: "short", tone: "warn" },
          { id: "s4", text: "Fast: a minute", col: "short", tone: "good" },
          { id: "s5", text: "Failover, migrations, load-balanced endpoints", col: "short" },
          { id: "l1", text: "1 day", col: "long" },
          { id: "l2", text: "Almost always cached", col: "long", tone: "good" },
          { id: "l3", text: "Tiny", col: "long", tone: "good" },
          { id: "l4", text: "Slow: up to a day", col: "long", tone: "bad" },
          { id: "l5", text: "MX, NS, records that never move", col: "long" },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "warn",
        title: "Not everyone obeys",
        text: "Some resolvers and apps keep answers longer than the TTL. Leave the old servers running for a while after a switch.",
      },
      learned: 4,
    }),
    base({
      short: "DNS in design",
      tag: "TECHNIQUE",
      title: "Using DNS to route traffic",
      text: [
        "DNS answers can differ by who's asking. That makes it the first, coarsest routing layer of a global system.",
        "Pick a technique to see what it does.",
      ],
      board: {
        mode: "pick",
        prompt: "How should DNS answer?",
        start: "geo",
        options: [
          {
            id: "geo",
            label: "GeoDNS",
            rows: [
              ["Answer", "IP of the nearest region"],
              ["Gains", "Lower latency for everyone", "good"],
              ["Catch", "Location is guessed from the resolver", "warn"],
            ],
            verdict: "The default for multi-region systems.",
          },
          {
            id: "weight",
            label: "Weighted",
            rows: [
              ["Answer", "New IP for 5%, old for 95%"],
              ["Gains", "Gradual migrations and canaries", "good"],
              ["Catch", "Caching makes the split rough", "warn"],
            ],
            verdict: "Good for moving traffic slowly, not for exact percentages.",
          },
          {
            id: "fail",
            label: "Failover",
            rows: [
              ["Answer", "Primary IP while health checks pass, else backup"],
              ["Gains", "Survive a whole region going down", "good"],
              ["Catch", "Clients wait out the TTL first", "bad"],
            ],
            verdict: "Pair with a short TTL. Still minutes, not seconds.",
          },
          {
            id: "rr",
            label: "Round robin",
            rows: [
              ["Answer", "Several IPs, rotating order"],
              ["Gains", "Free, simple spreading", "good"],
              ["Catch", "No health checks, uneven load", "bad"],
            ],
            verdict: "Use a load balancer behind one name instead.",
          },
        ],
      },
      metrics: KNOWN,
      note: {
        type: "tip",
        title: "Layer it",
        text: "DNS picks the region. A load balancer in that region picks the server. Say both in an interview.",
      },
      learned: 5,
    }),
    base({
      short: "DNS or LB?",
      tag: "TECHNIQUE",
      title: "DNS or load balancer?",
      text: ["DNS acts in minutes and per region. A load balancer acts in seconds and per request.", "Sort each problem."],
      board: {
        mode: "sort",
        prompt: "Tap a problem, then tap who solves it",
        columns: [
          { id: "dns", label: "DNS", tone: "good" },
          { id: "lb", label: "Load balancer", tone: "warn" },
        ],
        cards: FIX_CARDS,
      },
      metrics: KNOWN,
      note: {
        type: "insight",
        title: "The rule",
        text: "If it must react in seconds or needs to see each request, it's not a DNS job.",
      },
      learned: 5,
    }),
    base({
      short: "Failure",
      tag: "PROBLEM",
      title: "When DNS breaks, everything breaks",
      text: [
        "If the authoritative servers go down, cached answers keep working until their TTL ends. Then nobody can find you, even though your servers are fine.",
        "Fixes: use two DNS providers, keep TTLs sane, and protect against DDoS on your name servers.",
      ],
      show: ["browser", "resolver", "root", "tld", "auth", "server"],
      state: { auth: "down", server: "ok" },
      flows: [
        { from: "browser", to: "resolver", kind: "lookup", count: 1, speed: 0.5, label: "example.com?" },
        { from: "resolver", to: "auth", kind: "fail", count: 1, speed: 0.4, label: "no answer" },
      ],
      badges: {
        auth: { text: "provider down", tone: "bad", icon: "warn" },
        server: { text: "healthy, but unreachable", tone: "warn", icon: "server" },
        browser: { text: "site can't be reached", tone: "bad", icon: "warn" },
      },
      metrics: { lookup: ["fails", "bad"], queries: ["—", "bad"], spread: ["1 h", "warn"], auth: ["down", "bad"] },
      note: {
        type: "warn",
        title: "It has happened",
        text: "Big outages have come from one DNS provider being attacked. Two providers is a cheap insurance policy.",
      },
      learned: 5,
    }),
    base({
      short: "Say it",
      tag: "SOLUTION",
      title: "“How does DNS work?” in 30 seconds",
      text: [
        "One line per hop, then one line on caching. Tap <b>Next point</b> above the table, and try to say each line before you look.",
      ],
      board: {
        mode: "columns",
        prompt: "The answer",
        compare: {
          rows: ["Cache", "Resolver", "Root", "TLD", "Authoritative", "Caching"],
          reveal: true,
          guided: true,
          notes: [
            "The browser and OS check their caches first; most lookups end here in 0 ms.",
            "If not, they ask a recursive resolver (your ISP or 8.8.8.8), usually over UDP port 53.",
            "The resolver asks a root server, which points it to the .com servers. Roots are copied worldwide (anycast).",
            "The .com servers point to the domain's own name servers. These answers are cached for days.",
            "The domain's name server returns the IP and a TTL. GeoDNS can give each region a different IP.",
            "Everyone along the way caches the answer for the TTL; lower it before a migration.",
          ],
          summary: {
            title: "The full 30-second answer",
            points: [
              "Browser/OS cache → recursive resolver → root → .com → the domain's name server → IP + TTL.",
              "Every step caches the answer for the TTL, so most lookups never leave the machine.",
              "Bonus: UDP 53, anycast roots, GeoDNS, lower the TTL before a migration.",
            ],
          },
        },
        columns: [
          { id: "what", label: "What happens" },
          { id: "plus", label: "Bonus point", tone: "good" },
        ],
        cards: [
          { id: "w1", text: "Browser and OS check their caches", col: "what" },
          { id: "w2", text: "Ask the recursive resolver", col: "what" },
          { id: "w3", text: "Root points to the .com servers", col: "what" },
          { id: "w4", text: ".com points to the domain's name servers", col: "what" },
          { id: "w5", text: "Name server returns the IP and TTL", col: "what" },
          { id: "w6", text: "Everyone on the way caches it for the TTL", col: "what" },
          { id: "p1", text: "Most lookups end here: 0 ms", col: "plus", tone: "good" },
          { id: "p2", text: "Usually UDP port 53", col: "plus", tone: "good" },
          { id: "p3", text: "Anycast: many copies worldwide", col: "plus", tone: "good" },
          { id: "p4", text: "Answers are cached for days", col: "plus", tone: "good" },
          { id: "p5", text: "GeoDNS can answer per region", col: "plus", tone: "good" },
          { id: "p6", text: "Lower TTL before a migration", col: "plus", tone: "good" },
        ],
      },
      metrics: KNOWN,
      note: { type: "tip", title: "Then connect it", text: "End with: “…then the browser opens a TCP connection to that IP.”" },
      learned: 6,
    }),
    base({
      short: "Recap",
      tag: "RECAP",
      title: "Keep this page",
      text: [
        "Name → IP via resolver, root, TLD and authoritative; cached at every step for the TTL.",
        "In designs, DNS picks the region; a load balancer picks the server.",
      ],
      board: {
        mode: "columns",
        prompt: "Remember",
        columns: [
          { id: "do", label: "Do", tone: "good" },
          { id: "dont", label: "Mistakes", tone: "bad" },
        ],
        cards: [
          { id: "t1", text: "Short TTL on records you may fail over", col: "do" },
          { id: "t2", text: "Lower the TTL a day before migrating", col: "do" },
          { id: "t3", text: "GeoDNS for multi-region", col: "do" },
          { id: "t4", text: "Two DNS providers for critical names", col: "do" },
          { id: "x1", text: "Using DNS round robin as a load balancer", col: "dont" },
          { id: "x2", text: "Expecting DNS failover in seconds", col: "dont" },
          { id: "x3", text: "Turning off old servers right after a switch", col: "dont" },
          { id: "x4", text: "Forgetting DNS in the URL walkthrough", col: "dont" },
        ],
      },
      metrics: KNOWN,
      note: { type: "next", title: "Up next", text: "TCP vs UDP: what carries the bytes once you have the address." },
      learned: 6,
    }),
  ],
};
