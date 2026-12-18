import { useState } from "react";
import { enginePage, pick, player } from "./shared/page";
import { PimDecide } from "@/components/decide/PimDecide";
import { decideMoments, type DecideCase } from "@/components/decide/decideRules";
import { cdnEdgeCachingLesson } from "@/content/lessons/system-design/cdn-edge-caching";

// A second, engine-only sample, to show the same engine on another topic with its own names for the three boxes.
const SAMPLE: DecideCase[] = [
  {
    id: "slow-page",
    incident: "Slow product page",
    icon: "clock",
    labels: { edge: "Cache", origin: "Database" },
    tempting: "Add more app servers",
    better: "Cache the product in front of the database",
    verdict: "Remove repeated work before you add machines.",
    steps: [
      "Every page view reads the same product from the database again.",
      "The database does the same work each time, so more servers only add more asks.",
      "Keep the product in a cache. Most views never reach the database.",
    ],
    story: {
      problem: [
        { cap: "Every page view asks the database for the same product. The database is busy all day.", pops: [{ name: "Cache", chips: [] }], users: [{ name: "Users" }], flow: "origin", origin: { load: 0.9 }, marks: [{ on: "origin", text: "Every view asks here" }] },
        { cap: "You add more app servers. More servers send even more asks to the same database.", pops: [{ name: "Cache", chips: [] }], users: [{ name: "Users" }], flow: "origin", origin: { load: 1 }, marks: [{ on: "origin", text: "More servers, same database" }] },
      ],
      why: [
        { cap: "Why it happens: the answer for product 42 is the same each time, but nothing remembers it, so the database repeats the same work.", pops: [{ name: "Cache", chips: [{ t: "nothing kept", tone: "empty" }] }], users: [{ name: "Users" }], flow: "origin", origin: { load: 1 }, marks: [{ on: "chip", i: 0, text: "Nothing remembers the answer" }] },
      ],
      fix: [
        { cap: "The fix: keep product 42 in a cache. The first view asks the database once.", pops: [{ name: "Cache", chips: [{ t: "product 42", tone: "good" }] }], users: [{ name: "Users" }], flow: "origin", origin: { load: 0.3 }, marks: [{ on: "chip", i: 0, text: "Kept in the cache" }] },
        { cap: "The next views are answered by the cache. The database is quiet.", pops: [{ name: "Cache", chips: [{ t: "product 42", tone: "good" }] }], users: [{ name: "Users" }], flow: "edge", origin: { load: 0.05 }, marks: [{ on: "origin", text: "Quiet database" }] },
      ],
    },
  },
];

function Sample() {
  const moments = decideMoments(SAMPLE);
  const [at, setAt] = useState(0);
  return (
    <div style={{ maxWidth: 760, margin: "0 auto" }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 8, alignItems: "center", flexWrap: "wrap" }}>
        <button type="button" onClick={() => setAt((a) => Math.max(0, a - 1))} disabled={at === 0}>Back</button>
        <button type="button" onClick={() => setAt((a) => Math.min(moments.length - 1, a + 1))} disabled={at === moments.length - 1}>Next</button>
        <span>{moments[at].label}: {moments[at].text}</span>
      </div>
      <div style={{ position: "relative", minHeight: 420, border: "1px solid #ddd", borderRadius: 12, overflow: "hidden" }}>
        <PimDecide cases={SAMPLE} at={at} fill />
      </div>
    </div>
  );
}

enginePage({
  id: "decide",
  name: "PIM Decide",
  what: "Pick the fix. Each incident is one short story in three steps: the problem, why it happens, the fix. The picture rings the exact spot the text talks about.",
  use: [
    "A topic has common incidents, each with a tempting wrong answer and a better one.",
    "The candidate must see what goes wrong, why, and how the fix removes it.",
    "The story fits edges, a shared layer and an origin (caches, CDNs, proxies, gateways, queues).",
  ],
  avoid: [
    "Comparing two options side by side: use Board or PrepCompare.",
    "State that changes over time with live numbers: use PrepSim.",
    "A whole system at several zoom levels: use PrepWorkflow.",
  ],
  shape: `step.scene = { kind: "decide", fill: true, moments: decideMoments(cases), cases }
case: { id, incident, icon, labels?, tempting, better, verdict, steps: [problem, why, fix], story }
story: { problem: Beat[], why: Beat[], fix: Beat[] }
beat: { cap, pops: [{ name, chips: [{ t, tone }] }], users, flow, shield?, origin: { load, big? }, badge?, marks?: [{ on, i?, j?, text?, at? }] }
validateDecide(cases) lists mistakes in plain words (decideRules.ts).`,
  files: [
    "src/components/decide/PimDecide.tsx",
    "src/components/decide/decideRules.ts",
    "src/components/decide/types.ts",
    "src/components/decide/decide.check.mjs",
    "src/content/lessons/system-design/workflows/cdn-decide.ts",
  ],
  demos: [
    player("CDN: pick the fix", "The real Decide step of CDN & Edge Caching. Four incidents, Next walks Problem, Why, Fix.", pick(cdnEdgeCachingLesson, "CDN decide", (s) => s.scene?.kind === "decide")),
    { label: "Sample: slow page", note: "The same engine on another topic, with its own names for the boxes (Cache, Database).", view: () => <Sample /> },
  ],
});
