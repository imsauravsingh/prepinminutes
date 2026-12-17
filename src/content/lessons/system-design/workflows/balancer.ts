import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { StageBox, StageFact, StageWaitSpec } from "@/components/workflow/stageRules";
import { down, fact, idle, ok, plain, wait } from "./stageKit";

/* Load balancer. One job in every scene: 3 Order servers (A, B, C) and 6 requests; requests 1 and 4 are heavy (slow). All numbers illustrative. */
export const balancerCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "Six orders, three servers, two ways to choose",
  lanes: [
    { name: "Round robin", what: "Take turns, A then B then C" },
    { name: "Least connections", what: "Pick the server with the fewest open jobs" },
  ],
  steps: [
    {
      name: "Orders arrive",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Turns", text: "1 → A, 2 → B, 3 → C, 4 → A, 5 → B, 6 → C. No counting." }],
          say: "Fair on paper: 2 orders each.",
        },
        {
          lines: [],
          facts: [{ head: "Counts open jobs", text: "For each order it looks: who has the fewest jobs open right now?" }],
          say: "It needs to track every server.",
        },
      ],
    },
    {
      name: "Orders 1 and 4 are heavy",
      differs: "They split here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "A gets both heavy ones", text: "Orders 1 and 4 both land on A. They take a long time.", tone: "bad" }],
          say: "The turn order cannot see that.",
        },
        {
          lines: [],
          facts: [{ head: "A is busy, so order 4 goes to B", text: "A still holds heavy order 1. B has the fewest, so B gets order 4.", tone: "ok" }],
          say: "It sees who is busy.",
        },
      ],
    },
    {
      name: "The load now",
      lanes: [
        {
          lines: [],
          facts: [{ head: "A is swamped", text: "A: 2 heavy jobs. B and C finished theirs and sit idle.", tone: "bad" }],
          say: "Users on A wait. Others are idle.",
        },
        {
          lines: [],
          facts: [{ head: "Even", text: "Each server has a similar amount of work open.", tone: "ok" }],
          say: "Waits are about the same for all.",
        },
      ],
    },
    {
      name: "Result and cost",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Simple and fast", text: "No state. Good when every request costs the same." }],
          say: "Cost: uneven when requests differ.",
        },
        {
          lines: [],
          facts: [{ head: "Smarter", text: "Good when requests differ a lot, or connections are long." }],
          say: "Cost: it must count open jobs for every server.",
        },
      ],
    },
  ],
  sections: [
    { title: "Round robin", lines: ["Servers take turns in order.", "Food app: order 1 → A, 2 → B, 3 → C, then A again."] },
    {
      title: "Least connections",
      lines: ["Send the next request to the server with the fewest open ones.", "Food app: a heavy order keeps A busy, so new ones go to B or C."],
    },
    {
      title: "How they differ",
      lines: ["Round robin is blind to load.", "Least connections sees load, but has to keep a count."],
    },
  ],
};

const three = (a: StageBox, b: StageBox, c: StageBox) => [a, b, c];
const idleFast = (n: string, note: string, fill: number) => ok(n, note, { fill });
const facts3 = (a: string, b: string, c: string): StageFact[] => [fact("Open jobs", a), fact(b.split("|")[0], b.split("|")[1]), fact("Users see", c)];

