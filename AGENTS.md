<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## System Design Lesson Upgrades (all AI editors)

Before creating, reviewing, or upgrading any Fundamentals, Intermediate, Advanced, or Practice System Design lesson, read:
- `docs/TOPIC-CREATION-GUIDELINE.md` (master end-to-end guideline — structure, full-form glossary, zero-overlap `PanelLink` rules, instant sidebar sync, dynamic next topics, and QA checklist)
- `.agents/skills/intermediate-lesson-upgrade/SKILL.md` (mirrored at `.claude/skills/intermediate-lesson-upgrade/SKILL.md` for Claude Code)
- `.agents/skills/lesson-agent-orchestrator/SKILL.md` (mirrored at `.claude/skills/lesson-agent-orchestrator/SKILL.md` — token-optimized multi-agent roles & Orchestrator (Neon) workflow)
- `docs/LESSON-DESIGN-STANDARD.md`
- `docs/INTERMEDIATE_LESSONS_MASTER_BLUEPRINT.md`

Follow the core-concepts-first blueprint, crisp flat rounded pastel cards + matte-clay 3D icons, full forms for every short form, zero-overlap `PanelLink` routing (`data-point-under` + outer SVG rims), dynamic “At a glance” 4-pointer cards, fresher-first analogies, 5-tab `Interview` whiteboards, and live browser checks documented there.
