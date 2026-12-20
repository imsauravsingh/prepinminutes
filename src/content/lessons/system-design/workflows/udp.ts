import { at, detailed, makeMap, trip, type Step } from "@/components/workflow/makeMap";
import type { MapTrip } from "@/components/workflow/mapTypes";

/*
 * UDP at four levels: calling the delivery partner from a food delivery app. Three words go out, the middle one is lost and
 * is never sent again, the partner hears a short gap and the call goes on. All timings are illustrative.
 */
const send = (start: number, label: string, say: string[], land: Step[3]): MapTrip =>
  trip(start, label, label, [
    ["app", 0.1],
    ["udp.0", 0.4, undefined, { travel: 0.5 }],
    ["udp.1", 0.5, say, { travel: 0.3, mark: "ok" }],
    ["net", 0.15, undefined, { travel: 0.6 }],
    ["server", 0.3, undefined, { travel: 0.6 }],
    ["partner", 0.6, undefined, { travel: 0.6, ...land }],
  ]);

const heard = (cells: Record<string, string>): Step[3] => ({ add: { partner: { count: 1 } }, set: { heard: cells } });

const trips: MapTrip[] = [
  send(0.4, "Come", ["n: No hello first. “Come” just goes.", "f: UDP sends “Come” at once."], heard({ 0: "Come" })),
  trip(4.2, "to the", "to the", [
    ["app", 0.1],
    ["udp.0", 0.4, undefined, { travel: 0.5 }],
    ["udp.1", 0.5, "n: “to the” goes. No copy is kept.", { travel: 0.3 }],
    [
      "net",
      1.2,
      "!: “to the” is lost. Nobody sends it again.",
      {
        travel: 0.6,
        tone: "bad",
        label: "lost",
        mark: "bad",
        add: { lost: { count: 1 } },
        set: { net: { status: "down" } },
      },
    ],
  ]),
  send(8.4, "blue gate", ["n: “blue gate” goes right on time.", "f!: The partner hears a short gap, then “blue gate”."], {
    ...heard({ 1: "(gap)", 2: "blue gate" }),
  }),
];

