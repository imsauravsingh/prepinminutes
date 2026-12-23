import { notFound } from "next/navigation";
import { getLesson } from "@/content/lessons";
import { MENU_HIDDEN, MENU_SOON } from "@/lib/menuLabels";
import { DevLessonClient } from "./DevLessonClient";

const NEXT_SLUGS = [
  "api-gateway-reverse-proxy",
  "monolith-to-microservices",
  "event-driven-pub-sub",
  "service-discovery-health",
  "message-queues-async-processing",
  "block-file-object-storage",
  "acid-transactions-consistency",
];

// Development-only lesson preview for dev-ai browser validation. Lives under /login so the
// auth middleware lets the headless browser in; returns 404 in production builds.
export default async function DevLessonPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const nextTopics = NEXT_SLUGS.filter((slug) => slug !== lesson.slug && !MENU_HIDDEN.has(slug) && !MENU_SOON.has(slug))
    .map((slug) => getLesson(slug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 4)
    .map((item) => ({
      slug: item.slug,
      title: item.title,
      level: item.level,
      href: `/login-dev/lesson/${item.slug}`,
    }));
  return (
    <main style={{ padding: 16 }}>
      <DevLessonClient lesson={lesson} nextTopics={nextTopics} />
    </main>
  );
}
