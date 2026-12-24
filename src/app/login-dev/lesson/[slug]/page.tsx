import { notFound } from "next/navigation";
import { getLesson } from "@/content/lessons";
import { getUpcomingTopics } from "@/lib/upcomingTopics";
import { DevLessonClient } from "./DevLessonClient";

// Development-only lesson preview for dev-ai browser validation. Lives under /login so the
// auth middleware lets the headless browser in; returns 404 in production builds.
export default async function DevLessonPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  const nextTopics = getUpcomingTopics({
    currentSlug: lesson.slug,
    hrefFor: (slug) => `/login-dev/lesson/${slug}`,
  });
  return (
    <main style={{ padding: 16 }}>
      <DevLessonClient lesson={lesson} nextTopics={nextTopics} />
    </main>
  );
}
