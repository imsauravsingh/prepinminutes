export interface DatabaseTable {
  name: string;
  columns: string[];
  /** `opens`: clicking the row shows that frame of the scenario (by index). */
  rows: { id: string; cells: (string | number | null)[]; opens?: number }[];
  highlighted?: string[];
  /** Rows holding a wrong value, drawn in red. */
  wrong?: string[];
  /** "session" is what one connection sees or has written, "result" is a query's answer; the default is a stored table. */
  role?: "session" | "result";
  /** Replaces the panel's own "Database" / "Session" / "Query result" heading. */
  zoneLabel?: string;
  /**
   * Rows ("table/rowId") this table was drawn from, joined to it by a dotted line. Using it anywhere makes a chain:
   * each frame lays out only its own tables, left to right (downwards on phones), and the camera fits them all.
   */
  linkFrom?: string[];
  /** An earlier table of a chain, drawn fainter. */
  dim?: boolean;
}

export interface DatabaseFrame {
  /** Side-list text for this frame in a drill-down: what just happened and why it matters. */
  explain?: string;
  label: string;
  sql: string;
  note: string;
  tables: DatabaseTable[];
  delivery?: {
    ranked: DatabaseTable;
    result?: DatabaseTable;
    offset?: number;
    limit?: number;
    appTitle: string;
    /** A message on the wire between the app and the database. */
    packet?: "request" | "response";
  };
  /** Copies of a row travelling between tables, as "table/rowId": a read, or a commit. */
  flights?: { from: string; to: string }[];
  /** Short labels pinned to a panel once the rows have settled. `at` is "app", "source", "result" or a table name. */
  callouts?: { at: string; text: string; tone?: "ok" | "warn" }[];
}

export interface DatabaseScenario {
  title: string;
  frames: [DatabaseFrame, ...DatabaseFrame[]];
}

export interface OrderedPage {
  appTitle?: string;
  table: string;
  labelColumn: string;
  sortColumn: string;
  pageSize: number;
  rows: { id: number; label: string; value: number }[];
}

export interface DatabaseLesson {
  kind: "database";
  title: string;
  page?: OrderedPage;
  scenarios?: DatabaseScenario[];
  /** Tables that are not about a database: hides the SQL box, renames the picker and the event strip, light panels. */
  plain?: {
    picker: string;
    events: string;
    /** A short list of parts shown beside the box; `from` is the first frame of each part. */
    stages?: { label: string; from: number }[];
  };
}
