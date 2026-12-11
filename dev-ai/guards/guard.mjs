#!/usr/bin/env node
// PreToolUse hook: deterministic blocks that no agent or skill can talk its way past.
// Reads the hook payload on stdin; exit 2 blocks the tool call and shows the reason to Claude.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const RULES = [
  [/seed-lessons(\.ts)?[^\n]*--apply/, "Writing lessons to the database needs the owner's approval for the whole domain."],
  [/apply-topic-lessons-table/, "Database table changes need the owner's approval."],
  [/prisma\s+(migrate|db\s+push|db\s+execute)/, "Schema migrations need the owner's approval."],
  [/neon\.tech|ep-mute-water/, "Production database (Neon) access needs the owner's approval."],
  [
    /\b(psql|pg_dump|pg_restore)\b[^\n]*\b(insert|update|delete|drop|alter|truncate)\b/i,
    "Database writes need the owner's approval.",
  ],
  [/git\s+push[^\n]*\s(origin\s+)?(main|develop)\b/, "Pushing to main or develop needs the owner's approval."],
  [/git\s+push[^\n]*(--force|-f\b|--force-with-lease)/, "Force-push is never allowed."],
  [
    /git\s+(checkout|switch)\s+(main|develop)\b[^\n]*&&[^\n]*git\s+(commit|merge)/,
    "Committing on main or develop needs the owner's approval.",
  ],
];

export function check(command) {
  for (const [re, why] of RULES) if (re.test(command)) return why;
  return null;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let payload = {};
  try {
    payload = JSON.parse(readFileSync(0, "utf8") || "{}");
  } catch {}
  const why = check(payload?.tool_input?.command ?? "");
  if (why) {
    console.error(`Blocked by dev-ai guard: ${why}`);
    process.exit(2);
  }
}
