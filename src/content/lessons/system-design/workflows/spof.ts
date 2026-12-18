import type { SpofWaitSpec } from "@/components/workflow/spofRules";

/*
 * Single point of failure and redundancy. "Watch" follows one request path: one box has one copy and fails, a copy is added, the
 * copy saves the day, and the next box with one copy is found. "Redundancy" shows the two ways to hold a spare (active-active and
 * active-passive) and why a standby must be tested. All numbers are illustrative.
 */
export const spofPathScene: SpofWaitSpec = {
  kind: "spof-wait",
  topic: "path",
  heading: "One request path",
  choices: [],
  say: {
    normal: {
      title: "All is well",
      text: "A user's request goes through the load balancer to the App, and the App reads the Database. Each box here has one copy.",
    },
    fail: {
      title: "The App crashes",
      text: "There is only one App, so the load balancer has nowhere to send the request. The Database is fine, but nobody can reach it. Every user gets an error. The App is a single point of failure (SPOF).",
    },
    add: {
      title: "Add a second App",
      text: "Now there are two copies of the App. The load balancer sends requests to both. This is redundancy: a spare that is already running.",
    },
    again: {
      title: "The first App crashes again",
      text: "The load balancer sees that App 1 does not answer and sends everything to App 2. Users notice nothing. The App is no longer a SPOF.",
    },
    next: {
      title: "But the balancer is still one",
      text: "Now the load balancer crashes. Both Apps are fine, but no request can reach them. We moved the SPOF, we did not remove it. So ask again: which box still has only one copy?",
    },
  },
  out: {
    path: {
      title: "A SPOF is a box with one copy",
      why: [
        "If it fails, the whole path fails, even when every other box is healthy.",
        "Redundancy means a spare that works at the same time. Then one failure does not reach the user.",
        "After each fix, look again. The weak spot moves to the next box with one copy.",
      ],
      cost: "Each spare is one more machine to pay for and run, and the balancer and the database need spares too",
    },
  },
  tools: [
    "Interview move: draw the path, then at every box ask “is there only one of this?”",
    "A managed load balancer (AWS ELB, Cloudflare) is already built from many machines, so you do not run it as one.",
    "Databases use a primary and a replica. The replica takes over if the primary fails.",
  ],
};

export const spofModesScene: SpofWaitSpec = {
  kind: "spof-wait",
  topic: "modes",
  heading: "Two ways to keep a spare",
  choices: [
    {
      id: "mode",
      label: "The spare is",
      options: [
        ["aa", "Active-active"],
        ["ap", "Active-passive"],
      ],
      start: "ap",
    },
    {
      id: "tested",
      label: "The standby was",
      options: [
        ["yes", "Tested"],
        ["no", "Never tested"],
      ],
      start: "no",
      off: { id: "mode", is: "aa" },
    },
  ],
  say: {
    normal: {
      title: "Both apps are up",
      text: "Two copies of the App are paid for. How they share the work depends on the design.",
    },
    fail: { title: "App A crashes", text: "App A stops answering. The load balancer does not know yet." },
    shift: {
      title: "B takes everything",
      text: "App B was already working, so the balancer moves A's share to it at once. Users notice almost nothing. But B now carries 100%, so it needs spare room.",
    },
    detect: {
      title: "A health check finds it",
      text: "Every few seconds the balancer asks “are you alive?”. A does not answer, so the standby B is told to start and take over. Until then users see errors.",
    },
    switch: {
      title: "Standby B takes over",
      text: "B was tested before, so it starts and takes 100%. Users have a short gap, about 30 seconds here (illustrative).",
    },
    stuck: {
      title: "The standby does not start",
      text: "Nobody ever tried this standby. It runs an old setup and fails to start. The spare was there, but it did not work, so the outage goes on until a person fixes it.",
    },
  },
  out: {
    aa: {
      title: "Active-active: fast switch, needs spare room",
      why: [
        "Both copies work all the time, so there is no switch to wait for.",
        "Keep each copy under about 50% busy, or the survivor is overloaded when the other fails.",
      ],
      cost: "Both servers must be sized for the whole load. More moving parts, such as shared state and balancing",
    },
    "ap-yes": {
      title: "Active-passive: a short gap, then fine",
      why: [
        "One copy works. The other waits and is started only when needed.",
        "Simple to run, and the standby can sit in another zone.",
      ],
      cost: "A server that does nothing most of the time, and a pause while it starts",
    },
    "ap-no": {
      title: "An untested standby is only a hope",
      why: [
        "Failover runs rarely, so its bugs hide until the day you need it.",
        "Test it on purpose: stop the main copy in a quiet hour and see if the standby takes over.",
      ],
      cost: "Paying for a spare you cannot trust. Testing takes time, but is much cheaper than a long outage",
    },
  },
  tools: [
    "Active-active: many app servers behind a load balancer. Lose one, the rest share its work.",
    "Active-passive: a database primary with a standby that is promoted when the primary fails.",
    "Chaos testing (for example Chaos Monkey) kills copies on purpose to prove failover works.",
  ],
};
