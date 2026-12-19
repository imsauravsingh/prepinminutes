interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

const YEAR = 60 * 60 * 24 * 365;
const WEEK = 60 * 60 * 24 * 7;

/**
 * Browser + Cloudflare edge caching for static files.
 * - /_next/static/*: file names carry a content hash, so they never change.
 * - /hero/* with ?v=: hero scene images; bump HERO_ASSET_VERSION to refresh.
 * - other images, fonts and icons: cached for a week, refreshed in the background.
 * - HTML pages: always revalidated, so a new deploy shows up immediately.
 */
export function cacheControlFor(url: URL, contentType: string | null): string {
  const path = url.pathname;
  if (path.startsWith("/_next/static/")) return `public, max-age=${YEAR}, immutable`;
  if (path.startsWith("/hero/")) {
    return url.searchParams.has("v")
      ? `public, max-age=${YEAR}, immutable`
      : `public, max-age=${WEEK}, stale-while-revalidate=${WEEK * 4}`;
  }
  if (/\.(?:avif|webp|png|jpe?g|gif|svg|ico|woff2?|ttf|otf|mp4|webm)$/i.test(path)) {
    return `public, max-age=${WEEK}, stale-while-revalidate=${WEEK * 4}`;
  }
  if (contentType?.includes("text/html") || !/\.[a-z0-9]+$/i.test(path)) {
    return "public, max-age=0, must-revalidate";
  }
  return `public, max-age=${60 * 60}, stale-while-revalidate=${60 * 60 * 24}`;
}

async function serveAsset(env: Env, request: Request): Promise<Response> {
  const response = await env.ASSETS.fetch(request);
  if (response.status !== 200 || request.method !== "GET") return response;
  const cached = new Response(response.body, response);
  cached.headers.set(
    "Cache-Control",
    cacheControlFor(new URL(request.url), response.headers.get("Content-Type")),
  );
  return cached;
}

const worker = {
  async fetch(request: Request, env: Env): Promise<Response> {
    // The old coming-soon gate is gone. The launch countdown (src/components/launch/LaunchGate.tsx) now covers the
    // site on every host until launch.
    return serveAsset(env, request);
  },
};

export default worker;
