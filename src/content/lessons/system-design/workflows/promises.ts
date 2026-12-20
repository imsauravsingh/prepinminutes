import type { RaceWaitSpec } from "@/components/workflow/mapTypes";
import type { PromiseWaitSpec } from "@/components/workflow/promiseRules";

/*
 * Availability, reliability and durability on one food order. The Compare view puts the three promises in three lanes with the
 * same four moments in the same columns. Each promise then has its own live scene. All numbers are illustrative.
 */
export const promiseCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  manual: true,
  title: "One food order. Three different ways it can fail.",
  lanes: [
    { name: "Availability", what: "Is it up now?" },
    { name: "Reliability", what: "Is the work right?" },
    { name: "Durability", what: "Is the data still there?" },
  ],
  steps: [
    {
      name: "Send the order",
      bubble: { title: "What each one promises", parts: [{ label: "Availability", text: "Order Service must answer." }, { label: "Reliability", text: "Payment Service must charge once." }, { label: "Durability", text: "The database must keep it." }] },
      lanes: [
        {
          lines: [],
          facts: [{ head: "Order Service", text: "Your app sends the order to Order Service." }],
          say: "Order Service must answer.",
        },
        {
          lines: [],
          facts: [{ head: "Payment Service", text: "Order Service asks Payment Service to charge ₹300." }],
          say: "Payment Service must charge once.",
        },
        {
          lines: [],
          facts: [{ head: "Orders Database", text: "Order Service saves the order in Orders Database." }],
          say: "The database must keep it.",
        },
      ],
    },
    {
      name: "Something breaks",
      bubble: { title: "When something breaks", parts: [{ label: "Availability", text: "The work cannot even start." }, { label: "Reliability", text: "It is up. The work is wrong." }, { label: "Durability", text: "It is up. The data is gone." }] },
      differs: "The break is here",
      lanes: [
        {
          lines: [],
          facts: [{ head: "Order Service is down", text: "No server answers.", tone: "bad" }],
          say: "The work cannot even start.",
        },
        {
          lines: [],
          facts: [{ head: "Charged twice", text: "Payment Service ran, but a retry charged the card again.", tone: "bad" }],
          say: "It is up. The work is wrong.",
        },
        {
          lines: [],
          facts: [{ head: "The disk dies", text: "The only copy of the order history was on it.", tone: "bad" }],
          say: "It is up. The data is gone.",
        },
      ],
    },
    {
      name: "What the customer sees",
      bubble: { title: "Who notices, and when", parts: [{ label: "Availability", text: "You can see it at once." }, { label: "Reliability", text: "It can hide for days." }, { label: "Durability", text: "You only notice when you look." }] },
      lanes: [
        {
          lines: [],
          facts: [{ head: "The app will not open", text: "An error screen. The data is fine.", tone: "bad" }],
          say: "You can see it at once.",
        },
        {
          lines: [],
          facts: [{ head: "The app looks fine", text: "Order placed. The card shows ₹600, not ₹300.", tone: "bad" }],
          say: "It can hide for days.",
        },
        {
          lines: [],
          facts: [{ head: "The app works", text: "But the order history is empty.", tone: "bad" }],
          say: "You only notice when you look.",
        },
      ],
    },
    {
      name: "What comes back, what it costs",
      bubble: { title: "What fixes it, and the price", parts: [{ label: "Availability", text: "Pay for spare servers." }, { label: "Reliability", text: "Pay in careful code." }, { label: "Durability", text: "Pay in extra copies." }] },
      lanes: [
        {
          lines: [],
          facts: [
            { head: "Comes back", text: "When a server answers again.", tone: "ok" },
            { head: "Costs", text: "Extra servers. More nines of uptime." },
          ],
          say: "Pay for spare servers.",
        },
        {
          lines: [],
          facts: [
            { head: "Comes back", text: "After a refund of ₹300.", tone: "ok" },
            { head: "Costs", text: "Retries and an idempotency key." },
          ],
          say: "Pay in careful code.",
        },
        {
          lines: [],
          facts: [
            { head: "Comes back", text: "Not at all, unless another copy exists.", tone: "bad" },
            { head: "Costs", text: "Copies in other zones. A copy is not a backup." },
          ],
          say: "Pay in extra copies.",
        },
      ],
    },
  ],
  sections: [
    {
      title: "Availability",
      lines: [
        "Can people use it right now? It is counted in nines of uptime.",
        "Food order: Order Service is down, so the order cannot be placed.",
      ],
    },
    {
      title: "Reliability",
      lines: [
        "Does it do the work right, every time?",
        "Food order: Payment Service is up, but it charges the card twice.",
      ],
    },
    {
      title: "Durability",
      lines: [
        "Is the stored data still there later?",
        "Food order: the Orders Database disk dies and the order history is lost.",
      ],
    },
    {
      title: "How they differ",
      lines: [
        "Availability: you see it fail at once.",
        "Reliability: it looks fine, but it is wrong.",
        "Durability: you see it only when you look for the data.",
        "A system can pass two and fail one.",
      ],
    },
  ],
};

