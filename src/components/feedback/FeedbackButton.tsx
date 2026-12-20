"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { MessageSquare, X, Star } from "lucide-react";
import { backendApi } from "@/lib/api-client";

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "";
const MAX = 1000;

type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  remove: (id: string) => void;
  reset: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

function loadTurnstile(): Promise<void> {
  return new Promise((resolve) => {
    if (window.turnstile) return resolve();
    const existing = document.getElementById("cf-turnstile-script");
    if (existing) return existing.addEventListener("load", () => resolve());
    const s = document.createElement("script");
    s.id = "cf-turnstile-script";
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => resolve();
    document.head.appendChild(s);
  });
}

/** Floating feedback button, bottom right of every page. */
export function FeedbackButton() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot, hidden from people
  const [token, setToken] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState("");
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);

  useEffect(() => {
    if (!open || !SITE_KEY || state === "done") return;
    let cancelled = false;
    loadTurnstile().then(() => {
      if (cancelled || !widgetRef.current || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(widgetRef.current, {
        sitekey: SITE_KEY,
        size: "flexible",
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
      });
    });
    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [open, state]);

  const close = useCallback(() => {
    setOpen(false);
    if (state === "done") {
      setState("idle");
      setRating(0);
      setMessage("");
      setToken("");
    }
    setError("");
  }, [state]);

  if (pathname?.startsWith("/admin")) return null;

  const canSend = rating > 0 && message.trim().length >= 3 && (!SITE_KEY || !!token) && state !== "sending";

  async function send() {
    setState("sending");
    setError("");
    try {
      await backendApi.sendFeedback({
        rating,
        message: message.trim(),
        pageUrl: window.location.href,
        website,
        turnstileToken: token,
      });
      setState("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send. Please try again.");
      setState("idle");
      setToken("");
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label="Send feedback"
          className="w-[min(92vw,340px)] rounded-2xl border border-neutral-900 bg-white p-4 text-neutral-900 shadow-xl"
        >
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold">{state === "done" ? "Thank you!" : "Send feedback"}</h2>
            <button onClick={close} aria-label="Close feedback" className="rounded p-1 hover:bg-neutral-100">
              <X className="size-4" />
            </button>
          </div>
          {state === "done" ? (
            <p className="text-sm text-neutral-600">Your feedback reached us. It helps us improve PrepInMinutes.</p>
          ) : (
            <>
              <div className="mb-3 flex gap-1" role="radiogroup" aria-label="Rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    role="radio"
                    aria-checked={rating === n}
                    aria-label={`${n} star${n > 1 ? "s" : ""}`}
                    onClick={() => setRating(n)}
                    className="rounded p-0.5"
                  >
                    <Star className={`size-6 ${n <= rating ? "fill-[#ff5722] text-[#ff5722]" : "text-neutral-300"}`} />
                  </button>
                ))}
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, MAX))}
                placeholder="What worked, what didn't, what's missing?"
                rows={4}
                className="w-full resize-none rounded-lg border border-neutral-300 p-2 text-sm outline-none focus:border-[#ff5722]"
              />
              <div className="mb-2 text-right text-[11px] text-neutral-400">{message.length}/{MAX}</div>
              {/* Honeypot: off-screen, not focusable, ignored by people. */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
              />
              {SITE_KEY && <div ref={widgetRef} className="mb-2" />}
              {error && <p className="mb-2 text-xs text-red-600">{error}</p>}
              <button
                onClick={send}
                disabled={!canSend}
                className="w-full rounded-lg bg-[#ff5722] py-2 text-sm font-semibold text-white disabled:opacity-40"
              >
                {state === "sending" ? "Sending…" : "Send"}
              </button>
            </>
          )}
        </div>
      )}
      <button
        onClick={() => (open ? close() : setOpen(true))}
        aria-label="Send feedback"
        aria-expanded={open}
        className="flex size-12 items-center justify-center rounded-full bg-[#ff5722] text-white shadow-lg transition hover:scale-105"
      >
        <MessageSquare className="size-5" />
      </button>
    </div>
  );
}
