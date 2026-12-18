import path from "node:path";
import type { NextConfig } from "next";

// Cloudflare Deploy Guard: Ensure Cloudflare only builds/deploys the 'main' branch
const isCloudflareCI = process.env.WORKERS_CI === "1" || !!process.env.CF_PAGES;
const cfBranch = process.env.WORKERS_CI_BRANCH || process.env.CF_PAGES_BRANCH;

if (isCloudflareCI && cfBranch && cfBranch !== "main") {
  throw new Error(
    `[Cloudflare Deploy Guard] Deployment trigger blocked: '${cfBranch}' is not authorized for Cloudflare deployment. ` +
      `Only the 'main' branch triggers Cloudflare Worker deployments. ` +
      `Ensure Preview Builds are disabled in Cloudflare Dashboard: Settings -> Build -> Branch control.`,
  );
}

const activeAuthProvider = (process.env.NEXT_PUBLIC_AUTH_PROVIDER || "google").toLowerCase();

if (process.env.NODE_ENV === "production" && activeAuthProvider === "clerk" && !process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) {
  throw new Error(
    "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY is missing at build time while NEXT_PUBLIC_AUTH_PROVIDER='clerk'. " +
      "Set NEXT_PUBLIC_AUTH_PROVIDER='google' (default) to use Google SSO, or provide Clerk build-time keys.",
  );
}

const nextConfig: NextConfig = {
  // Static export for production deploys (Cloudflare Workers static assets in ./out).
  // Kept disabled in dev so dev-only routes (/login-dev, /api/dev-progress) continue to work.
  ...(process.env.NODE_ENV === "production" ? { output: "export" as const } : {}),
  // Pin the project root. Without it Turbopack walks up to the nearest lockfile, and a stray package.json /
  // lockfile in a parent folder (e.g. the home folder) makes it pick the wrong root, which breaks Next's own
  // internal modules ("Can't resolve '@vercel/turbopack-next/internal/font/google/font'").
  turbopack: { root: path.resolve(__dirname) },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
