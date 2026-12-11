import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Data Serialization, Binary Formats & Schema Evolution (FND020). The candidate leaves able to say what serialization is and
 * what the format costs, compare JSON with Protobuf/Avro/MessagePack, show why binary is smaller (byte by byte), name safe and
 * breaking schema changes, explain mixed-version fleets during rolling deploys, and choose a format per situation.
 * Engines per step: 1 diagram + focus · 2 Board columns · 3 PrepSim trace · 4 PrepSim trace · 5 PrepSim live · 6 Board sort ·
 * 7 Board pick · 8 Board flip.
 * Byte counts are exact for the one tiny record shown and illustrative for real payloads. Other numbers are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Step 3: the record {id: 150, name: "Ann", active: true} in two encodings. The check recomputes every count. */
export const RECORD = { id: 150, name: "Ann", active: true };
export const JSON_PARTS = ['{"id":150,', '"name":"Ann",', '"active":true}'];
export const PROTO_PARTS = [
  ["08", "96", "01"],
  ["12", "03", "41", "6E", "6E"],
  ["18", "01"],
];

export const BYTES_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "One record, two encodings (exact for this record, illustrative for real payloads)",
  tapeLabel: "Bytes on the wire so far",
  tapeWide: true,
  pace: 3.2,
  vars: [
    { id: "format", label: "Format", text: true },
    { id: "field", label: "Field", text: true },
    { id: "bytes", label: "Bytes for this field" },
    { id: "json", label: "JSON total" },
    { id: "proto", label: "Protobuf total", text: true },
  ],
  frames: [
    {
      vars: { format: "JSON", field: "id", bytes: "10", json: "10 B", proto: "—" },
      tape: [JSON_PARTS[0]],
      hot: "json",
      note: 'The record is <b>id 150, name Ann, active true</b>. JSON writes <b>{"id":150,</b> as text: 10 bytes, and 4 of them are the name <b>"id"</b> with its quotes. Every message repeats this name.',
    },
    {
      vars: { format: "JSON", field: "name", bytes: "13", json: "23 B", proto: "—" },
      tape: [JSON_PARTS[0], JSON_PARTS[1]],
      hot: "json",
      note: '<b>"name":"Ann",</b> is 13 bytes for 3 letters of data. The word <b>name</b> travels with every record, a million records send it a million times.',
    },
    {
      vars: { format: "JSON", field: "active", bytes: "14", json: "37 B", proto: "—" },
      tape: [...JSON_PARTS],
      hot: "json",
      tone: "warn",
      note: '<b>"active":true}</b> is 14 bytes for one yes or no. JSON total: <b>37 bytes</b>. It is readable in a terminal, and it is the price of being readable.',
    },
    {
      vars: { format: "Protobuf", field: "id = 150", bytes: "3", json: "37 B", proto: "3 B" },
      tape: ["08", "96", "01"],
      tapeHot: 0,
      hot: "proto",
      note: "Protobuf sends a <b>tag byte, then the value</b>. Tag <b>0x08</b> = field 1 &lt;&lt; 3 | wire type 0 (varint). Value 150 is 1001 0110 in binary: low 7 bits first with a continue flag give <b>0x96</b>, then <b>0x01</b>. 3 bytes, no name.",
    },
    {
      vars: { format: "Protobuf", field: "name = Ann", bytes: "5", json: "37 B", proto: "8 B" },
      tape: ["08", "96", "01", "12", "03", "41", "6E", "6E"],
      tapeHot: 3,
      hot: "proto",
      note: "Tag <b>0x12</b> = field 2 &lt;&lt; 3 | wire type 2 (length-delimited), then length <b>03</b>, then the letters 41 6E 6E. 5 bytes against 13 in JSON. Fields 1 to 15 get a one-byte tag.",
    },
    {
      vars: { format: "Protobuf", field: "active = true", bytes: "2", json: "37 B", proto: "10 B" },
      tape: ["08", "96", "01", "12", "03", "41", "6E", "6E", "18", "01"],
      tapeHot: 8,
      hot: "proto",
      tone: "good",
      note: "Tag <b>0x18</b> = field 3 &lt;&lt; 3 | 0, value <b>01</b>. 2 bytes against 14. Protobuf total: <b>10 bytes</b>.",
    },
    {
      vars: { format: "Both", field: "Whole record", bytes: "—", json: "37 B", proto: "10 B (73% smaller)" },
      tape: ["08", "96", "01", "12", "03", "41", "6E", "6E", "18", "01"],
      hot: "proto",
      tone: "good",
      note: "(37 - 10) / 37 = <b>73% smaller</b> for this record. Real payloads vary: long values shrink the gain, and gzip squeezes JSON's repeated names, so the gap narrows. Both sides also need the <b>schema</b> to know field 2 is the name.",
    },
  ],
};

