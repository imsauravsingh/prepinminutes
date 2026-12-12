/** A label with a short explanation under it. Keep the note under about 24 characters. */
export type Named = { name: string; note: string };

/** What a part of the picture can point at. Selecting the part lights that place up on the canvas. */
export type PartTarget =
  | "step-0"
  | "step-1"
  | "step-2"
  | "repeat"
  | "box"
  | "tools"
  | "memory"
  | "checks"
  | "queue"
  | "workers"
  | "gate"
  | "out"
  | "owner"
  | "save"
  | "store"
  | "next"
  | "heal";

export type WorkflowLevel = {
  name: string;
  /** Short name for phones. */
  short: string;
  /** What this level adds to the one before, e.g. "Run many at once". */
  adds?: string;
  text: string;
  parts: { at: PartTarget; name: string; text: string; /** What to look for on the canvas. */ watch: string }[];
};

export type WorkflowEvent =
  "begin" | "pick" | "headStart" | "retry" | "pass" | "review" | "approve" | "live" | "save" | "alert" | "alertQueued";

/**
 * One system, explained at four zoom levels: a loop, the box around it, many of them in a line, and the
 * feedback that improves the next run. Every level shows the same running simulation.
 */
export type WorkflowLesson = {
  kind: "workflow";
  title: string;
  loop: { centre: string; steps: [Named, Named, Named] };
  worker: { label: string; box: Named; tools: Named; memory: Named; checks: Named & { items: [string, string, string] } };
  line: {
    queue: string;
    workers: string;
    gate: Named & { icon: "person" | "check" };
    out: { name: string; count: string; chart: string };
    owner?: Named;
  };
  feedback: {
    save: Named;
    store: { name: string; count: string };
    next: Named;
    heal: Named;
    steps: [string, string, string, string];
  };
  levels: [WorkflowLevel, WorkflowLevel, WorkflowLevel, WorkflowLevel];
  /** "id · topic", in queue order. One run ends when all of them are through. */
  tasks: string[];
  /** Urgent work raised by the live system. It goes to the front of the queue. */
  alerts: string[];
  /** Status line for each event. {task} is the task id. */
  say: Record<WorkflowEvent, string>;
};
