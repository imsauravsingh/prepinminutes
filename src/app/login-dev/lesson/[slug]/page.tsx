import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import { getLesson } from "@/content/lessons";

// Development-only lesson preview for dev-ai browser validation. Lives under /login so the
// auth middleware lets the headless browser in; returns 404 in production builds.
export default async function DevLessonPreview({ params }: { params: Promise<{ slug: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const lesson = getLesson((await params).slug);
  if (!lesson) notFound();
  return (
    <main style={{ padding: 16 }}>
      <LessonPlayer lesson={lesson} crumb="Dev preview" />
    </main>
  );
}
