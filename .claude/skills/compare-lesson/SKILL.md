---
name: compare-lesson
description: Design or redesign any comparison topic or comparison section (X vs Y, e.g. sync vs async, HTTP/HTTPS/TLS, TCP vs UDP, horizontal vs vertical scaling, availability vs reliability vs durability). Use before writing or changing a comparison lesson.
---

# Comparison lesson

**Design standard (always):** read `docs/LESSON-DESIGN-STANDARD.md` first. White background, bubble-style right panel, a data-driven dotted line from the part being explained into the panel (set `explains`, `data-point-now`, `talks` or the step target; never a one-off), paused by default (nothing autoplays), full-width diagrams, intro screens.

Reference implementation: `src/content/lessons/system-design/sync-vs-async-communication.ts` with
`workflows/sync-compare.ts`, `sync-call.ts`, `async-queue.ts` and `src/components/workflow/LiveScene.tsx`.

## 1. Think first, share it, then build

**No code before the owner has seen this plan and said yes.** Write it in his language, short:

1. **What is wrong or hard now?** For an existing view: why can a beginner not get it? For a new topic: what usually confuses?
2. **The real question.** The one thing the candidate must answer ("who waits?", "what happens when a packet is lost?",
   "who can read it on the way?"). Build the whole view around it.
3. **Point of view.** Where the difference is visible: the user's screen, the wire, the server, the failure.
4. **The same job in every option.** Same food order, same login, same packets 1 2 3, same failure. Never a different story
   per option.
5. **3 to 5 moments or points that differ,** each something the candidate can *see*. Mark the one where they split.
6. **The result and its cost** for each option: what you get and what you pay ("all data, but later" / "fast, but with a
   gap"). This is the sentence to say in an interview.
7. **The component:** what it looks like and why it looks like that thing.

If a candidate cannot say the difference after ten seconds on the Compare view, the design is not done.

### Worked examples

| | Sync vs async | TCP vs UDP |
| --- | --- | --- |
| Real question | Who waits? | What happens when a packet is lost? |
| Same job | One food order, same Payment Service | Packets 1, 2, 3; packet 2 is lost in both |
| Layout | Two labelled lanes, visible together | Two lanes stacked; same moment in the same column |
| Moments | call, wait, slow or down | connect, send, loss, what the app gets |
| Result and cost | Sync: answer now, stuck if slow. Async: free at once, result later | TCP: 1 2 3, later. UDP: 1 3, sooner |

## 2. Page shape

1. **Compare** (first tab in the PrepWorkflow box): all options visible **at the same time**, each lane clearly named.
2. Right panel on Compare: for each option, what it is plus the example; then **How they differ** in short lines.
3. **One tab per option**, in depth: a live scene with a few choices (normal / slow / broken). Select the most revealing
   choice by default. Show a result strip: what the user sees and what really happened.
4. Below: the two-list infographic per option, then "Which one, where?" (use it / do not, or not enough).

Skip "who wins, who loses" unless the owner asks.

## 3. Making the Compare view easy to read

- The same moment sits in the same column in every lane, so the eye compares straight down.
- Name the moments (numbered step strip) and play them one by one; let the learner tap a step.
- **Words first, animation second:** every box says in plain words what is happening. No unlabelled shapes, lines or boxes.
- Mark the moment they differ (colour and a word, never colour alone).
- End with a plain result per lane ("app gets 1 2 3" / "app gets 1 3").
- Fewer parts beat more motion.

## 4. Components

- Give every topic its **own** component that looks like the thing (a queue looks like a queue). Do not reuse one generic look.
- Real names on parts (Order Service, Payment Service, RabbitMQ / Kafka).
- Engine code is opt-in; other lessons must not change. Update `engines/src` and run `npm run engines`; note the topic and
  its component in `dev-ai/knowledge/engines.md`.

## 5. Writing

Very simple English, short lines. Facts must be true; say when a timing is illustrative.

## 6. Done when

- tsc, the lesson check and `ready.check.mjs` pass.
- Walked at 1280px and 375px with every control pressed: no page errors, no sideways scroll, no overlapping text.
- Keyboard works; `prefers-reduced-motion` respected.
- Screenshot of the Compare view looked at, asking "would a beginner get it?".
- Show the owner **one** topic and wait for approval before doing the next. Do not push until the owner says so.
