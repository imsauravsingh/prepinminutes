import type { ExchangeDiagram, Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Storage systems: block, file and object storage. The candidate leaves able to compare the three, match workloads to them,
 * explain keys / immutability / versioning, multipart upload, the presigned-URL upload flow, and replication vs erasure coding.
 * Engines per step (owner's pattern): 1 overview · 2 exchanges + columns · 3 diagram + focus (object anatomy) · 4 PrepSim trace ·
 * 5 diagram + focus (presigned upload path) · 6 PrepSim live (each switch is one scheme + failed-drive combination) · 7 PrepCompare ·
 * 8 exchanges + explain recap.
 * S3 facts follow the AWS S3 docs (see research file). Latency, cost and erasure-coding overheads are illustrative.
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

/** Multipart upload of a 400 MB file in 4 parts of 100 MB. Counters in MB, illustrative. */
export const MPU_SIM: TraceSim = {
  v: 1,
  kind: "trace",
  title: "Multipart upload of a 400 MB file",
  vars: [
    { id: "sent", label: "Sent (MB)" },
    { id: "resent", label: "Re-sent (MB)" },
    { id: "single", label: "Single PUT re-sends (MB)" },
    { id: "billed", label: "Unfinished parts billed (MB)" },
  ],
  tapeLabel: "Parts 1 to 4",
  tapeWide: true,
  frames: [
    {
      vars: { sent: "0", resent: "0", single: "0", billed: "0" },
      tape: ["", "", "", ""],
      note: "<b>Initiate.</b> The store returns an <b>upload id</b>. Nothing is stored as an object yet.",
    },
    {
      vars: { sent: "0", resent: "0", single: "0", billed: "0" },
      tape: ["send", "send", "send", "send"],
      note: "<b>Parts 1 to 4 go in parallel</b>, 100 MB each. Parts may arrive in any order.",
    },
    {
      vars: { sent: "300", resent: "0", single: "400", billed: "0" },
      tape: ["done", "done", "FAIL", "done"],
      tapeHot: 2,
      hot: "single",
      note: "<b>Part 3 fails.</b> A single PUT would have to restart and send all 400 MB again.",
      tone: "bad",
    },
    {
      vars: { sent: "300", resent: "100", single: "400", billed: "0" },
      tape: ["done", "done", "retry", "done"],
      tapeHot: 2,
      hot: "resent",
      note: "<b>Retry only part 3</b>: 100 MB goes again, not 400.",
      tone: "good",
    },
    {
      vars: { sent: "400", resent: "100", single: "400", billed: "0" },
      tape: ["done", "done", "done", "done"],
      note: "All four parts are stored. Each came back with an ETag the client keeps.",
    },
    {
      vars: { sent: "400", resent: "100", single: "400", billed: "0" },
      tape: ["done", "done", "done", "done"],
      note: "<b>Complete.</b> The client lists the parts and the store assembles one object. Only now can anyone GET it.",
      tone: "good",
    },
    {
      vars: { sent: "200", resent: "0", single: "0", billed: "200" },
      tape: ["done", "done", "", ""],
      hot: "billed",
      note: "<b>A second upload is abandoned</b> after 2 parts. No object exists, but 200 MB of parts is stored and billed with no expiry.",
      tone: "bad",
    },
    {
      vars: { sent: "200", resent: "0", single: "0", billed: "0" },
      tape: ["", "", "", ""],
      hot: "billed",
      note: "<b>Fix:</b> a lifecycle rule AbortIncompleteMultipartUpload (for example after 7 days) deletes the parts.",
      tone: "good",
    },
  ],
};

/** Durability lab. Pieces sit on separate drives. Rebuild read cost = pieces read per piece rebuilt; ms = 10 per piece, illustrative. */
export const SCHEMES = [
  { id: "rep", name: "3x copies", k: 1, m: 2 },
  { id: "ec63", name: "6+3 erasure coding", k: 6, m: 3 },
  { id: "ec104", name: "10+4 erasure coding", k: 10, m: 4 },
] as const;

export const DURABILITY_SIM: LiveSim = {
  v: 1,
  kind: "live",
  title: "Surviving drive failures (illustrative)",
  nodes: [
    { id: "reader", label: "Reader", color: "client" },
    { id: "front", label: "Storage front end", color: "server" },
    { id: "drives", label: "Drives", sub: "one piece per drive", color: "db" },
  ],
  paths: [
    { id: "ok", label: "Served from a surviving copy", weight: 100, hops: ["reader", "front", "drives"], ms: 20, tone: "good" },
    { id: "deg", label: "Rebuilt from pieces", weight: 0, hops: ["reader", "front", "drives"], ms: 60, tone: "warn" },
    { id: "lost", label: "Data lost, read fails", weight: 0, hops: ["reader", "front", "drives"], ms: 5, tone: "bad" },
  ],
  counters: [
    { label: "Average read (ms, illustrative)", value: "avg", warnAbove: 50 },
    { label: "Rebuilt reads (%)", value: { path: "deg", as: "pct" } },
    { label: "Data lost (%)", value: { path: "lost", as: "pct" }, warnAbove: 1 },
  ],
  switches: [
    {
      id: "rep2",
      label: "3x copies (3.0x): 2 drives fail",
      weights: { ok: 100, deg: 0, lost: 0 },
      note: "3.0x storage, survives 2 losses. 1 copy left: readable, rebuild reads 1 copy.",
    },
    {
      id: "rep3",
      label: "3x copies (3.0x): 3 drives fail",
      weights: { ok: 0, deg: 0, lost: 100 },
      note: "All 3 copies gone: not readable, data lost.",
    },
    {
      id: "ec63a",
      label: "6+3 (1.5x): 3 drives fail",
      weights: { ok: 0, deg: 100, lost: 0 },
      ms: { deg: 60 },
      note: "1.5x storage, survives 3 losses. Readable, but each rebuild reads 6 pieces and burns CPU.",
    },
    {
      id: "ec63b",
      label: "6+3 (1.5x): 4 drives fail",
      weights: { ok: 0, deg: 0, lost: 100 },
      note: "4 losses is over the 3 that 6+3 tolerates: only 5 of 9 pieces left, need 6. Data lost.",
    },
    {
      id: "ec104a",
      label: "10+4 (1.4x): 4 drives fail",
      weights: { ok: 0, deg: 100, lost: 0 },
      ms: { deg: 100 },
      note: "1.4x storage, survives 4 losses. Readable, but each rebuild reads 10 pieces.",
    },
    {
      id: "ec104b",
      label: "10+4 (1.4x): 5 drives fail",
      weights: { ok: 0, deg: 0, lost: 100 },
      note: "5 losses is over the 4 that 10+4 tolerates: only 9 of 14 pieces left, need 10. Data lost.",
    },
  ],
  rate: 2,
  scale: "1 dot stands for many reads",
};

/** Message diagrams reused across steps: one write to each kind of storage, then the video platform's upload and read path. */
const exchanges = {
  block: {
    name: "Block",
    caller: "Postgres",
    service: "Block volume (EBS)",
    messages: [
      { direction: "send", label: "Write 8 KB page at block 1,204,511" },
      { direction: "receive", label: "Done in about 1 ms · overwritten in place" },
    ],
    takeaway: "Raw numbered blocks a server formats. Fast small writes, but usually one server per volume.",
  },
  file: {
    name: "File",
    caller: "Server 7 of 20",
    service: "File share (NFS)",
    messages: [
      { direction: "send", label: "open /shared/config/app.yaml · lock · append a line" },
      { direction: "receive", label: "Saved · all 20 servers see the same tree" },
    ],
    takeaway: "A shared hierarchy with POSIX paths and locks. Costs more per GB.",
  },
  object: {
    name: "Object",
    caller: "Client",
    service: "Bucket (S3)",
    messages: [
      { direction: "send", label: "PUT img/2026/cat.jpg · whole object + metadata" },
      { direction: "receive", label: "200 OK · readable at once · a second PUT replaces it whole" },
    ],
    takeaway: "Whole blobs by key over HTTP. Cheapest per GB and practically unlimited, but no edits in place.",
  },
  backup: {
    name: "Locked backup",
    caller: "Backup job",
    service: "Bucket with object lock",
    messages: [
      { direction: "send", label: "PUT backups/2026-12-12.dump · retain 30 days" },
      { direction: "receive", label: "Stored · any delete is refused until retention ends" },
    ],
    takeaway: "Backups are never edited, which fits immutable objects. Old ones move to cheaper tiers.",
  },
  presign: {
    name: "Ask to upload",
    caller: "Phone",
    service: "App server",
    messages: [
      { direction: "send", label: "Upload video.mp4 · 5 GB" },
      { direction: "receive", label: "Presigned URLs for parts 1–50 · expire in 15 minutes" },
    ],
    takeaway: "The app checks auth and signs. It never carries the bytes.",
  },
  multipart: {
    name: "Multipart PUT",
    caller: "Phone",
    service: "Bucket",
    messages: [
      { direction: "send", label: "PUT parts 1–50 in parallel · part 17 fails, retry only 17" },
      { direction: "receive", label: "CompleteMultipartUpload · one 5 GB object" },
    ],
    takeaway: "A failed part costs one part, not the whole upload. Abort unfinished uploads with a lifecycle rule.",
  },
  cdn: {
    name: "Read through a CDN",
    caller: "Viewer",
    service: "CDN → bucket",
    messages: [
      { direction: "send", label: "GET videos/v42.mp4" },
      { direction: "receive", label: "Cache hit at the edge · the bucket never sees it" },
    ],
    takeaway: "Hot reads belong at the edge. The store only sees misses.",
  },
} satisfies Record<string, ExchangeDiagram>;

const recapDiagrams: ExchangeDiagram[] = [
  {
    name: "Final design: video platform storage",
    wide: true,
    topology: {
      width: 600,
      height: 200,
      nodes: [
        [85, 40, "Phone"],
        [300, 40, "App server", "signs, no bytes"],
        [515, 40, "Metadata DB", "block volume"],
        [300, 160, "Bucket", "10+4 erasure coded"],
        [515, 160, "CDN", "viewers GET here"],
        [85, 160, "Archive tier", "after 1 year"],
      ],
      edges: [
        [0, 1, "ask to upload"],
        [1, 2, "title, owner"],
        [0, 3, "multipart PUT"],
        [3, 2, "saved key", true],
        [4, 3, "miss only", true],
        [3, 5, "lifecycle", true],
      ],
      description:
        "The phone asks the app server for presigned URLs, then uploads parts straight to the bucket. A bucket event records the key in the metadata database on block storage. Viewers read through a CDN that only goes to the bucket on a miss, and old videos move to an archive tier.",
    },
    takeaway:
      "Bytes skip the app. Videos live in object storage, facts that change live in a database row that points to the key.",
  },
  {
    name: "Edit in place, or replace whole",
    topology: {
      nodes: [
        [65, 40, "Postgres"],
        [282, 40, "Block volume"],
        [65, 135, "Uploads"],
        [282, 135, "Bucket"],
      ],
      edges: [
        [0, 1, "8 KB page"],
        [2, 3, "whole object"],
      ],
      description:
        "Postgres overwrites 8 KB pages in place on a block volume; uploads are written to the bucket as whole objects.",
    },
    takeaway: "Databases need in-place edits, so block. Write-once files go to object storage.",
  },
  {
    name: "Erasure coding 10+4",
    topology: {
      nodes: [
        [65, 86, "Video"],
        [282, 40, "10 data", "pieces"],
        [282, 135, "4 parity", "pieces"],
      ],
      edges: [
        [0, 1, "split"],
        [0, 2, "encode"],
      ],
      description: "A video is split into 10 data pieces and 4 parity pieces on 14 drives.",
    },
    takeaway: "1.4x storage instead of 3.0x, and any 4 drives can fail. A rebuild reads 10 pieces.",
  },
];

const OVERVIEW = base({
  short: "Start here",
  tag: "PROBLEM",
  title: "Same bytes, three contracts",
  overview: {
    title: "Where should each kind of data live?",
    context:
      "A video platform stores its Postgres database, a config directory shared by 20 servers, user uploads up to 5 GB and nightly backups. They all need storage, but they write and read very differently. Ask how the data is written (small edits or whole files), who shares it, and how much of it there is.",
    options: [
      {
        name: "Block",
        interaction: "Raw fixed-size blocks a server formats and mounts.",
        useWhen: "Random small writes at low latency, such as a database volume.",
        poorFit: "Data many servers must share, or petabytes of media.",
        example: "Postgres writes 8 KB pages in place on an EBS volume in about 1 ms.",
        benefit: "Lowest latency, edits in place.",
        cost: "Dear per GB and billed as provisioned.",
        limitation: "Usually attached to one server at a time.",
      },
      {
        name: "File",
        interaction: "Files in folders over NFS or SMB, with POSIX locks.",
        useWhen: "Several servers share one directory tree.",
        poorFit: "Billions of whole files that are written once.",
        example: "20 servers mount /shared/config and see the same files.",
        benefit: "Familiar paths, shared access, edits in place.",
        cost: "Often the dearest per GB.",
        limitation: "Scales less far than object storage.",
      },
      {
        name: "Object",
        interaction: "Whole objects by key over HTTP: PUT, GET, DELETE.",
        useWhen: "Big files written once and read whole: photos, video, backups.",
        poorFit: "Databases and anything that edits small parts of a file.",
        example: "S3 stores img/2026/cat.jpg with its metadata; a CDN serves it.",
        benefit: "Practically unlimited and cheapest per GB.",
        cost: "Tens of milliseconds to first byte.",
        limitation: "No edits or renames in place: a change rewrites the object.",
      },
    ],
    stages: [
      { label: "Three kinds", summary: "Block, file and object hand you different contracts." },
      { label: "Objects", summary: "Keys, immutability, versioning, multipart." },
      { label: "Upload flow", summary: "Presigned URLs keep bytes off the app." },
      { label: "Durability", summary: "Replication or erasure coding, plus tiers." },
    ],
    comparisons: [
      {
        label: "Small edits or whole files?",
        question: "Does the workload edit bytes in place, or write whole files once?",
        cases: [
          {
            situation: "Postgres rewrites small 8 KB pages all day and needs about 1 ms latency.",
            choice: "Block volume",
            path: ["Postgres", "8 KB page write", "Overwritten in place"],
            benefit: "Fast random writes.",
            cost: "Dear per GB, and one server per volume.",
          },
          {
            situation: "Users upload photos and videos that are never edited and are read whole.",
            choice: "Object store + CDN",
            path: ["Client", "PUT whole object", "CDN serves reads"],
            benefit: "Scales without limits at the lowest cost per GB.",
            cost: "Higher first-byte latency, and no edits in place.",
          },
        ],
        exercise: {
          prompt: "Twenty app servers need to read and occasionally update the same config files. Which storage fits?",
          choices: [
            {
              label: "File storage, one shared mount",
              consequence: "All 20 see the same tree with POSIX locks. You pay more per GB, which hardly matters for config.",
            },
            {
              label: "One block volume per server",
              consequence: "Each server gets its own copy, and keeping 20 copies in sync becomes your problem.",
            },
            {
              label: "Object storage",
              consequence:
                "Possible if the app reads whole files, but there are no locks or in-place edits; every update rewrites the object.",
            },
          ],
        },
      },
    ],
  },
  text: [
    "<b>Block</b> is raw fixed-size chunks a server formats. <b>File</b> is a shared hierarchy with POSIX rules. <b>Object</b> is whole blobs by key over HTTP.",
    "Compare the three, then decide where shared config belongs. Examples: EBS is block, EFS or NFS is file, S3 is object.",
  ],
  metrics: { app: ["—"], kind: ["Match the workload"], risk: ["DB on object storage"] },
  learned: 0,
});

export const blockFileObjectLesson: Lesson = {
  slug: "block-file-object-storage",
  title: "Storage Systems: Block, File & Object Storage Architecture",
  subtitle: "Pick the right kind of storage, then explain how objects are keyed, uploaded and kept alive",
  level: "Intermediate",
  minutes: 14,
  nodes: [
    { id: "okey", label: "Key", sub: "img/2026/cat.jpg", shape: "hex", color: "lb", u: 0, v: 0 },
    { id: "ov1", label: "Object v1", sub: "data", shape: "cyl", color: "db", u: 8, v: 2 },
    { id: "ov2", label: "Object v2", sub: "data", shape: "cyl", color: "db", u: 2, v: 8 },
    { id: "ometa", label: "Metadata", sub: "type, size, tags", shape: "panel", color: "cache", u: 9, v: 9 },
    { id: "app", label: "App server", sub: "signs, no bytes", color: "server", u: 0, v: 0 },
    { id: "client", label: "Client", shape: "phone", color: "client", u: 8, v: 2 },
    { id: "cdn", label: "CDN", color: "cdn", u: 14, v: 4 },
    { id: "mdb", label: "Metadata DB", shape: "cyl", color: "db", u: 2, v: 8 },
    { id: "store", label: "Object store", sub: "bucket", shape: "cyl", color: "cache", u: 10, v: 10 },
  ],
  links: [
    { a: "okey", b: "ov1" },
    { a: "okey", b: "ov2" },
    { a: "ov1", b: "ometa" },
    { a: "app", b: "client" },
    { a: "client", b: "cdn" },
    { a: "client", b: "store" },
    { a: "store", b: "mdb" },
    { a: "cdn", b: "store" },
  ],
  metricsSpec: [
    { id: "app", label: "Bytes via app", icon: "server" },
    { id: "kind", label: "Storage", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Compare block, file and object storage and match a workload to each",
    "Explain keys, prefixes, immutable objects and versioning",
    "Explain multipart upload and why unfinished parts must be aborted",
    "Walk the presigned-URL upload flow with a CDN for reads",
    "Compare replication with erasure coding, and use lifecycle tiers to cut cost",
    "Design storage for a video platform out loud",
  ],
  steps: [
    OVERVIEW,
    base({
      short: "Three kinds",
      tag: "TECHNIQUE",
      title: "Block, file and object: what each one hands you",
      text: [
        "Open <b>Comparison table</b> and reveal each row. The deciding row is <b>Mutability</b>: only block and file edit in place.",
        "Latency and cost rows are <b>relative orders of magnitude, not prices</b> (illustrative). Block is fastest and dearest per GB, object is slowest to first byte and cheapest.",
        "Examples: EBS is block, EFS or NFS is file, S3 is object.",
      ],
      learned: 1,
      exchanges: [exchanges.block, exchanges.file, exchanges.object],
      metrics: { app: ["—"], kind: ["Block, file, object"], risk: ["Edits in place?"] },
      board: {
        mode: "columns",
        prompt: "Same bytes, three contracts",
        columns: [
          { id: "block", label: "Block" },
          { id: "file", label: "File" },
          { id: "object", label: "Object" },
        ],
        cards: [
          { id: "b1", text: "Fixed-size blocks, addressed by number", col: "block" },
          { id: "b2", text: "Raw volume a server formats and mounts", col: "block" },
          { id: "b3", text: "Overwrite any block in place", col: "block" },
          { id: "b4", text: "Lowest, around a millisecond", col: "block" },
          { id: "b5", text: "Per volume, usually one server", col: "block" },
          { id: "b6", text: "Costly per GB, billed as provisioned", col: "block" },
          { id: "f1", text: "Files in folders, byte ranges", col: "file" },
          { id: "f2", text: "NFS or SMB paths, POSIX locks", col: "file" },
          { id: "f3", text: "Edit or append bytes in place", col: "file" },
          { id: "f4", text: "Low, a few milliseconds", col: "file" },
          { id: "f5", text: "Many servers share one tree", col: "file" },
          { id: "f6", text: "Costly per GB, often above block", col: "file" },
          { id: "o1", text: "Whole object by key, plus metadata", col: "object" },
          { id: "o2", text: "HTTP API: PUT, GET, DELETE", col: "object" },
          { id: "o3", text: "Replace whole object, versions optional", col: "object" },
          { id: "o4", text: "Highest, tens of milliseconds", col: "object" },
          { id: "o5", text: "Practically unlimited, flat namespace", col: "object" },
          { id: "o6", text: "Lowest per GB", col: "object" },
        ],
        compare: {
          rows: ["Access unit", "Interface", "Mutability", "Latency", "Scale", "Cost"],
          reveal: true,
          guided: true,
          notes: [
            "The unit decides what you can do cheaply.",
            "Block needs a server to add the filesystem.",
            "Only block and file edit in place. This is why databases avoid object storage.",
            "Relative order of magnitude, illustrative.",
            "Object scales by adding keys, not by growing a volume.",
            "Object is cheapest; managed file is often dearest. Not a price list.",
          ],
          summary: {
            title: "Say it",
            points: [
              "Block: raw chunks a server formats.",
              "File: shared hierarchy with POSIX semantics.",
              "Object: whole blobs by key over HTTP.",
            ],
          },
        },
      },
    }),
    base({
      short: "Object anatomy",
      tag: "TECHNIQUE",
      title: "A key, some bytes, some metadata",
      show: ["okey", "ov1", "ov2", "ometa"],
      text: [
        "An object is <b>data plus metadata</b> under a key that is unique in its bucket. The namespace is <b>flat</b>: img/2026/ is just a prefix, not a folder.",
        "Objects are <b>immutable</b>. A PUT to an existing key replaces the whole object. You cannot edit a byte, and <b>rename or append means copy or rewrite</b>. That is why a database cannot run on S3.",
        "S3 is <b>strongly read-after-write consistent</b>: after a PUT succeeds, every read sees it. If two clients write one key at once, the <b>last writer wins</b>. There is <b>no atomicity across keys</b>. Tap the four stages.",
      ],
      learned: 2,
      focus: [
        {
          id: "key",
          label: "1 · Key",
          text: "The key finds the data and its metadata.",
          view: {
            flows: [{ from: "okey", to: "ov1", kind: "lookup", count: 1, speed: 0.4, label: "GET by key" }],
            badges: { ometa: { text: "travels with it", tone: "good" } },
            state: { ov2: "ghost" },
          },
        },
        {
          id: "overwrite",
          label: "2 · Overwrite",
          text: "Same key, a whole new object.",
          view: {
            flows: [{ from: "okey", to: "ov2", kind: "request", count: 1, speed: 0.4, label: "PUT same key" }],
            badges: { ov1: { text: "replaced, not edited", tone: "bad" } },
            state: { ov1: "ghost", ometa: "ghost" },
          },
        },
        {
          id: "version",
          label: "3 · Versioning",
          text: "With versioning on, the old object stays.",
          view: {
            flows: [{ from: "okey", to: "ov2", kind: "lookup", count: 1, speed: 0.4 }],
            badges: { ov1: { text: "old version kept", tone: "good" }, ov2: { text: "current", tone: "good" } },
          },
        },
        {
          id: "prefix",
          label: "4 · Prefix",
          text: "Folders are only a prefix in the key.",
          view: {
            captions: { okey: "img/2026/ is text, not a folder" },
            badges: { ometa: { text: "rename = copy + delete", tone: "warn" } },
            state: { ov1: "ghost", ov2: "ghost" },
          },
        },
      ],
    }),
    base({
      short: "Multipart",
      tag: "TECHNIQUE",
      title: "Upload 400 MB without starting over",
      text: [
        "<b>8 frames</b>, press the arrow. Initiate, upload parts in parallel, retry only a failed part, then complete. Sizes are illustrative.",
        "S3 limits: parts <b>5 MiB to 5 GiB</b> (the last part may be smaller), up to <b>10,000 parts</b>, so max object <b>48.8 TiB</b>. Use it from about <b>100 MB</b>.",
        "Unfinished uploads keep their parts, <b>billed, with no expiry</b>. Add a lifecycle rule AbortIncompleteMultipartUpload.",
      ],
      learned: 3,
      metrics: { app: ["—"], kind: ["Object"], risk: ["Unfinished parts billed"] },
      sim: MPU_SIM,
    }),
    base({
      short: "Upload flow",
      tag: "TECHNIQUE",
      title: "The bytes never touch your app server",
      show: ["app", "client", "cdn", "mdb", "store"],
      text: [
        "The client asks the app for an upload URL. The app checks auth and <b>signs</b> a presigned URL. The client <b>PUTs straight to the object store</b>. A store event updates the metadata DB. Reads come through a <b>CDN</b> (see cdn-edge-caching).",
        "A presigned URL is a <b>bearer token</b>, bound to bucket, key and method, and usable by anyone holding it until it expires. With IAM user credentials the limit is 7 days, and it ends sooner with temporary credentials. For uploads keep it <b>minutes</b>. It cannot be revoked, only left to expire. One PUT tops out at 5 GiB, so big files use multipart: the app signs one URL per part.",
        "Tap the four stages.",
      ],
      learned: 4,
      focus: [
        {
          id: "ask",
          label: "1 · Ask",
          text: "A tiny request, no file yet.",
          view: {
            flows: [{ from: "client", to: "app", kind: "request", count: 1, speed: 0.4, label: "want to upload" }],
            badges: { app: { text: "checks auth", tone: "good" } },
            state: { cdn: "ghost", store: "ghost", mdb: "ghost" },
            metrics: { app: ["~1 KB", "good"] },
          },
        },
        {
          id: "sign",
          label: "2 · Signed URL",
          text: "Short expiry, one key, one method.",
          view: {
            flows: [{ from: "app", to: "client", kind: "response", count: 1, speed: 0.4, label: "presigned PUT URL" }],
            badges: { client: { text: "expires in minutes", tone: "warn" } },
            state: { cdn: "ghost", store: "ghost", mdb: "ghost" },
            metrics: { app: ["~1 KB", "good"] },
          },
        },
        {
          id: "put",
          label: "3 · Direct PUT",
          text: "Bytes go client to store.",
          view: {
            flows: [
              { from: "client", to: "store", kind: "heavy", count: 3, speed: 0.4, label: "PUT file" },
              { from: "store", to: "mdb", kind: "lookup", count: 1, speed: 0.4, label: "event saves key" },
            ],
            badges: { app: { text: "no bytes", tone: "good" } },
            state: { cdn: "ghost" },
            metrics: { app: ["0 MB", "good"] },
          },
        },
        {
          id: "get",
          label: "4 · Read",
          text: "A CDN hit never reaches the store.",
          view: {
            flows: [{ from: "client", to: "cdn", kind: "request", count: 1, speed: 0.4, label: "GET" }],
            badges: { cdn: { text: "cache hit", tone: "good" } },
            state: { app: "ghost", store: "ghost", mdb: "ghost" },
            metrics: { app: ["0 MB", "good"] },
          },
        },
      ],
    }),
    base({
      short: "Durability",
      tag: "TECHNIQUE",
      title: "Survive dead drives without paying 3x",
      text: [
        "Pick a scheme and a number of failed drives. Each piece sits on its own drive. Overheads and timings are illustrative.",
        "<b>Replication</b> keeps full copies: 3 copies cost <b>3.0x</b> and survive <b>2</b> losses. <b>Erasure coding</b> splits data into k pieces plus m parity: cost <b>(k+m)/k</b>, survives <b>m</b> losses. 6+3 is 1.5x and survives 3. 10+4 is 1.4x and survives 4.",
        "The price: a rebuild must <b>read k pieces</b> and use CPU. Providers quote 11 nines of durability as a design target, not a promise, and it is not availability (see availability-reliability-durability). <b>Lifecycle tiers</b> cut cost further: hot, infrequent, archive, cheaper to hold but slower or paid to read back.",
      ],
      learned: 5,
      metrics: { app: ["—"], kind: ["Object"], risk: ["Rebuild reads"] },
      sim: DURABILITY_SIM,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which storage for which workload",
      compare: {
        subject: "The video platform",
        question: "How is the data written, who shares it, and how much is there?",
        cases: [
          {
            title: "Postgres data volume",
            signal: "Random small writes",
            bestFit: "Block",
            situation: "The metadata database edits 8 KB pages all day and needs low latency.",
            rationale:
              "A database edits pages in place; object storage would rewrite a whole object per small write. Accept the cost per GB.",
            reconsider: "Archive old dumps to object storage; keep only the live volume on block.",
            exchange: exchanges.block,
          },
          {
            title: "Shared config, 20 servers",
            signal: "POSIX paths and locks",
            bestFit: "File",
            situation: "Twenty servers read and update the same config directory.",
            rationale: "Block volumes are not shared across servers. A file share gives all 20 one tree with locks.",
            reconsider: "If the app can read config from a key, an object store or config service is cheaper.",
            exchange: exchanges.file,
          },
          {
            title: "User photo and video uploads",
            signal: "Written once, read whole",
            bestFit: "Object + CDN",
            situation: "Millions of uploads up to 5 GB, read by viewers worldwide.",
            rationale:
              "Object storage scales without limits at the lowest cost per GB. Accept higher first-byte latency; a CDN hides it.",
            reconsider: "If you need to edit parts of a file, keep a working copy on block or file storage.",
            exchange: exchanges.object,
          },
          {
            title: "Nightly backups",
            signal: "Immutable, cheap, durable",
            bestFit: "Object + object lock",
            situation: "One dump a night, kept 30 days, must survive an attacker with admin access.",
            rationale: "Backups are never edited. Object lock (WORM) refuses deletes; lifecycle rules move old ones to archive.",
            reconsider: "If restores must be instant, keep the latest one in a hot tier.",
            exchange: exchanges.backup,
          },
        ],
      },
      text: [
        "The <b>deciding property</b> is the reason, not the product name. Select each workload.",
        "Databases do random small writes, so block. Shared directories need POSIX paths, so file. Big write-once files win on scale and cost in object storage.",
      ],
      learned: 5,
      metrics: { app: ["—"], kind: ["One per workload"], risk: ["Name the trade"] },
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "Design storage for a video platform",
      exchanges: recapDiagrams,
      explain: [
        {
          label: "Evidence",
          question: "Why do videos go in object storage?",
          example:
            "Videos are big, written once and read whole. Object storage is cheapest per GB and scales without limits; S3 is strongly read-after-write consistent.",
          reasoning:
            "Objects are immutable, so changing facts such as titles and view counts live in a database row that points to the key, on block storage.",
        },
        {
          label: "Decision",
          question: "How does a 5 GB upload get there?",
          example:
            "The app checks auth and signs one presigned URL per part, valid for minutes. The phone PUTs parts straight to the bucket; a store event updates the metadata DB.",
          reasoning:
            "The app never carries the bytes. Multipart retries only a failed part (parts 5 MiB to 5 GiB, up to 10,000). A presigned URL is a bearer token that cannot be revoked, so keep it short.",
        },
        {
          label: "Change the choice",
          question: "What about durability and videos nobody watches?",
          example:
            "At petabyte scale, 3 copies cost 3.0x. Erasure coding 10+4 costs 1.4x and survives 4 lost drives (illustrative).",
          reasoning:
            "Use erasure coding and accept rebuild reads and CPU. Lifecycle rules move cold videos to archive tiers (cheaper to hold, slower or paid to read) and abort unfinished multipart uploads.",
        },
        {
          label: "Interview answer",
          question: "How would you say it in 30 seconds?",
          example:
            "“Videos go in object storage. Clients upload with multipart to presigned URLs, so bytes skip the API, and a CDN serves reads.”",
          reasoning:
            "Add the rest: “Metadata lives in a database on block storage. Durability comes from erasure coding, and old videos move to archive tiers.” Next: cdn-edge-caching, availability-reliability-durability.",
        },
      ],
      text: [
        "“Videos are big, written once and read whole, so they go in object storage. Clients upload with multipart to a presigned URL, so bytes skip the API. A CDN serves reads.”",
        "“Metadata lives in a database on block storage. Durability comes from erasure coding, and old videos move to archive tiers.”",
      ],
      learned: 6,
      metrics: { app: ["0 MB", "good"], kind: ["Object + block"], risk: ["Unfinished uploads"] },
    }),
  ],
};
