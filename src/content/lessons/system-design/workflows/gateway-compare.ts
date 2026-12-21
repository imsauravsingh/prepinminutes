import type { RaceWaitSpec } from "@/components/workflow/mapTypes";

/*
 * Reverse proxy vs API gateway side by side: the exact same two calls from the mobile app
 * (first GET /orders/42 with no token, then with a valid token). All timings are illustrative.
 */
export const gatewayCompareScene: RaceWaitSpec = {
  kind: "race-wait",
  title: "Same mobile call: GET /orders/42 (no token, then valid token).",
  manual: true,
  lanes: [
    { name: "Reverse proxy", what: "Hides one app server, opens HTTPS" },
    { name: "API gateway", what: "One front door for many services" },
  ],
  steps: [
    {
      name: "HTTPS arrives",
      bubble: {
        title: "Both terminate TLS at the door",
        parts: [
          { label: "Reverse proxy", text: "Ends HTTPS using your certificate so the app server stays simple." },
          { label: "API gateway", text: "Does the exact same TLS handshake at the edge." },
        ],
      },
      lanes: [
        {
          lines: [{ text: "HTTPS GET /orders/42", way: "go" }],
          say: "TLS ends here. Plain HTTP inside.",
        },
        {
          lines: [{ text: "HTTPS GET /orders/42", way: "go" }],
          say: "TLS ends here. Plain HTTP inside.",
        },
      ],
    },
    {
      name: "Route by path",
      bubble: {
        title: "Where does the request go?",
        parts: [
          { label: "Reverse proxy", text: "Forwards to your single app server (or a small pool)." },
          { label: "API gateway", text: "Matches /orders/* to the Orders team's service, separate from Users and Payments." },
        ],
      },
      lanes: [
        {
          lines: [{ text: "proxy → App monolith", way: "go" }],
          say: "Knows host & path, not API rules.",
        },
        {
          lines: [{ text: "/orders/* → Orders svc", way: "go" }],
          say: "Routes by API across many services.",
        },
      ],
    },
    {
      name: "No-token call",
      differs: "They differ here",
      bubble: {
        title: "When a request arrives with no token",
        parts: [
          { label: "Reverse proxy", text: "Passes it straight to the app. Every backend must repeat auth and rate-limit code." },
          { label: "API gateway", text: "Rejects it at the door with 401. Orders never spends CPU or DB connections on bad traffic." },
        ],
      },
      lanes: [
        {
          lines: [
            { text: "no token → App", way: "go" },
            { text: "App checks & sends 401", way: "back" },
          ],
          say: "Bad traffic still hits your server.",
        },
        {
          lines: [
            { text: "no token", way: "go", lost: true },
            { text: "401 from gateway", way: "back" },
          ],
          say: "Stopped at the edge. Orders untouched.",
        },
      ],
    },
    {
      name: "What you get",
      bubble: {
        title: "The trade-off to say in an interview",
        parts: [
          { label: "Reverse proxy", text: "Simpler and lighter when one backend is enough." },
          { label: "API gateway", text: "Auth, limits, and logs done once across many teams — at the cost of one extra hop and 2+ replicas." },
        ],
      },
      lanes: [
        {
          lines: [],
          gets: ["1", "2", "3"],
          time: { share: 0.45, word: "Simpler" },
          say: "1 app · TLS + cache. Policy copied if you split.",
        },
        {
          lines: [],
          gets: ["1", "2", "3"],
          time: { share: 0.72, word: "+1 hop" },
          say: "Many services · auth + limits once. Run 2+ replicas.",
        },
      ],
    },
  ],
  sections: [
    {
      title: "Reverse proxy",
      lines: [
        "Hides server addresses, terminates TLS, compresses and caches static pages.",
        "Real example: NGINX in front of a single shop monolith.",
      ],
    },
    {
      title: "API gateway",
      lines: [
        "A reverse proxy that is API-aware: routing, token verification, rate limits and clean 401/429/504 errors.",
        "Real example: Kong, Envoy Gateway, or AWS API Gateway in front of Users, Orders and Payments.",
      ],
    },
  ],
};
