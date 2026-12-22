"use client";

/*
 * Bespoke interactive visual scenes for Block, File & Object Storage:
 *   - StorageTypesScene:      Block vs File vs Object cards + bottom-routed connector + At a glance
 *   - StorageMultipartScene:  4 parallel 100 MB parts uploading a 400 MB video (retry 1 part, not all 4!)
 *   - StorageDurabilityScene: Disk array comparing 3× Replication vs 6+3 & 10+4 Erasure Coding
 *   - StorageChooseScene:     Bespoke visual workload matcher
 */
import { useState } from "react";
import s from "./StorageScene.module.css";

const TYPES = [
  {
    id: "block",
    title: "Block Storage",
    meta: "Fixed-size raw disk chunks · Fastest updates",
    heading: "Block Storage — At a glance",
    tag: "Raw Disk · Ultra Fast",
    pointers: [
      { label: "How It Stores", text: "Raw fixed-size blocks (e.g. 4 KB) attached to 1 server." },
      { label: "Edit In Place?", text: "YES — overwrite just the 4 KB block that changed!" },
      { label: "Common Tools", text: "AWS EBS, Google Persistent Disk, NVMe SSD." },
      { label: "Best Fit For", text: "Databases (Postgres/MySQL), VM boot drives, logs." },
    ],
    pro: "Sub-millisecond latency and random byte-range updates for databases.",
    con: "Usually attached to 1 VM at a time and costs more per GB.",
  },
  {
    id: "file",
    title: "File Storage",
    meta: "Shared folder tree mounted by many servers",
    heading: "File Storage — At a glance",
    tag: "Shared Folder Tree",
    pointers: [
      { label: "How It Stores", text: "Nested directories & files (/team/docs/report.pdf)." },
      { label: "Shared Access?", text: "YES — dozens of servers mount the same folder." },
      { label: "Common Tools", text: "AWS EFS, NFS, SMB, Azure Files." },
      { label: "Best Fit For", text: "Shared CMS media, legacy apps, CI build caches." },
    ],
    pro: "Drop-in folder structure multiple servers can read and write together.",
    con: "Harder to scale to billions of files across global regions.",
  },
  {
    id: "object",
    title: "Object Storage",
    meta: "Flat bucket · key → immutable file + metadata",
    heading: "Object Storage — At a glance",
    tag: "Planet Scale · Cheap",
    pointers: [
      { label: "How It Stores", text: "Flat key + bytes + metadata inside a bucket over HTTP." },
      { label: "Edit In Place?", text: "NO — immutable! Updating replaces the whole object." },
      { label: "Common Tools", text: "AWS S3, Google Cloud Storage, Cloudflare R2, MinIO." },
      { label: "Best Fit For", text: "Videos, photos, backups, static assets, data lakes." },
    ],
    pro: "Virtually infinite scale, 99.999999999% durability, pennies per GB.",
    con: "Higher latency (~30–100 ms) — never run a live Postgres DB on it.",
  },
] as const;

