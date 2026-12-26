---
name: prep-plan-architect
description: Design, audit, and maintain PrepInMinutes' day-by-day multi-domain interview preparation plans grounded in our 23 PostgreSQL domains, 10 DB-backed roles, 6 seniority tiers, 2026 market trends, quiz-gated completion, and missing-topic gap detection.
---

# PrepInMinutes Prep Plan Architect

Use this skill whenever editing setup roles/experience/timeline, `plan-generate.ts`, `prepPlan.ts`, `usePlanOverview.ts`, or `scripts/seed-data/{roles,companies}/`.

## 1. Non-Negotiable Product Rules

1. **No `"Already know / Skip"` button:** Every topic belongs in the candidate's ordered **day-by-day journey** (`Day 1..N`). If a candidate already knows a topic, they click **`Mark complete`** and must pass a **2/3 quick-check quiz gate** before it is marked `PRACTICED`.
2. **Show ALL relevant domains immediately:** Never hide domains just because lessons aren't published yet.
   - Topics **with** live lessons (`READY_LESSON_SLUGS` — currently all `84` System Design lessons) open the interactive lesson player.
   - Topics **without** live lessons yet stay visible in their exact Day-by-Day slot & sidebar menu with an **`In Progress`** pill and open a clean `"Lesson in progress"` preview card (never a dead 404).
3. **23 real DB domains, 10 clean roles:** Never add a role whose core domain does not exist in PostgreSQL (`QA`, `Data Analyst`, `BI Engineer`, `Data Scientist` stay excluded until seeded).
   - Quick cards: `SDE`, `Backend`, `Frontend`, `Fullstack`, `Mobile`, `DevOps / Cloud`, `AI / GenAI`, `Other Role`.
   - Under `Other Role`: `Data Engineer`, `System Architect`, `Engineering Manager`, custom.
4. **Shared 6-tier seniority scale:** `Fresher (0 yrs)`, `Entry / Junior (<2 yrs)`, `Mid-Level (2–5 yrs)`, `Senior (5–8 yrs)`, `Staff / Lead (8–12 yrs)`, `Architect (12+ yrs)`.
5. **Flexible timeline:** Always support `Within 2 wks (2w)`, `Within 1 mo (4w)`, `2–3 months (10w)`, `6 months (24w)`, and **`Not sure yet (12w flexible)`**.

## 2. 2026 Market-Trend Weighting & Gap Audit

When evaluating or refreshing `roles/`, `companies/`, or `plan-generate.ts`:
- Ground weights in 4 real 2026 hiring pillars: **AI-assisted coding judgment**, **AI infra & FinOps cost-aware System Design**, **brownfield code reading & debugging**, and **practical Machine Coding / LLD**.
- Never push `nodejs-runtime` or `ai-system-design` blindly onto non-Node / non-AI freshers.
- Always compare JD skills + 2026 trends against actual DB slugs and emit **`missingTopics[]`** for Admin review.
- Keep current tracked 2026 gaps visible:
  1. AI-assisted coding & LLM code-review rounds
  2. Dedicated LLM token FinOps, model routing & semantic caching
  3. Practical Indian-startup Machine Coding / LLD classics (Splitwise, BookMyShow, Rate Limiter LLD, Logger)
  4. Cross-module brownfield refactoring labs
  5. Dedicated prompt-injection / PII redaction red-teaming

## 3. Refresh Workflow (External Research Plugins)
When auditing company formats or market trends, prefer **Parallel** (keyless web search) and **Levels.fyi** (role/level calibration) to refresh `scripts/seed-data/companies/` and `scripts/seed-data/roles/` — never invent unsupported domain slugs.
