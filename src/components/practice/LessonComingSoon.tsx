import Link from "next/link";
import { BookOpen, Clock } from "lucide-react";

/** Shown in place of a lesson or area whose interactive content is still being built. */
export function LessonComingSoon({
  title = "Lesson in progress",
  text = "This topic is already part of your full interview plan. Our interactive lesson is currently in progress — check back soon or continue with your next live topic.",
  durationMin,
  category,
}: {
  title?: string;
  text?: string;
  durationMin?: number;
  category?: string;
}) {
  return (
    <div className="w-full px-4">
      <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-[#ede6db] bg-white p-8 text-center shadow-[0_10px_28px_rgba(64,38,25,0.06)]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff6e0] px-3 py-1 text-[11.5px] font-bold uppercase tracking-wide text-[#b7791f]">
          <Clock className="size-3.5" aria-hidden="true" />
          In Progress
        </span>
        <BookOpen className="mx-auto mb-3 mt-4 text-brand" aria-hidden="true" />
        <h1 className="font-display text-xl font-extrabold text-ink">{title}</h1>
        {(category || durationMin) && (
          <p className="mt-1 text-[12.5px] font-semibold text-ink-muted">
            {category}
            {category && durationMin ? " · " : ""}
            {durationMin ? `~${durationMin} min lesson` : ""}
          </p>
        )}
        <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">{text}</p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
          <Link href="/preparation-plan" className="inline-block rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white">
            Back to my plan
          </Link>
          <Link href="/prepare/system-design" className="inline-block rounded-full border border-[#e6ddd1] bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-[#faf6f0]">
            Browse live System Design lessons
          </Link>
        </div>
      </div>
    </div>
  );
}

/** A whole preparation area whose interactive lessons are being rolled out. */
export function AreaComingSoon({ name = "This area" }: { name?: string }) {
  return (
    <LessonComingSoon
      title={`${name} — In Progress`}
      text="All topics for this domain are already mapped into your interview plan. Interactive lessons are being published next — start with our 84 live System Design lessons today."
    />
  );
}