export const spreadScene: StageWaitSpec = {
  kind: "stage-wait",
  heading: "Spread the traffic",
  choices: [
    {
      id: "algo",
      label: "The balancer picks by",
      options: [
        ["rr", "Round robin"],
        ["lc", "Least connections"],
      ],
      start: "rr",
    },
  ],
  key: ["algo"],
  cases: {
    rr: {
      stages: [
        {
          title: "Three servers wait",
          text: "A load balancer stands in front of Server A, B and C. All are idle.",
          cols: [[plain("Users", "Orders come")], [ok("Load balancer", "Round robin")], three(idleFast("Server A", "0% busy", 0), idleFast("Server B", "0% busy", 0), idleFast("Server C", "0% busy", 0))],
          facts: facts3("A 0 · B 0 · C 0", "Rule|Take turns", "Fast"),
        },
        {
          title: "Order 1 is heavy",
          text: "Order 1 goes to A by turn. It is heavy and takes long. Orders 2 and 3 go to B and C and finish quickly.",
          cols: [[plain("Users", "Orders 1, 2, 3")], [ok("Load balancer", "1→A 2→B 3→C")], three(wait("Server A", "Heavy order 1", { fill: 60, hot: true }), idleFast("Server B", "Done fast", 10), idleFast("Server C", "Done fast", 10))],
          facts: facts3("A 1 (heavy) · B 0 · C 0", "Next in turn|A again", "Fast so far"),
        },
        {
          title: "Order 4 goes to A",
          text: "It is A's turn again, so heavy order 4 goes to A. The balancer did not look at how busy A is.",
          cols: [[plain("Users", "Order 4")], [ok("Load balancer", "4→A, it is A's turn")], three(down("Server A", "2 heavy orders", { fill: 100, hot: true }), idleFast("Server B", "Idle", 0), idleFast("Server C", "Idle", 0))],
          facts: [fact("Open jobs", "A 2 (heavy) · B 0 · C 0", true), fact("Idle servers", "2", true), fact("Users on A see", "Slow", true)],
        },
      ],
      out: {
        title: "Round robin is blind to load",
        why: ["Each server got the same number of requests, but not the same amount of work.", "It is great when every request costs about the same."],
        cost: "Nothing to track, so it is very fast and simple, but it can overload one server",
      },
    },
    lc: {
      stages: [
        {
          title: "Three servers wait",
          text: "A load balancer stands in front of Server A, B and C. All are idle.",
          cols: [[plain("Users", "Orders come")], [ok("Load balancer", "Least connections")], three(idleFast("Server A", "0% busy", 0), idleFast("Server B", "0% busy", 0), idleFast("Server C", "0% busy", 0))],
          facts: facts3("A 0 · B 0 · C 0", "Rule|Fewest open jobs", "Fast"),
        },
        {
          title: "Order 1 is heavy",
          text: "Order 1 goes to A. It is heavy and stays open. Orders 2 and 3 go to B and C and finish quickly.",
          cols: [[plain("Users", "Orders 1, 2, 3")], [ok("Load balancer", "Counts open jobs")], three(wait("Server A", "Heavy order 1 open", { fill: 60, hot: true }), idleFast("Server B", "Done fast", 10), idleFast("Server C", "Done fast", 10))],
          facts: facts3("A 1 (heavy) · B 0 · C 0", "Fewest open|B or C", "Fast so far"),
        },
        {
          title: "Order 4 goes to B",
          text: "The balancer sees A still has a job open. B has none, so order 4 goes to B. The heavy work is shared.",
          cols: [[plain("Users", "Order 4")], [ok("Load balancer", "4→B: A is busy")], three(wait("Server A", "1 heavy order", { fill: 60, hot: true }), wait("Server B", "Heavy order 4", { fill: 60, hot: true }), idleFast("Server C", "Free", 0))],
          facts: facts3("A 1 · B 1 · C 0", "Idle servers|1", "Fast"),
        },
      ],
      out: {
        title: "Least connections follows the real load",
        why: ["A server that is busy gets fewer new requests.", "It helps most when requests differ a lot, or connections stay open long."],
        cost: "The balancer must count open connections for every server, which is a little more work",
      },
    },
  },
  tools: [
    "Nginx: round robin by default, least_conn as an option. HAProxy: roundrobin and leastconn.",
    "IP hash sends the same user to the same server, which helps when the app is stateful.",
    "Weighted versions give a bigger server a bigger share.",
  ],
};

