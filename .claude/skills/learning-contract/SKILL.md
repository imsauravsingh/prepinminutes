---
name: learning-contract
description: How to write a PrepInMinutes learning contract — the frozen definition of what one topic's lesson must teach, with an acceptance criterion per objective. Use before building any lesson.
---

# Learning contract

Product goal: tell candidates what matters for the interview in the time they have. A contract keeps a lesson from drifting and stops endless refinement.

## Shape (`dev-ai/contracts/<slug>.draft.json`)
```json
{
  "topic": "<slug>",
  "title": "...",
  "domain": "system-design",
  "section": "<sidebar section>",
  "type": "A|B|C|D",
  "audience": "beginner to mid-level; what they likely know already",
  "objectives": [
    { "id": "O1", "text": "Explain why X exists", "acceptance": "Observable: a step shows ... and the candidate can say ...", "interview": "How an interviewer asks it" }
  ],
  "mandatoryConcepts": ["..."],
  "supportingConcepts": ["..."],
  "prerequisites": ["<slug>"],
  "misconceptions": ["..."],
  "interviewQuestions": ["..."],
  "steps": [{ "n": 1, "goal": "...", "engine": "diagram|board:columns|board:brief|tryit|prepsim:trace|prepsim:live", "why": "..." }],
  "engines": ["diagram", "board:columns"],
  "scenarios": [{ "id": "S1", "change": "server count 3→5", "expect": "traffic split and counters update" }],
  "outOfScope": ["..."],
  "files": ["src/content/lessons/system-design/<slug>.ts"],
  "assumptions": ["..."]
}
```

## Rules
- 3–6 objectives. Each acceptance criterion is something a reviewer can check on screen, not "understands X".
- Cover: what, why, how, when to use, limits, trade-offs, a real system. Drop what does not help in an interview, but never drop a mandatory curriculum concept.
- Concept (A/B/C) lessons ~6–8 steps; practice (D) starts with the brief step (Board `brief`) then basic design → deep dives → trade-offs → "Say it".
- `files` lists every file the lesson owns; this is the engineer's write scope and what the revision hash covers.
- Keep System Design free of AI/LLM topics.
