import { Fragment, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { LessonPlayer } from "@/components/lessons/LessonPlayer";
import type { Lesson, LessonStep } from "@/components/lessons/types";

/** Filled by build.mjs: engine name → lessons that use it. */
declare const __USAGE__: Record<string, string[]>;

export interface Demo {
  label: string;
  note: string;
  /** Optional heading: demos with the same group sit together under it. */
  group?: string;
  view: () => ReactNode;
}

interface EnginePage {
  id: string;
  name: string;
  what: string;
  use: string[];
  avoid: string[];
  shape: string;
  files: string[];
  demos: Demo[];
}

function Page({ id, name, what, use, avoid, shape, files, demos }: EnginePage) {
  const [at, setAt] = useState(0);
  const lessons = __USAGE__[id] ?? [];
  const pick = (i: number) => {
    // the lesson player keeps its step in the address
    history.replaceState(null, "", window.location.pathname);
    setAt(i);
  };
  return (
    <main className="engines-page">
      <header>
        <a href="index.html">← All engines</a>
        <h1>{name}</h1>
        <p>{what}</p>
      </header>
      <div className="engines-two">
        <section className="engines-card">
          <h2>Use it when</h2>
          <ul>
            {use.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section className="engines-card">
          <h2>Do not use it when</h2>
          <ul>
            {avoid.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
      </div>
      <nav className="engines-tabs" aria-label="Demos">
        {demos.map((d, i) => (
          <Fragment key={d.label}>
            {d.group && d.group !== demos[i - 1]?.group ? <h3 className="engines-group">{d.group}</h3> : null}
            <button type="button" aria-pressed={i === at} onClick={() => pick(i)}>
              {d.label}
            </button>
          </Fragment>
        ))}
      </nav>
      <p className="engines-note">{demos[at].note}</p>
      <div className="engines-demo" key={at}>
        {demos[at].view()}
      </div>
      <div className="engines-two">
        <section className="engines-card">
          <h2>Data shape</h2>
          <pre>{shape}</pre>
        </section>
        <section className="engines-card">
          <h2>Lessons that use it ({lessons.length})</h2>
          <p>{lessons.join(", ") || "No lesson uses it yet."}</p>
          <h2>Files</h2>
          <ul>
            {files.map((f) => (
              <li key={f}>
                <code>{f}</code>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

export function enginePage(page: EnginePage) {
  document.title = `${page.name} · PrepInMinutes engines`;
  createRoot(document.getElementById("root")!).render(<Page {...page} />);
}

/**
 * A small lesson made of real steps: for each test, the first step that passes it.
 * A link's `until` is a step number, so it is moved to the new numbering.
 */
export function pick(source: Lesson, title: string, ...tests: ((s: LessonStep) => unknown)[]): Lesson {
  const found = tests.map((test) => source.steps.findIndex((s) => test(s)));
  const at = found.filter((i, k) => i >= 0 && found.indexOf(i) === k);
  if (!at.length) throw new Error(`No step for "${title}" in ${source.slug}`);
  return {
    ...source,
    title,
    subtitle: `Real steps from the lesson "${source.title}"`,
    links: source.links.map((l) => (l.until === undefined ? l : { ...l, until: at.filter((i) => i <= l.until!).length - 1 })),
    steps: at.map((i) => source.steps[i]),
  };
}

export const player = (label: string, note: string, lesson: Lesson): Demo => ({
  label,
  note,
  view: () => <LessonPlayer lesson={lesson} crumb="Engines" />,
});
