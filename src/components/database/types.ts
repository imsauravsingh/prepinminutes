export interface DatabaseTable {
  name: string;
  columns: string[];
  /** `opens`: makes the row clickable; a click shows that frame of the scenario (by index). */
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
}

export interface DatabaseFrame {
  /** "chain": every frame lays out only its own tables, left to right (downwards on phones), like frames that use `linkFrom`. */
  layout?: "chain";
  /** Side-panel text for this frame (see `plain.stages`): paragraphs split by a blank line. */
  explain?: string;
  /** With `plain.bubbles`: plain words in a comic-style speech bubble over the tables, pointing at the newest table. */
  bubble?: string;
  /** The table the side panel is explaining: the dotted line points to it. Defaults to the frame's last table. */
  explains?: string;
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
  /**
   * The look. "clean" (opt-in): card background without the grid, one bordered layer around heading, tables and caption,
   * bold green table headers, white card bodies. Left out, the database look. Meant to be used with `plain`.
   */
  panel?: "clean";
  /** Behaviour for tables that are not about a database: hides the SQL box, renames the picker and the event strip. */
  plain?: {
    /** Largest zoom when the camera fits the tables (default 1.2). Raise it for a small table that must be easy to read. */
    zoom?: number;
    /** The lesson gives this scene a shorter stage (one short table). */
    compact?: boolean;
    /** The camera fits all tables, also on phones, instead of following the changes. */
    fitAll?: boolean;
    /** Database-type scenes: the lesson shows `frame.sql` in its side panel under this name (for example "Redis"; "" for none) and drops the speed buttons. */
    query?: string;
    /** Show each frame's `bubble` as a speech bubble over the tables (needs a host that renders PrepDBBubble). */
    bubbles?: boolean;
    /** Label on the bubble (default "Client says"). */
    bubbleWho?: string;
    picker: string;
    events: string;
    /**
     * Opts into the side panel (PrepDBGuide): the parts of the first scenario; `from` is the first frame of each part.
     * The panel shows the part's name (a leading "1 · " is dropped) and the current frame's `label`, `note`, `explain`.
     */
    stages?: { label: string; from: number }[];
  };
}
