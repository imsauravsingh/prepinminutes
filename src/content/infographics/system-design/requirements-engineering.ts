import type { InfographicSpec } from "@/components/infographic/types";

const WHAT_SVG = `<svg viewBox="0 0 440 210" aria-label="Creator makes a short link; a visitor opens it and is redirected">
<defs><marker id="ig-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10Z" fill="#2a2622"/></marker></defs>
<g transform="translate(36 52)"><circle r="16" fill="#fff" stroke="#2a2622" stroke-width="1.5"/><path d="M-22 44 Q0 14 22 44Z" fill="#cfe0f5" stroke="#2a2622" stroke-width="1.5"/></g>
<text x="36" y="118" text-anchor="middle" font-size="12" font-weight="700">Creator</text>
<rect x="88" y="36" width="156" height="34" rx="8" fill="#fff" stroke="#2a2622" stroke-width="1.5"/>
<text x="98" y="58" font-size="10.5" style="font-family:var(--mono)" font-weight="700">shop.com/sale/item?id=…</text>
<path d="M248 53 H282" stroke="#2a2622" stroke-width="2" marker-end="url(#ig-ar)"/>
<rect x="288" y="36" width="120" height="34" rx="8" fill="#cfe0f5" stroke="#2a2622" stroke-width="1.5"/>
<text x="348" y="58" text-anchor="middle" font-size="13" font-weight="800" style="font-family:var(--mono)">sho.rt/x7Kp2</text>
<text x="174" y="92" text-anchor="middle" font-size="12" fill="#2f4f9a" font-weight="700">① create a short link</text>
<g transform="translate(36 150)"><circle r="16" fill="#fff" stroke="#2a2622" stroke-width="1.5"/><path d="M-22 44 Q0 14 22 44Z" fill="#c8e6e0" stroke="#2a2622" stroke-width="1.5"/></g>
<text x="36" y="208" text-anchor="middle" font-size="12" font-weight="700">Visitor</text>
<path d="M64 150 H282" stroke="#2a2622" stroke-width="2" stroke-dasharray="5 4" marker-end="url(#ig-ar)"/>
<text x="174" y="142" text-anchor="middle" font-size="12" fill="#2f4f9a" font-weight="700">② open it → land on the long URL</text>
<rect x="288" y="134" width="120" height="34" rx="8" fill="#fff" stroke="#2a2622" stroke-width="1.5"/>
<text x="348" y="156" text-anchor="middle" font-size="12" font-weight="700">long page ✓</text>
</svg>`;

const HOW_SVG = `<svg viewBox="0 0 440 210" aria-label="The same system with five quality gauges around it">
<rect x="160" y="78" width="120" height="58" rx="12" fill="#fff" stroke="#2a2622" stroke-width="1.5"/>
<text x="220" y="104" text-anchor="middle" font-size="13" font-weight="800">URL shortener</text>
<text x="220" y="122" text-anchor="middle" font-size="11" fill="#6f665c">the same system</text>
<g font-size="11.5" font-weight="700">
<g transform="translate(58 44)"><circle r="30" fill="#fff" stroke="#2a2622" stroke-width="1.5"/><path d="M-20 10 A22 22 0 1 1 20 10" fill="none" stroke="#e1d3f5" stroke-width="7"/><path d="M0 0 L14 -12" stroke="#2a2622" stroke-width="2.5" stroke-linecap="round"/><text y="48" text-anchor="middle">Latency</text></g>
<g transform="translate(382 44)"><circle r="30" fill="#c8e6e0" stroke="#2a2622" stroke-width="1.5"/><text y="6" text-anchor="middle" font-size="12" style="font-family:var(--mono)" font-weight="800">99.99</text><text y="48" text-anchor="middle">Availability</text></g>
<g transform="translate(58 170)"><path d="M-22 -8 h44 v20 h-44z" fill="#cfe0f5" stroke="#2a2622" stroke-width="1.5"/><path d="M-16 -18 h44 v20" fill="none" stroke="#2a2622" stroke-width="1.5"/><text y="34" text-anchor="middle">Durability</text></g>
<g transform="translate(382 168)"><path d="M0 -24 L20 -14 V2 Q20 16 0 24 Q-20 16 -20 2 V-14Z" fill="#cfe5b8" stroke="#2a2622" stroke-width="1.5"/><text y="40" text-anchor="middle">Security</text></g>
<g transform="translate(220 30)"><rect x="-6" y="-2" width="8" height="18" fill="#f5d3e1" stroke="#2a2622"/><rect x="4" y="-12" width="8" height="28" fill="#f5d3e1" stroke="#2a2622"/><rect x="14" y="-22" width="8" height="38" fill="#f5d3e1" stroke="#2a2622"/><text x="8" y="30" text-anchor="middle">Scale</text></g>
</g>
<g stroke="#2a2622" stroke-width="1.2" stroke-dasharray="3 3"><path d="M88 54 L160 90"/><path d="M352 54 L280 90"/><path d="M84 162 L160 124"/><path d="M360 160 L280 124"/><path d="M228 64 L222 78"/></g>
</svg>`;

