# dev-ai lesson factory: versions

Each version is a git tag on `feature/claude-phase-2`. Lessons are separate from the factory, so reverting the factory
does not remove built lessons.

| Tag | Commit | What changed |
|---|---|---|
| `dev-ai-v1` | 0c10866 | Factory as first built: builders take screenshots and fix in a loop; all 3 reviewers re-run after every fix round. ~570–820k tokens per topic. |
| `dev-ai-v2` | 5f2194c | Builders skip screenshots (types, lesson check, layout lint only); `checks.sh` takes screenshots once; UX reviewer opens only full-page shots + flagged steps; `orch carry` keeps passing reviews after a fix round; progress board with token report. |
| `dev-ai-v3` | 68d63a8 | Token plan: `authoring-kit.md` replaces reading whole lessons; read limits and token targets per agent; layout lint flags new engine modes; `orch ux:auto` skips the UX agent when nothing is flagged. Lesson design plan demo (engine vs custom UI) added for owner review. |

## How to go back

Only the factory files (`.claude/agents`, `.claude/skills`, `dev-ai/scripts`, `dev-ai/config.json`, `dev-ai/test`,
`dev-ai/knowledge/authoring-kit.md`) change between versions. To restore an older factory and keep every lesson:

```
git checkout dev-ai-v2 -- .claude/agents .claude/skills dev-ai/scripts dev-ai/config.json dev-ai/test
git commit -m "dev-ai: back to v2"
```

To see what a version changed: `git diff dev-ai-v2 dev-ai-v3 -- .claude dev-ai/scripts dev-ai/config.json`.

## Measured: v3 on cdn-edge-caching (2026-12-11)
Planner 68k · builder 99k · content review (both) 81k · UX 0 (ux:auto) · fix round 0 agent tokens (orchestrator text fixes + carry) = **~248k**, vs ~570k on v2-era topics.
Remaining overhead found: each subagent starts with ~46k fixed context when launched as general-purpose (all tools). Next: launch the factory's own agent types (restricted tools).
