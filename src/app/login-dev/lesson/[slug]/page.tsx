import { notFound } from "next/navigation";
import { getLesson } from "@/content/lessons";
import { getUpcomingTopics } from "@/lib/upcomingTopics";
import { DevLessonClient } from "./DevLessonClient";

// Development-only lesson preview for dev-ai browser validation. Lives under /login so the
// auth middleware lets the headless browser in; returns 404 in production builds.
export default async function DevLessonPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { slug } = await params;
  const staticLesson = getLesson(slug);
  const nextTopics = getUpcomingTopics({
    currentSlug: slug,
    hrefFor: (nextSlug) => `/login-dev/lesson/${nextSlug}`,
  });
  return (
    <main style={{ padding: 16 }}>
      <DevLessonClient slug={slug} initialLesson={staticLesson} nextTopics={nextTopics} />
    </main>
  );
}
