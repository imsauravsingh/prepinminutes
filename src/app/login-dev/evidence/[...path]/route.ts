import { readFile } from "node:fs/promises";
import { join, normalize, sep } from "node:path";

// Development-only: serves dev-ai screenshots to the review gallery.
const ROOT = join(process.cwd(), "dev-ai", "evidence");

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 });
  const file = normalize(join(ROOT, ...(await params).path));
  if (!file.startsWith(ROOT + sep) || !/\.(jpg|png|json)$/.test(file)) return new Response("Not found", { status: 404 });
  try {
    const body = await readFile(file);
    const type = file.endsWith(".json") ? "application/json" : file.endsWith(".png") ? "image/png" : "image/jpeg";
    return new Response(body, { headers: { "content-type": type, "cache-control": "no-store" } });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
