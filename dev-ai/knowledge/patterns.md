# Learning patterns that worked

- Practice problems open with Board `brief`: what we build, long→short example, jobs, scope, then interviewer-question cards that zoom open with worked numbers and "what it decides". (url-shortener, owner approved 2026-12-11)
- Live PrepSim with switches is the clearest way to show cache hit/miss and failure what-ifs. (url-shortener)
- Comparisons go in Board `columns` with row-by-row reveal, not prose.
- Visual review needs full-page shots + component crops + measured component checks; a viewport screenshot hides everything below the fold (incident 2026-12-11).
- Reviewer marked a component PASS with "not exercised" evidence (consistent-hashing UX re-review); orchestrator inspected the screenshots itself. Gate improvement: reject inspected entries whose evidence names no file.
- A visual fix must be reviewed for the regressions it can cause (label boost covered other labels); measured checks must compare against the normal-size baseline so they flag only what the change introduced.
- Shared engine files never count as topic content, even if a contract lists them (content hash excludes config.sharedFiles).
