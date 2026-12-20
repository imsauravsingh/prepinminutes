import type { ReactNode } from "react";
import { NavBar } from "@/components/landing/NavBar";
import { Footer } from "@/components/landing/Footer";

export type LegalSection = { title: string; content: ReactNode };

export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string;
  updated: string;
  intro: ReactNode;
  sections: LegalSection[];
}) {
  return (
    <div className="flex flex-1 flex-col bg-[#fbf9f4]">
      <NavBar />
      <main className="flex-1 px-4 py-14 sm:px-6 sm:py-20 lg:px-[120px]">
        <article className="mx-auto max-w-3xl rounded-2xl border border-line bg-white px-6 py-8 shadow-[0_18px_50px_rgba(30,28,26,0.05)] sm:px-10 sm:py-12 lg:px-14">
          <div className="mb-10 border-b border-line pb-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.14em] text-brand">Legal</p>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{title}</h1>
            <p className="mt-4 text-sm text-ink-muted">Last updated: {updated}</p>
          </div>
          <div className="space-y-9 text-[15px] leading-7 text-ink-muted [&_a]:font-medium [&_a]:text-brand [&_a]:underline [&_a]:underline-offset-4 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-2 [&_p+p]:mt-4 [&_ul]:mt-4 [&_ul]:space-y-2">
            <p>{intro}</p>
            {sections.map((s) => (
              <section key={s.title}>
                <h2 className="mb-3 font-display text-xl font-bold text-ink">{s.title}</h2>
                {s.content}
              </section>
            ))}
          </div>
        </article>
      </main>
      <Footer />
    </div>
  );
}

export function LegalTable({ head, rows }: { head: string[]; rows: string[][] }) {
  return (
    <div className="mt-4 overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[520px] border-collapse text-left text-[14px] leading-6">
        <thead className="bg-[#fbf9f4] text-ink">
          <tr>
            {head.map((h) => (
              <th key={h} className="border-b border-line px-3 py-2 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="align-top">
              {r.map((c, i) => (
                <td key={i} className="border-b border-line px-3 py-2 last:border-b-0">
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LegalSub({ children }: { children: ReactNode }) {
  return <h3 className="mb-2 mt-5 font-semibold text-ink">{children}</h3>;
}
