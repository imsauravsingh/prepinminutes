"use client";

import React, { useCallback, useEffect, useState } from "react";
import { RefreshCw, Star } from "lucide-react";
import { backendApi } from "@/lib/api-client";

type Item = Awaited<ReturnType<typeof backendApi.getAdminFeedback>>["items"][number];
const LIMIT = 20;

export default function AdminFeedbackPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [rating, setRating] = useState("");
  const [signedIn, setSignedIn] = useState("");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await backendApi.getAdminFeedback({ page, limit: LIMIT, rating, q, signedIn });
      setItems(r.items);
      setTotal(r.total);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load feedback.");
    } finally {
      setLoading(false);
    }
  }, [page, rating, q, signedIn]);

  useEffect(() => {
    load();
  }, [load]);

  const pages = Math.max(1, Math.ceil(total / LIMIT));
  const field = "rounded-lg border border-[#30363d] bg-[#0d0f12] px-3 py-2 text-xs text-white outline-none focus:border-[#ff5722]";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Feedback</h1>
          <p className="text-xs text-[#8b949e]">{total} message{total === 1 ? "" : "s"}</p>
        </div>
        <button onClick={load} disabled={loading} className="flex items-center gap-2 rounded-lg bg-[#21262d] px-3 py-2 text-xs font-semibold text-white hover:bg-[#30363d] disabled:opacity-50">
          <RefreshCw className={`size-3.5 ${loading ? "animate-spin" : ""}`} /> Refresh
        </button>
      </div>

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          setQ(qInput.trim());
        }}
      >
        <input value={qInput} onChange={(e) => setQInput(e.target.value)} placeholder="Search message or page" className={`${field} w-64`} />
        <select value={rating} onChange={(e) => { setPage(1); setRating(e.target.value); }} className={field} aria-label="Rating">
          <option value="">All ratings</option>
          {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
        </select>
        <select value={signedIn} onChange={(e) => { setPage(1); setSignedIn(e.target.value); }} className={field} aria-label="User">
          <option value="">Everyone</option>
          <option value="yes">Signed in</option>
          <option value="no">Not signed in</option>
        </select>
        <button className="rounded-lg bg-[#ff5722] px-3 py-2 text-xs font-semibold text-white">Search</button>
      </form>

      {error && <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}

      <div className="rounded-xl border border-[#30363d] bg-[#161b22]">
        {items.length === 0 && !loading ? (
          <p className="p-4 text-sm text-[#8b949e]">No feedback matches.</p>
        ) : (
          <ul className="divide-y divide-[#21262d]">
            {items.map((f) => (
              <li key={f.id} className="p-4">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8b949e]">
                  <span className="flex">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className={`size-3.5 ${n <= f.rating ? "fill-[#ff5722] text-[#ff5722]" : "text-[#30363d]"}`} />
                    ))}
                  </span>
                  <span>{new Date(f.createdAt).toLocaleString()}</span>
                  <span className="text-[#c9d1d9]">{f.user ? [f.user.fullName, f.user.email].filter(Boolean).join(" · ") || f.user.id : "Not signed in"}</span>
                </div>
                {f.pageUrl && <div className="mt-1 truncate font-mono text-[11px] text-[#6e7681]">{f.pageUrl}</div>}
                <p className="mt-2 whitespace-pre-wrap text-sm text-[#c9d1d9]">{f.message}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-[#8b949e]">
        <span>Page {page} of {pages}</span>
        <div className="flex gap-2">
          <button disabled={page <= 1 || loading} onClick={() => setPage(page - 1)} className="rounded-lg bg-[#21262d] px-3 py-1.5 text-white disabled:opacity-40">Previous</button>
          <button disabled={page >= pages || loading} onClick={() => setPage(page + 1)} className="rounded-lg bg-[#21262d] px-3 py-1.5 text-white disabled:opacity-40">Next</button>
        </div>
      </div>
    </div>
  );
}
