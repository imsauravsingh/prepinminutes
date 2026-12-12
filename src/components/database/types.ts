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
  };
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
