import Link from "next/link";
import { BookOpen } from "lucide-react";

/** Shown when a topic has no lesson yet and its interview is switched off. */
export function LessonComingSoon() {
  return (
    <div className="mx-auto mt-10 max-w-md rounded-2xl border border-[#ede6db] bg-white p-8 text-center">
      <BookOpen className="mx-auto mb-3 text-ink-muted" aria-hidden="true" />
      <h2 className="text-lg font-bold text-ink">Lesson coming soon</h2>
      <p className="mt-1 text-sm text-ink-muted">We&apos;re still building this topic. Pick another one from your plan for now.</p>
      <Link href="/preparation-plan" className="mt-5 inline-block rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
        Back to my plan
      </Link>
    </div>
  );
}