export function StorageTypesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), TYPES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Choose a storage type">
          {TYPES.map((t, i) => (
            <button key={t.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {i + 1}. {t.title}
            </button>
          ))}
        </div>
        <span className={s.hint}>Click a storage type or press Next</span>
      </div>

      <div className={s.grid3}>
        {/* 1. Block */}
        <button type="button" className={s.shapeCard} data-active={idx === 0} data-point-now={idx === 0 ? "" : undefined} data-point-under={idx === 0 ? "" : undefined} onClick={() => pick(0)}>
          <div className={s.shapeHead}><b>Block</b><span className={s.shapeBadge}>1 of 3</span></div>
          <svg className={s.svg} viewBox="0 0 210 148" role="img" aria-label="Block storage raw 4KB blocks attached to one VM">
            <rect x="64" y="14" width="82" height="32" rx="8" fill="#dfebf9" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="34" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1e3568">Postgres VM</text>
            <line x1="105" y1="46" x2="105" y2="66" stroke="#2a2622" strokeWidth="2.2" />
            <rect x="20" y="66" width="170" height="44" rx="10" fill="#e6edf9" stroke="#2a2622" strokeWidth="2" />
            {[0, 1, 2, 3].map((b) => (
              <rect key={b} x={30 + b * 40} y="76" width="32" height="24" rx="4" fill={b === 2 ? "#f3d48a" : "#b9cdf7"} stroke="#2a2622" strokeWidth="1.4" />
            ))}
            <text x="105" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#1e3568">Overwrite 1 block in &lt;1 ms</text>
          </svg>
          <span className={s.shapeMeta}>{TYPES[0].meta}</span>
        </button>

        {/* 2. File */}
        <button type="button" className={s.shapeCard} data-active={idx === 1} data-point-now={idx === 1 ? "" : undefined} data-point-under={idx === 1 ? "" : undefined} onClick={() => pick(1)}>
          <div className={s.shapeHead}><b>File</b><span className={s.shapeBadge}>2 of 3</span></div>
          <svg className={s.svg} viewBox="0 0 210 148" role="img" aria-label="File storage nested folder tree mounted by multiple servers">
            <rect x="24" y="14" width="60" height="26" rx="6" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
            <text x="54" y="31" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">App 1</text>
            <rect x="126" y="14" width="60" height="26" rx="6" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
            <text x="156" y="31" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#1e3568">App 2</text>
            <path d="M54 40 L92 60 M156 40 L118 60" stroke="#6b4910" strokeWidth="2" />
            <rect x="26" y="60" width="158" height="52" rx="10" fill="#fff3d6" stroke="#2a2622" strokeWidth="2" />
            <text x="40" y="79" fontSize="9.5" fontWeight="800" fill="#6b4910">📁 /team/</text>
            <text x="54" y="94" fontSize="9" fontWeight="700" fill="#6b4910">└ 📁 docs/</text>
            <text x="68" y="106" fontSize="8.8" fill="#4f473f">└ report.pdf</text>
            <text x="105" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#6b4910">Shared folder paths</text>
          </svg>
          <span className={s.shapeMeta}>{TYPES[1].meta}</span>
        </button>

        {/* 3. Object */}
        <button type="button" className={s.shapeCard} data-active={idx === 2} data-point-now={idx === 2 ? "" : undefined} data-point-under={idx === 2 ? "" : undefined} onClick={() => pick(2)}>
          <div className={s.shapeHead}><b>Object (S3)</b><span className={s.shapeBadge}>3 of 3</span></div>
          <svg className={s.svg} viewBox="0 0 210 148" role="img" aria-label="Object storage bucket holding key value immutable objects">
            <rect x="46" y="14" width="118" height="26" rx="13" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="31" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">HTTP GET / PUT</text>
            <line x1="105" y1="40" x2="105" y2="56" stroke="#2a2622" strokeWidth="2" />
            {/* Bucket cylinder */}
            <path d="M 38 66 v38 a67 10 0 0 0 134 0 v-38 Z" fill="#c3e1b2" stroke="#2a2622" strokeWidth="2" />
            <ellipse cx="105" cy="66" rx="67" ry="10" fill="#e2f2d7" stroke="#2a2622" strokeWidth="2" />
            <text x="105" y="92" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">key: video/9.mp4</text>
            <text x="105" y="105" textAnchor="middle" fontSize="8.2" fill="#244019">+ metadata + bytes</text>
            <text x="105" y="132" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#244019">Immutable · Infinite scale</text>
          </svg>
          <span className={s.shapeMeta}>{TYPES[2].meta}</span>
        </button>
      </div>

      <div className={s.detailCard} role="region" aria-label={TYPES[idx].heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{TYPES[idx].heading}</span>
          <span className={s.detailPill} data-tone={TYPES[idx].id}>{TYPES[idx].tag}</span>
        </div>
        <div className={s.pointerGrid}>
          {TYPES[idx].pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {TYPES[idx].pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {TYPES[idx].con}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 2. MULTIPART UPLOAD (Step 3, 5 stages) ---------- */

const MPU_STAGES = [
  { label: "1 · Initiate", states: ["idle", "idle", "idle", "idle"], labels: ["waiting", "waiting", "waiting", "waiting"], sent: "0 MB", resent: "0 MB", single: "0 MB", billed: "0 MB", note: "Server creates an uploadId. Nothing is visible in the bucket yet." },
  { label: "2 · Send 4 Parts", states: ["send", "send", "send", "send"], labels: ["100 MB →", "100 MB →", "100 MB →", "100 MB →"], sent: "0 MB", resent: "0 MB", single: "0 MB", billed: "0 MB", note: "Client splits the 400 MB video into 4 parallel 100 MB chunks!" },
  { label: "3 · Part 3 Fails!", states: ["ok", "ok", "fail", "ok"], labels: ["stored ✓", "stored ✓", "FAIL ✕", "stored ✓"], sent: "300 MB", resent: "0 MB", single: "400 MB", billed: "0 MB", note: "Network drops during Part 3! Single PUT must restart ALL 400 MB — multipart retries ONLY 100 MB!" },
  { label: "4 · Retry & Join", states: ["ok", "ok", "retry", "ok"], labels: ["stored ✓", "stored ✓", "retry 100 MB", "stored ✓"], sent: "400 MB", resent: "100 MB", single: "400 MB", billed: "0 MB", note: "Client retries only Part 3 (100 MB), then sends CompleteMultipartUpload to assemble 1 video object!" },
  { label: "5 · Auto-Cleanup", states: ["ok", "ok", "fail", "fail"], labels: ["orphan 100 MB", "orphan 100 MB", "deleted", "deleted"], sent: "200 MB", resent: "0 MB", single: "—", billed: "0 MB (fixed!)", note: "Abandoned uploads still get billed forever! Always set an AbortIncompleteMultipartUpload rule (e.g. 7 days)." },
];

export function StorageMultipartScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), MPU_STAGES.length - 1);
  const st = MPU_STAGES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Multipart upload stage">
          {MPU_STAGES.map((m, i) => (
            <button key={m.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>{m.label}</button>
          ))}
        </div>
      </div>

      <div className={s.canvasCard} data-point-now="">
        <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 10, color: "#1e3568" }}>
          Uploading 400 MB video (4 × 100 MB parallel parts)
        </div>
        <div className={s.partsRow}>
          {[1, 2, 3, 4].map((p, pi) => (
            <div key={p} className={s.partBox} data-state={st.states[pi]}>
              <b>Part {p}</b>
              <span>{st.labels[pi]}</span>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, padding: "8px 11px", borderRadius: 10, background: "#f7f5f0", border: "1.4px solid #e2d6c6", fontSize: 12, fontWeight: 600 }}>
          {st.note}
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric}><dt>Multipart sent</dt><dd>{st.sent}</dd></div>
        <div className={s.metric} data-tone={idx === 2 ? "good" : undefined}><dt>Re-sent on fail</dt><dd>{st.resent}</dd></div>
        <div className={s.metric} data-tone={idx === 2 ? "bad" : undefined}><dt>Single PUT re-sends</dt><dd>{st.single}</dd></div>
        <div className={s.metric} data-tone="good"><dt>Orphan billed</dt><dd>{st.billed}</dd></div>
      </dl>
    </div>
  );
}