/** Step 4: old and new versions meeting. The tape is the schema's field numbers. */
export const EVOLVE_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Old and new versions meet (illustrative schema)",
  tapeLabel: "Field numbers in the message",
  tapeWide: true,
  pace: 3.4,
  vars: [
    { id: "change", label: "Change", text: true },
    { id: "pair", label: "Writer to reader", text: true },
    { id: "dir", label: "Compatibility", text: true },
    { id: "verdict", label: "Verdict", text: true },
  ],
  frames: [
    {
      vars: { change: "Add optional field 4 (email)", pair: "New writer to old reader", dir: "Forward", verdict: "Compatible" },
      tape: ["1 id", "2 name", "3 active", "4 email (new)"],
      tapeHot: 3,
      hot: "verdict",
      tone: "good",
      note: "The new writer sends field 4. The old reader does not know number 4, so it <b>skips it</b> and reads the rest. <b>Forward compatible</b>: old code reads new data.",
    },
    {
      vars: { change: "Add optional field 4 (email)", pair: "Old data to new reader", dir: "Backward", verdict: "Compatible" },
      tape: ["1 id", "2 name", "3 active", "4 email (missing)"],
      tapeHot: 3,
      hot: "verdict",
      tone: "good",
      note: "Old data has no field 4. The new reader uses the <b>default</b> (empty). <b>Backward compatible</b>: new code reads old data. This is why new fields are optional with a default.",
    },
    {
      vars: {
        change: "Reuse number 3: bool active becomes string plan",
        pair: "New writer to old reader",
        dir: "Forward and backward",
        verdict: "BROKEN",
      },
      tape: ["1 id", "2 name", "3 was active (bool)", "3 now plan (string)"],
      tapeHot: 3,
      hot: "verdict",
      tone: "bad",
      note: "The old reader expects field 3 as a varint and gets a length-delimited string. Depending on the library this is a parse error, a value silently dropped, or garbage with no error at all. Old stored data read by new code breaks the same way. <b>Never reuse or retype a number.</b>",
    },
    {
      vars: {
        change: "Remove field 5 (legacy) and reserve 5",
        pair: "New writer to old reader",
        dir: "Forward",
        verdict: "Compatible",
      },
      tape: ["1 id", "2 name", "3 active", "5 reserved"],
      tapeHot: 3,
      hot: "verdict",
      tone: "good",
      note: "The old reader finds field 5 missing and uses its default. <b>reserved 5</b> stops anyone adding a new field with that number later, which would clash with old data and old readers still carrying it.",
    },
    {
      vars: { change: "Add required field 6", pair: "Old data to new reader", dir: "Backward", verdict: "BROKEN" },
      tape: ["1 id", "2 name", "3 active", "6 required (absent)"],
      tapeHot: 3,
      hot: "verdict",
      tone: "bad",
      note: "Old writers never send field 6, so a reader that insists on it rejects every old message. Use <b>optional with a default</b> instead. Proto3 dropped required fields for this reason.",
    },
    {
      vars: {
        change: "Rename name to full_name, keep number 2",
        pair: "Any pair",
        dir: "Both",
        verdict: "Compatible (Protobuf)",
      },
      tape: ["1 id", "2 full_name", "3 active"],
      tapeHot: 1,
      hot: "verdict",
      tone: "warn",
      note: "Protobuf puts the <b>number</b> on the wire, not the name, so a rename is safe for binary data. It still breaks code using the old name and Protobuf's JSON form. In plain JSON the name is the key, so the same rename <b>breaks</b> every reader. Avro matches by name too and needs an alias on the reader schema.",
    },
  ],
};

