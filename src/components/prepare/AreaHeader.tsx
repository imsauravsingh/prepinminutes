"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { areaIcon } from "@/components/dashboard/PrepHomeOverview";
import type { AreaDetail } from "@/hooks/useAreaDetail";
import { OVER_COMMIT_MIN_PER_DAY, reserveDaysFor } from "@/lib/prepPlan";

/** Bump when the artwork changes so browsers fetch the new file. */
const HERO_ART_VERSION = 1;

/** Header of an area page: name, plan summary, progress and the way back. Both area page designs use it. */
export function AreaHeader({
  slug,
  detail,
  done,
  total,
  progressLabel,
  breadcrumb = true,
}: {
  slug: string;
  detail: AreaDetail;
  done: number;
  total: number;
  progressLabel: string;
  breadcrumb?: boolean;
}) {
  const [showArt, setShowArt] = useState(true);
  const icon = areaIcon(slug);
  const pct = total ? Math.round((done / total) * 100) : 0;
  const studyDays =
    detail.daysRemaining !== null && detail.daysRemaining > 0
      ? Math.max(1, detail.daysRemaining - reserveDaysFor(detail.daysRemaining))
      : null;
  const dailyPace =
    studyDays !== null && detail.mustMinutesLeft > 0 ? Math.ceil(detail.mustMinutesLeft / studyDays) : null;
  const hoursLeft = detail.mustMinutesLeft > 0 ? (detail.mustMinutesLeft / 60).toFixed(1) : null;
  const isOverCommitted = dailyPace !== null && dailyPace > OVER_COMMIT_MIN_PER_DAY;
  const subtitle =
    detail.daysRemaining !== null
      ? `A time-budgeted plan tailored to your experience${detail.company?.matched.length ? ", target company," : ""} and ${detail.daysRemaining} days left.`
      : "A plan tailored to your experience. Finish your setup to fit it to your timeline.";

  return (
    <>
      <section className="relative overflow-hidden rounded-3xl border border-[#f6e2d6] bg-gradient-to-br from-[#fff1e8] via-[#fffaf6] to-[#fdf2ea] p-5 sm:p-7">
        <div className="relative z-10 flex max-w-[620px] items-center gap-5">
          {icon && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={icon}
              alt=""
              aria-hidden="true"
              className="hidden size-[110px] shrink-0 drop-shadow-[0_14px_18px_rgba(64,38,25,0.18)] sm:block"
            />
          )}
          <div className="flex min-w-0 flex-1 flex-col gap-3">
            <div>
              <h1 className="font-display text-[28px] font-extrabold leading-tight text-ink sm:text-[38px]">{detail.name}</h1>
              <p className="mt-1 text-[14px] text-ink-muted sm:text-[15px]">{subtitle}</p>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-[#f1e6dc]"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={progressLabel}
            >
              <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${pct}%` }} />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
              <span className="font-bold text-ink">
                {done} of {total} topics ({pct}%)
              </span>
              {hoursLeft !== null && dailyPace !== null && detail.daysRemaining !== null && (
                <span className="font-semibold text-ink-muted">
                  ~{hoursLeft}h left · ~{dailyPace} min/day for {detail.daysRemaining}d
                </span>
              )}
              {detail.weightPct > 0 && detail.weightPct < 100 && (
                <span className="text-ink-muted">
                  {detail.name} is {detail.weightPct}% of your overall plan
                  {detail.isWeekFocus ? " · this week's focus" : ""}
                </span>
              )}
            </div>
            {isOverCommitted && (
              <div className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-3 py-1.5 text-[12px] font-medium text-amber-900">
                <strong>Core first:</strong> Current pace is ~{dailyPace} min/day ({OVER_COMMIT_MIN_PER_DAY}+ min/day target). Focus on P0 Fundamentals first, then add P1/P2 as time permits.
              </div>
            )}
          </div>
        </div>
        {showArt && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={`/images/prepare/${slug}.webp?v=${HERO_ART_VERSION}`}
            alt=""
            aria-hidden="true"
            onError={() => setShowArt(false)}
            className="pointer-events-none absolute right-6 top-1/2 hidden h-[88%] max-h-[180px] w-auto -translate-y-1/2 select-none min-[1400px]:block 2xl:max-h-[230px]"
          />
        )}
      </section>

      {breadcrumb && (
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[14px] text-ink-muted">
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 font-medium hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" />
            My Focus
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-ink">{detail.name}</span>
        </nav>
      )}
    </>
  );
}