/* ---------- 3. REPLICATION vs ERASURE CODING (Step 4) ---------- */

const SCHEMES = [
  {
    id: "rep",
    label: "1 · 3× Replication",
    overhead: "300% space (2× extra)",
    survives: "2 dead drives",
    rebuild: "Fast (copy 1 drive)",
    dataCount: 1,
    parityCount: 2,
    deadIdx: [1, 2],
    tag: "Simple & Fast",
    pointers: [
      { label: "How It Works", text: "Save 3 full identical copies on 3 separate racks/zones." },
      { label: "Storage Cost", text: "1 TB of data uses 3 TB of physical disk (300%)." },
      { label: "Recovery Speed", text: "Instant — just read copy #2 or #3 with zero math." },
      { label: "Best Fit For", text: "Hot databases, small metadata, ultra-fast reads." },
    ],
    pro: "Dead-simple recovery with zero CPU math overhead.",
    con: "Very expensive at petabyte scale (3× the hard drives!).",
  },
  {
    id: "ec63",
    label: "2 · 6+3 Erasure Coding",
    overhead: "150% space (half of 3×!)",
    survives: "3 dead drives",
    rebuild: "Reads 6 pieces (math)",
    dataCount: 6,
    parityCount: 3,
    deadIdx: [2, 6, 8],
    tag: "Cloud Standard",
    pointers: [
      { label: "How It Works", text: "Split file into 6 data chunks + 3 math parity chunks." },
      { label: "Storage Cost", text: "1 TB of data uses only 1.5 TB (50% cheaper than 3×!)." },
      { label: "Fault Tolerance", text: "ANY 6 of the 9 chunks rebuild the full file cleanly!" },
      { label: "Best Fit For", text: "AWS S3, Backblaze, Google Cloud object storage." },
    ],
    pro: "Survives MORE dead drives (3 vs 2) using HALF the disk space!",
    con: "Rebuilding a lost chunk reads 6 peers + uses CPU math.",
  },
] as const;

