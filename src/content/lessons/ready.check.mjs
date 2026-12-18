// The launch list (ready.ts) must name exactly the lessons registered in index.ts.
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const registered = [...read("./index.ts").matchAll(/from "(\.\/system-design\/[^"]+)"/g)]
  .map(([, file]) => read(`${file}.ts`).match(/^ {2}slug: "([^"]+)"/m)?.[1])
  .sort();
const ready = [...read("./ready.ts").matchAll(/^ {2}"([^"]+)",$/gm)].map(([, slug]) => slug).sort();

const missing = registered.filter((slug) => !ready.includes(slug));
const extra = ready.filter((slug) => !registered.includes(slug));
if (!registered.length || missing.length || extra.length) {
  console.error("ready.ts is out of date.", { missing, extra });
  process.exit(1);
}
console.log(`ready.ts matches index.ts (${ready.length} lessons)`);
