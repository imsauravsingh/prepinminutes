import type { DatabaseLesson, DatabaseTable } from "./types";

const original: DatabaseTable = {
  name: "cart_items", columns: ["cart_id", "item", "qty"],
  rows: [
    { id: "11", cells: [7, "Notebook", 2] },
    { id: "12", cells: [9, "Brush", 3] },
    { id: "13", cells: [7, "Pen set", 1] },
  ],
};
const updated: DatabaseTable = {
  ...original, rows: [...original.rows, { id: "14", cells: [7, "Paper clips", 1] }],
};
function selectCart(source: DatabaseTable): DatabaseTable {
  return { name: "Query result", columns: ["item", "qty"],
    rows: source.rows.filter(row => row.cells[0] === 7).map(row => ({ id: row.id, cells: row.cells.slice(1) })) };
}
const before = selectCart(original);
const after = selectCart(updated);
const empty = { ...before, rows: [] };
const sql = "SELECT item, qty FROM cart_items\nWHERE cart_id = 7 ORDER BY id;";
const view = (ranked: DatabaseTable, result?: DatabaseTable) => ({ ranked, result, appTitle: "Studio supplies" });

export const cartLesson: DatabaseLesson = {
  kind: "database", title: "How does a cart row reach the screen?",
  scenarios: [{ title: "Read and refresh a cart", frames: [
    { label: "Open cart", sql: "-- No request yet", tables: [original], delivery: view(empty),
      note: "Two carts share this table. The shopper has opened cart 7. Its screen is waiting for a read." },
    { label: "Run SELECT", sql, tables: [{ ...original, highlighted: before.rows.map(row => row.id) }], delivery: view(before),
      note: "WHERE keeps the two rows belonging to cart 7. Only item and quantity cross the query boundary." },
    { label: "Render the cart", sql, tables: [original], delivery: view(before, before),
      note: "Each returned row becomes one line in the cart. The brush belongs to cart 9." },
    { label: "Add an item", sql: "INSERT INTO cart_items (cart_id, item, qty)\nVALUES (7, 'Paper clips', 1);", tables: [updated], delivery: view(before, before),
      note: "Another session adds paper clips. The database now has four rows. The app still shows its previous two-row response." },
    { label: "Refresh cart", sql, tables: [updated], delivery: view(after, after),
      note: "The same SELECT now finds three matching rows. Paper clips appears in the result, then in the refreshed cart." },
  ] }],
};
