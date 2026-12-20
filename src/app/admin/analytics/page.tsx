"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ExternalLink, RefreshCw, Star } from "lucide-react";
import { backendApi, type AdminMetrics } from "@/lib/api-client";

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
      <div className="text-[11px] uppercase tracking-wider text-[#8b949e]">{label}</div>
      <div className="mt-1 text-2xl font-bold text-white">{value}</div>
      {hint && <div className="mt-1 text-[11px] text-[#6e7681]">{hint}</div>}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const [data, setData] = useState<AdminMetrics | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  // One request on load and on Refresh. No polling, no sockets.
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await backendApi.getAdminMetrics(14));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load metrics.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const max = Math.max(1, ...(data?.signupsPerDay.map((d) => d.count) ?? [1]));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Users &amp; Feedback</h1>
          <p className="text-xs text-[#8b949e]">
            {data ? `Updated ${new Date(data.generatedAt).toLocaleTimeString()}` : "Loading…"}
          </p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#21262d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#30363d] disabled:opacity-50"
        >
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}

      {data && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Stat label="Total users" value={data.users.total} />
            <Stat label="Active now" value={data.users.activeLast15Min} hint="seen in the last 15 min" />
            <Stat label="Active today" value={data.users.activeToday} hint="since 00:00 UTC" />
            <Stat label="Active 7 days" value={data.users.activeLast7Days} />
            <Stat label="Lessons completed" value={data.lessons.completed} />
            <Stat label="Lessons in progress" value={data.lessons.inProgress} />
            <Stat label="Feedback" value={data.feedback.total} />
            <Stat label="Avg rating" value={data.feedback.averageRating ?? "–"} hint="out of 5" />
          </div>

          <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
            <h2 className="mb-3 text-sm font-semibold text-white">Sign-ups per day (UTC)</h2>
            <div className="flex h-32 items-end gap-1.5">
              {data.signupsPerDay.map((d) => (
                <div key={d.date} className="flex flex-1 flex-col items-center justify-end gap-1" title={`${d.date}: ${d.count}`}>
                  <span className="text-[10px] text-[#8b949e]">{d.count}</span>
                  <div className="w-full rounded-t bg-[#ff5722]" style={{ height: `${(d.count / max) * 80 + 2}px` }} />
                  <span className="text-[9px] text-[#6e7681]">{d.date.slice(8)}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
              <h2 className="mb-3 text-sm font-semibold text-white">Popular topics</h2>
              {data.popularTopics.length === 0 ? (
                <p className="text-xs text-[#8b949e]">No lesson activity yet.</p>
              ) : (
                <ol className="space-y-2 text-sm">
                  {data.popularTopics.map((t, i) => (
                    <li key={t.slug} className="flex justify-between gap-3 text-[#c9d1d9]">
                      <span>{i + 1}. {t.title}</span>
                      <span className="text-[#8b949e]">{t.learners} learners</span>
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
              <h2 className="mb-3 text-sm font-semibold text-white">Server metrics</h2>
              <p className="mb-3 text-xs text-[#8b949e]">
                Requests, errors, CPU and database load are already tracked by Cloudflare and Neon, so they are not rebuilt here.
              </p>
              <div className="space-y-2 text-sm">
                <a href={data.links.cloudflareWorkers} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#58a6ff] hover:underline">
                  Cloudflare Workers analytics <ExternalLink className="size-3.5" />
                </a>
                <a href={data.links.neon} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-[#58a6ff] hover:underline">
                  Neon dashboard <ExternalLink className="size-3.5" />
                </a>
              </div>
            </section>
          </div>

          <section className="rounded-xl border border-[#30363d] bg-[#161b22] p-4">
            <h2 className="mb-3 text-sm font-semibold text-white">Feedback (latest 50)</h2>
            {data.feedback.items.length === 0 ? (
              <p className="text-xs text-[#8b949e]">No feedback yet.</p>
            ) : (
              <ul className="divide-y divide-[#21262d]">
                {data.feedback.items.map((f) => (
                  <li key={f.id} className="py-3">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8b949e]">
                      <span className="flex">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star key={n} className={`size-3.5 ${n <= f.rating ? "fill-[#ff5722] text-[#ff5722]" : "text-[#30363d]"}`} />
                        ))}
                      </span>
                      <span>{new Date(f.createdAt).toLocaleString()}</span>
                      <span>{f.user ? f.user.email || f.user.fullName || f.user.id : "Not signed in"}</span>
                      {f.pageUrl && <span className="max-w-xs truncate font-mono">{f.pageUrl}</span>}
                    </div>
                    <p className="mt-1 whitespace-pre-wrap text-sm text-[#c9d1d9]">{f.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