export const availabilityScene: PromiseWaitSpec = {
  kind: "promise-wait",
  topic: "availability",
  heading: "Availability",
  choices: [
    {
      id: "servers",
      label: "Order Service runs on",
      options: [
        ["one", "One server"],
        ["standby", "A server + a standby"],
      ],
      start: "one",
    },
    {
      id: "nines",
      label: "Target",
      options: [
        ["99", "99%"],
        ["99.9", "99.9%"],
        ["99.99", "99.99%"],
        ["99.999", "99.999%"],
      ],
      start: "99.99",
    },
  ],
  say: {
    up: { title: "Door is open", text: "Order Service is up. Customers can place orders. The downtime clock is at zero." },
    kill: { title: "Kill the server", text: "Order Service stops. The door shuts. The downtime clock starts." },
    wait: {
      title: "Down until fixed",
      text: "With one server, a person must notice, log in and restart it. Here that takes 30 minutes (illustrative).",
    },
    back: { title: "Back, but late", text: "Order Service is up again. The clock stopped at 30 minutes." },
    notice: {
      title: "Health check sees it",
      text: "A health check asks Order Service every few seconds. It gets no answer, so the standby is told to take over.",
    },
    switch: { title: "Standby takes over", text: "The standby answers the orders. The door opens again after about 30 seconds (illustrative)." },
  },
  out: {
    one: {
      title: "One server: the door stays shut",
      sees: "The order screen will not open",
      cost: "Cheap, but one failure is a long outage",
      why: ["Every minute shut counts against your nines.", "Compare the minutes with the yearly allowance in the strip."],
    },
    standby: {
      title: "A standby keeps the door open",
      sees: "A short pause, then it works",
      cost: "A second server, a health check and automatic failover",
      why: [
        "You pay for a server that mostly waits.",
        "Each extra nine is about 10 times less downtime. It usually costs much more than 10 times as much.",
      ],
    },
  },
  tools: [
    "Load balancers run health checks and stop sending traffic to a dead server.",
    "Kubernetes restarts failed containers and moves them to healthy machines.",
    "Cloud databases can keep a standby in another zone and fail over by themselves.",
  ],
};

export const reliabilityScene: PromiseWaitSpec = {
  kind: "promise-wait",
  topic: "reliability",
  heading: "Reliability",
  choices: [
    {
      id: "net",
      label: "The network",
      options: [
        ["normal", "Works"],
        ["lost", "Reply is lost"],
      ],
      start: "lost",
    },
    {
      id: "key",
      label: "Retry",
      options: [
        ["none", "No idempotency key"],
        ["key", "With idempotency key"],
      ],
      start: "none",
      off: { id: "net", is: "normal" },
    },
  ],
  say: {
    tap: { title: "Tap Pay", text: "Order Service asks Payment Service to charge ₹300. The receipt is still empty." },
    charge: { title: "Charged once", text: "Payment Service charges the card ₹300. The receipt shows one charge." },
    answer: { title: "Paid, and told", text: "The answer “paid” comes back. One try, one charge." },
    lost: {
      title: "The reply is lost",
      text: "Payment Service did charge the card. The network dropped the answer. Order Service does not know if it worked.",
    },
    retry: { title: "Order Service retries", text: "Trying again after a lost answer is sensible. It sends the same charge again." },
    twice: {
      title: "Charged twice",
      text: "Without a key, Payment Service cannot tell this is a repeat. It charges the card again.",
    },
    ignored: {
      title: "Second charge ignored",
      text: "The retry carries the same idempotency key. Payment Service remembers it and sends back the first result.",
    },
  },
  out: {
    normal: {
      title: "All went well this time",
      sees: "Order placed, charged ₹300",
      cost: "Nothing now, but networks do fail",
      why: ["Nothing broke here. Choose “Reply is lost” to see the real problem."],
    },
    twice: {
      title: "Up and fast, but wrong",
      sees: "Order placed, charged ₹600",
      cost: "Retries with an idempotency key",
      why: [
        "Every part was up. The work was still wrong. That is a reliability failure.",
        "A refund fixes one customer. A key stops it for everyone.",
      ],
    },
    once: {
      title: "Safe to retry",
      sees: "Order placed, charged ₹300",
      cost: "A stored key for each charge and a little more code",
      why: ["A key is one unique id for one intent. Same key, same result.", "A retry is only safe when the work can be repeated safely."],
    },
  },
  tools: [
    "Payment APIs such as Stripe accept an Idempotency-Key header on a charge.",
    "Message queues deliver at least once, so consumers must be able to handle a repeat.",
    "Retries wait a little longer each time, so they do not flood a struggling service.",
  ],
};

