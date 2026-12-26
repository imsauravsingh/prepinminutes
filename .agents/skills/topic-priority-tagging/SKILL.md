---
name: topic-priority-tagging
description: Tag or re-tag PrepInMinutes curriculum_topics priority (P0/P1/P2), difficulty (BEGINNER/INTERMEDIATE/ADVANCED/EXPERT), and optional live market signals (frequency, weight, trend, trendExpiresAt) for any existing or newly added domain using the dry-run guardrail workflow.
---

# Topic Priority & Market Signal Tagging

Use this skill whenever:
- A **new domain** is added to PrepInMinutes (or bulk topics are inserted into an existing domain).
- `Must do` counts look wrong (`zero-P0` domains, `0 Beginner` topics, `EXPERT` case studies leaking into Fresher lists, or `P2 = 0` on Senior+ plans).
- Quarterly **2026–2027 market trends** (`SURGING` / `RISING` / `STABLE` / `FALLING`) need updating without altering evergreen `P0 / P1 / P2`.

## 4 Orthogonal Axes (Never Overload `priority`)

| Axis | Postgres Field(s) | Purpose |
| --- | --- | --- |
| **Importance** | `priority` (`P0 \| P1 \| P2`) | Timeless interview value (`Fresher = P0`, `Mid = P0+P1`, `Senior+ = P0+P1+P2`) |
| **Complexity** | `difficulty` (`BEGINNER \| INTERMEDIATE \| ADVANCED \| EXPERT`) | Technical depth required |
| **Market Heat** | `frequency`, `weight`, `trend`, `trend_expires_at` *(nullable)* | Quarterly demand overlay; never overrides seniority gating |
| **Candidate Level** | Onboarding `yoeTier` + `role` + `timeline` | Read-time filter & ranking weights in `src/lib/prepPlan.ts` |

## Hard Guardrails (Must Pass with 0 Flags Before `--apply`)

1. **`P0` share:** **10–22%** of visible topics (target **15–20%**); never count `MENU_HIDDEN` slugs.
2. **`P2` floor:** Every domain must have **`P2 > 0`** (target **20–30%**) so Senior+ unlocks deeper material.
3. **`BEGINNER` floor:** At least **4–6 `BEGINNER`** topics per domain (if `< 4` visible, use total).
4. **No `EXPERT` in `P0`:** Demote `EXPERT` designs/internals out of `P0` → `P1` or `P2`.
5. **Legacy normalization:** Map any seed `"P3"` explicitly to **`"P2"`** (never let it fall back to DB default `"P0"`).
6. **Prerequisite safety:** Never blindly demote `ADVANCED` / `EXPERT` topics to `BEGINNER` when encountering an inverted legacy prerequisite edge — log it under `prereqWarnings` and fix/pin explicitly in `DOMAIN_OVERRIDES`.
7. **Heavy `ADVANCED` 45-min designs:** Keep in `P1` unless pinned otherwise in `DOMAIN_OVERRIDES`.

## Step-by-Step Procedure for Any New or Updated Domain

### Step 1 — Ensure Signal Columns Exist (Idempotent, Local First)
```bash
LOCAL_DATABASE_URL="postgresql://postgres:admin@localhost:5432/prepinminutes" \
  npx tsx scripts/apply-topic-signals-columns.ts --apply
```

### Step 2 — Run Dry-Run (`--domain <slug>` or all domains, ZERO DB writes)
```bash
# Single new domain:
LOCAL_DATABASE_URL="postgresql://postgres:admin@localhost:5432/prepinminutes" \
  npx tsx scripts/retag-topic-priorities.ts --domain <domain-slug> --dry-run

# All 23+ domains:
LOCAL_DATABASE_URL="postgresql://postgres:admin@localhost:5432/prepinminutes" \
  npx tsx scripts/retag-topic-priorities.ts --dry-run
```
Inspect `tmp/retag-report.json` (gitignored):
- Check `flaggedDomains` (must be `[]`).
- Check `prereqWarnings` (verify any inverted legacy prereq edges).
- Spot-check `samples` to confirm Day-1 basics are `P0/BEGINNER` and deep internals are `P2/ADVANCED|EXPERT`.

### Step 3 — Tune Cleanly in `DOMAIN_OVERRIDES`
Add domain-specific pins (`pinP0`, `pinP1`, `pinP2`, `forceBeginner`) ONLY inside `DOMAIN_OVERRIDES` in `prepinminutes-backend/scripts/retag-topic-priorities.ts` — never scatter special-case `if` blocks. Re-run `--dry-run` until **`flaggedDomains: 0`**.

### Step 4 — Apply to Local Postgres (With Automatic Backup Snapshot)
```bash
LOCAL_DATABASE_URL="postgresql://postgres:admin@localhost:5432/prepinminutes" \
  npx tsx scripts/retag-topic-priorities.ts --domain <domain-slug> --apply
```
- Automatic rollback snapshot saved to `tmp/retag-backup-<timestamp>.json` before the single transaction runs.
- Invalidate Redis `cache:curriculum:*`.
- Bump `HIERARCHY_CACHE_PREFIX` in frontend `src/hooks/useCurriculum.ts` (`vN → vN+1`).
- Run the 8-persona `My Focus` / `Must do` simulation across all 6 YOE tiers (`zeroDomains=0`, `expertInFresher=0`).

### Step 5 — Promote to Neon Cloud (Only With Explicit Owner Approval)
Never touch Neon automatically. Only after owner confirms:
1. Run `apply-topic-signals-columns.ts --allow-remote --apply`.
2. Run `retag-topic-priorities.ts --domain <slug> --allow-remote --dry-run` and confirm output.
3. Run `retag-topic-priorities.ts --domain <slug> --allow-remote --apply` and invalidate Redis `cache:curriculum:*`.

## Source Files
- Backend script: `prepinminutes-backend/scripts/retag-topic-priorities.ts`
- Column migration: `prepinminutes-backend/scripts/apply-topic-signals-columns.ts`
- Schema: `prepinminutes-backend/prisma/schema.prisma` (`CurriculumTopic`)
- Frontend consumer: `prep-in-minutes/src/lib/prepPlan.ts` + `src/hooks/useCurriculum.ts`
- Dedicated subagent spec: `.agents/agents/topic-priority-tagger.md`
