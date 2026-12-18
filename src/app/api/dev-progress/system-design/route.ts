import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-dynamic";

const root = process.cwd();
const readJson = async <T,>(file: string): Promise<T> =>
  JSON.parse(await readFile(path.join(root, file), "utf8")) as T;

export async function GET() {
  if (process.env.NODE_ENV === "production") {
    return Response.json({ error: "NOT_FOUND" }, { status: 404 });
  }

  const [topics, domain] = await Promise.all([
    readJson<Array<{ slug: string; title: string; id: string; priority: string; section: string; category: string }>>(
      "dev-ai/state/curriculum/system-design.json",
    ),
    readJson<{ status: string; approved: boolean }>("dev-ai/state/domains.json").then((d: any) => d.domains["system-design"]),
  ]);

  const rows = await Promise.all(
    topics.map(async (topic) => {
      let authoringStatus = "NOT_STARTED";
      try {
        const state = await readJson<{ status?: string }>(`dev-ai/state/topics/${topic.slug}.json`);
        authoringStatus = state.status ?? authoringStatus;
      } catch {}
      let hasLesson = false;
      try {
        await readFile(path.join(root, "src/content/lessons/system-design", `${topic.slug}.ts`));
        hasLesson = true;
      } catch {}
      return { ...topic, authoringStatus, hasLesson };
    }),
  );

  return Response.json({ updatedAt: new Date().toISOString(), domain, topics: rows });
}