/** Step 5: a rolling deploy with half the fleet on each version. Weights are percentages of traffic by outcome. */
export const FLEET_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Rolling deploy with mixed versions (all numbers illustrative)",
  rate: 2.4,
  scale: "1 dot ≈ 100 messages",
  nodes: [
    { id: "producer", label: "Producers", sub: "writers", color: "server" },
    { id: "topic", label: "Topic or queue", sub: "keeps old messages", color: "db" },
    { id: "consumer", label: "Consumers", sub: "readers", color: "server" },
  ],
  paths: [
    { id: "ok", label: "Read correctly", weight: 1, hops: ["producer", "topic", "consumer"], ms: 8, tone: "good" },
    { id: "misread", label: "Misread silently", weight: 0, hops: ["producer", "topic", "consumer"], ms: 8, tone: "warn" },
    { id: "err", label: "Decode error", weight: 0, hops: ["producer", "topic", "consumer"], ms: 8, tone: "bad" },
  ],
  counters: [
    { label: "Decode errors", value: { path: "err", as: "pct" }, warnAbove: 0.5 },
    { label: "Misread silently", value: { path: "misread", as: "pct" }, warnAbove: 0.5 },
    { label: "Read correctly", value: { path: "ok", as: "pct" } },
  ],
  switches: [
    {
      id: "add-cons",
      label: "Add field · consumers first",
      help: "Everything off is the steady state: one version everywhere.",
      weights: { ok: 1, misread: 0, err: 0 },
      note: "New consumers read old messages and use the <b>default</b> for the missing field. <b>0 errors</b>, and nothing breaks even if old and new overlap for days.",
    },
    {
      id: "add-prod",
      label: "Add field · producers first",
      weights: { ok: 1, misread: 0, err: 0 },
      note: "New producers send the extra field and old consumers <b>skip it</b>. Still <b>0 errors</b>. An additive change is safe in either order.",
    },
    {
      id: "renum-cons",
      label: "Renumber field · consumers first",
      weights: { ok: 0.5, misread: 0.5, err: 0 },
      note: "Old producers still write the old number, so new consumers find the new one empty. <b>50%</b> of messages here are read wrong with <b>no error at all</b>, the worst kind.",
    },
    {
      id: "renum-prod",
      label: "Renumber field · producers first",
      weights: { ok: 0.5, misread: 0.5, err: 0 },
      note: "New producers write the new number and old consumers do not look there. Again <b>50%</b> silently wrong. The order only decides who is wrong, not whether.",
    },
    {
      id: "type-cons",
      label: "Change type · consumers first",
      weights: { ok: 0.5, misread: 0, err: 0.5 },
      note: "New consumers expect the new type and meet old messages, including those already <b>kept in the topic</b>. <b>50%</b> decode errors here, and upgrading consumers early does not help.",
    },
    {
      id: "type-prod",
      label: "Change type · producers first",
      weights: { ok: 0.5, misread: 0, err: 0.5 },
      note: "Old consumers meet the new type and fail: <b>50%</b> decode errors here. Ship a <b>new field</b> next to the old one instead, move readers, then retire the old field.",
    },
  ],
};

