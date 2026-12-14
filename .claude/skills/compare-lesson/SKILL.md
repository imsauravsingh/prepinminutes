---
name: compare-lesson
description: Design or redesign any comparison topic or comparison section (X vs Y, e.g. sync vs async, HTTP/HTTPS/TLS, TCP vs UDP, horizontal vs vertical scaling, availability vs reliability vs durability). Use before writing or changing a comparison lesson.
---

# Comparison lesson

Reference implementation: `src/content/lessons/system-design/sync-vs-async-communication.ts` with
`workflows/sync-compare.ts`, `sync-call.ts`, `async-queue.ts` and `src/components/workflow/LiveScene.tsx`.

## 1. Think first, write it down (before any code)

Answer these in a few lines and put them in the report:

1. **What is really being compared?** The one question the candidate must answer ("who waits?", "what happens to a lost
   packet?", "who can read it on the way?").
2. **From which point of view?** Pick the view where the difference is visible: the user's screen, the wire, the server,
   the failure.
3. **One real example** used by every option (same food order, same login, same three packets). Never a different story per
   option.
4. **Which 3 to 5 points differ?** Only those. Each must be something the candidate can *see* happen.
5. **What goes wrong?** The failure or slow case where the options behave most differently.

If a candidate cannot say the difference after looking at the Compare view for ten seconds, the design is not done.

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
- Every lane says in plain words what is happening **now**. No unlabelled shapes, lines or boxes.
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
