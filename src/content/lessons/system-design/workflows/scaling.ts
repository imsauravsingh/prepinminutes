import type { ScaleWaitSpec } from "@/components/workflow/scaleRules";

/*
 * Scale up vs scale out on one shop server. The same traffic goes through the same moments in both lanes: normal day, traffic
 * grows, the limit, one server breaks. Same ratios as the Try It steps: small 100 orders/min at 1x, large 400 at 6x.
 * Scale out keeps one spare server. All numbers are illustrative.
 */
export const scalingCompareScene: ScaleWaitSpec = {
  kind: "scale-wait",
  topic: "both",
  heading: "Vertical vs horizontal scaling, on one food-order website",
  choices: [],
  say: {
    start: {
      title: "A normal day: both are the same",
      text: "80 orders a minute reach one small server. It has room for 100. Vertical or horizontal, nothing is needed yet.",
    },
    busy: {
      title: "A busy day: too many orders",
      text: "500 orders a minute come, but one small server takes only 100. Both sides are stuck. Vertical scaling will swap in a bigger server. Horizontal scaling will add more servers.",
    },
    limit: {
      title: "The limit: here they split",
      text: "Vertical: the large server takes 400, and there is no bigger one to buy, so 100 orders a minute are lost. Horizontal: 6 small servers (5 needed + 1 spare) take all 500, and you can keep adding more.",
    },
    break: {
      title: "A server breaks",
      text: "Vertical: it was the only server, so the whole site is down. Horizontal: the load balancer skips the broken one and the other 5 carry on.",
    },
  },
  out: {
    both: {
      title: "How they differ",
      why: [
        "Limit: vertical has a biggest size. Horizontal has none, you add servers.",
        "Break: vertical goes fully down. Horizontal loses one server out of six.",
        "Effort: vertical changes nothing in the design. Horizontal needs a load balancer and servers that keep no user data.",
      ],
      cost: "Both cost about 6x here. Horizontal also keeps a spare server and a balancer to run",
    },
  },
  tools: [
    "Vertical scaling (scale up): make one server bigger. Good while small, and for databases.",
    "Horizontal scaling (scale out): add more servers behind a load balancer. Good for high traffic and for staying up.",
  ],
};

const peak = {
  id: "peak",
  label: "Peak traffic",
  options: [
    ["300", "300 orders/min"],
    ["500", "500 orders/min"],
  ] as [string, string][],
  start: "500",
};
const crash = {
  id: "crash",
  label: "A server breaks",
  options: [
    ["no", "No"],
    ["yes", "Yes"],
  ] as [string, string][],
  start: "yes",
};

export const scaleUpScene: ScaleWaitSpec = {
  kind: "scale-wait",
  topic: "up",
  heading: "Vertical scaling (scale up): one bigger server",
  choices: [peak, crash],
  say: {
    start: { title: "A normal day", text: "80 orders a minute reach one small server. It has room for 100. All is well." },
    grow: {
      title: "Traffic grows",
      text: "Now the traffic is far above 100. The server is full: users wait, and many get errors. The fix with vertical scaling is a bigger server.",
    },
    bigger: {
      title: "Swap in a large server",
      text: "A large server has room for 400 orders a minute and costs 6x. That is 4x the room for 6x the price. If the peak is above 400, there is no bigger server to buy.",
    },
    crash: {
      title: "The server breaks",
      text: "There is only one server, so nothing can take over. The whole site is down until it is fixed. It is a single point of failure.",
    },
  },
  out: {
    "up-ok": {
      title: "It worked, this time",
      why: ["Bigger server, same code. The simplest first move.", "But it is still one server, and it will run out again as traffic grows."],
      cost: "Price per request rises, and resizing means a restart",
    },
    "up-limit": {
      title: "The ceiling",
      why: ["The large server is the biggest there is. The rest of the traffic gets errors.", "To go further you must scale out (horizontal scaling)."],
      cost: "6x the price and still not enough",
    },
    "up-crash": {
      title: "One box, one failure",
      why: ["Scale up makes the one server stronger, not safer.", "A crash takes down the whole service. Add a second server to fix that."],
      cost: "Simple and fast to do, but a ceiling and a single point of failure",
    },
  },
  tools: [
    "Databases are usually scaled up first: one big primary.",
    "Cloud: change the instance type to a larger size. This restarts the server.",
  ],
};

export const scaleOutScene: ScaleWaitSpec = {
  kind: "scale-wait",
  topic: "out",
  heading: "Horizontal scaling (scale out): more servers",
  choices: [peak, crash],
  say: {
    start: { title: "A normal day", text: "80 orders a minute reach one small server. It has room for 100. All is well." },
    grow: {
      title: "Add servers",
      text: "A load balancer spreads the traffic evenly over small servers. We add enough for the peak, plus one spare. Users see no errors.",
    },
    crash: {
      title: "One server breaks",
      text: "The load balancer sees it does not answer and stops sending it orders. The others take a little more each. Users notice nothing.",
    },
  },
  out: {
    "out-ok": {
      title: "Room to grow",
      why: ["Need more? Add one more server. There is no top size.", "The spare server is what makes a break safe."],
      cost: "A load balancer, and servers that keep no user data",
    },
    "out-crash": {
      title: "One failure, no outage",
      why: ["Losing one server costs a little room, not the site.", "This is why the plan has a spare: N+1."],
      cost: "One spare server to pay for, and more to deploy and watch",
    },
  },
  tools: [
    "Load balancers: AWS ELB, NGINX, HAProxy, Cloudflare.",
    "Auto scaling groups add and remove servers for you.",
    "Servers must be stateless: keep sessions in Redis or the database, not in one server's memory.",
  ],
};
