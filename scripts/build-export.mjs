// Builds a pure static export into ./out for Cloudflare Workers assets deployment.
// Temporarily stashes server-only/dev-only App Router entries (legacy API routes replaced
// by prepinminutes-backend, /login-dev review gallery, and middleware.ts) during `next build`,
// then restores them unconditionally so local `npm run dev` stays unchanged.
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const stashRoot = join(root, ".export-stash");
const serverOnlyPaths = ["src/app/api", "src/app/login-dev", "src/middleware.ts"];

const moved = [];

try {
  // Recover cleanly if a previous run was interrupted before restoring.
  if (existsSync(stashRoot)) {
    for (const rel of serverOnlyPaths) {
      const from = join(stashRoot, rel);
      const to = join(root, rel);
      if (existsSync(from) && !existsSync(to)) {
        mkdirSync(dirname(to), { recursive: true });
        renameSync(from, to);
      }
    }
    rmSync(stashRoot, { recursive: true, force: true });
  }

  for (const rel of serverOnlyPaths) {
    const src = join(root, rel);
    if (!existsSync(src)) continue;
    const dst = join(stashRoot, rel);
    mkdirSync(dirname(dst), { recursive: true });
    renameSync(src, dst);
    moved.push({ src, dst });
  }

  // Clear stale generated route types (prod and dev) so TypeScript doesn't reference stashed routes.
  rmSync(join(root, ".next", "types"), { recursive: true, force: true });
  rmSync(join(root, ".next", "dev", "types"), { recursive: true, force: true });

  const nextBin = join(root, "node_modules", ".bin", "next");
  const result = spawnSync(nextBin, ["build", "--webpack"], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env, NODE_ENV: "production" },
  });

  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  for (const { src, dst } of moved.reverse()) {
    if (existsSync(dst)) {
      mkdirSync(dirname(src), { recursive: true });
      renameSync(dst, src);
    }
  }
  if (existsSync(stashRoot)) {
    rmSync(stashRoot, { recursive: true, force: true });
  }
}
