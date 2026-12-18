// Builds one self-contained HTML file per engine from engines/src, running the real engine code. `npm run engines`.
import { build } from "esbuild";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");
const src = join(here, "src");
const read = (path) => readFileSync(path, "utf8");

const base = {
  absWorkingDir: root,
  bundle: true,
  write: false,
  tsconfig: join(root, "tsconfig.json"),
  jsx: "automatic",
  legalComments: "none",
  logLevel: "warning",
  alias: { "next/font/google": join(src, "shared/next-font.ts") },
};

const scan = await build({ ...base, entryPoints: [join(src, "shared/usage.ts")], format: "esm", platform: "node" });
const { usage } = await import(`data:text/javascript;base64,${Buffer.from(scan.outputFiles[0].text).toString("base64")}`);

// The app's colours and fonts: globals.css without the Tailwind import and theme, plus Tailwind's reset.
const globals = read(join(root, "src/app/globals.css"))
  .replace(/@import "tailwindcss";/, "")
  .replace(/@theme inline \{[^}]*\}/, "");
const font = (family, file, weight) =>
  `@font-face{font-family:"${family}";font-weight:${weight};font-display:swap;src:url(data:font/woff2;base64,${readFileSync(
    join(src, "fonts", file),
  ).toString("base64")}) format("woff2")}`;
const fonts = [
  font("Geist", "Geist.woff2", "100 900"),
  font("Outfit", "Outfit.woff2", "100 900"),
  font("Caveat", "Caveat.woff2", "500 700"),
  font("JetBrains Mono", "JetBrainsMono.woff2", "500 800"),
  `:root{--font-geist-sans:"Geist";--font-sans:var(--font-geist-sans),Arial,sans-serif;--font-outfit:"Outfit";--font-display:"Outfit";--font-marker:"Caveat";--font-lesson-mono:"JetBrains Mono"}`,
].join("\n");
const shared = [read(join(root, "node_modules/tailwindcss/preflight.css")), globals, read(join(src, "shared/page.css"))];
const sharedCss = (await build({ stdin: { contents: shared.join("\n"), loader: "css" }, write: false, minify: true })).outputFiles[0].text;

const pages = readdirSync(src).filter((f) => f.endsWith(".tsx"));
for (const file of pages) {
  const name = file.slice(0, -4);
  const { outputFiles } = await build({
    ...base,
    entryPoints: [join(src, file)],
    outdir: join(here, ".out"),
    format: "iife",
    minify: true,
    define: {
      "process.env.NODE_ENV": '"production"',
      "process.env": "{}",
      __USAGE__: JSON.stringify(usage()),
    },
  });
  const part = (ext) => outputFiles.find((f) => f.path.endsWith(ext))?.text ?? "";
  const html = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
    `<title>PrepInMinutes engines</title><style>${fonts}\n${sharedCss}\n${part(".css")}</style></head><body><div id="root"></div>`,
    `<script>${part(".js").replace(/<\/script/gi, "<\\/script")}</script></body></html>\n`,
  ].join("");
  writeFileSync(join(here, `${name}.html`), html);
  console.log(`engines/${name}.html  ${Math.round(html.length / 1024)} KB`);
}
