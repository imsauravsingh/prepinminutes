import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Block, File & Object Storage (CMP024).
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 3 Types        · Side-by-side Block vs File vs Object overview
 *   2 Block Storage  · Raw 4 KB slices, edit-in-place, 1-VM limit, snapshots & resize
 *   3 File Storage   · Shared folder tree, multi-VM mount, file locks, network trade-off
 *   4 Object Storage · Flat bucket+key, replace-whole-object, presigned URL, multipart chunks, multi-copy durability
 *   5 Choose         · Match real workloads (DB files, Shared team files, User media, Backups/Logs)
 *   6 Interview      · Interactive whiteboard Q&As explicitly contrasting Block, File & Object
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
  subtitle: "Learn Block, File, and Object storage one by one — where databases, shared folders, photos, and backups belong.",
  level: "Intermediate",
  minutes: 10,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Tell Block, File, and Object storage apart using simple everyday mental models",
    "Explain why live databases need Block storage to edit tiny slices in place (<1 ms)",
    "Know when multiple servers need a shared File storage folder with file locks",
    "Use Object storage with direct upload passes (presigned URLs), chunks (multipart), and multi-copy safety",
    "Answer common interview follow-ups contrasting Block, File, and Object storage clearly",
  ],
  steps: [
    base({
      short: "3 Types",
      tag: "PROBLEM",
      title: "Block, File, or Object — 3 ways computers save data",
      scene: {
        kind: "storage-types",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "3 storage types",
        moments: [
          {
            label: "Block Storage",
            html: true,
            text:
              rpPill("Best for Databases", "info") +
              rpFlow("Database server", "Edits 1 tiny 4 KB slice (<1 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>blank SSD hard drive sliced into numbered Lego bricks</b> plugged straight into one laptop. Need to change one word? Swap just that single tiny brick in under a millisecond!",
              ) +
              rpCard(
                "what",
                "What it is",
                "Raw fixed-size disk chunks (called <i>blocks</i>, like <b>AWS EBS</b>) attached straight to one server. Super fast—built for live databases and server boot drives.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Plugs into <b>only 1 server at a time</b>—other servers cannot open its files directly.",
              ),
          },
          {
            label: "File Storage",
            html: true,
            text:
              rpPill("Best for Shared Folders", "warn") +
              rpFlow("Many servers", "Open /team/docs/report.pdf together", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>office shared Google Drive or filing cabinet</b>. Ten teammates open the exact same folders, save files, and see each other's updates right away.",
              ) +
              rpCard(
                "what",
                "What it is",
                "A classic nested folder tree (<code>/team/docs/report.pdf</code>) shared over the network (like <b>AWS EFS</b> or <b>NFS</b>) so many app servers can mount (attach/connect) the same directory.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Every save crosses the network (slower than a local disk) and costs more when storing millions of media files.",
              ),
          },
          {
            label: "Object Storage",
            html: true,
            text:
              rpPill("Best for Media & Backups", "ok") +
              rpFlow("Web / App", "Save or fetch by name key (HTTP)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>valet coat-check counter</b>. You hand over a photo or video and get a ticket name back. You can't edit inside the closet—you either grab it back or hand over a new one!",
              ) +
              rpCard(
                "what",
                "What it is",
                "One giant flat container (a <i>bucket</i>, like <b>AWS S3</b> or <b>Cloudflare R2</b>) storing whole files with a unique key and labels. Dirt-cheap per GB with practically endless space.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "You <b>cannot edit 1 tiny slice in place</b>—you replace the whole file, and web calls take ~30–100 ms (too slow for a live database).",
              ),
          },
        ],
      },
      text: ["Pick Block, File, or Object to compare how each one stores data, edits files, and fits real apps."],
      learned: 1,
    }),

    base({
      short: "Block Storage",
      tag: "TECHNIQUE",
      title: "Block Storage: raw fast disk slices for databases",
      scene: {
        kind: "storage-block",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Block storage",
        moments: [
          {
            label: "Block 1: Raw Numbered Disk Slices",
            html: true,
            text:
              rpPill("Raw disk · No folders yet", "info") +
              rpFlow("Cloud volume", "Sliced into 4 KB blocks [B0..B3]") +
              rpCard(
                "tip",
                "Think of it like…",
                "Buying a <b>brand-new empty notebook with numbered pages</b>. There is no folder structure yet—your server formats the drive and decides what goes on page 1, page 2, and page 3.",
              ) +
              rpCard(
                "what",
                "How it works",
                "Block storage (like <b>AWS EBS</b> or <b>Google Persistent Disk</b>) gives your server a raw virtual hard drive chopped into equal slices (usually 4 KB). Your server's operating system puts a filesystem on top.",
              ) +
              rpCard(
                "good",
                "Why it is so fast",
                "Zero folder lookups over a shared network—your server jumps straight to block <code>[B2]</code> in under 1 millisecond.",
              ),
          },
          {
            label: "Block 2: Edit One Tiny Slice In Place",
            html: true,
            text:
              rpPill("Sub-millisecond updates", "ok") +
              rpFlow("Update 1 DB row", "Overwrite ONLY [B2] (<1 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Erasing <b>one price on page 42</b> of a ledger instead of reprinting the entire 500-page book!",
              ) +
              rpCard(
                "what",
                "Why databases need this",
                "When a user changes their email in Postgres or MySQL, the database overwrites only the single 4 KB slice (<code>[B2]</code>) holding that row and flushes it straight to SSD. The other gigabytes stay untouched.",
              ) +
              rpCard(
                "why",
                "Big interview contrast",
                "Object storage forces you to re-upload the whole file. Block storage edits tiny bytes right in place.",
              ),
          },
          {
            label: "Block 3: Only 1 Server Can Plug In At a Time",
            html: true,
            text:
              rpPill("1-server (VM) limit · Watch out!", "warn") +
              rpFlow("Server 2 tries to attach", "Blocked! Owned by Server 1", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>USB flash drive</b>. You plug it into one laptop at a time—if two laptops somehow wrote to the same raw chips at the same moment, the files would turn into gibberish!",
              ) +
              rpCard(
                "what",
                "The trade-off",
                "A standard Block disk attaches to <b>one server (VM) in one data-center zone</b>. If 10 web servers all need to read and write the same shared PDFs, Block storage is the wrong fit.",
              ) +
              rpCard(
                "good",
                "How teams handle it",
                "Give each database server its own Block disk, and use File or Object storage whenever multiple servers must share files.",
              ),
          },
          {
            label: "Block 4: Snapshots & Live Resize (Safety Net)",
            html: true,
            text:
              rpPill("Backup + grow live", "ok") +
              rpFlow("Block volume", "Snapshot → Object (S3) · Grow 100→500 GB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Taking a <b>photocopy of your notebook</b> at midnight to keep in a fireproof vault—and magically adding extra blank pages whenever you run out of space.",
              ) +
              rpCard(
                "what",
                "How cloud backups work",
                "Cloud providers let you take a <b>snapshot</b> (a point-in-time backup stored cheaply in Object Storage) and expand your Block disk from 100 GB to 500 GB without shutting down your database.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you know Block storage handles fast <i>live</i> database writes, while Object storage safely holds its cheap <i>backups</i>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Block Storage Write & Backup Flow",
        subtitle: "How a live database updates one tiny 4 KB slice in under a millisecond and backs it up safely.",
        chain: ["DB write", "Block [B2]", "SSD flush", "Snapshot backup"],
        items: [
          { badge: "Write", label: "Database updates 1 customer row", detail: "Only a single 4 KB page needs to change—not the whole multi-GB table.", tone: "info" },
          { badge: "Slice", label: "Overwrites raw Block [B2] in place", detail: "Direct block address means zero folder-tree traversal.", tone: "ok" },
          { badge: "Flush", label: "Commits to fast SSD / NVMe (<1 ms)", detail: "Low latency keeps transactions snappy under heavy load.", tone: "ok" },
          { badge: "Backup", label: "Nightly snapshot copied to Object Storage", detail: "Cheap, durable point-in-time backup in case the server dies.", tone: "info" },
        ],
      },
      text: ["Step through 1→4 to see how Block Storage edits tiny slices in place, why 1 VM owns it, and how snapshots back it up."],
      learned: 2,
    }),

    base({
      short: "File Storage",
      tag: "TECHNIQUE",
      title: "File Storage: one shared folder tree for many servers",
      scene: {
        kind: "storage-file",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "File storage",
        moments: [
          {
            label: "File 1: Familiar Folder & File Tree",
            html: true,
            text:
              rpPill("Folders & paths", "info") +
              rpFlow("App code", "Opens /team/docs/invoice.pdf") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>wooden office filing cabinet</b>: open the <i>Team</i> drawer, open the <i>Docs</i> folder, and pull out <i>invoice.pdf</i>.",
              ) +
              rpCard(
                "what",
                "How it works",
                "File storage organizes data into nested folders and file paths just like your laptop (following standard operating-system folder rules called <i>POSIX</i>). Apps open, rename, and list files with normal code—no special cloud library (SDK) needed.",
              ) +
              rpCard(
                "good",
                "Why existing apps love it",
                "Legacy apps and content tools (like WordPress or report generators) already expect normal folder paths like <code>/uploads/</code>.",
              ),
          },
          {
            label: "File 2: Many Servers Mount the Same Folder",
            html: true,
            text:
              rpPill("Shared by 10+ servers", "ok") +
              rpFlow("App A, B, C", "All mount /team/docs together", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>office shared Google Drive</b>. When App A saves <code>invoice.pdf</code> into <code>/team/docs</code>, App B and App C see that exact file right away!",
              ) +
              rpCard(
                "what",
                "How it works",
                "Cloud File storage (like <b>AWS EFS</b>, <b>Azure Files</b>, or network folder protocols <b>NFS / SMB</b>) lets dozens or hundreds of web servers attach to the exact same shared directory simultaneously.",
              ) +
              rpCard(
                "why",
                "Big contrast vs Block",
                "Block storage plugs into 1 server like a USB stick. File storage is a shared network folder built for a whole team of servers.",
              ),
          },
          {
            label: "File 3: File Locks Prevent Messy Overwrites",
            html: true,
            text:
              rpPill("Safe teamwork", "warn") +
              rpFlow("App A writes PDF", "File lock held → App B waits", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>‘Checked Out’ tag on a shared paper form</b>. While Alice is writing on page 1, Bob waits until she returns it—so their handwriting never collides!",
              ) +
              rpCard(
                "what",
                "How it works",
                "File storage supports <b>file locks</b> so one server can safely finish editing a file before another server overwrites the same bytes.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "If 50 servers all try to lock and edit the exact same hot file at once, they queue up waiting—slowing down your app.",
              ),
          },
          {
            label: "File 4: Network Hop & Scale Trade-off",
            html: true,
            text:
              rpPill("Handy · Not for petabytes", "warn") +
              rpFlow("Every open/save", "Network hop (~2–10 ms)", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Walking across the office to the <b>shared filing cabinet</b> instead of reaching into your own desk drawer. Great for sharing, just slower than your personal desk!",
              ) +
              rpCard(
                "what",
                "The real trade-off",
                "Because every read and write crosses the network, File storage is slower than local Block storage (wrong for busy databases) and pricier than Object storage when storing millions of user photos or videos.",
              ) +
              rpCard(
                "good",
                "Rule of thumb",
                "Pick File storage when <b>multiple servers truly need one shared folder path</b>; pick Object storage for huge user media.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Shared File Storage Flow",
        subtitle: "How multiple app servers safely read and write inside the exact same shared folder.",
        chain: ["App A/B/C", "Shared folder", "File lock", "Saved PDF"],
        items: [
          { badge: "Mount", label: "App A, B, and C mount /team/docs", detail: "All servers see the exact same folder tree over NFS / EFS.", tone: "info" },
          { badge: "Browse", label: "App A opens the shared folder path", detail: "Uses normal filesystem calls—no special HTTP upload code needed.", tone: "ok" },
          { badge: "Lock", label: "File lock protects the PDF during write", detail: "Prevents App B from overwriting half of App A's changes.", tone: "warn" },
          { badge: "Done", label: "Saved PDF is immediately visible to all", detail: "App B and App C can read the updated file right away.", tone: "ok" },
        ],
      },
      text: ["Step through 1→4 to see how File Storage shares one folder tree across many servers—and where it slows down."],
      learned: 3,
    }),

    base({
      short: "Object Storage",
      tag: "TECHNIQUE",
      title: "Object Storage: endless web buckets for media & backups",
      scene: {
        kind: "storage-object",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Object storage",
        moments: [
          {
            label: "Object 1: Flat Bucket + Name Key (No Real Folders)",
            html: true,
            text:
              rpPill("Infinite scale · Pennies/GB", "ok") +
              rpFlow("Web read/save (HTTP GET/PUT)", "Bucket → key: videos/trip.mp4", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>valet coat-check counter</b>. You hand in your coat (file) and get a unique ticket ID (key like <code>videos/trip.mp4</code>) plus tags (size, file type). Slashes are just part of the ticket name—there are no real nested folders!",
              ) +
              rpCard(
                "what",
                "How it works",
                "Object storage (like <b>AWS S3</b>, <b>Google Cloud Storage</b>, or <b>Cloudflare R2</b>) keeps whole files inside a flat bucket accessed over normal web requests (HTTP). It scales to billions of files for pennies per GB.",
              ) +
              rpCard(
                "good",
                "Why web apps love it",
                "Zero disk sizes to manage, zero server attachment limits—any app or <b>CDN</b> (nearby edge servers) can fetch files directly.",
              ),
          },
          {
            label: "Object 2: Replace Whole File (No In-Place Edit)",
            html: true,
            text:
              rpPill("Immutable · Replace whole", "warn") +
              rpFlow("Change 1 byte", "Upload brand-new object copy", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>sealed shipping box</b>. You cannot reach inside to change one word—you pack a fresh box and replace the old one!",
              ) +
              rpCard(
                "what",
                "Why databases can't run here",
                "Objects are <b>immutable</b> (read-only once saved). Changing a 1 GB file means uploading a new 1 GB copy, and each web call takes ~30–100 ms. That is why live databases use Block storage, never Object storage.",
              ) +
              rpCard(
                "good",
                "Bonus superpower",
                "Because objects never mutate in place, a global <b>CDN</b> (nearby edge servers) can safely cache photos and videos close to every viewer.",
              ),
          },
          {
            label: "Object 3: 5-Minute Direct Upload Pass (Presigned URL)",
            html: true,
            text:
              rpPill("Keep API servers tiny!", "ok") +
              rpFlow("App API signs pass", "Browser uploads straight to S3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>5-minute temporary warehouse visitor pass</b>! Instead of hauling a giant 2 GB sofa through your tiny front office (your API server), the receptionist hands the driver a 5-minute pass to drop it straight at the warehouse dock.",
              ) +
              rpCard(
                "what",
                "What a Presigned URL is",
                "Your App API checks that the user is logged in, then returns a temporary signed upload link (a <b>presigned URL</b>) locked to 1 file for ~5 minutes. The browser uploads straight to Object Storage—zero video bytes choke your API!",
              ) +
              rpCard(
                "bad",
                "Never do this",
                "Never stream huge user videos through your API server first—it exhausts RAM and doubles your bandwidth bill.",
              ),
          },
          {
            label: "Object 4: Mail Big Files in Chunks (Multipart Upload)",
            html: true,
            text:
              rpPill("Fast & resumable", "ok") +
              rpFlow("400 MB video", "4 × 100 MB chunks → retry 1 only", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Mailing a big sofa in 4 smaller boxes!</b> If box #3 gets soaked in the rain, you only resend box #3—you don't start the entire sofa over from scratch.",
              ) +
              rpCard(
                "what",
                "What Multipart Upload does",
                "Large files are split into parallel chunks (called <b>multipart upload</b>). Sending 4 chunks side by side is much faster, and if Wi-Fi drops at 90%, you retry only the one failed chunk before S3 joins them into 1 file.",
              ) +
              rpCard(
                "bad",
                "Hidden bill trap",
                "If a user closes their browser mid-upload, orphan chunks sit in S3 billed forever unless you add a 7-day auto-cleanup rule!",
              ),
          },
          {
            label: "Object 5: Survives Dead Drives (Multi-Copy Durability)",
            html: true,
            text:
              rpPill("99.999999999% safe", "ok") +
              rpFlow("1 file saved", "3+ copies or smart math slices", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping <b>3 full photocopies in 3 separate buildings</b>—or using a <b>smart math puzzle</b> (called <i>erasure coding</i>) that splits data into 6 pieces + 3 recovery clues so you can lose ANY 3 drives and still rebuild 100% of your file at half the disk cost!",
              ) +
              rpCard(
                "what",
                "Why S3 almost never loses files",
                "Cloud Object Storage automatically spreads copies across separate buildings (availability zones). Even if multiple hard drives or a full rack dies, your photos and backups stay completely intact.",
              ) +
              rpCard(
                "why",
                "Interview numbers to remember",
                "3× full copies = 300% disk (survives 2 dead drives). 6+3 erasure coding = only 150% disk (survives 3 dead drives!).",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Object Storage Upload & Durability Flow",
        subtitle: "How a user's browser uploads a huge video safely to S3 without choking your API servers.",
        chain: ["Browser", "Presigned pass", "Chunk upload", "S3 bucket (3+ copies)"],
        items: [
          { badge: "Request", label: "Browser asks App API to upload a video", detail: "App API verifies login and file size in ~10 ms—touches zero video bytes.", tone: "info" },
          { badge: "Pass", label: "API returns a 5-minute Presigned URL", detail: "Temporary signed pass lets the browser upload straight to S3 safely.", tone: "ok" },
          { badge: "Chunks", label: "Browser sends parallel Multipart chunks", detail: "If one chunk drops on shaky Wi-Fi, only that chunk retries (plus 7-day cleanup).", tone: "ok" },
          { badge: "Safe", label: "S3 bucket stores 3+ copies / math slices", detail: "Spread across separate buildings so dead drives never lose your file.", tone: "ok" },
        ],
      },
      text: ["Step through 1→5 to see how Object Storage works—plus direct upload passes, chunked uploads, and multi-copy safety."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "When to pick Block, File, or Object Storage",
      scene: {
        kind: "storage-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "When to pick which",
        moments: [
          {
            label: "Case 1: Live Database Files → Block Storage",
            html: true,
            text:
              rpPill("Pick Block (EBS / SSD)", "info") +
              rpFlow("Postgres / MySQL", "Tiny 4 KB edits in <1 ms", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>fast local notebook on your desk</b>—you erase and update tiny numbers hundreds of times every second.",
              ) +
              rpCard(
                "good",
                "Why Block wins",
                "Databases constantly overwrite small pages right in place. File storage adds network lag, and Object storage cannot edit in place at all.",
              ) +
              rpCard(
                "what",
                "Smart combo",
                "Keep the <i>live</i> database on Block storage, and copy nightly <b>snapshots</b> to cheap Object storage!",
              ),
          },
          {
            label: "Case 2: Shared Team & App Files → File Storage",
            html: true,
            text:
              rpPill("Pick File (EFS / NFS)", "warn") +
              rpFlow("10 app servers", "Mount /shared/pdfs together", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>office shared folder</b> where every server opens the exact same directory without rewriting legacy code.",
              ) +
              rpCard(
                "good",
                "Why File wins",
                "Multiple servers can read, write, and lock files inside one familiar folder tree right away.",
              ) +
              rpCard(
                "what",
                "When to switch later",
                "If those files grow into millions of public user uploads, move them to Object Storage + a CDN to cut costs.",
              ),
          },
          {
            label: "Case 3: User Photos & Videos → Object Storage",
            html: true,
            text:
              rpPill("Pick Object (S3 / R2)", "ok") +
              rpFlow("Browser → Presigned pass", "Chunk upload → S3 + CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>giant valet warehouse</b> built for millions of photos and 4K videos that never need tiny in-place edits.",
              ) +
              rpCard(
                "good",
                "Why Object wins",
                "Cheapest per GB, endless capacity, direct browser uploads via presigned URLs, and fast global playback through a CDN.",
              ) +
              rpCard(
                "what",
                "Watch out",
                "Use chunked (multipart) uploads for big videos and a 7-day auto-cleanup rule for abandoned uploads.",
              ),
          },
          {
            label: "Case 4: Backups, Logs & Archives → Object Storage",
            html: true,
            text:
              rpPill("Pick Object (Archive tier)", "ok") +
              rpFlow("Nightly dumps & logs", "Write once → cheap multi-copy", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>climate-controlled vault</b> where you store old tax records for years at a tiny monthly fee.",
              ) +
              rpCard(
                "good",
                "Why Object wins",
                "Written once and rarely read. Cloud Object Storage protects it with smart math recovery (erasure coding) across multiple buildings for pennies per terabyte.",
              ) +
              rpCard(
                "what",
                "Extra win",
                "Attach lifecycle rules to automatically move 30-day-old logs into even cheaper cold archive tiers.",
              ),
          },
        ],
      },
      text: ["Click each real-world workload to see whether Block, File, or Object Storage is the right fit."],
      learned: 5,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Block, File & Object Storage in an interview",
      scene: {
        kind: "storage-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full Flow: How to Explain Block, File & Object Storage",
            html: true,
            text:
              rpPill("30-second answer", "ok") +
              rpFlow("Workload", "Block (DB) · File (Shared) · Object (Media)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Block</b> is a fast personal SSD notebook, <b>File</b> is an office shared folder, and <b>Object</b> is a giant valet warehouse for media and backups.",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I pick storage by how the app reads and writes. I use <b>Block storage</b> (EBS) for live databases that edit tiny slices in place, <b>File storage</b> (EFS/NFS) when multiple servers must share one folder tree, and <b>Object storage</b> (S3/R2) for user media and backups—using presigned URLs and multipart chunks for large uploads.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "You explain plain access patterns first instead of just rattling off cloud product names!",
              ),
          },
          {
            label: "Q1: Why Run Postgres on Block Storage Instead of Object or File Storage?",
            html: true,
            text:
              rpPill("Databases → Block", "info") +
              rpFlow("Postgres", "Block (<1 ms edit) ✓ · Object/File ✕", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Editing one number in a <b>desk ledger</b> (Block) instead of sealing and re-shipping the whole box (Object) or walking across the office (File).",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Postgres constantly updates tiny 4–8 KB pages in place. <b>Block storage</b> (like EBS) lets it overwrite one slice in under a millisecond. <b>Object storage</b> (S3) cannot edit in place and has ~30–100 ms web latency, while <b>File storage</b> adds network hops and servers waiting in line for locks (lock contention).”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never put live Postgres data files on Object storage just because it is cheaper—use Block for live data, and Object only for backups!",
              ),
          },
          {
            label: "Q2: 10 App Servers Need Shared PDFs — File, Block, or Object Storage?",
            html: true,
            text:
              rpPill("Shared folders → File", "warn") +
              rpFlow("10 servers + /pdfs", "File Storage (EFS/NFS) ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving 10 coworkers one <b>shared office folder</b> so everyone sees new PDFs right away without rewriting the app.",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“If the app expects a real shared folder path like <code>/shared/pdfs</code> across 10 servers, I pick <b>File storage</b> (EFS/NFS) because <b>Block storage</b> attaches to only 1 server at a time. If we are building a new cloud app with millions of public PDFs, I would use <b>Object storage</b> (S3) + URLs instead.”</i>",
              ) +
              rpCard(
                "good",
                "Extra credit detail",
                "Naming both the drop-in File storage choice AND the modern Object storage alternative shows strong judgment!",
              ),
          },
          {
            label: "Q3: How to Store 10 Million User Photos & Videos (Object vs File vs Block)?",
            html: true,
            text:
              rpPill("Huge media → Object", "ok") +
              rpFlow("Browser → Signed pass", "Multipart → Object (S3) + CDN", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing users a <b>5-minute warehouse pass</b> to mail sofa-sized videos in 4 small boxes straight to the vault—never through your tiny front desk!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Always <b>Object storage</b> (S3/R2)—<b>Block</b> and <b>File</b> storage are too costly and hard to scale to 10M files. My API returns a short-lived <b>presigned URL</b> so the browser uploads straight to Object storage in <b>multipart chunks</b> (with 7-day orphan cleanup), and viewers watch via a <b>CDN</b>.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never stream big user videos through your API servers—and always mention auto-cleaning abandoned upload chunks!",
              ),
          },
          {
            label: "Q4: Can Two Servers Share One Block Storage Disk Instead of File or Object Storage?",
            html: true,
            text:
              rpPill("1-VM rule · Corruption risk", "bad") +
              rpFlow("2 VMs on 1 Block disk", "Corrupts data! Use File or Object", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Plugging one <b>USB stick into two laptops at once</b>—both laptops write over each other's pages without knowing, scrambling the whole drive!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Normally no! Standard <b>Block storage</b> attaches to one server at a time because a regular filesystem assumes it is the sole owner—two servers writing raw blocks together corrupts data. Whenever multiple servers must share files, use <b>File storage</b> (with locks) or <b>Object storage</b> (over HTTP).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Tests whether you truly understand the physical difference between raw Block slices and managed File or Object layers.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions contrasting Block, File, and Object storage."],
      learned: 5,
    }),
  ],
};
