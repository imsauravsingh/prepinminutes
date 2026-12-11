import type { Lesson, LessonStep } from "@/components/lessons/types";
import type { LiveSim, TraceSim } from "@/components/sim/types";

/*
 * Storage systems: block, file and object storage. The candidate leaves able to compare the three, match workloads to them,
 * explain keys / immutability / versioning, multipart upload, the presigned-URL upload flow, and replication vs erasure coding.
 * Engines per step: 1 Board columns · 2 Board pick · 3 diagram + focus · 4 PrepSim trace · 5 diagram + focus ·
 * 6 PrepSim live (switches are exclusive, so each switch is one scheme + failed-drive combination) · 7 Board flip · 8 Board pick (recap).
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
  metricsSpec: [{ id: "app", label: "Bytes via app", icon: "server" }],
  learn: [
    "Compare block, file and object storage and match a workload to each",
    "Explain keys, prefixes, immutable objects and versioning",
    "Explain multipart upload and why unfinished parts must be aborted",
    "Walk the presigned-URL upload flow with a CDN for reads",
    "Compare replication with erasure coding, and use lifecycle tiers to cut cost",
    "Design storage for a video platform out loud",
  ],
  steps: [
    base({
      short: "Three kinds",
      tag: "PROBLEM",
      title: "Block, file and object: what each one hands you",
      text: [
        "Reveal each row. <b>Block</b> is raw fixed-size chunks a server formats. <b>File</b> is a shared hierarchy with POSIX rules. <b>Object</b> is whole blobs by key over HTTP.",
        "Latency and cost rows are <b>relative orders of magnitude, not prices</b> (illustrative). Block is fastest and dearest per GB, object is slowest to first byte and cheapest.",
        "Examples: EBS is block, EFS or NFS is file, S3 is object.",
      ],
      learned: 1,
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
      short: "Match it",
      tag: "TECHNIQUE",
      title: "Which storage for which workload",
      text: [
        "Pick a workload, then reveal the choice. The <b>deciding property</b> is the reason, not the product name.",
        "Databases do <b>random small writes</b> and need low latency, so they sit on block. Shared directories need <b>POSIX paths and locking</b>, so file. Photos and backups are big, written once and read whole, so <b>object wins on scale and cost</b>.",
      ],
      learned: 1,
      board: {
        mode: "pick",
        prompt: "Which workload do you want to decide?",
        start: null,
        options: [
          {
            id: "db",
            label: "Postgres data volume (trap)",
            rows: [
              ["Tempting", "Object storage: cheap and huge", "bad"],
              ["Better", "Block volume on one server", "good"],
              ["Deciding", "Random small writes, low latency"],
            ],
            verdict:
              "A database edits pages in place. An object store replaces whole objects, so each small write would rewrite a whole object. Use block, archive to object.",
          },
          {
            id: "cfg",
            label: "Shared config directory, 20 servers",
            rows: [
              ["Tempting", "One block volume per server", "bad"],
              ["Better", "File storage, one shared mount", "good"],
              ["Deciding", "POSIX paths and locking"],
            ],
            verdict: "Block volumes are not shared across servers. NFS-style file storage gives all 20 the same tree with locks.",
          },
          {
            id: "photos",
            label: "User photo uploads",
            rows: [
              ["Tempting", "File share behind the API", "bad"],
              ["Better", "Object store, CDN in front", "good"],
              ["Deciding", "Scale, cost, whole-file reads"],
            ],
            verdict: "Photos are written once and read whole. Object storage scales without limits and costs least per GB.",
          },
          {
            id: "backup",
            label: "Nightly backups",
            rows: [
              ["Tempting", "Keep on the database volume", "bad"],
              ["Better", "Object store with object lock", "good"],
              ["Deciding", "Immutable, cheap, durable"],
            ],
            verdict:
              "Backups are never edited, which fits immutable objects. Object lock (WORM) stops deletion, and old ones move to cheaper tiers.",
          },
        ],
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
      sim: MPU_SIM,
    }),
    base({
      short: "Upload flow",
      tag: "SOLUTION",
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
        "The price: a rebuild must <b>read k pieces</b> and use CPU. Providers quote 11 nines of durability as a design target, not a promise, and it is not availability (see availability-reliability-durability).",
      ],
      learned: 5,
      sim: DURABILITY_SIM,
    }),
    base({
      short: "Recall",
      tag: "TECHNIQUE",
      title: "Facts to have ready",
      text: [
        "Tap each card. <b>Lifecycle tiers</b> move cold data to cheaper storage: hot, infrequent access, archive. Archive is cheaper to hold but slower or paid to retrieve, and rules can expire data.",
        "A tier is a cost lever for data nobody reads.",
      ],
      learned: 5,
      board: {
        mode: "flip",
        prompt: "Tap each card to turn it over",
        cards: [
          {
            id: "f1",
            text: "1. Lifecycle tiers",
            back: "Hot, infrequent, archive: cheaper to hold, slower or paid to read back. Rules move or expire objects.",
          },
          {
            id: "f2",
            text: "2. S3 consistency",
            back: "Strong read-after-write for PUT, DELETE and LIST. Same key: last writer wins. No atomicity across keys.",
          },
          {
            id: "f3",
            text: "3. Multipart limits",
            back: "Parts 5 MiB to 5 GiB, up to 10,000 parts, max object 48.8 TiB. Use from about 100 MB.",
          },
          {
            id: "f4",
            text: "4. Presigned URL",
            back: "Bearer token bound to bucket, key and method. Up to 7 days with IAM user credentials. Keep it minutes.",
          },
          {
            id: "f5",
            text: "5. Versioning",
            back: "An overwrite adds a new version and keeps the old one. A delete adds a marker. Old versions are billed.",
          },
          {
            id: "f6",
            text: "6. Erasure coding",
            back: "k data plus m parity: (k+m)/k storage, survives m losses. Rebuild reads k pieces.",
          },
        ],
      },
    }),
    base({
      short: "Say it",
      tag: "RECAP",
      title: "Design storage for a video platform",
      text: [
        "<b>Say it in the interview:</b> Videos are big, written once and read whole, so they go in object storage. Clients upload with multipart to a presigned URL, so bytes skip the API. A CDN serves reads. Metadata lives in a database on block storage. Durability comes from erasure coding, and old videos move to archive tiers.",
        "Next: cdn-edge-caching for the read path, and availability-reliability-durability for the nines.",
      ],
      learned: 6,
      board: {
        mode: "pick",
        prompt: "Which part of the video platform do you want to decide?",
        start: null,
        options: [
          {
            id: "upload",
            label: "Phone uploads a 5 GB video",
            rows: [
              ["Tempting", "POST through the API servers", "bad"],
              ["Better", "Presigned multipart PUT to bucket", "good"],
              ["Deciding", "App never carries the bytes"],
            ],
            verdict: "Proxying burns app bandwidth and ties up workers. Multipart also retries only the failed part.",
          },
          {
            id: "serve",
            label: "Serve a popular video",
            rows: [
              ["Tempting", "Every viewer reads the bucket", "bad"],
              ["Better", "CDN in front of the bucket", "good"],
              ["Deciding", "Hits skip the store"],
            ],
            verdict: "Hot reads belong at the edge. The store only sees misses.",
          },
          {
            id: "meta",
            label: "Titles, owners, view counts",
            rows: [
              ["Tempting", "Rewrite object metadata", "bad"],
              ["Better", "Database row pointing to the key", "good"],
              ["Deciding", "Small frequent updates"],
            ],
            verdict: "Objects are replaced whole. Keep changing facts in a database, with the key as a pointer.",
          },
          {
            id: "cold",
            label: "Videos unwatched for a year",
            rows: [
              ["Tempting", "Keep everything in the hot tier", "bad"],
              ["Better", "Lifecycle rule to an archive tier", "good"],
              ["Deciding", "Cheaper to hold, slower to read"],
            ],
            verdict: "Cold data should cost less. Accept slower or paid retrieval, and expire what you never need.",
          },
          {
            id: "dur",
            label: "Durability at petabyte scale",
            rows: [
              ["Tempting", "3x replication everywhere", "bad"],
              ["Better", "Erasure coding such as 10+4", "good"],
              ["Deciding", "1.4x space, survives 4 losses"],
            ],
            verdict: "Erasure coding saves space against 3.0x copies. The cost is rebuild reads and CPU.",
          },
        ],
      },
    }),
  ],
};
