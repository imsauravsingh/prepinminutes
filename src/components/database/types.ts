export interface DatabaseTable {
  name: string;
  columns: string[];
  rows: { id: string; cells: (string | number | null)[] }[];
  highlighted?: string[];
}

export interface DatabaseFrame {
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
}