const map = makeMap({
  title: "UDP, calling your delivery partner",
  manual: true,
  begin: "You call the delivery partner from the app and say: “Come to the blue gate”.",
  follow: "udp",
  nodes: {
    app: { title: "Your Phone", icon: "phone", show: [2, 3] },
    udp: {
      title: "UDP (on your phone)",
      short: "UDP",
      icon: "route",
      w: 300,
      show: [0, 3],
      body: {
        type: "stages",
        reply: "no OK comes back",
        items: [
          { name: "Add port", note: "which app" },
          { name: "Send", note: "right now" },
        ],
      },
    },
    port: { title: "Port", icon: "page", body: { type: "fact", text: "call app" }, show: [1, 1] },
    hello: { title: "Hello first", icon: "key", body: { type: "fact", text: "not needed" }, show: [1, 1] },
    gone: { title: "If lost", icon: "timer", body: { type: "fact", text: "no resend" }, show: [1, 1] },
    lost: { title: "Lost for good", icon: "chart", body: { type: "count", unit: "lost" }, show: [2, 3] },
    net: { title: "Internet", icon: "route", body: { type: "fact", text: "can lose data" }, show: [2, 3] },
    server: { title: "Call Server", icon: "service", body: { type: "fact", text: "passes it on" }, show: [2, 3] },
    partner: {
      title: "Delivery Partner’s Phone",
      short: "Partner’s Phone",
      icon: "phone",
      w: 250,
      body: { type: "count", unit: "heard" },
      show: [2, 3],
    },
    heard: {
      title: "Partner hears",
      icon: "person",
      w: 250,
      body: { type: "blocks", cols: 3, cells: ["", "", ""] },
      show: [2, 3],
    },
  },
  wide: ["app", "_|udp|port hello gone", "_|net|lost", "server|partner|heard"],
  tall: ["app / port hello", "udp", "gone / lost", "net", "server _*2", "partner heard*2"],
  gaps: [70, 40],
  links: ["app>udp@3-4", "udp>net", "net>server", "server>partner", "port~udp.0", "hello~udp.1", "gone~udp.1", "partner~heard"],
  trips,
  events: [at(13, "“to the” never came. The call just goes on.")],
  talks: [
    { t: 0, at: "udp" },
    { t: 1.6, at: "udp" },
    { t: 5.5, at: "udp" },
    { t: 6.6, at: "net" },
    { t: 9.7, at: "udp" },
    { t: 11.95, at: "partner" },
  ],
  levels: [
    {
      name: "One word",
      short: "Word",
      text: "UDP adds a port number and sends. Real calls send a tiny piece of sound about every 20 ms; we use words.",
      notes: ["With TCP here: a lost word is sent again, so the call would pause."],
      parts: [
        {
          at: "udp.0",
          name: "Add port",
          text: "Says which app should get the sound.",
          watch: "Like a door number on the phone.",
        },
        { at: "udp.1", name: "Send", text: "Sends the word at once.", watch: "It does not wait for any OK." },
      ],
    },
    {
      name: "Inside UDP",
      short: "UDP",
      adds: "Open it up",
      text: "There is very little inside. No hello, no copy, no resend. That is why it is quick.",
      notes: ["With TCP here: hello first, a copy kept, and a wait for OK."],
      parts: [
        { at: ["port", "udp.0"], name: "Port", text: "Picks the call app on the other side.", watch: "UDP adds only 8 bytes." },
        {
          at: ["hello", "udp.1"],
          name: "Hello first",
          text: "UDP has none. The first piece carries sound.",
          watch: "The call app sets up the call separately.",
        },
        {
          at: ["gone", "udp.1"],
          name: "If lost",
          text: "UDP does not notice and does not resend.",
          watch: "Old sound is not useful in a live call.",
        },
      ],
    },
    {
      name: "The call path",
      short: "Path",
      adds: "Add the services",
      text: "The sound goes over the internet to the Call Server, which passes it on to the partner’s phone, again with UDP.",
      notes: ["With TCP here: one lost word would hold back the words after it."],
      parts: [
        {
          at: "app",
          name: "Your Phone",
          text: "Turns your voice into small pieces.",
          watch: "It keeps sending at the same pace.",
        },
        {
          at: "net",
          name: "Internet",
          text: "Carries the pieces. It may drop or delay them.",
          watch: "It turns red when “to the” is lost.",
        },
        {
          at: "server",
          name: "Call Server",
          text: "Passes your voice to the partner.",
          watch: "It does not ask for lost pieces here.",
        },
        { at: "partner", name: "Partner’s Phone", text: "Plays each piece as it comes.", watch: "It sends no OK back." },
      ],
    },
    {
      name: "A lost word",
      short: "Loss",
      adds: "Break it",
      text: "The partner hears “Come … blue gate”. The gap is short and the call goes on.",
      notes: ["With TCP here: all three words arrive, but late."],
      parts: [
        { at: "lost", name: "Lost for good", text: "“to the” is never sent again.", watch: "UDP kept no copy." },
        {
          at: "heard",
          name: "Short gap",
          text: "The partner hears a gap where the word was.",
          watch: "You can say it again if needed.",
        },
        {
          at: "net",
          name: "Call goes on",
          text: "UDP alone does not stop or slow down on loss.",
          watch: "“blue gate” comes on time.",
        },
      ],
    },
  ],
});

export const udpWorkflow = detailed(map, "Calling the delivery partner: UDP", {
  "Add port": ["A wrong or closed port: the piece is dropped.", "Wireshark shows the port."],
  Send: ["A lost piece stays lost. A slow one comes late.", "sendto() on a socket."],
  Port: ["No app on that port: nothing is heard.", "A UDP socket."],
  "Hello first": ["The phone cannot tell if a piece arrived.", "WebRTC sets up the call first."],
  "If lost": ["A small gap in the sound.", "The call app may hide the gap."],
  "Your Phone": ["On weak signal, your voice breaks up.", "A WebRTC call."],
  Internet: ["Some networks block UDP; calls may then use TCP.", "ping and traceroute."],
  "Call Server": ["If it is slow, you both hear a delay.", "A TURN or media server."],
  "Partner’s Phone": ["Very late pieces are thrown away.", "A jitter buffer."],
  "Lost for good": ["More losses make the call hard to follow.", "Call quality stats show loss."],
  "Short gap": ["A long gap: the partner asks you to repeat.", "Opus can hide small gaps."],
  "Call goes on": ["Heavy loss: the app must lower sound quality itself.", "WebRTC does this."],
});