const apps = (three3: StageBox, note: string, working: string) => [
  ok("App 1", working, { fill: 40 }),
  ok("App 2", working, { fill: 40 }),
  three3,
];
const dead = down("App 3", "Crashed");
const live = (note: string) => ok("App 3", note, { fill: 40 });

export const healthScene: StageWaitSpec = {
  kind: "stage-wait",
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
  key: ["hc"],
  cases: {
    off: {
      stages: [
        {
          title: "All three work",
          text: "The balancer shares orders across App 1, 2 and 3. All is well.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "Sends 1 in 3 to each")], apps(live("Working"), "", "Working")],
          facts: [fact("Servers up", "3 of 3"), fact("Failed orders", "0"), fact("Users see", "It works")],
        },
        {
          title: "App 3 crashes",
          text: "App 3 stops answering. The balancer has no way to know. It keeps sending it 1 order in every 3.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "Still sends 1 in 3 to App 3")], apps(dead, "", "Working")],
          facts: [fact("Servers up", "2 of 3", true), fact("Failed orders", "1 in 3", true), fact("Users see", "Random errors", true)],
        },
        {
          title: "Nobody notices",
          text: "The balancer keeps sending traffic to the dead server. Users keep getting errors until a person finds the problem.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "Still sends 1 in 3 to App 3")], apps(dead, "", "Working")],
          facts: [fact("Failed orders", "1 in 3, with no end", true), fact("Who knows", "Only the users", true), fact("Users see", "Errors", true)],
        },
      ],
      out: {
        title: "Without health checks, a dead server keeps its share",
        why: ["A balancer only spreads traffic. It does not know who is alive.", "One crashed server turns into errors for a third of your users."],
        cost: "Nothing extra to run, but every failure hurts users until a person fixes it",
      },
    },
    on: {
      stages: [
        {
          title: "All three work",
          text: "The balancer shares orders across App 1, 2 and 3. It also asks each one “are you alive?” every few seconds.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "Checks health every 5 s")], apps(live("Healthy"), "", "Healthy")],
          facts: [fact("Servers up", "3 of 3"), fact("Failed orders", "0"), fact("Users see", "It works")],
        },
        {
          title: "App 3 crashes",
          text: "App 3 stops answering. For a moment, until the next check, a few orders still go to it and fail.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "Next health check soon")], apps(dead, "", "Healthy")],
          facts: [fact("Servers up", "2 of 3", true), fact("Failed orders", "A few, for seconds"), fact("Users see", "A short blip")],
        },
        {
          title: "App 3 is taken out",
          text: "The health check gets no answer, twice in a row. The balancer takes App 3 out of the list. All orders go to App 1 and App 2.",
          cols: [
            [plain("Users", "Orders")],
            [ok("Load balancer", "App 3 removed")],
            [ok("App 1", "Takes half", { fill: 60 }), ok("App 2", "Takes half", { fill: 60 }), idle("App 3", "Out of the list")],
          ],
          facts: [fact("Servers in the list", "2"), fact("Failed orders", "0"), fact("Users see", "It works")],
        },
        {
          title: "App 3 comes back",
          text: "App 3 is restarted. It passes the health check again, so the balancer adds it back with no person needed.",
          cols: [[plain("Users", "Orders")], [ok("Load balancer", "App 3 added back")], apps(live("Healthy again"), "", "Healthy")],
          facts: [fact("Servers in the list", "3"), fact("People needed", "None"), fact("Users see", "It works")],
        },
      ],
      out: {
        title: "Health checks make failure small and automatic",
        why: ["The balancer finds the dead server by itself and stops sending to it.", "A restarted server is added back when it passes the check."],
        cost: "A few seconds of errors before the check notices, and a health endpoint to build. A bad check can also remove healthy servers",
      },
    },
  },
  tools: [
    "A health endpoint such as /health that answers 200 when the app can do its work.",
    "AWS ELB target groups, Nginx and HAProxy all support health checks.",
    "Check often enough to be fast, but not so often that you load the server.",
  ],
};
