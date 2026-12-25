"use client";

import React, { useEffect, useMemo, useState } from "react";
import { BookOpenCheck, CheckCircle2, FileCode2, History, RotateCcw, Save, Search, Send, AlertTriangle } from "lucide-react";
import { backendApi } from "@/lib/api-client";
import { clearLessonCache } from "@/lib/lessonLoader";

type DomainRow = { id: string; slug: string; name: string };
type TopicRow = {
  id: string;
  slug: string;
  title: string;
  difficulty: string;
  priority: string;
  durationMin: number;
  category: { slug: string; name: string };
  hasLesson: boolean;
  hasDraft: boolean;
  hasPrevious: boolean;
  version: number;
  formatVersion: number;
  status: string;
  updatedBy: string | null;
  publishedAt: string | null;
  updatedAt: string | null;
};

export default function AdminLessonsPage() {
  const [domains, setDomains] = useState<DomainRow[]>([]);
  const [activeDomain, setActiveDomain] = useState("system-design");
  const [search, setSearch] = useState("");
  const [topics, setTopics] = useState<TopicRow[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);
  const [loadingDoc, setLoadingDoc] = useState(false);
  const [mode, setMode] = useState<"guided" | "json">("guided");
  const [jsonText, setJsonText] = useState("");
  const [parsedDoc, setParsedDoc] = useState<Record<string, unknown> | null>(null);
  const [meta, setMeta] = useState<{
    version: number;
    status: string;
    hasPrevious: boolean;
    hasDraft: boolean;
    updatedBy: string | null;
    publishedAt: string | null;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ tone: "ok" | "bad"; text: string; errors?: string[] } | null>(null);

  const loadList = async (domain: string, q = search) => {
    setLoadingList(true);
    try {
      const res = await backendApi.adminListLessons(domain, q);
      setDomains(res.domains);
      if (res.activeDomain) setActiveDomain(res.activeDomain.slug);
      setTopics(res.topics);
    } catch (err) {
      setFeedback({ tone: "bad", text: (err as Error).message || "Failed to load lessons" });
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    void loadList(activeDomain, "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openTopic = async (slug: string) => {
    setSelectedSlug(slug);
    setLoadingDoc(true);
    setFeedback(null);
    try {
      const res = await backendApi.adminGetLesson(slug);
      const doc = (res.lesson?.draftContent ?? res.lesson?.content ?? {
        slug: res.topic.slug,
        title: res.topic.title,
        subtitle: "",
        level: "Beginner",
        minutes: 15,
        nodes: [],
        links: [],
        metricsSpec: [],
        learn: ["Explain the core idea"],
        steps: [
          {
            short: "Overview",
            tag: "PROBLEM",
            title: res.topic.title,
            show: [],
            metrics: {},
            text: ["Add step explanation."],
            learned: 1,
          },
        ],
      }) as Record<string, unknown>;
      setParsedDoc(doc);
      setJsonText(JSON.stringify(doc, null, 2));
      setMeta(
        res.lesson
          ? {
              version: res.lesson.version,
              status: res.lesson.status,
              hasPrevious: res.lesson.hasPrevious,
              hasDraft: !!res.lesson.draftContent,
              updatedBy: res.lesson.updatedBy,
              publishedAt: res.lesson.publishedAt,
            }
          : {
              version: 0,
              status: "missing",
              hasPrevious: false,
              hasDraft: false,
              updatedBy: null,
              publishedAt: null,
            },
      );
    } catch (err) {
      setFeedback({ tone: "bad", text: (err as Error).message || "Failed to load lesson" });
    } finally {
      setLoadingDoc(false);
    }
  };

  const syncFromParsed = (next: Record<string, unknown>) => {
    setParsedDoc(next);
    setJsonText(JSON.stringify(next, null, 2));
  };

  const getActivePayload = (): Record<string, unknown> | null => {
    try {
      const obj = mode === "json" ? (JSON.parse(jsonText) as Record<string, unknown>) : parsedDoc;
      if (!obj || typeof obj !== "object") throw new Error("Lesson must be a JSON object");
      setParsedDoc(obj);
      return obj;
    } catch (err) {
      setFeedback({ tone: "bad", text: `Invalid JSON: ${(err as Error).message}` });
      return null;
    }
  };

  const handleSaveDraft = async () => {
    if (!selectedSlug) return;
    const payload = getActivePayload();
    if (!payload) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await backendApi.adminSaveLessonDraft(selectedSlug, payload);
      setParsedDoc(res.draftContent);
      setJsonText(JSON.stringify(res.draftContent, null, 2));
      setMeta((m) => (m ? { ...m, hasDraft: true, updatedBy: res.updatedBy } : m));
      setFeedback({ tone: "ok", text: "Draft saved & HTML sanitized (live learners unaffected)." });
      void loadList(activeDomain, search);
    } catch (err: any) {
      setFeedback({
        tone: "bad",
        text: err?.message || "Failed to save draft",
        errors: Array.isArray(err?.errors) ? err.errors : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!selectedSlug) return;
    const payload = getActivePayload();
    if (!payload) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await backendApi.adminPublishLesson(selectedSlug, payload);
      clearLessonCache(selectedSlug);
      setMeta((m) =>
        m
          ? {
              ...m,
              version: res.version,
              status: res.status,
              hasDraft: false,
              hasPrevious: m.version > 0 || m.hasPrevious,
              publishedAt: res.publishedAt,
              updatedBy: res.updatedBy,
            }
          : m,
      );
      setFeedback({
        tone: "ok",
        text: `Published v${res.version} — Redis key lesson:live:${selectedSlug} cleared!`,
      });
      void loadList(activeDomain, search);
    } catch (err: any) {
      setFeedback({
        tone: "bad",
        text: err?.message || "Publish failed",
        errors: Array.isArray(err?.errors) ? err.errors : undefined,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = async () => {
    if (!selectedSlug) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await backendApi.adminRollbackLesson(selectedSlug);
      clearLessonCache(selectedSlug);
      setFeedback({
        tone: "ok",
        text: `Rolled back to previous snapshot as v${res.version} — Redis live cache cleared!`,
      });
      await openTopic(selectedSlug);
      void loadList(activeDomain, search);
    } catch (err: any) {
      setFeedback({ tone: "bad", text: err?.message || "Rollback failed" });
    } finally {
      setSaving(false);
    }
  };

  const steps = useMemo(
    () => (Array.isArray(parsedDoc?.steps) ? (parsedDoc.steps as Array<Record<string, unknown>>) : []),
    [parsedDoc],
  );

  return (
    <div className="min-h-screen bg-[#0d0f12] p-6 text-[#f0f3f6]">
      <div className="mx-auto max-w-7xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#30363d] pb-4">
          <div>
            <h1 className="flex items-center gap-2 text-xl font-bold text-white">
              <BookOpenCheck className="size-5 text-[#ff8a65]" />
              Lesson Content Editor
            </h1>
            <p className="mt-1 text-xs text-[#8b949e]">
              Edit, sanitize, draft, publish, or roll back Learn-tab JSON per domain — zero redeploy required.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              value={activeDomain}
              onChange={(e) => {
                const next = e.target.value;
                setActiveDomain(next);
                setSelectedSlug(null);
                void loadList(next, search);
              }}
              className="rounded-lg border border-[#30363d] bg-[#161b22] px-3 py-2 text-xs font-semibold text-white outline-none focus:border-[#ff8a65]"
            >
              {domains.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-2 size-3.5 text-[#8b949e]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  const q = e.target.value;
                  setSearch(q);
                  void loadList(activeDomain, q);
                }}
                placeholder="Search slug or title..."
                className="w-56 rounded-lg border border-[#30363d] bg-[#161b22] py-1.5 pl-8 pr-3 text-xs text-white placeholder-[#6e7681] outline-none focus:border-[#ff8a65]"
              />
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left Topic List */}
          <div className="max-h-[76vh] overflow-y-auto rounded-xl border border-[#30363d] bg-[#161b22] lg:col-span-4">
            <div className="sticky top-0 flex items-center justify-between border-b border-[#30363d] bg-[#161b22] px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-[#8b949e]">
              <span>Topics ({topics.length})</span>
              <span>Status</span>
            </div>
            {loadingList ? (
              <div className="p-4 text-xs text-[#8b949e]">Loading topics…</div>
            ) : topics.length === 0 ? (
              <div className="p-4 text-xs text-[#8b949e]">No topics match this domain/filter.</div>
            ) : (
              <ul className="divide-y divide-[#21262d]">
                {topics.map((t) => (
                  <li key={t.slug}>
                    <button
                      type="button"
                      onClick={() => void openTopic(t.slug)}
                      className={`flex w-full items-start justify-between gap-2 px-3.5 py-2.5 text-left transition ${
                        selectedSlug === t.slug ? "bg-[#1f2937]" : "hover:bg-[#1c2128]"
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-white">{t.title}</div>
                        <div className="truncate font-mono text-[10px] text-[#8b949e]">{t.slug}</div>
                      </div>
                      <div className="flex shrink-0 flex-col items-end gap-1">
                        {t.status === "published" ? (
                          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                            v{t.version}
                          </span>
                        ) : (
                          <span className="rounded bg-[#30363d] px-1.5 py-0.5 text-[10px] font-semibold text-[#8b949e]">
                            {t.status}
                          </span>
                        )}
                        {t.hasDraft && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">
                            Draft
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Right Editor */}
          <div className="rounded-xl border border-[#30363d] bg-[#161b22] p-4 lg:col-span-8">
            {!selectedSlug ? (
              <div className="flex h-64 items-center justify-center text-xs text-[#8b949e]">
                Select a topic from the left to edit, save a draft, publish, or roll back.
              </div>
            ) : loadingDoc ? (
              <div className="p-4 text-xs text-[#8b949e]">Loading lesson document…</div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#30363d] pb-3">
                  <div>
                    <div className="font-mono text-xs text-[#ff8a65]">{selectedSlug}</div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-[#8b949e]">
                      <span>Live: v{meta?.version ?? 0} ({meta?.status})</span>
                      {meta?.hasDraft && <span className="text-amber-300">• Unsaved draft live</span>}
                      {meta?.updatedBy && <span>• By {meta.updatedBy}</span>}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex rounded-lg border border-[#30363d] bg-[#0d0f12] p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setMode("guided")}
                        className={`rounded px-2.5 py-1 font-semibold ${
                          mode === "guided" ? "bg-[#21262d] text-white" : "text-[#8b949e]"
                        }`}
                      >
                        Guided
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("json")}
                        className={`flex items-center gap-1 rounded px-2.5 py-1 font-semibold ${
                          mode === "json" ? "bg-[#21262d] text-white" : "text-[#8b949e]"
                        }`}
                      >
                        <FileCode2 className="size-3" /> Raw JSON
                      </button>
                    </div>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handleSaveDraft()}
                      className="flex items-center gap-1.5 rounded-lg border border-[#30363d] bg-[#21262d] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#30363d] disabled:opacity-50"
                    >
                      <Save className="size-3.5" /> Save Draft
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => void handlePublish()}
                      className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
                    >
                      <Send className="size-3.5" /> Publish
                    </button>
                    <button
                      type="button"
                      disabled={saving || !meta?.hasPrevious}
                      onClick={() => void handleRollback()}
                      title={meta?.hasPrevious ? "Restore previous published snapshot" : "No previous snapshot"}
                      className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40"
                    >
                      <RotateCcw className="size-3.5" /> Rollback
                    </button>
                  </div>
                </div>

                {feedback && (
                  <div
                    className={`rounded-lg border px-3 py-2 text-xs ${
                      feedback.tone === "ok"
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                        : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      {feedback.tone === "ok" ? <CheckCircle2 className="size-3.5" /> : <AlertTriangle className="size-3.5" />}
                      {feedback.text}
                    </div>
                    {feedback.errors && (
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 font-mono text-[10.5px]">
                        {feedback.errors.slice(0, 8).map((e, i) => (
                          <li key={i}>{e}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}

                {mode === "guided" && parsedDoc ? (
                  <div className="space-y-3">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-[#8b949e]">Lesson Title</span>
                      <input
                        value={String(parsedDoc.title ?? "")}
                        onChange={(e) => syncFromParsed({ ...parsedDoc, title: e.target.value })}
                        className="w-full rounded-lg border border-[#30363d] bg-[#0d0f12] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <label className="block space-y-1">
                      <span className="text-[11px] font-semibold text-[#8b949e]">Subtitle</span>
                      <textarea
                        rows={2}
                        value={String(parsedDoc.subtitle ?? "")}
                        onChange={(e) => syncFromParsed({ ...parsedDoc, subtitle: e.target.value })}
                        className="w-full rounded-lg border border-[#30363d] bg-[#0d0f12] px-3 py-2 text-xs text-white"
                      />
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-[#8b949e]">Level</span>
                        <input
                          value={String(parsedDoc.level ?? "")}
                          onChange={(e) => syncFromParsed({ ...parsedDoc, level: e.target.value })}
                          className="w-full rounded-lg border border-[#30363d] bg-[#0d0f12] px-3 py-1.5 text-xs text-white"
                        />
                      </label>
                      <label className="block space-y-1">
                        <span className="text-[11px] font-semibold text-[#8b949e]">Minutes</span>
                        <input
                          type="number"
                          value={Number(parsedDoc.minutes ?? 15)}
                          onChange={(e) => syncFromParsed({ ...parsedDoc, minutes: Number(e.target.value) || 15 })}
                          className="w-full rounded-lg border border-[#30363d] bg-[#0d0f12] px-3 py-1.5 text-xs text-white"
                        />
                      </label>
                    </div>
                    <div className="space-y-2 border-t border-[#21262d] pt-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#8b949e]">
                        <History className="size-3.5" /> Steps ({steps.length})
                      </div>
                      {steps.map((st, idx) => (
                        <div key={idx} className="rounded-lg border border-[#30363d] bg-[#0d0f12] p-2.5">
                          <div className="grid grid-cols-3 gap-2">
                            <input
                              value={String(st.short ?? "")}
                              onChange={(e) => {
                                const nextSteps = [...steps];
                                nextSteps[idx] = { ...st, short: e.target.value };
                                syncFromParsed({ ...parsedDoc, steps: nextSteps });
                              }}
                              className="rounded border border-[#30363d] bg-[#161b22] px-2 py-1 text-[11px] font-semibold text-white"
                            />
                            <input
                              value={String(st.title ?? "")}
                              onChange={(e) => {
                                const nextSteps = [...steps];
                                nextSteps[idx] = { ...st, title: e.target.value };
                                syncFromParsed({ ...parsedDoc, steps: nextSteps });
                              }}
                              className="col-span-2 rounded border border-[#30363d] bg-[#161b22] px-2 py-1 text-[11px] text-white"
                            />
                          </div>
                        </div>
                      ))}
                      <p className="text-[11px] text-[#8b949e]">
                        Switch to <b>Raw JSON</b> to edit moments, analogies, flowOverview, nodes, or focus pills (HTML is allowlist-sanitized automatically on save &amp; publish).
                      </p>
                    </div>
                  </div>
                ) : (
                  <textarea
                    value={jsonText}
                    onChange={(e) => setJsonText(e.target.value)}
                    spellCheck={false}
                    className="h-[58vh] w-full rounded-lg border border-[#30363d] bg-[#0d0f12] p-3 font-mono text-[11px] leading-relaxed text-[#e6edf3] outline-none focus:border-[#ff8a65]"
                  />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