export const dataSerializationLesson: Lesson = {
  slug: "data-serialization-schema",
  title: "Data Serialization, Binary Formats & Schema Evolution",
  subtitle:
    "Turn objects into bytes, know why Protobuf is smaller than JSON and change a schema without breaking services that run old code.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    {
      id: "svcA",
      label: "Service A",
      sub: "object in memory",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 0,
      v: 4,
      size: 1.0,
    },
    { id: "wire", label: "Network or queue", sub: "bytes only", shape: "queue", color: "lb", u: 7, v: 4, size: 1.0 },
    {
      id: "svcB",
      label: "Service B",
      sub: "object in memory",
      shape: "hex",
      color: "server",
      icon: "server",
      u: 14,
      v: 4,
      size: 1.0,
    },
  ],
  links: [
    { a: "svcA", b: "wire" },
    { a: "wire", b: "svcB" },
  ],
  metricsSpec: [
    { id: "size", label: "Payload size", icon: "gauge" },
    { id: "cpu", label: "CPU to encode", icon: "activity" },
  ],
  learn: [
    "Say what serialization is and what the chosen format costs",
    "Compare JSON, Protobuf, Avro and MessagePack on size, schema and readability",
    "Show why binary is smaller: field numbers and varints instead of repeated names",
    "Name safe and breaking schema changes, backward and forward",
    "Explain mixed versions in a rolling deploy and how a registry guards them",
    "Pick a format for a public API, internal RPC, event stream and data lake",
  ],
  steps: [
    base({
      short: "Objects to bytes",
      tag: "PROBLEM",
      title: "A network only carries bytes",
      show: ["svcA", "wire", "svcB"],
      state: { svcA: "ok", wire: "ok", svcB: "ok" },
      metrics: { size: ["—"], cpu: ["—"] },
      text: [
        "A service holds an <b>object</b> in memory. A network, a disk or a queue only holds <b>bytes</b>. <b>Serialize</b> turns the object into bytes, <b>deserialize</b> rebuilds it on the other side.",
        "The format you pick sets the <b>payload size</b>, which drives bandwidth and latency, the <b>CPU</b> spent encoding and decoding, and whether a person can read it while debugging. Tap the three moments.",
      ],
      focus: [
        {
          id: "encode",
          label: "1 · Serialize",
          view: {
            state: { svcA: "ok", wire: "ghost", svcB: "ghost" },
            badges: { svcA: { text: "object → bytes", tone: "good" } },
            metrics: { size: ["—"], cpu: ["Encode cost"] },
          },
          text: "Service A walks its object and writes every field out as bytes. This costs CPU on every message.",
        },
        {
          id: "cross",
          label: "2 · Cross the link",
          view: {
            state: { svcA: "ok", wire: "ok", svcB: "ghost" },
            flows: [{ from: "svcA", to: "wire", kind: "request", count: 2, speed: 0.4, label: "payload size" }],
            metrics: { size: ["37 B or 10 B"], cpu: ["—"] },
          },
          text: "Only bytes cross. A bigger payload costs bandwidth and time on every hop. The next steps show the same record at 37 bytes and at 10 (illustrative).",
        },
        {
          id: "decode",
          label: "3 · Deserialize",
          view: {
            state: { svcA: "ok", wire: "ok", svcB: "ok" },
            flows: [{ from: "wire", to: "svcB", kind: "response", count: 2, speed: 0.4 }],
            badges: { svcB: { text: "bytes → object", tone: "good" } },
            metrics: { size: ["37 B or 10 B"], cpu: ["Decode cost"] },
          },
          text: "Service B must know the layout to rebuild the object. That shared layout is the <b>schema</b>, and keeping it in step on both sides is the hard part.",
        },
      ],
      learned: 1,
    }),
    base({
      short: "Formats",
      tag: "TECHNIQUE",
      title: "Text or binary: four formats, row by row",
      text: [
        "Tap <b>Next point</b> to reveal one format at a time. The big split is <b>text vs binary</b>, and <b>schema vs no schema</b>.",
        "A schema makes small and fast possible, and also makes changing it a discipline. Thrift is a Protobuf cousin, and XML is JSON's older, heavier relative. Protobuf is the encoding; gRPC is the RPC framework that commonly uses it. A smaller payload is not automatically a faster system: measure before switching.",
      ],
      board: {
        mode: "columns",
        prompt: "Four formats: how each encodes, needs a schema, reads and fits",
        columns: [
          { id: "enc", label: "Encoding" },
          { id: "schema", label: "Schema needed" },
          { id: "read", label: "Human-readable" },
          { id: "fit", label: "Best fit" },
        ],
        compare: {
          rows: ["JSON", "Protobuf", "Avro", "MessagePack"],
          reveal: true,
          guided: true,
          notes: [
            "Names repeat in every message, so it is big, but anyone can read it. Browsers parse it natively.",
            "Field numbers on the wire plus generated code. Small and fast; the number is the contract.",
            "Values only, no names or tags. Reader and writer schemas are matched by field name, so order is not on the wire.",
            "JSON's data model in binary. A drop-in when you want smaller without adopting a schema.",
          ],
          summary: {
            title: "In short: what to say in an interview",
            points: [
              "Binary formats are smaller and faster because a <b>schema</b> replaces repeated names.",
              "JSON stays right for public and browser-facing APIs.",
              "Compression like gzip is separate and stacks on top of any encoding.",
            ],
          },
        },
        cards: [
          { id: "e1", text: "Text with field names in every message", col: "enc", tone: "good" },
          { id: "e2", text: "Binary: field number plus value", col: "enc" },
          { id: "e3", text: "Binary: values only, no names", col: "enc" },
          { id: "e4", text: "Binary encoding of JSON-like data", col: "enc" },
          { id: "s1", text: "No; optional JSON Schema", col: "schema", tone: "good" },
          { id: "s2", text: "Yes: .proto file, generated code", col: "schema" },
          { id: "s3", text: "Yes; travels with data or registry", col: "schema" },
          { id: "s4", text: "No; self-describing", col: "schema" },
          { id: "r1", text: "Yes, in any terminal", col: "read", tone: "good" },
          { id: "r2", text: "No; needs the schema to inspect", col: "read" },
          { id: "r3", text: "No; needs the schema to inspect", col: "read" },
          { id: "r4", text: "No; needs a tool to inspect", col: "read" },
          { id: "f1", text: "Public APIs, browsers, config", col: "fit", tone: "good" },
          { id: "f2", text: "Internal RPC such as gRPC", col: "fit" },
          { id: "f3", text: "Kafka events and data pipelines", col: "fit" },
          { id: "f4", text: "Compact messages, no schema effort", col: "fit" },
        ],
      },
      learned: 2,
    }),
    base({
      short: "Count bytes",
      tag: "TECHNIQUE",
      title: "Why binary is smaller: count the bytes",
      text: [
        "One small record: <b>id 150, name Ann, active true</b>. Press the arrow to step through <b>7 frames</b>: JSON field by field, then Protobuf, then both totals. Watch the two counters.",
        "Protobuf writes a <b>tag</b> (field number and wire type) then the value, and packs small integers as <b>varints</b>. The byte counts are exact for this record and illustrative for real payloads.",
      ],
      sim: BYTES_SIM,
      learned: 3,
    }),
    base({
      short: "Safe changes",
      tag: "TECHNIQUE",
      title: "Old and new versions meet: safe or broken?",
      text: [
        "<b>Backward compatible</b>: new code reads old data. <b>Forward compatible</b>: old code reads new data.",
        "Press the arrow to step through <b>6 changes</b>, each meeting an old and a new version. Read the verdict and which direction it tests. The rules: <b>add optional with a default, reserve what you remove, never reuse or retype a number</b>.",
      ],
      sim: EVOLVE_SIM,
      learned: 4,
    }),
    base({
      short: "Rolling deploy",
      tag: "SOLUTION",
      title: "Half your fleet is always old",
      text: [
        "In a rolling deploy, mobile releases and retained queue messages, <b>old and new versions run together</b> for hours or months. Producers and consumers upgrade at different times.",
        "Try the six switches. An additive change survives either order. A breaking one fails whichever side is old. The safe path is <b>expand then contract</b>: add the new field, move readers, then retire the old one.",
        "A <b>schema registry</b> checks every new schema against the old ones and rejects a breaking one at publish time, before it reaches a consumer.",
      ],
      sim: FLEET_SIM,
      learned: 5,
    }),
    base({
      short: "Pick a format",
      tag: "SOLUTION",
      title: "Which format where?",
      text: [
        "Tap a scenario, then place it. Each answer ties to <b>who reads it and how long it lives</b>.",
        "Watch the browser API: Protobuf is smaller, yet JSON is still right because every client already speaks it.",
      ],
      board: {
        mode: "sort",
        prompt: "Tap a scenario, then choose its format.",
        columns: [
          { id: "json", label: "JSON", help: "Readable, universal", tone: "good" },
          { id: "proto", label: "Protobuf / gRPC", help: "Small, generated code" },
          { id: "avro", label: "Avro + registry", help: "Schema checked for streams" },
          { id: "parquet", label: "Parquet", help: "Columnar files for analytics" },
        ],
        cards: [
          {
            id: "rest",
            text: "Public REST API used by browsers",
            col: "json",
            why: "Every browser and client parses JSON with no generated code, and humans can debug it.",
          },
          {
            id: "config",
            text: "Config file edited by humans",
            col: "json",
            why: "People must read and edit it, so readability beats size.",
          },
          {
            id: "rpc",
            text: "Internal microservice calls, many per second",
            col: "proto",
            why: "Smaller and faster, with typed generated clients and a schema both teams share.",
          },
          {
            id: "mobile",
            text: "Mobile app on a slow network, our own backend",
            col: "proto",
            why: "Fewer bytes saves bandwidth and battery, and we control both ends.",
          },
          {
            id: "events",
            text: "Kafka events read by many teams",
            col: "avro",
            why: "A registry checks compatibility at publish time, so consumers on different versions stay safe.",
          },
          {
            id: "replay",
            text: "Event history replayed by new consumers",
            col: "avro",
            why: "Old messages are kept for long, so the writer schema must be findable and checked.",
          },
          {
            id: "lake",
            text: "Analytics files in a data lake",
            col: "parquet",
            why: "Columnar files let a query read only the columns it needs and compress well.",
          },
        ],
      },
      learned: 6,
    }),
    base({
      short: "Decide four",
      tag: "SOLUTION",
      title: "Choose the safe move",
      text: [
        "Four situations. Tap one, read the tempting move, the better one and what you pay.",
        "The pattern: <b>add beside, never change in place</b>.",
      ],
      board: {
        mode: "pick",
        prompt: "Which situation do you want to decide?",
        start: null,
        options: [
          {
            id: "rename",
            label: "Rename a field consumers use",
            rows: [
              ["Tempting", "Rename it in place and deploy", "bad"],
              ["Better", "Add the new field, fill both, migrate readers, retire the old", "good"],
              ["Cost accepted", "Two fields for a while, with extra bytes"],
            ],
            verdict:
              "In JSON or Avro the name is the key, so an in-place rename breaks old readers. Expand, move readers, then contract.",
          },
          {
            id: "remove",
            label: "Remove an unused field",
            rows: [
              ["Tempting", "Delete it and reuse its number later", "bad"],
              ["Better", "Delete it and reserve the number and name", "good"],
              ["Cost accepted", "A dead number you can never use again"],
            ],
            verdict: "Old stored data and old readers may still carry that number. Reserving it blocks a clash for good.",
          },
          {
            id: "required",
            label: "A new field is mandatory",
            rows: [
              ["Tempting", "Mark it required so nobody forgets it", "bad"],
              ["Better", "Optional with a default, validate in code", "good"],
              ["Cost accepted", "The reader handles the missing case"],
            ],
            verdict:
              "Old writers never send it, so a required field rejects every old message. A default keeps both versions working.",
          },
          {
            id: "bus",
            label: "Format for a company event bus",
            rows: [
              ["Tempting", "JSON everywhere, no schema", "bad"],
              ["Better", "A schema registry with compatibility checks (Avro is common)", "good"],
              ["Cost accepted", "A registry to run and a schema to manage"],
            ],
            verdict:
              "Many teams deploy on their own clocks. A registry rejects a breaking schema before it ships. Avro is the common choice on Kafka; Protobuf or JSON Schema with a registry also work. Revisit if events stay tiny and few.",
          },
        ],
      },
      learned: 6,
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Say it in an interview",
      text: [
        "The 30-second answer: <b>Serialization turns objects into bytes for the network, disk or a queue. I use JSON for public APIs, Protobuf for internal RPC and Avro with a registry for events, because binary with a schema is smaller and faster. I only add optional fields with defaults, never reuse a field number, reserve removed ones, and let the registry reject breaking changes, since old and new versions run together.</b>",
        "Tap each card to check yourself. Next: <b>kafka-event-streaming</b> and <b>event-driven-pub-sub</b> show where the schema lives in practice.",
      ],
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "a1",
            text: "1. What serialization costs",
            sub: "size, CPU, debugging",
            back: "Objects become bytes to cross a network, disk or queue. The format sets payload size, encode and decode CPU and whether people can read it.",
          },
          {
            id: "a2",
            text: "2. Tag and varint",
            sub: "why Protobuf is small",
            back: "Tag = field number << 3 | wire type, then the value. Small ints use varints: 150 is 08 96 01. Names stay out of the message, so it is smaller.",
          },
          {
            id: "a3",
            text: "3. Backward vs forward",
            sub: "who reads what",
            back: "Backward: new code reads old data. Forward: old code reads new data. Rolling deploys and stored data need both.",
          },
          {
            id: "a4",
            text: "4. Safe and breaking changes",
            sub: "the rules",
            back: "Safe: add optional with a default, remove and reserve. Breaking: reuse or renumber a field, change a type, add a required field.",
          },
          {
            id: "a5",
            text: "5. Schema registry",
            sub: "guard for event streams",
            back: "Stores each schema version and checks a new one for compatibility at publish time, so a breaking change is rejected before consumers see it.",
          },
          {
            id: "n1",
            text: "Mention next: Kafka",
            sub: "where the schema lives",
            back: "Events stay in a topic for a long time, so consumers meet old schemas. Topics and consumer groups come in kafka-event-streaming.",
          },
          {
            id: "n2",
            text: "Mention next: pub-sub",
            sub: "delivery semantics",
            back: "Format is one half of the contract; delivery guarantees are the other. See event-driven-pub-sub.",
          },
        ],
      },
      note: {
        type: "next",
        title: "INTERVIEW CHECKLIST",
        text: "Serialize and cost · text vs binary · tag and varint · backward vs forward · add optional, reserve, never reuse · registry · JSON public, Protobuf RPC, Avro events.",
      },
      learned: 6,
    }),
  ],
};
