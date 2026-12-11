import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { notFound } from "next/navigation";

// Development-only review gallery for dev-ai: one card per topic with gates, findings and step screenshots.
export const dynamic = "force-dynamic";

type Finding = { id: string; severity: string; reviewer: string; expected: string; actual: string; status: string };
type Topic = {
  slug: string;
  domain: string;
  type: string;
  status: string;
  revision: string | null;
  counters: Record<string, number>;
  results: Record<string, { status: string; revision: string }>;
  checks: Record<string, { status: string; revision: string }>;
  findings: Record<string, Finding>;
};

const DEV = join(process.cwd(), "dev-ai");
const read = <T,>(p: string, f: T): T => (existsSync(p) ? (JSON.parse(readFileSync(p, "utf8")) as T) : f);
const tone = (s: string) =>
  s === "PASS" || s === "COMPLETED_STATIC" || s === "VERIFIED"
    ? "#3d6b26"
    : s.startsWith("STOP") || s === "FAIL"
      ? "#a8402f"
      : "#6f665c";

export default async function Gallery({ searchParams }: { searchParams: Promise<{ domain?: string; status?: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  const dir = join(DEV, "state", "topics");
  const topics: Topic[] = existsSync(dir) ? readdirSync(dir).map((f) => read<Topic>(join(dir, f), {} as Topic)) : [];
  const shown = topics.filter((t) => (!q.domain || t.domain === q.domain) && (!q.status || t.status === q.status));
  const curriculum = read<{ slug: string; title: string; section: string }[]>(
    join(DEV, "state", "curriculum", `${q.domain ?? "system-design"}.json`),
    [],
  );

  return (
    <main
      style={{
        padding: 24,
        background: "#f4ebe0",
        minHeight: "100vh",
        fontFamily: "var(--font-geist-sans), sans-serif",
        color: "#2a2622",
      }}
    >
      <h1 style={{ fontSize: 24, fontWeight: 800 }}>dev-ai review gallery</h1>
      <p style={{ color: "#6f665c", marginBottom: 16 }}>
        {shown.length} topic(s) · filter with ?domain=…&amp;status=COMPLETED_STATIC · development only
      </p>
      {shown.map((t) => {
        const meta = curriculum.find((c) => c.slug === t.slug);
        const report = t.revision
          ? read<{ detail?: { desktop?: { steps: { file: string }[] }; phone?: { steps: { file: string }[] } } }>(
              join(DEV, "evidence", t.slug, t.revision, "report.json"),
              {},
            )
          : {};
        const shots = (k: "desktop" | "phone") =>
          (report.detail?.[k]?.steps ?? []).map((s) => `/login-dev/evidence/${t.slug}/${t.revision}/${s.file.split("/").pop()}`);
        const open = Object.values(t.findings ?? {}).filter((f) => f.status === "OPEN");
        return (
          <section
            key={t.slug}
            style={{
              background: "#fbf6ef",
              border: "1.5px solid #2a2622",
              borderRadius: 14,
              boxShadow: "0 5px 0 #e2d6c6, 0 5px 0 1.5px #2a2622",
              padding: 18,
              marginBottom: 28,
            }}
          >
            <div style={{ display: "flex", gap: 12, alignItems: "baseline", flexWrap: "wrap" }}>
              <h2 style={{ fontSize: 18, fontWeight: 800 }}>{meta?.title ?? t.slug}</h2>
              <span style={{ color: "#6f665c" }}>
                {meta?.section} · type {t.type} · rev {t.revision ?? "-"}
              </span>
              <b style={{ color: tone(t.status) }}>{t.status}</b>
              <a href={`/login-dev/lesson/${t.slug}`} style={{ marginLeft: "auto", color: "#2f4f9a" }}>
                open lesson →
              </a>
            </div>
            <p style={{ fontSize: 13, margin: "8px 0" }}>
              {Object.entries(t.checks ?? {}).map(([k, v]) => (
                <span key={k} style={{ marginRight: 12, color: tone(v.revision === t.revision ? v.status : "STALE") }}>
                  {k}: {v.revision === t.revision ? v.status : "stale"}
                </span>
              ))}
              {Object.entries(t.results ?? {}).map(([k, v]) => (
                <span key={k} style={{ marginRight: 12, color: tone(v.revision === t.revision ? v.status : "STALE") }}>
                  {k}: {v.revision === t.revision ? v.status : "stale"}
                </span>
              ))}
              <span style={{ color: "#6f665c" }}>
                · invocations {t.counters?.invocations} · refinement {t.counters?.refinement}
              </span>
            </p>
            {open.length > 0 && (
              <ul style={{ fontSize: 13, margin: "6px 0 10px 18px" }}>
                {open.map((f) => (
                  <li key={f.id}>
                    <b>{f.severity}</b> ({f.reviewer}) expected {f.expected}; actual {f.actual}
                  </li>
                ))}
              </ul>
            )}
            {(["desktop", "phone"] as const).map((k) => (
              <div key={k} style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 6 }}>
                {shots(k).map((src, i) => (
                  <a key={src} href={src} target="_blank" title={`${k} step ${i + 1}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt={`${k} step ${i + 1}`}
                      style={{ height: k === "desktop" ? 150 : 190, border: "1.5px solid #cdbfab", borderRadius: 8 }}
                    />
                  </a>
                ))}
              </div>
            ))}
          </section>
        );
      })}
    </main>
  );
}
