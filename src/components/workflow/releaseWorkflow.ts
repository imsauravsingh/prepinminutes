import type { WorkflowLesson } from "./types";

const topics = {
  bug: ["checkout", "dates", "search", "login", "invoice"],
  feature: ["filters", "invites", "csv export", "dark mode", "wishlist"],
  request: ["plan limits", "pdf print", "refund note", "new address", "receipts"],
};
const kinds = ["bug", "feature", "bug", "request"] as const;

/** Demo: how one team's changes travel from an idea to the live app, and why the next change is easier. */
export const releaseWorkflow: WorkflowLesson = {
  kind: "workflow",
  title: "How a team ships software",
  loop: {
    centre: "one change",
    steps: [
      { name: "code", note: "make the change" },
      { name: "build", note: "put it together" },
      { name: "test", note: "check the result" },
    ],
  },
  worker: {
    label: "Branch",
    box: { name: "branch", note: "away from live code" },
    tools: { name: "tools", note: "what the job needs" },
    memory: { name: "cache", note: "kept between runs" },
    checks: { name: "checks", note: "decide when it is done", items: ["tests", "types", "lint"] },
  },
  line: {
    queue: "Work queue",
    workers: "Branches in progress",
    gate: { name: "review", note: "a person decides", icon: "person" },
    out: { name: "Live app", count: "shipped", chart: "work per change,\nfirst to latest" },
    owner: { name: "team lead", note: "owns the standards" },
  },
  feedback: {
    save: { name: "lesson", note: "each change leaves one" },
    store: { name: "Team playbook", count: "lessons" },
    next: { name: "next change", note: "starts further ahead" },
    heal: { name: "alert", note: "comes back as new work" },
    steps: ["Plan", "Build", "Review", "Learn"],
  },
  levels: [
    {
      name: "The change loop",
      short: "Loop",
      text: "An engineer makes one small change, builds it and tests it. If a test fails, they go round again. Everything bigger is made of this loop.",
      parts: [
        { at: "step-0", name: "Code", text: "Make one small change.", watch: "Every pass starts here." },
        {
          at: "step-1",
          name: "Build",
          text: "Turn the code into something that runs.",
          watch: "The dot stops here on its way to the tests.",
        },
        {
          at: "step-2",
          name: "Test",
          text: "Check that it works and nothing else broke.",
          watch: "A cross means not yet. A tick means done.",
        },
        { at: "repeat", name: "Repeat", text: "Go round until the tests pass.", watch: "Count the passes under the loop." },
      ],
    },
    {
      name: "The safe branch",
      short: "Branch",
      adds: "Give it walls",
      text: "The loop runs on a branch, so a broken change cannot touch the live app. Automatic checks say when the change is done, not the person who wrote it.",
      parts: [
        {
          at: "box",
          name: "Branch",
          text: "A separate copy of the code.",
          watch: "Work stays inside the wall until the checks pass.",
        },
        {
          at: "tools",
          name: "Tools",
          text: "The compiler and libraries the job needs.",
          watch: "They light up during the build step.",
        },
        {
          at: "memory",
          name: "Cache",
          text: "Earlier results that can be used again.",
          watch: "The yellow part of the bar is work that did not have to be repeated.",
        },
        {
          at: "checks",
          name: "Checks",
          text: "Tests, types and lint.",
          watch: "All three need a tick before the change can leave.",
        },
      ],
    },
    {
      name: "The delivery line",
      short: "Line",
      adds: "Run many at once",
      text: "Many branches move at the same time. Each change takes work from one queue and passes one review before it reaches users.",
      parts: [
        {
          at: "queue",
          name: "Work queue",
          text: "Bugs, features and customer requests.",
          watch: "When a branch is free, it takes the top card.",
        },
        { at: "workers", name: "Branches", text: "One change each, side by side.", watch: "Select a branch to zoom into it." },
        {
          at: "gate",
          name: "Review",
          text: "A named person decides what ships.",
          watch: "Cards line up here when branches finish faster than one person can review.",
        },
        { at: "out", name: "Live app", text: "What users have now.", watch: "Each bar is the work one change needed." },
        {
          at: "owner",
          name: "Team lead",
          text: "Sets the standards for the whole line.",
          watch: "The bracket covers every stage.",
        },
      ],
    },
    {
      name: "The learning loop",
      short: "Learn",
      adds: "Save every lesson",
      text: "Each change leaves a lesson, such as a new test or a short note. The next change starts with those lessons, so the same mistake costs less the second time.",
      parts: [
        {
          at: "save",
          name: "Lesson",
          text: "A test or a note from each change.",
          watch: "A yellow packet drops after every approval.",
        },
        {
          at: "store",
          name: "Team playbook",
          text: "One shared place that everyone can use and correct.",
          watch: "It gains a brick for each lesson.",
        },
        {
          at: "next",
          name: "Next change",
          text: "Starts with what the team already knows.",
          watch: "The bars get shorter as the playbook fills.",
        },
        {
          at: "heal",
          name: "Alert",
          text: "A problem in the live app becomes new work.",
          watch: "The live app turns red, and its fix goes to the front of the queue.",
        },
      ],
    },
  ],
  tasks: Array.from({ length: 34 }, (_, i) => {
    const kind = kinds[i % 4];
    return `${kind === "feature" ? "feat" : kind === "request" ? "ask" : "bug"} ${201 + i} · ${topics[kind][Math.floor(i / 2) % 5]}`;
  }),
  alerts: ["alert 1 · login errors", "alert 2 · slow search", "alert 3 · failed emails"],
  say: {
    begin: "Day one. The playbook is empty.",
    pick: "An engineer picked up {task}.",
    headStart: "{task} starts with a head start from the playbook.",
    retry: "{task} did not pass yet. It goes round again.",
    pass: "{task} passed its checks.",
    review: "A person is reviewing {task}.",
    approve: "{task} was approved.",
    live: "{task} is live.",
    save: "Lesson saved. The next change starts further ahead.",
    alert: "The live app raised an alert.",
    alertQueued: "The alert is first in the queue.",
  },
};
