import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Block, File & Object Storage (CMP024).
 * Follows the approved intermediate-lesson-upgrade gold standard:
 *   1 Three storages         · Block vs File vs Object cards + bottom-routed connector + At a glance
 *   2 Presigned Upload       · Live PrepFlow (autoPlay: true) showing Through API vs Presigned URL vs CDN
 *   3 Multipart Upload       · 4 parallel 100 MB chunks (Part 3 fails → retry 100 MB only + orphan cleanup)
 *   4 Replication vs Erasure · Visual drive array (3× Replication vs 6+3 Erasure Coding) + Rule of thumb
 *   5 Choose                 · Bespoke workload matcher (Block, File, Object + Presigned, Erasure Coding)
 *   6 Interview answer       · Reusable InterviewAnswerScene
 */
const base = (s: Omit<LessonStep, "show" | "metrics"> & Partial<Pick<LessonStep, "show" | "metrics">>): LessonStep => ({
  show: [],
  metrics: {},
  ...s,
});

const rpCard = (kind: "what" | "why" | "good" | "bad" | "tip", label: string, body: string) =>
  `<div class="rp-card" data-kind="${kind}"><small>${label}</small>${body}</div>`;
const rpFlow = (left: string, right: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<div class="rp-flow"><code>${left}</code><span aria-hidden="true">→</span><code${
    tone === "ok" || tone === "bad" || tone === "warn" ? ` class="rp-out-${tone}"` : ""
  }>${right}</code></div>`;
const rpPill = (text: string, tone: "ok" | "bad" | "warn" | "info" = "info") =>
  `<span class="rp-pill" data-tone="${tone}">${text}</span>`;

export const blockFileObjectLesson: Lesson = {
  slug: "block-file-object-storage",
  title: "Block, File & Object Storage",
  subtitle: "Where databases, shared folders, and 4K videos belong — presigned URLs, multipart upload, and erasure coding.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "client", label: "Phone / Web", shape: "crowd", color: "client", u: 0, v: 4, size: 1.0 },
    { id: "api", label: "App API", shape: "hex", color: "server", icon: "server", u: 7, v: 1.5, size: 1.0 },
    { id: "s3", label: "Object Bucket", sub: "S3 / R2", shape: "cyl", color: "db", icon: "db", u: 15, v: 4, size: 1.05 },
    { id: "cdn", label: "CDN Edge", shape: "hex", color: "cdn", icon: "server", u: 7, v: 8, size: 0.95 },
  ],
  links: [
    { a: "client", b: "api" },
    { a: "api", b: "s3", dash: true },
    { a: "client", b: "s3" },
    { a: "s3", b: "cdn" },
    { a: "cdn", b: "client" },
  ],
  metricsSpec: [
    { id: "api", label: "API bandwidth", icon: "activity" },
    { id: "cost", label: "Storage cost", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Tell Block (EBS), File (EFS/NFS), and Object (S3/R2) storage apart instantly",
    "Offload huge uploads off API servers using Presigned URLs",
    "Explain why Multipart Upload + AbortIncompleteMultipartUpload prevents wasted retries & billing",
    "Compare 3× Replication (300% disk) vs 6+3 Erasure Coding (150% disk, survives 3 dead drives)",
    "Match databases, CMS folders, videos, and backups to the right storage tier",
  ],
  steps: [
    base({
      short: "Three storages",
      tag: "PROBLEM",
      title: "Block, File or Object — three ways to store bytes",
      scene: {
        kind: "storage-types",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Storage models",
        moments: [
          {
            label: "Block Storage",
            html: true,
            text:
              rpPill("Best for Databases", "info") +
              rpFlow("Postgres VM", "Overwrites 4 KB block (<1 ms)", "ok") +
              rpCard("tip", "Think of it like…", "A <b>blank SSD plugged straight into your laptop</b>. Super fast, edit any tiny page right in place!") +
              rpCard("what", "What it is", "Raw fixed-size blocks (like <b>AWS EBS</b>) mounted by one VM at a time—built for databases and OS boot drives."),
          },
          {
            label: "File Storage",
            html: true,
            text:
              rpPill("Best for Shared Folders", "warn") +
              rpFlow("Many servers", "Mount /team/docs together", "ok") +
              rpCard("tip", "Think of it like…", "An <b>office shared folder</b> where 10 coworkers open and save files inside the exact same tree.") +
              rpCard("what", "What it is", "Hierarchical paths & folders (like <b>AWS EFS / NFS</b>) accessible from multiple app servers simultaneously."),
          },
          {
            label: "Object Storage",
            html: true,
            text:
              rpPill("Best for Media & Backups", "ok") +
              rpFlow("HTTP PUT", "Flat bucket (key → immutable blob)", "ok") +
              rpCard("tip", "Think of it like…", "A <b>valet parking garage</b>. Hand over your file, get a claim-ticket URL back—don't edit inside the car, just fetch or replace it!") +
              rpCard("what", "What it is", "Flat bucket of immutable files + metadata (like <b>AWS S3</b> or <b>Cloudflare R2</b>). Cheapest per GB and practically limitless scale."),
          },
        ],
      },
      text: ["Pick a storage model to compare latency, mutability, and real workloads."],
      learned: 1,
    }),
    base({
      short: "Presigned Upload",
      tag: "TECHNIQUE",
      title: "Stop streaming 400 MB videos through your API",
      show: ["client", "api", "s3", "cdn"],
      autoPlay: true,
      promoteFocus: true,
      sectionLabel: "Direct upload path",
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Upload & Download Flow (Presigned URL + CDN)",
        subtitle: "Keep your API servers tiny while users upload huge 4K videos at full speed.",
        chain: ["Client", "App API (Sign URL)", "Direct PUT to S3", "CDN Edge", "Viewers"],
        items: [
          { badge: "Problem", label: "Streaming 400 MB through App API crashes RAM", detail: "Your backend pays double bandwidth (user→API→S3) and blocks threads for minutes!", tone: "bad" },
          { badge: "Sign", label: "App API returns a tiny temporary Presigned URL (~10 ms)", detail: "Checks auth/size limits, signs a URL expiring in 5 minutes—never touches video bytes!", tone: "ok" },
          { badge: "Upload", label: "Client PUTs bytes directly to Object Bucket (S3)", detail: "Zero API load, supports parallel multipart chunks cleanly.", tone: "ok" },
          { badge: "Watch", label: "Viewers stream from nearest CDN Edge cache", detail: "Low latency globally and tiny origin read bills.", tone: "info" },
        ],
      },
      flows: [
        { from: "client", to: "api", kind: "heavy", count: 2, speed: 0.35, label: "400 MB!" },
        { from: "api", to: "s3", kind: "heavy", count: 2, speed: 0.35 },
      ],
      badges: { api: { text: "RAM choked!", tone: "bad" } },
      state: { cdn: "ghost" },
      text: ["Toggle the 3 paths to offload giant uploads away from your API servers."],
      learned: 2,
      focus: [
        {
          id: "proxy",
          label: "1 · Through API (Slow)",
          title: "Via API Server: Double Bandwidth & Choked RAM",
          html: true,
          view: {
            flows: [
              { from: "client", to: "api", kind: "heavy", count: 2, speed: 0.35, label: "400 MB!" },
              { from: "api", to: "s3", kind: "heavy", count: 2, speed: 0.35 },
            ],
            badges: { api: { text: "RAM choked!", tone: "bad" } },
            state: { cdn: "ghost" },
          },
          text:
            rpPill("Anti-pattern for big files", "bad") +
            rpFlow("Client", "API (400 MB!) → S3", "bad") +
            rpCard("bad", "Why this hurts", "Every byte travels through your app servers TWICE—exhausting threads, memory, and cloud egress bills."),
        },
        {
          id: "presigned",
          label: "2 · Presigned URL",
          title: "Presigned URL: Client Uploads Straight to S3",
          html: true,
          view: {
            flows: [
              { from: "client", to: "api", kind: "lookup", count: 1, speed: 0.5, label: "get signed URL" },
              { from: "client", to: "s3", kind: "request", count: 2, speed: 0.45, label: "direct PUT!" },
            ],
            badges: {
              api: { text: "10 ms · auth only", tone: "good" },
              s3: { text: "direct bytes", tone: "good" },
            },
            state: { api: "ok", s3: "ok", cdn: "ghost" },
          },
          text:
            rpPill("Production standard", "ok") +
            rpFlow("API signs URL", "Client PUT → S3 directly", "ok") +
            rpCard("good", "What is a Presigned URL?", "A temporary, cryptographically signed upload link (e.g. valid for 5 min, locked to 1 key & max size). Zero secret AWS keys ever leave your backend!"),
        },
        {
          id: "cdn",
          label: "3 · Serve via CDN",
          title: "CDN Edge: Fast Global Video Downloads",
          html: true,
          view: {
            flows: [
              { from: "s3", to: "cdn", kind: "request", count: 1, speed: 0.4 },
              { from: "cdn", to: "client", kind: "response", count: 2, speed: 0.5, label: "cached edge hit" },
            ],
            badges: { cdn: { text: "cached nearby ✓", tone: "good" } },
            state: { api: "ghost", s3: "ok", cdn: "ok" },
          },
          text:
            rpPill("Low latency · Cheap reads", "ok") +
            rpFlow("S3 origin", "CDN Edge → Viewers", "ok") +
            rpCard("tip", "Bonus tip", "Set immutable filenames (e.g. content hash) so CDNs cache videos forever without stale reads."),
        },
      ],
    }),
    base({
      short: "Multipart Upload",
      tag: "TECHNIQUE",
      title: "Upload 400 MB reliably without starting over",
      scene: {
        kind: "storage-multipart",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Chunked uploads",
        moments: [
          {
            label: "Multipart 1: Initiate Upload ID",
            html: true,
            text: rpPill("Step 1 of 5", "info") + rpFlow("Client", "Gets uploadId") + rpCard("what", "What happens", "Nothing is visible in S3 until all parts finish and complete."),
          },
          {
            label: "Multipart 2: Send 4 Chunks in Parallel",
            html: true,
            text: rpPill("4× faster!", "ok") + rpFlow("400 MB file", "4 × 100 MB chunks") + rpCard("good", "Parallel speed", "Uploading chunks side by side saturates fast Wi-Fi connections and handles files up to 5 TB."),
          },
          {
            label: "Multipart 3: Part 3 Fails — Retry Only 100 MB!",
            html: true,
            text: rpPill("Saves 300 MB!", "ok") + rpFlow("Part 3 drops", "Retry 100 MB only (not 400 MB)", "ok") + rpCard("bad", "Why Single PUT hurts", "If a single 400 MB PUT drops at 99%, you throw away 396 MB and start from zero!"),
          },
          {
            label: "Multipart 4: Retry & Assemble Complete",
            html: true,
            text: rpPill("Complete ✓", "ok") + rpFlow("Parts 1..4", "Joined into 1 object", "ok") + rpCard("what", "Atomic visibility", "Only after CompleteMultipartUpload does the full video become readable via GET."),
          },
          {
            label: "Multipart 5: Clean Up Abandoned Uploads!",
            html: true,
            text: rpPill("Hidden bill trap!", "warn") + rpFlow("Lifecycle rule", "Abort incomplete after 7 days", "ok") + rpCard("tip", "Senior interview detail", "If a user closes their browser halfway through, those orphan 100 MB parts stay billed forever unless you add an auto-cleanup lifecycle rule!"),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Multipart Upload (Resumable & Cost-Safe)",
        subtitle: "Split large files so one network hiccup never wastes an entire upload.",
        chain: ["Initiate", "4× Parallel Chunks", "Retry Failed Part", "Complete Object", "7-day Auto-Cleanup"],
        items: [
          { badge: "Split", label: "Break 400 MB into 4 × 100 MB chunks", detail: "Send in parallel; parts can arrive in any order.", tone: "info" },
          { badge: "Fail", label: "Part 3 fails → resend 100 MB only", detail: "Avoids throwing away the other 300 MB already uploaded.", tone: "ok" },
          { badge: "Join", label: "Complete call creates 1 immutable object", detail: "Object stays invisible until assembled cleanly.", tone: "ok" },
          { badge: "Rule", label: "Auto-abort orphan uploads after 7 days", detail: "Stops invisible storage bills from abandoned uploads.", tone: "warn" },
        ],
      },
      text: ["Step through 1→5 to see chunked uploads survive failures without hidden bills."],
      learned: 3,
    }),
    base({
      short: "Replication vs Erasure",
      tag: "TECHNIQUE",
      title: "How cloud storage survives dead hard drives",
      scene: {
        kind: "storage-durability",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Durability math",
        moments: [
          {
            label: "3× Replication: Simple, Costs 300% Disk",
            html: true,
            text: rpPill("300% disk · Fast", "warn") + rpFlow("1 TB file", "3 TB stored (survives 2 dead)", "ok") + rpCard("tip", "Think of it like…", "Printing <b>3 identical copies</b> of your homework and leaving them at 3 friends' houses. Zero math—just super expensive paper!"),
          },
          {
            label: "6+3 Erasure Coding: Half the Disk, More Safety!",
            html: true,
            text: rpPill("150% disk · Survives 3 dead!", "ok") + rpFlow("6 data + 3 parity", "ANY 6 rebuild the file!", "ok") + rpCard("tip", "Think of it like…", "A <b>smart math puzzle</b>: cut data into 6 slices, add 3 recovery clues—lose ANY 3 slices and still reconstruct 100% of your file!"),
          },
        ],
      },
      text: ["Compare full copies against Reed-Solomon erasure coding across simulated dead drives."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Which storage layer fits this workload?",
      scene: {
        kind: "storage-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right tier",
        moments: [
          { label: "Block (EBS): Live Postgres Database", html: true, text: rpPill("Block Storage", "info") + rpFlow("Random 4 KB writes", "<1 ms latency", "ok") + rpCard("good", "Why", "Databases edit tiny pages in place constantly—object storage is immutable.") },
          { label: "File (EFS/NFS): Shared CMS Folders", html: true, text: rpPill("File Storage", "warn") + rpFlow("10 servers", "Mount /uploads together", "ok") + rpCard("good", "Why", "Shared folder tree works drop-in for multi-server legacy apps.") },
          { label: "Object (S3): 4K User Video Uploads", html: true, text: rpPill("Object + Presigned", "ok") + rpFlow("Direct PUT", "Served via CDN", "ok") + rpCard("good", "Why", "Infinite scale, pennies per GB, zero API RAM pressure.") },
          { label: "Erasure Coding: 10 PB Cold Backups", html: true, text: rpPill("6+3 / 10+4 EC", "info") + rpFlow("150% disk", "Survives 3 dead drives", "ok") + rpCard("good", "Why", "Cuts petabyte disk spend in half vs 3× replication.") },
        ],
      },
      text: ["Match each workload to its ideal storage layer and trade-off."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to answer this in an interview",
      scene: {
        kind: "interview-answer",
        fill: true,
        expand: true,
        moments: [
          { label: "Follow-up 1: Block vs File vs Object", text: "Block (EBS) is raw fast disk chunks for databases. File (EFS/NFS) is a shared folder tree for multiple servers. Object (S3) is flat, immutable, HTTP-addressed storage for media and backups." },
          { label: "Follow-up 2: Presigned URLs", text: "Never proxy huge uploads through your API servers. Have the API authorize and return a short-lived presigned URL so the client uploads straight to S3." },
          { label: "Follow-up 3: Multipart + cleanup", text: "Split large files into parallel chunks so failures retry just 1 chunk—and always attach an AbortIncompleteMultipartUpload lifecycle rule so orphan chunks don't inflate your bill." },
          { label: "Follow-up 4: Erasure coding", text: "3× replication costs 300% disk and survives 2 failures. 6+3 erasure coding costs just 150% disk and survives 3 failures—trading a bit of CPU math during rebuilds." },
        ],
        answer: {
          sketchTitle: "Sketch this scalable media upload & delivery flow",
          sketch: [
            { label: "Client", sub: "splits 4×100 MB", tone: "client" },
            { label: "App API", sub: "signs URL only", tone: "gw" },
            { label: "S3 Bucket", sub: "6+3 erasure", tone: "data" },
            { label: "Lifecycle", sub: "7-day abort", tone: "edge" },
            { label: "CDN Edge", sub: "fast global GET", tone: "svc" },
          ],
          pitch:
            "I pick storage by access pattern: Block (EBS) for low-latency in-place database writes, File (EFS/NFS) when multiple servers must mount a shared folder tree, and Object (S3) for immutable media, backups, and planet-scale cheap storage. For large uploads, clients fetch a short-lived presigned URL from my API and upload straight to S3 in parallel multipart chunks—with a 7-day lifecycle rule to delete abandoned parts. Behind the scenes, cloud object stores use erasure coding like 6+3 instead of 3× replication to survive more dead drives at half the disk cost.",
          keywords: ["Block vs File vs Object", "presigned URL", "multipart upload", "lifecycle cleanup", "3× vs erasure coding", "CDN edge"],
          followUps: [
            { tag: "Basics", q: "Why shouldn't you run Postgres directly on S3?", a: "S3 objects are immutable with ~30–100 ms HTTP latency. Postgres constantly updates random 4–8 KB pages in place and needs sub-millisecond Block storage (EBS/NVMe)." },
            { tag: "Uploads", q: "How do you safely let users upload 5 GB videos without crashing your backend?", a: "Authenticate the user, return a short-lived presigned URL, and let the client stream multipart chunks straight to S3. Your API never touches the video bytes." },
            { tag: "Cost", q: "What hidden billing bug happens with Multipart Upload?", a: "Abandoned uploads leave invisible orphan chunks in S3 that you pay for forever. Always configure AbortIncompleteMultipartUpload (e.g. after 7 days)." },
            { tag: "Durability", q: "Why does S3 use erasure coding instead of just 3 full copies?", a: "3× replication costs 300% storage to survive 2 dead drives. 6+3 erasure coding costs just 150% storage and survives 3 dead drives!" },
          ],
          sayThis: [
            "Clearly contrast mutable Block, shared File, and immutable Object storage.",
            "Always mention Presigned URL + Multipart Upload + 7-day abort lifecycle rule.",
            "Quote the disk trade-off: 3× replication (300%, 2 fails) vs 6+3 EC (150%, 3 fails).",
          ],
          avoidThis: [
            "Streaming huge videos through API servers before writing them to S3.",
            "Running transactional OLTP databases directly on object storage.",
            "Forgetting orphan multipart cleanup or serving global media without a CDN.",
          ],
        },
      },
      text: ["Cover Block/File/Object, Presigned URLs, Multipart + cleanup, and Erasure Coding."],
      learned: 5,
    }),
  ],
};