const spec: InfographicSpec = {
  domain: "system-design",
  slug: "requirements-engineering",
  title: "Functional & Non-Functional Requirements",
  panels: [
    {
      kind: "sort",
      tint: "amber",
      kicker: "START WITH SOMETHING YOU KNOW",
      title: "You already judge systems this way.",
      lead: "A restaurant has a menu (what it serves) and a reputation (how well it serves it). Tap a card, then the box it belongs in.",
      listTitle: "WHAT PEOPLE SAY ABOUT “CAFÉ 42”",
      bins: [
        { id: "what", title: "What it serves", help: "things you can order or do", tint: "blue" },
        { id: "how", title: "How well it serves", help: "speed, safety, always open…", tint: "pink" },
      ],
      cards: [
        { text: "Pizza and pasta", bin: "what", why: "Something you can order: a feature." },
        { text: "Food in 10 minutes", bin: "how", why: "Speed: how well it serves (latency)." },
        { text: "Home delivery", bin: "what", why: "Something it does for you: a feature." },
        { text: "Open every day", bin: "how", why: "Always available: how well (availability)." },
        { text: "Kitchen passes hygiene check", bin: "how", why: "Safety: how well (security)." },
        { text: "Table booking", bin: "what", why: "An action you can take: a feature." },
        { text: "Seats 200 people", bin: "how", why: "Capacity: how well (scale)." },
      ],
      hint: "Ask: can you order it, or is it about how good the service is?",
      done: "The left box is a list of things; the right box is a list of qualities.",
      bridge:
        "<b>Same idea in software:</b> “what it serves” = <b>functional</b> requirements. “How well” = <b>non-functional</b> requirements.",
    },
    {
      kind: "split",
      tint: "blue",
      kicker: "NOW THE SAME SPLIT IN SOFTWARE",
      title: "Every system has two lists: what it does, and how well.",
      lead: "Example all the way down: a URL shortener. Tap any chip to see why it sits on that side.",
      sides: [
        {
          label: "FUNCTIONAL",
          title: "What it does",
          sub: "Actions a user can take. Each one becomes an API.",
          tint: "blue",
          svg: WHAT_SVG,
          chips: [
            {
              label: "Create a link",
              tip: "A user action with a clear input (long URL) and output (short link). Becomes POST /links.",
            },
            { label: "Redirect", tip: "The core behaviour: GET /x7Kp2 answers with a redirect to the long URL." },
            { label: "Expiry date", tip: "Small feature: still 'the user can…'. Mention it, design it only if time allows." },
          ],
        },
        {
          label: "NON-FUNCTIONAL",
          title: "How well it does it",
          sub: "Qualities of the whole system. Each one needs a number.",
          tint: "pink",
          svg: HOW_SVG,
          chips: [
            { label: "Latency", tip: "“Fast” isn't checkable. “p99 redirect < 50 ms” is. Latency is a quality, not a feature." },
            { label: "Availability", tip: "How often it's up. 99.99% allows about 53 minutes down a year." },
            { label: "Durability", tip: "A link, once created, is never lost. Means at least 2 copies of every write." },
            { label: "Security", tip: "Codes can't be guessed in order; creation is rate-limited to stop spam." },
          ],
        },
      ],
    },
    {
      kind: "quiz",
      tint: "green",
      kicker: "TRY IT YOURSELF",
      title: "Read the sentence out loud, then pick",
      rule: {
        a: { small: "If it sounds like", big: "“The user can …”", note: "→ functional", tint: "blue" },
        b: { small: "If it ends in", big: "a number or “-ility”", note: "→ non-functional", tint: "pink" },
      },
      options: [
        { id: "F", label: "FUNCTIONAL" },
        { id: "N", label: "NON-FUNCTIONAL" },
        { id: "O", label: "OUT OF SCOPE" },
      ],
      items: [
        { text: "The user can create a short link", answer: "F", why: "“The user can…”: a feature." },
        { text: "Redirects take under 50 ms (p99)", answer: "N", why: "Ends in a number: latency." },
        { text: "The user can set an expiry date", answer: "F", why: "Another thing a user can do." },
        { text: "Up 99.99% of the time", answer: "N", why: "A number about uptime: availability." },
        { text: "Click-analytics dashboard", answer: "O", why: "A whole second product. Say it's out and move on." },
        { text: "Short codes can't be guessed", answer: "N", why: "A quality to protect: security." },
      ],
    },
    {
      kind: "flip",
      tint: "pink",
      kicker: "TURN WISHES INTO NUMBERS",
      title: "A requirement you can't measure isn't one",
      lead: "Tap each wish. It turns into something an engineer can test.",
      cards: [
        { front: "fast", back: "p99 < 50 ms", note: "99 of every 100 redirects are faster than this", tint: "purple" },
        { front: "always up", back: "99.99%", note: "about 53 minutes down a year", tint: "teal" },
        { front: "never lose data", back: "2+ copies", note: "saved twice before saying “created”", tint: "blue" },
        { front: "handles a lot", back: "100M / month", note: "new links; about 10B redirects", tint: "pink" },
      ],
    },
    {
      kind: "ladder",
      tint: "teal",
      kicker: "FEEL WHAT “ALWAYS UP” MEANS",
      title: "Each extra 9 cuts downtime 10×, and costs a lot more",
      legend: "Red bar = downtime allowed per year (log scale: each step is 10× shorter).",
      start: 2,
      levels: [
        {
          label: "99%",
          value: "3.65 days",
          unit: "down per year",
          like: "a whole long weekend offline, every year.",
          need: "1 server + nightly backup",
          cost: 1,
          tint: "red",
          verdict: "Too low for a public link service.",
          bar: 100,
        },
        {
          label: "99.9%",
          value: "8.8 hours",
          unit: "down per year",
          like: "one full working day offline a year.",
          need: "2 servers + load balancer",
          cost: 2,
          tint: "amber",
          verdict: "Fine for an admin page.",
          bar: 76,
        },
        {
          label: "99.99%",
          value: "53 minutes",
          unit: "down per year",
          like: "one long lunch break a year.",
          need: "replicas + automatic failover",
          cost: 3,
          tint: "green",
          verdict: "Right for redirects.",
          bar: 52,
        },
        {
          label: "99.999%",
          value: "5 minutes",
          unit: "down per year",
          like: "one coffee break a year. One bad deploy uses it up.",
          need: "several regions + on-call team",
          cost: 5,
          tint: "purple",
          verdict: "Ask if the business really needs it.",
          bar: 28,
        },
      ],
    },
    {
      kind: "tradeoff",
      tint: "purple",
      kicker: "YOU MAKE THE CALL",
      title: "You can't max out everything. Which side wins here?",
      lead: "For a URL shortener. Pick a side; the seesaw tips and tells you if a senior engineer would agree.",
      items: [
        {
          left: "Consistency",
          right: "Availability",
          win: "right",
          context: "A new link shows up 1 s late on some servers, OR a redirect sometimes fails.",
          yes: "A link 1 s late hurts nobody; a broken redirect breaks someone's page.",
          no: "Strict consistency makes redirects fail during network trouble. Not worth it here.",
        },
        {
          left: "Cost",
          right: "Latency",
          win: "right",
          context: "Caching every link costs a lot of memory.",
          yes: "Speed matters, and it's cheap: cache only the hot 20% of links that get most clicks.",
          no: "Saving money here makes every click slower, and redirects are the whole product.",
        },
        {
          left: "Write speed",
          right: "Durability",
          win: "right",
          context: "Wait for 2 copies before saying “created” (+50 ms), or reply fast and risk losing it.",
          yes: "Links are created rarely, so +50 ms is fine; losing one is not.",
          no: "Fast replies that may lose links break the promise “a link is never lost”.",
        },
      ],
    },
    {
      kind: "steps",
      tint: "hero",
      kicker: "IN THE INTERVIEW",
      title: "The first 5 minutes, before any box is drawn",
      steps: [
        {
          mark: "0–1",
          title: "Who and what",
          sub: "users, then 2–3 core features",
          tint: "blue",
          say: "“Two kinds of users: people who <b>create</b> links and people who <b>open</b> them. I'll design create and redirect.”",
        },
        {
          mark: "1–2",
          title: "Say what's out",
          sub: "out loud, on purpose",
          tint: "red",
          say: "“Analytics, custom domains and QR codes are <b>out of scope</b> for today.”",
        },
        {
          mark: "2–4",
          title: "Qualities as numbers",
          sub: "scale, latency, uptime, durability",
          tint: "pink",
          say: "“Redirects need <b>p99 under 50 ms</b> and <b>99.99%</b> uptime. A created link must <b>never be lost</b>. About <b>100M new links a month</b>.”",
        },
        {
          mark: "4–5",
          title: "Read : write",
          sub: "this points the design",
          tint: "teal",
          say: "“Links are read about <b>100 times</b> for every write, so a cache will matter a lot.”",
        },
        {
          mark: "5",
          title: "Check",
          sub: "invite a correction",
          tint: "green",
          say: "“<b>Does that match what you had in mind?</b>” Then start the design.",
        },
      ],
    },
    {
      kind: "transfer",
      tint: "green",
      kicker: "YOUR TURN",
      title: "Same method, a different product",
      lead: "Pick a product and compare its requirement sheet. The method never changes; only the numbers do.",
      start: "Chat app",
      examples: [
        {
          name: "URL shortener",
          groups: [
            { label: "FUNCTIONAL", tint: "blue", items: ["Create a short link", "Redirect to the long URL"] },
            { label: "NON-FUNCTIONAL", tint: "pink", items: ["p99 redirect < 50 ms", "99.99% uptime", "No link ever lost"] },
            { label: "OUT OF SCOPE", tint: "red", items: ["Analytics", "Custom domains"] },
            { label: "READ : WRITE", tint: "teal", items: ["100 reads : 1 write"] },
          ],
        },
        {
          name: "Chat app",
          groups: [
            { label: "FUNCTIONAL", tint: "blue", items: ["Send a message", "See new messages", "Online status"] },
            {
              label: "NON-FUNCTIONAL",
              tint: "pink",
              items: ["Delivered in < 200 ms", "Messages in order, never lost", "Works on bad mobile networks"],
            },
            { label: "OUT OF SCOPE", tint: "red", items: ["Video calls", "Sticker store"] },
            { label: "READ : WRITE", tint: "teal", items: ["about 1 : 1 (every message is written and read)"] },
          ],
        },
        {
          name: "Video streaming",
          groups: [
            { label: "FUNCTIONAL", tint: "blue", items: ["Upload a video", "Watch a video", "Search"] },
            {
              label: "NON-FUNCTIONAL",
              tint: "pink",
              items: ["Starts playing in < 2 s", "No buffering on 5 Mbps", "Cheap storage for huge files"],
            },
            { label: "OUT OF SCOPE", tint: "red", items: ["Live streaming", "Comments"] },
            { label: "READ : WRITE", tint: "teal", items: ["thousands of views : 1 upload"] },
          ],
        },
        {
          name: "Payments",
          groups: [
            { label: "FUNCTIONAL", tint: "blue", items: ["Pay a merchant", "Refund", "See history"] },
            {
              label: "NON-FUNCTIONAL",
              tint: "pink",
              items: ["Never charge twice", "Strongly consistent balances", "Full audit trail"],
            },
            { label: "OUT OF SCOPE", tint: "red", items: ["Crypto", "Loyalty points"] },
            { label: "READ : WRITE", tint: "teal", items: ["about 5 reads : 1 write"] },
          ],
        },
      ],
      check: [
        {
          q: "“Messages arrive in order” is…",
          options: ["Functional", "Non-functional"],
          answer: 1,
          why: "It's a guarantee about how well delivery works, not an action.",
        },
        {
          q: "Which is a real requirement?",
          options: ["“The app is fast”", "“Messages delivered in < 200 ms”"],
          answer: 1,
          why: "Only the one with a number can be tested.",
        },
        {
          q: "For payments, which usually wins?",
          options: ["Availability", "Consistency"],
          answer: 1,
          why: "Charging twice is worse than a short outage, so consistency wins.",
        },
      ],
      pass: "You can do this part of the interview.",
      fail: "Re-read panels 2 and 5, then try again.",
    },
    {
      kind: "image",
      tint: "blue",
      kicker: "TAKE IT WITH YOU",
      title: "The whole topic in one image",
      lead: "Save it to your phone and look at it 10 minutes before the interview. Same colours, same examples as the lesson.",
      poster: {
        eyebrow: "SYSTEM DESIGN · FUNDAMENTALS",
        title: "Functional vs Non-Functional",
        sub: "What it does, and how well it does it. Example: URL shortener.",
        lists: [
          {
            label: "FUNCTIONAL",
            title: "What it does",
            tint: "blue",
            items: ["Create a short link", "Redirect to the long URL", "Expiry date (mention)"],
          },
          {
            label: "NON-FUNCTIONAL",
            title: "How well it does it",
            tint: "pink",
            items: ["Latency · Availability", "Durability · Security", "Scale · Cost"],
          },
        ],
        test: "Test: “The user can …” → functional.   Ends in a number or “-ility” → non-functional.",
        numbersTitle: "TURN WISHES INTO NUMBERS",
        numbers: [
          { from: "fast", to: "p99 < 50 ms", tint: "purple" },
          { from: "always up", to: "99.99%  ≈ 53 min/yr", tint: "teal" },
          { from: "never lose data", to: "2+ copies per write", tint: "blue" },
          { from: "handles a lot", to: "100M links / month", tint: "pink" },
        ],
        stepsTitle: "THE FIRST 5 MINUTES OF THE INTERVIEW",
        steps: [
          { mark: "0–1", label: "Users + core features", tint: "blue" },
          { mark: "1–2", label: "Say what's out", tint: "red" },
          { mark: "2–4", label: "Qualities as numbers", tint: "pink" },
          { mark: "4–5", label: "Read : write", tint: "teal" },
          { mark: "5", label: "Check", tint: "green" },
        ],
        say: [
          "“I'll design create and redirect: p99 under 50 ms, 99.99% up,",
          "no link ever lost, 100 reads per write. Analytics is out. Sound right?”",
        ],
        credit: "PrepInMinutes · Functional & Non-Functional Requirements",
      },
    },
  ],
};

export default spec;