export const durabilityScene: PromiseWaitSpec = {
  kind: "promise-wait",
  topic: "durability",
  heading: "Durability",
  choices: [
    {
      id: "copies",
      label: "Copies of the order history",
      options: [
        ["1", "1 copy"],
        ["3", "3 copies, 3 zones"],
      ],
      start: "1",
    },
    {
      id: "fail",
      label: "What fails",
      options: [
        ["disk", "One disk"],
        ["zone", "A whole zone"],
        ["delete", "A wrong delete"],
      ],
      start: "disk",
    },
  ],
  say: {
    saved1: { title: "One copy saved", text: "The order history is saved on one disk in Zone A. That is the only copy." },
    saved3: { title: "Three copies saved", text: "Each write is saved in three zones. Zones have separate power and network." },
    "break-disk": { title: "A disk dies", text: "The disk in Zone A fails. The copy on it is gone." },
    "break-zone": { title: "A zone fails", text: "Zone A loses power. Every copy in it is out." },
    "break-delete": {
      title: "A wrong delete",
      text: "Someone runs a bad delete. The system copies it to every copy, as it is built to do.",
    },
    "read-1-disk": { title: "Read the history", text: "There is no other copy. The order history is gone for good." },
    "read-1-zone": { title: "Read the history", text: "There is no other copy. The order history is gone until the zone is back, and the disk may be lost." },
    "read-1-delete": { title: "Read the history", text: "The only copy was deleted. Only a separate backup could bring it back." },
    "read-3-disk": { title: "Read the history", text: "Zone B still has a copy and answers. Nothing is lost." },
    "read-3-zone": { title: "Read the history", text: "Zone B still has a copy and answers. Nothing is lost." },
    "read-3-delete": {
      title: "Read the history",
      text: "All three copies were deleted. Replication is not a backup. Only a separate backup or versioning could bring it back.",
    },
    rebuild: {
      title: "Rebuild the copy",
      text: "The service copies the data from Zone B onto new hardware. Back to three copies before a second failure.",
    },
  },
  out: {
    "1-disk": { title: "One copy: lost", sees: "", cost: "Cheapest: one copy, no safety", why: ["The service can run perfectly. The data is still gone."] },
    "1-zone": { title: "One copy: lost", sees: "", cost: "Cheapest: one copy, no safety", why: ["A whole zone is a bigger failure than a disk. One copy cannot survive either."] },
    "1-delete": {
      title: "One copy: deleted",
      sees: "",
      cost: "A separate backup, kept apart from the data",
      why: ["With one copy, a wrong delete has no way back."],
    },
    "3-disk": {
      title: "Three copies: safe",
      sees: "",
      cost: "3 times the storage, and 3 writes for each save",
      why: ["Spread copies across zones so one failure hits one copy."],
    },
    "3-zone": {
      title: "Three copies: safe",
      sees: "",
      cost: "3 times the storage, and 3 writes for each save",
      why: ["Zones have separate power and networks. That is why the copies sit in different zones."],
    },
    "3-delete": {
      title: "Three copies: still deleted",
      sees: "",
      cost: "A separate backup or versioning, kept apart",
      why: ["Copies protect against hardware loss, not against a mistake. Replication is not a backup."],
    },
  },
  tools: [
    "Amazon S3 stores each object in several places and quotes 11 nines of durability.",
    "Database replicas in other zones keep copies of the same data.",
    "Backups and versioning, such as S3 versioning or point-in-time recovery, protect against a bad delete.",
  ],
};
