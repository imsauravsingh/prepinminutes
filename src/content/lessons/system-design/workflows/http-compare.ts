import { at, makeMap } from "@/components/workflow/makeMap";
import type { MapBody, MapIcon } from "@/components/workflow/mapTypes";

/*
 * HTTP, TLS and HTTPS in one picture, on one login. Three lanes play at the same time: an open postcard, a locked tunnel,
 * and the postcard inside the tunnel. All timings are illustrative.
 */
const ENDS: [string, string] = ["Browser", "Web Server"];
const lane = (title: string, icon: MapIcon, body: MapBody) => ({ title, icon, body, show: [0, 3] as [number, number] });
const stack = (w: number, h: number) =>
  Object.fromEntries(["http", "tls", "https"].map((id, i) => [id, { x: 0, y: i * (h + 10), w, h }]));

export const compareWorkflow = makeMap({
  manual: true,
  title: "HTTP, TLS and HTTPS side by side",
  tallBelow: 480,
  begin: "One login, three lanes. Watch them together.",
  nodes: {
    http: lane("HTTP: an open postcard", "page", {
      type: "postcard",
      ends: ENDS,
      lines: ["POST /login", "pw=abc"],
      reply: "200 OK",
      reader: "Internet router",
    }),
    tls: lane("TLS: a locked tunnel", "lock", {
      type: "tunnel",
      ends: ENDS,
      reader: "Internet router sees only junk",
      steps: ["1. Hello", "2. Certificate", "3. Keys: locked", "4. Sealed data"],
    }),
    https: lane("HTTPS: the postcard in the tunnel", "shield", {
      type: "tunnel",
      ends: ENDS,
      reader: "Internet router sees: x9#kQ2",
      lines: ["POST /login", "pw=abc"],
      reply: "200 OK",
    }),
  },
  places: { wide: stack(640, 132), tall: stack(484, 250) },
  links: [],
  trips: [],
  events: [
    at(1.5, "HTTP: a router on the way can read the password."),
    at(2.8, "TLS: Hello first, then the server shows its certificate."),
    at(4.2, "TLS: both sides now have the same keys. The tunnel is locked."),
    at(6, "HTTPS: the same message, carried inside the TLS tunnel."),
    at(9.5, "HTTP is the message, TLS is the lock, HTTPS is both."),
  ],
  levels: [
    {
      name: "Side by side",
      short: "All",
      text: "All three lanes play together.",
      parts: [],
      sections: [
        {
          title: "HTTP",
          lines: [
            "The messages of the web: a browser asks, a server answers. Plain text.",
            "Real example: a home router’s setup page at http://192.168.1.1.",
          ],
        },
        {
          title: "TLS",
          lines: [
            "A lock for a connection: it checks the server’s certificate, then encrypts.",
            "Real example: an app connecting to PostgreSQL over TLS.",
          ],
        },
        {
          title: "HTTPS",
          lines: ["HTTP carried inside TLS. The same messages, locked.", "Real example: your bank’s website."],
        },
        {
          title: "How they differ",
          lines: [
            "Job: HTTP carries messages, TLS protects them, HTTPS is both.",
            "On the way: HTTP can be read and changed. TLS hides and detects.",
            "Identity: plain HTTP proves nothing. TLS checks a certificate.",
            "Port: HTTP 80, HTTPS 443. TLS has no single port.",
          ],
        },
      ],
    },
  ],
});
