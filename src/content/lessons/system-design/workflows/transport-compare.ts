import { at, makeMap } from "@/components/workflow/makeMap";
import type { MapBody, MapIcon } from "@/components/workflow/mapTypes";

/*
 * TCP and UDP in one picture: both send numbered packets through a router that loses packet 2. Both lanes play at the same
 * time. All timings are illustrative.
 */
const ENDS: [string, string] = ["Sender", "Receiver"];
const lane = (title: string, icon: MapIcon, body: MapBody) => ({ title, icon, body, show: [0, 3] as [number, number] });
const stack = (w: number, h: number) => ({ tcp: { x: 0, y: 0, w, h }, udp: { x: 0, y: h + 12, w, h } });

export const transportCompareWorkflow = makeMap({
  title: "TCP and UDP side by side",
  begin: "The same packets, sent two ways.",
  nodes: {
    tcp: lane("TCP: confirmed and in order", "shield", { type: "packets", ends: ENDS, router: "Internet router", ack: true }),
    udp: lane("UDP: sent once, no reply", "route", { type: "packets", ends: ENDS, router: "Internet router" }),
  },
  places: { wide: stack(640, 196), tall: stack(484, 350) },
  links: [],
  trips: [],
  events: [
    at(2.3, "Packet 2 is lost at a router, in both lanes."),
    at(4.2, "TCP: the receiver only confirms up to 1. UDP sends no reply."),
    at(6.3, "TCP sends packet 2 again. UDP never does."),
    at(8.4, "TCP gives the app 1, 2, 3. UDP gave it 1, 4, 3."),
    at(9.5, "TCP: nothing missing. UDP: no waiting, but a gap."),
  ],
  levels: [
    {
      name: "Side by side",
      short: "Both",
      text: "Both lanes play together.",
      parts: [],
      sections: [
        {
          title: "TCP",
          lines: ["Connects first, numbers the data, confirms it and resends what is lost.", "Real example: downloading a file."],
        },
        {
          title: "UDP",
          lines: [
            "Sends each packet at once. No connection, no confirmation, no resend.",
            "Real example: the sound and video of a live call.",
          ],
        },
        {
          title: "How they differ",
          lines: [
            "Start: TCP does a handshake. UDP just sends.",
            "Loss: TCP resends. UDP does not.",
            "Order: TCP delivers in order. UDP may not.",
            "Use: TCP when every byte matters, UDP when late data is useless.",
          ],
        },
      ],
    },
  ],
});
