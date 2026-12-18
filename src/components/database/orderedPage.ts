import type { DatabaseScenario, DatabaseTable, OrderedPage } from "./types";

export function orderedPage(spec: OrderedPage, ascending: boolean, offset: number): DatabaseScenario {
  const sorted = [...spec.rows].sort((a, b) => (ascending ? a.value - b.value : b.value - a.value) || a.id - b.id);
  const page = sorted.slice(offset, offset + spec.pageSize);
  function table(rows: OrderedPage["rows"]): DatabaseTable {
    return {
      name: spec.table,
      columns: ["id", spec.labelColumn, spec.sortColumn],
      rows: rows.map((row) => ({ id: String(row.id), cells: [row.id, row.label, row.value] })),
    };
  }
  const select = `SELECT ${spec.labelColumn}, ${spec.sortColumn} FROM ${spec.table}`;
  const order = `ORDER BY ${spec.sortColumn} ${ascending ? "ASC" : "DESC"}, id ASC`;
  const project = (rows: OrderedPage["rows"]): DatabaseTable => ({
    name: "result",
    columns: [spec.labelColumn, spec.sortColumn],
    rows: rows.map((row) => ({ id: String(row.id), cells: [row.label, row.value] })),
  });
  const result = project(page);
  const delivery = { offset, limit: spec.pageSize, appTitle: spec.appTitle ?? "Application preview" };
  const source = table(spec.rows);
  return {
    title: `Page the ${spec.table}`,
    frames: [
      {
        label: "Read source",
        sql: select,
        note: "The query reads the selected fields. Watch the working rows when the sort is applied.",
        tables: [source],
        delivery: { ...delivery, ranked: project(spec.rows) },
        callouts: [{ at: "result", text: "order not guaranteed" }],
      },
      {
        label: "Order rows",
        sql: select + "\n" + order,
        note: "The working rows move into rank order. The smaller ID breaks a tie. The stored table keeps its original layout.",
        tables: [source],
        delivery: { ...delivery, ranked: project(sorted) },
        callouts: [{ at: "source", text: "the table never moves" }],
      },
      {
        label: "Return page",
        sql: select + "\n" + order + `\nLIMIT ${spec.pageSize} OFFSET ${offset}`,
        note: `Skip ${offset} ranked rows and return ${page.length}. Each returned row supplies one card in the app.`,
        tables: [{ ...source, highlighted: result.rows.map((row) => row.id) }],
        delivery: { ...delivery, ranked: { ...project(sorted), highlighted: result.rows.map((row) => row.id) }, result },
        callouts: [{ at: "app", text: `${page.length} rows → ${page.length} cards`, tone: "ok" }],
      },
    ],
  };
}