export function StorageDurabilityScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), SCHEMES.length - 1);
  const sc = SCHEMES[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const total = sc.dataCount + sc.parityCount;
  const deadSet = new Set<number>(sc.deadIdx);

  return (
    <div className={s.wrap}>
      <div className={s.controls}>
        <div className={s.pillGroup} role="group" aria-label="Durability scheme">
          {SCHEMES.map((item, i) => (
            <button key={item.id} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>{item.label}</button>
          ))}
        </div>
        <span className={s.hint}>Simulated dead drives shown in red</span>
      </div>

      <div className={s.canvasCard} data-point-now="">
        <div className={s.diskGrid}>
          {Array.from({ length: total }, (_, i) => {
            const isParity = i >= sc.dataCount;
            const isDead = deadSet.has(i);
            return (
              <div key={i} className={s.diskChip} data-kind={isDead ? "dead" : isParity ? "parity" : undefined}>
                {isParity ? `P${i - sc.dataCount + 1}` : `D${i + 1}`}
                <div style={{ fontSize: 9, fontWeight: 600 }}>{isDead ? "DEAD ✕" : isParity ? "parity" : "data"}</div>
              </div>
            );
          })}
        </div>
        <div style={{ textAlign: "center", marginTop: 6, fontSize: 12, fontWeight: 800, color: "#244019" }}>
          ✓ {sc.deadIdx.length} drives dead — Data is STILL 100% recoverable! ({sc.overhead})
        </div>
      </div>

      <dl className={s.metrics}>
        <div className={s.metric} data-tone={idx === 1 ? "good" : "warn"}><dt>Disk used</dt><dd>{sc.overhead}</dd></div>
        <div className={s.metric} data-tone="good"><dt>Survives</dt><dd>{sc.survives}</dd></div>
        <div className={s.metric}><dt>Rebuild cost</dt><dd>{sc.rebuild}</dd></div>
        <div className={s.metric} data-tone="good"><dt>Data status</dt><dd>100% Safe ✓</dd></div>
      </dl>

      <div className={s.detailCard}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{sc.label.replace(/^\d+\s*·\s*/, "")} — Rule of thumb</span>
          <span className={s.detailPill} data-tone={sc.id}>{sc.tag}</span>
        </div>
        <div className={s.pointerGrid}>
          {sc.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {sc.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {sc.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 4. WORKLOAD CHOOSER (Step 5) ---------- */

const CHOOSE = [
  { id: "db", title: "Live Postgres database", signal: "Random 4 KB writes, <1 ms", bestFit: "Block (EBS)", why: "Databases overwrite tiny pages in place constantly — object storage cannot edit in place!", reconsider: "Store DB snapshots/backups on Object Storage (S3) to save money." },
  { id: "cms", title: "Shared CMS folders", signal: "10 servers mount same dir", bestFit: "File (EFS / NFS)", why: "Legacy apps expect /uploads/a.png across multiple machines without rewriting for HTTP.", reconsider: "For new cloud apps serving millions of users, prefer Object Storage + CDN." },
  { id: "video", title: "4K user video uploads", signal: "Large files, planet scale", bestFit: "Object + Presigned", why: "Client uploads directly to S3 via multipart + presigned URL so API servers stay tiny and fast.", reconsider: "Serve playback through a CDN edge cache so viewers load smoothly." },
  { id: "archive", title: "10 PB cold backups", signal: "Written once, rare reads", bestFit: "Erasure Coding", why: "6+3 or 10+4 cuts disk costs in half while surviving even more simultaneous drive failures.", reconsider: "Use 3× replication for hot, latency-critical small records." },
] as const;

export function StorageChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE.length - 1);
  const c = CHOOSE[idx];
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.grid4}>
        {CHOOSE.map((item, i) => (
          <button key={item.id} type="button" className={s.shapeCard} data-active={idx === i} data-point-now={idx === i ? "" : undefined} data-point-under={idx === i ? "" : undefined} onClick={() => pick(i)}>
            <div className={s.shapeHead}><b>{item.title}</b><span className={s.shapeBadge}>{item.bestFit}</span></div>
            <span className={s.shapeMeta}>{item.signal}</span>
          </button>
        ))}
      </div>
      <div className={s.canvasCard}>
        <div className={s.detailHead} style={{ marginBottom: 8 }}>
          <span className={s.detailTitle}>{c.title} → {c.bestFit}</span>
          <span className={s.detailPill} data-tone={c.id}>{c.bestFit}</span>
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why it fits:</b> {c.why}</div>
          <div className={s.conBox}><b>↻ Reconsider when:</b> {c.reconsider}</div>
        </div>
      </div>
    </div>
  );
}
