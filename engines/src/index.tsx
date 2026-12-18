import { createRoot } from "react-dom/client";

declare const __USAGE__: Record<string, string[]>;

const rows: [id: string, name: string, when: string][] = [
  ["prepflow-diagram", "PrepFlow diagram", "Something moves between parts."],
  ["try-it", "Try It", "\"What happens if…\" on a diagram."],
  ["board", "Board", "Compare, sort, choose or recall."],
  ["prepsim", "PrepSim", "A value changes over time."],
  ["walkthrough", "Simulation walkthrough", "Several simulations lead to one decision."],
  ["prepdb", "PrepDB", "Database rows, queries, transactions."],
  ["prepworkflow", "PrepWorkflow", "A whole running system at four zoom levels."],
  ["prepexplain", "PrepExplain", "Worked example with a reveal; overview page."],
  ["prepcompare", "PrepCompare", "The best choice depends on the situation."],
  ["decide", "PIM Decide", "Pick the fix: problem, why it happens, the fix, with the exact spot marked."],
  ["exchange", "Exchange diagrams", "Small message or box pictures side by side."],
  ["prepmotion", "PrepMotion", "Animation polish in UI. Not for content."],
  ["lesson-player", "Lesson player and button bar", "The shell around every lesson."],
  ["infographic", "Infographic", "A one-page revision poster (not a lesson step)."],
];

document.title = "PrepInMinutes engines";
createRoot(document.getElementById("root")!).render(
  <main className="engines-page">
    <header>
      <h1>Which engine when</h1>
      <p>Open a page to see the real engine run. Rebuild with npm run engines.</p>
    </header>
    <div className="engines-card">
      <table>
        <thead>
          <tr>
            <th>Engine</th>
            <th>Use it when</th>
            <th>Lessons</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(([id, name, when]) => (
            <tr key={id}>
              <td>
                <a href={`${id}.html`}>{name}</a>
              </td>
              <td>{when}</td>
              <td>{__USAGE__[id]?.length ?? 0}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </main>,
);
