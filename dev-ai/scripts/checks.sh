#!/bin/zsh
# Run and record the 4 automated gates for one topic: types, lesson checks, desktop + phone screenshots.
# Usage: dev-ai/scripts/checks.sh <slug> [rules-module]   (dev server must be up on :3000, `npm run dev`;
# set LESSON_BASE=http://localhost:<port> when :3000 is taken by another checkout — check with lsof that it serves THIS repo)
# Retries the screenshot run up to 3 times: a busy dev server can reload the page mid-run.
cd "$(dirname "$0")/../.."
s=$1; O=(node dev-ai/scripts/orch.mjs)
R=$($O revision $s | grep -o '"revision": *"[^"]*"' | head -1 | cut -d'"' -f4); echo REV $R
E=dev-ai/evidence/$s/$R; mkdir -p $E
npx tsc --noEmit > $E/types.log 2>&1 && T=PASS || T=FAIL
L=PASS; : > $E/lesson-check.log
for f in src/content/lessons/system-design/$s.check.mjs ${2:+src/components/lessons/rules/$2.check.mjs}; do
  node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs $f >> $E/lesson-check.log 2>&1 || L=FAIL; done
# layout lint: FAIL lines fail lesson-check; LOOK lines are the steps the UX reviewer must view (look.txt)
node --no-warnings --import ./src/components/motion/test/ts-resolve.mjs dev-ai/scripts/layout-lint.mjs $s > $E/layout-lint.log 2>&1 || L=FAIL
cat $E/layout-lint.log >> $E/lesson-check.log; grep "^LOOK" $E/layout-lint.log > $E/look.txt
echo types $T lesson $L "(look: $(wc -l < $E/look.txt | tr -d ' ') steps)"
for i in 1 2 3; do
  out=$(node dev-ai/scripts/shoot.mjs $s $R --base ${LESSON_BASE:-http://localhost:3000} 2>&1 | tail -1); echo $out | grep -q "NEEDS_EVIDENCE\|FAIL" || break; done
D=$(echo $out | grep -o '"desktop":"[A-Z_]*"' | cut -d'"' -f4); P=$(echo $out | grep -o '"phone":"[A-Z_]*"' | cut -d'"' -f4)
echo desktop $D phone $P
$O check $s types $T --evidence $E/types.log >/dev/null; $O check $s lesson-check $L --evidence $E/lesson-check.log >/dev/null
[ "$D" = PASS -o "$D" = FAIL ] && $O check $s browser-desktop $D --evidence $E/report.json >/dev/null
[ "$P" = PASS -o "$P" = FAIL ] && $O check $s browser-phone $P --evidence $E/report.json >/dev/null
echo done
