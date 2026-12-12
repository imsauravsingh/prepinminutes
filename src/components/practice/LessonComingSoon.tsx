import Link from "next/link";
import { BookOpen } from "lucide-react";

/** Shown in place of a lesson, area or page that isn't open yet. */
export function LessonComingSoon({
  title = "Lesson coming soon",
  text = "We're still building this topic. Pick another one from your plan for now.",
}: {
  title?: string;
  text?: string;
}) {
  return (
    <div className="w-full px-4">
      <div className="mx-auto mt-10 max-w-md rounded-2xl border border-[#ede6db] bg-white p-8 text-center">
        <BookOpen className="mx-auto mb-3 text-ink-muted" aria-hidden="true" />
        <h1 className="text-lg font-bold text-ink">{title}</h1>
        <p className="mt-1 text-sm text-ink-muted">{text}</p>
        <Link href="/preparation-plan" className="mt-5 inline-block rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white">
          Back to my plan
        </Link>
      </div>
    </div>
  );
}

/** A whole preparation area that opens after MVP 1. */
export function AreaComingSoon({ name = "This area" }: { name?: string }) {
  return <LessonComingSoon title={`${name} is coming soon`} text="We're starting with System Design. Your plan already has its lessons ready." />;
}
