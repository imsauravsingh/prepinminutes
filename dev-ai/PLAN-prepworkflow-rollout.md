# Plan: PrepWorkflow in every System Design lesson

For any agent (Claude Code, Codex or other) or person. Everything needed is in this repo. Work from top to bottom and update
the status tables in the same commit as the work.

**To start, say:** "Read `dev-ai/PLAN-prepworkflow-rollout.md` and do the next open topic."

## Goal

The first section of a lesson shows its topic as a running system at four zoom levels. Each topic has **its own components**.
The same picture must never be reused for another topic.

| Level | Shows |
| --- | --- |
| 1. One | one request, message or row, step by step |
| 2. Inside | the main component opened up |
| 3. System | everything it talks to |
| 4. Failure and growth | what breaks, and what keeps it working |

## Decided by the owner (2026-12-12)

- The PrepWorkflow engine is approved. Demo: `/prepworkflow`.
- The API Gateway sample is approved. It is the quality bar: commit `1b5e1f9`, file
  `src/content/lessons/system-design/workflows/api-gateway.ts`.
- Order: remaining components first, then the other topics.
- Only System Design for now. Node.js, Java and Python come later, on the owner's word.
- SQL vs NoSQL keeps PrepDB.
- One Next button on the first page: the one under the picture. After the last level it leads to the next part, then to the
  lesson's next step. The page adds no second Next.
- A topic about two things (API gateway **and** reverse proxy) shows both, as Part 1 and Part 2.
- Diagrams in the other steps need room between nodes so every arrow is seen: 6 units or more between neighbours, as in
  `client-server-request-lifecycle`.
- Show a component only from the moment it is needed, as `load-balancers-traffic` does. No faded copy of something that is not
  there yet. A focus view can set its own `show`.
- The engine now helps with these: it leaves out idle ghosts, `branch: true` makes arrows fan out alike, and
  `dev-ai/scripts/layout-lint.mjs <slug>` fails on a missing arrow and reports tight spacing. Run it for every topic.

## Rules

- Branch `feature/claude-phase-2`. Never push to `main` or `develop`, never force-push. `git pull --ff-only` before starting.
- No database writes, seeds or migrations. Lessons are static files.
- No AI or LLM examples in System Design. Do not start the Advanced section.
- Keep the existing design: our colours, fonts and layout. Engine changes must not break existing lessons.
- Keep the comparison table and all other steps of a lesson. The workflow is added above the comparison.
- Take facts and numbers from the lesson itself. Invented numbers stay marked as illustrative.
- Simple English: short sentences, everyday words.
- One agent per topic. Before starting, set its status to `doing (name)`, commit and push, so two agents never take the same
  one.

## Status

### 1. Groundwork

| Work | Status |
| --- | --- |
| Engine, player, camera, four levels | done |
| API Gateway sample | done, approved |
| New components (`src/components/workflow/MapBodies.tsx`): queue slots, topic log, pool, states, gauge, time bars, tree, blocks, group border, switched-off copy | blocks and group border seen in a lesson; the others written, **not yet seen in a browser** |
| Short way to write a topic (`src/components/workflow/makeMap.ts`) | done, used by `workflows/reverse-proxy.ts` |

If these two files are missing from your checkout, the groundwork has not been pushed yet. Stop and tell the owner.
The first topic that uses a new component is also its first real test. Fix what it shows before going on.

### 2. Intermediate topics

Levels and components for each are in [knowledge/prepworkflow-components.md](knowledge/prepworkflow-components.md).
The lesson file is `src/content/lessons/system-design/<slug>.ts`.

| # | Slug | Status |
| --- | --- | --- |
| 1 | `api-gateway-reverse-proxy` | Part 1 done, approved; Part 2 (reverse proxy) done, waits for approval |
| 2 | `message-queues-async-processing` | open |
| 3 | `event-driven-pub-sub` | open |
| 4 | `circuit-breaker-bulkhead` | open |
| 5 | `rate-limiting-admission-control` | open |
| 6 | `distributed-caching-redis` | open |
| 7 | `database-indexing-optimization` | open |
| 8 | `service-discovery-health` | open |
| 9 | `auto-scaling-elasticity` | open |
| 10 | `observability-logs-metrics-tracing` | open |
| 11 | `fault-tolerance-failover` | open |
| 12 | `backpressure-load-shedding` | open |
| 13 | `block-file-object-storage` | open |
| 14 | `acid-transactions-consistency` | open |
| 15 | `authn-authz-identity` | open |
| 16 | `latency-throughput-slos` | open |
| 17 | `api-communication-fundamentals` | open |
| 18 | `data-serialization-schema` | open |
| 19 | `monolith-to-microservices` | open |
| – | `tradeoffs-technology-selection` | skip: nothing flows through a running system |

### 3. Fundamentals topics: wait for the owner

These lessons have no "Decision overview" page. Their first section is already a diagram step, so there is no free place for
the workflow. **The owner must choose first:** add a new first page, replace the first step's diagram, or leave them.

Candidates: `client-server-request-lifecycle`, `dns-domain-resolution`, `networking-protocols`, `http-https-tls`,
`sync-vs-async-communication`, `latency-vs-throughput`, `availability-reliability-durability`, `spof-redundancy`,
`horizontal-vs-vertical-scaling`, `stateful-vs-stateless`, `load-balancers-traffic`, `caching-fundamentals`,
`cdn-edge-caching`, `url-shortener`.
Not planned: `sql-vs-nosql-modeling` (PrepDB), `requirements-engineering`, `back-of-envelope-estimation`,
`consistent-hashing`.

### 4. Later, on the owner's word

Node.js, Java and Python internals with the same four levels.

## How to do one topic

1. Read the lesson's `overview` and steps, and its row in `knowledge/prepworkflow-components.md`. Read the "Component maps"
   part of `src/components/lessons/README.md` and the comments in `makeMap.ts`.
2. Choose one story with a few real cases, including at least one refusal or failure. Work out each result from rules in code
   (is there space, is the copy up, is the limit reached). Do not write results by hand.
3. Create `src/content/lessons/system-design/workflows/<topic>.ts` that exports one map.
4. In the lesson add `workflow: <name>` inside `overview`, after `context`. For two subjects give a list of
   `{ name, what, map }`; see `api-gateway-reverse-proxy.ts`. `workflows/reverse-proxy.ts` is the example written with
   `makeMap`.
5. Run the checks below and look at all four levels on desktop and phone.
6. Set the status here, commit and push.

## Checks

```bash
npm ci
npx tsc --noEmit -p .
npx eslint src/components/workflow src/content/lessons/system-design/workflows
npx prettier --print-width 130 --check src/components/workflow src/content/lessons/system-design/workflows
node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/components/workflow/prepworkflow.check.mjs
node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs src/content/lessons/system-design/<slug>.check.mjs
```

Look at it: `npm run dev`, then open `http://localhost:3000/login-dev/lesson/<slug>` (development only). Use 1440 px and
375 px.

- Every level fits, nothing overlaps or is cut off, and all text can be read on the phone.
- Cards follow the lines. The status line explains each refusal and failure.
- Back and Next, Pause, Replay, Step (shown while paused), the slider, the level tabs and part selection work.
- Each part named in the side panel lights up in the picture.
- The picture is clearly different from the other topics.

## Done

A topic is done when the checks pass, all four levels were seen on both sizes, its status is updated here, and the commit is
pushed. The plan is done when every Intermediate topic is done or skipped and the owner has decided on Fundamentals.
