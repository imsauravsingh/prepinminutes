"use client";

/*
 * Bespoke white-stage visual scenes for Block, File & Object Storage:
 *   1. StorageTypesScene     (Step 1, moments: 3) — Block vs File vs Object clay-icon cards + At a glance
 *   2. StorageBlockScene     (Step 2, moments: 4) — Dedicated Block Storage walkthrough + See all 4 steps
 *   3. StorageFileScene      (Step 3, moments: 4) — Dedicated File Storage walkthrough + See all 4 steps
 *   4. StorageObjectScene    (Step 4, moments: 5) — Dedicated Object Storage walkthrough + See all 5 steps
 *   5. StorageChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning architecture
 *   6. StorageInterviewScene (Step 6, moments: 5) — Interactive whiteboard + 5 synced tabs + 30s pitch
 */

import { useState } from "react";
import s from "./StorageScene.module.css";

/* ============================================================================
 * 1. STEP 1 — STORAGE TYPES OVERVIEW (moments: 3)
 * ========================================================================== */

const STORAGE_TYPES = [
  {
    id: "block",
    title: "Block Storage",
    icon: "/icons/storage/block-disk.jpg",
    badge: "1 of 3",
    meta: "Raw numbered chunks attached to 1 server — fastest tiny edits",
    heading: "Block Storage — At a glance",
    tag: "Raw Disk · Ultra Fast",
    pointers: [
      { label: "How it stores", text: "Fixed-size raw chunks (like 4 KB blocks) wired straight to 1 server." },
      { label: "Edit in place?", text: "YES — overwrite only the single tiny chunk that changed!" },
      { label: "Real tools", text: "AWS EBS, Google Persistent Disk, Azure Disk, NVMe SSD." },
      { label: "Best fit for", text: "Databases (Postgres / MySQL), VM boot drives, fast logs." },
    ],
    pro: "Sub-millisecond speed and instant small edits — databases love it.",
    con: "Normally attached to just 1 server at a time and costs more per GB.",
  },
  {
    id: "file",
    title: "File Storage",
    icon: "/icons/storage/file-folder.jpg",
    badge: "2 of 3",
    meta: "Shared office folder tree mounted by many servers at once",
    heading: "File Storage — At a glance",
    tag: "Shared Folder Tree",
    pointers: [
      { label: "How it stores", text: "Familiar nested folders and file paths (/team/docs/report.pdf)." },
      { label: "Shared access?", text: "YES — dozens of app servers open the exact same folder." },
      { label: "Real tools", text: "AWS EFS, NFS, SMB, Azure Files." },
      { label: "Best fit for", text: "Shared team PDFs, legacy CMS uploads, CI build caches." },
    ],
    pro: "Drop-in shared folders with file locks so multiple servers work together.",
    con: "Extra network hop slows it down vs Block, and huge folder trees get messy.",
  },
  {
    id: "object",
    title: "Object Storage",
    icon: "/icons/storage/object-bucket.jpg",
    badge: "3 of 3",
    meta: "Flat bucket with unique key tags — huge scale at tiny cost",
    heading: "Object Storage — At a glance",
    tag: "Planet Scale · Cheap",
    pointers: [
      { label: "How it stores", text: "A flat bucket holding unique key + full file + metadata tags." },
      { label: "Edit in place?", text: "NO — changing a file means uploading a brand-new copy." },
      { label: "Real tools", text: "AWS S3, Google Cloud Storage, Cloudflare R2." },
      { label: "Best fit for", text: "User photos, videos, backups, logs, and ML datasets." },
    ],
    pro: "Virtually endless capacity, 11-nines safety, and pennies per GB.",
    con: "Higher delay (~30–100 ms) and no small in-place edits — never run Postgres on it.",
  },
] as const;

export function StorageTypesScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), STORAGE_TYPES.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = STORAGE_TYPES[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Apps need to save databases, shared folders, and huge photos — pick the right storage type instead of forcing one for everything!
        </span>
      </div>

      <div className={s.grid3}>
        {STORAGE_TYPES.map((t, i) => {
          const active = idx === i;
          return (
            <button
              key={t.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{t.title}</b>
                <span className={s.shapeBadge} data-tone={t.id}>{t.badge}</span>
              </div>
              <img src={t.icon} alt={t.title} className={s.clayIcon} />
              <span className={s.shapeMeta}>{t.meta}</span>
            </button>
          );
        })}
      </div>

      <div className={s.detailCard} role="region" aria-label={current.heading}>
        <div className={s.detailHead}>
          <span className={s.detailTitle}>{current.heading}</span>
          <span className={s.detailPill} data-tone={current.id}>{current.tag}</span>
        </div>
        <div className={s.pointerGrid}>
          {current.pointers.map((p) => (
            <div key={p.label} className={s.pointerItem}>
              <small>{p.label}</small>
              <span>{p.text}</span>
            </div>
          ))}
        </div>
        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Big win:</b> {current.pro}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {current.con}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 2. STEP 2 — DEDICATED BLOCK STORAGE (moments: 4)
 * ========================================================================== */

const BLOCK_STEPS = [
  {
    pill: "1 · Raw numbered blocks",
    state: "4 KB fixed chunks",
    tone: "info" as const,
    note: "Block Storage slices a disk into equal numbered chunks (B0, B1, B2, B3) and wires it directly to 1 server — just like plugging an SSD straight into your laptop.",
    anchor: { x: 292, y: 88 },
  },
  {
    pill: "2 · Fast edit in place",
    state: "Only B2 updated (<1 ms)",
    tone: "ok" as const,
    note: "When a user updates one row in Postgres, the server overwrites ONLY chunk B2 right in place. Zero copying of the whole file — super fast for live databases!",
    anchor: { x: 400, y: 170 },
  },
  {
    pill: "3 · 1-VM attach limit",
    state: "VM 2 blocked!",
    tone: "bad" as const,
    note: "A standard Block volume belongs to 1 server at a time. If VM 2 tries to grab it while VM 1 is attached, it is blocked until VM 1 unmounts it cleanly.",
    anchor: { x: 562, y: 34 },
  },
  {
    pill: "4 · Snapshot & resize",
    state: "Backup + grow online",
    tone: "warn" as const,
    note: "Need a backup or more room? Take a point-in-time snapshot (saved safely off the disk) and expand the volume size online. Real tools: AWS EBS, Azure Disk, Google PD.",
    anchor: { x: 562, y: 148 },
  },
];

export function StorageBlockScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), BLOCK_STEPS.length - 1);
  const step = BLOCK_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how Block Storage gives a single server ultra-fast raw disk chunks — and why live databases rely on editing 1 tiny block in place.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Block Storage</span>
            <span className={s.stageBadge}>AWS EBS · Azure Disk</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 256" role="img" aria-label="Block storage attached directly to a database server">
              {/* Dynamic PanelLink anchor (2x2 invisible rect, cleared 6px from labels) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left Server / DB */}
              <rect x="20" y="64" width="136" height="122" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/server-node.jpg" x="54" y="72" width="68" height="68" style={{ mixBlendMode: "multiply" }} />
              <text x="88" y="156" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">VM 1 · Postgres</text>
              <text x="88" y="173" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4f473f">Direct attach</text>

              {/* Direct fast cable from VM 1 to Block Volume */}
              <path id="blk-wire" d="M 156 125 L 222 125" stroke="#2a2622" strokeWidth="2.4" fill="none" />
              {idx === 1 && (
                <path id="blk-b2-wire" d="M 156 125 L 222 125 L 356 125 L 356 144" stroke="#b7852b" strokeWidth="2.4" fill="none" strokeDasharray="5 4" />
              )}

              {/* Animated dots BEFORE status pills */}
              <circle r="4.5" fill={idx === 1 ? "#b7852b" : "#2f4f9a"} stroke="#2a2622" strokeWidth="1.2">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={idx === 1 ? "M 156 125 L 222 125 L 356 125 L 356 144" : "M 156 125 L 222 125"} />
              </circle>
              {idx === 3 && (
                <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="2s" repeatCount="indefinite" begin="-0.9s" path="M 456 168 L 516 168" />
                </circle>
              )}

              {/* Cable status pill */}
              <rect x="164" y="96" width="52" height="20" rx="10" fill={idx === 1 ? "#fff3d6" : "#e2f2d7"} stroke="#2a2622" strokeWidth="1.2" />
              <text x="190" y="109" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={idx === 1 ? "#6b4910" : "#244019"}>
                &lt; 1 ms
              </text>

              {/* Main Block Disk container */}
              <rect x="222" y="50" width="234" height="162" rx="16" fill="#fff" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/block-disk.jpg" x="234" y="58" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
              <text x="286" y="76" fontSize="12" fontWeight="800" fill="#2a2622">Block Volume (100 GB)</text>
              <text x="286" y="92" fontSize="10" fontWeight="600" fill="#6f665c">Raw 4 KB numbered chunks</text>

              {/* 4 Raw Fixed-Size Blocks B0..B3 (+ B4 on step 4) */}
              {[0, 1, 2, 3].map((b) => {
                const bx = 236 + b * 52;
                const isEdited = idx === 1 && b === 2;
                return (
                  <g key={b}>
                    <rect
                      x={bx}
                      y="138"
                      width="44"
                      height="52"
                      rx="8"
                      fill={isEdited ? "#fff3d6" : "#dfebf9"}
                      stroke={isEdited ? "#b7852b" : "#2a2622"}
                      strokeWidth={isEdited ? "2.2" : "1.5"}
                    />
                    <text x={bx + 22} y="160" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={isEdited ? "#6b4910" : "#1e3568"}>
                      B{b}
                    </text>
                    <text x={bx + 22} y="177" textAnchor="middle" fontSize="9" fontWeight="700" fill="#5b534a">
                      {isEdited ? "EDIT ✓" : "4 KB"}
                    </text>
                  </g>
                );
              })}

              {/* Step 2 highlight pill above B2 */}
              {idx === 1 && (
                <g>
                  <rect x="294" y="108" width="124" height="20" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="356" y="121" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Overwrite B2 only!
                  </text>
                </g>
              )}

              {/* Right top: VM 2 (shows 1-VM attach limit clearly on Step 3) */}
              <g opacity={idx === 2 ? 1 : 0.36}>
                <path
                  d="M 508 76 L 456 96"
                  stroke={idx === 2 ? "#a8402f" : "#9c9184"}
                  strokeWidth="2"
                  strokeDasharray="5 4"
                  fill="none"
                />
                <rect
                  x="508"
                  y="32"
                  width="152"
                  height="86"
                  rx="14"
                  fill={idx === 2 ? "#fce0dc" : "#f7f4ee"}
                  stroke={idx === 2 ? "#a8402f" : "#cdbfab"}
                  strokeWidth="1.8"
                />
                <image href="/icons/storage/server-node.jpg" x="518" y="42" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                <text x="568" y="60" fontSize="11.5" fontWeight="800" fill={idx === 2 ? "#7c271b" : "#5b534a"}>
                  VM 2
                </text>
                <text x="568" y="76" fontSize="9.5" fontWeight="700" fill={idx === 2 ? "#a8402f" : "#6f665c"}>
                  {idx === 2 ? "Blocked ✕" : "Cannot share"}
                </text>
                <rect x="520" y="92" width="128" height="18" rx="9" fill="#fff" stroke={idx === 2 ? "#a8402f" : "#d6cfc4"} strokeWidth="1.2" />
                <text x="584" y="104" textAnchor="middle" fontSize="9" fontWeight="800" fill={idx === 2 ? "#a8402f" : "#6f665c"}>
                  1 VM attached at a time
                </text>
              </g>

              {/* Right bottom: Snapshot & Resize (highlighted on Step 4) */}
              <g opacity={idx === 3 ? 1 : 0.36}>
                <path
                  d="M 456 168 L 508 168"
                  stroke={idx === 3 ? "#4f3285" : "#9c9184"}
                  strokeWidth="2"
                  strokeDasharray="4 3"
                  fill="none"
                />
                <rect
                  x="508"
                  y="134"
                  width="152"
                  height="88"
                  rx="14"
                  fill={idx === 3 ? "#f2eaf9" : "#f7f4ee"}
                  stroke={idx === 3 ? "#4f3285" : "#cdbfab"}
                  strokeWidth="1.8"
                />
                <text x="584" y="157" textAnchor="middle" fontSize="11.5" fontWeight="800" fill={idx === 3 ? "#4f3285" : "#5b534a"}>
                  Snapshot + Resize
                </text>
                <text x="584" y="175" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#5b534a">
                  Point-in-time backup
                </text>
                <rect x="522" y="186" width="124" height="22" rx="10" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                <text x="584" y="200" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                  + Grow to 200 GB ✓
                </text>
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Block storage steps">
                {BLOCK_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Raw 4 KB block</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />In-place edit</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />1-VM lock</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Snapshot backup</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {BLOCK_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 3. STEP 3 — DEDICATED FILE STORAGE (moments: 4)
 * ========================================================================== */

const FILE_STEPS = [
  {
    pill: "1 · Familiar folder tree",
    state: "/team/docs/report.pdf",
    tone: "warn" as const,
    note: "File Storage organizes data into the exact folders and subfolders you already know (/team/docs/report.pdf) — no special API needed.",
    anchor: { x: 340, y: 124 },
  },
  {
    pill: "2 · Shared by many VMs",
    state: "3 servers mounted",
    tone: "ok" as const,
    note: "Unlike Block Storage, App 1, App 2, and App 3 can all mount the exact same shared folder over the network and read or write together.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "3 · File locks prevent clashes",
    state: "App 1 locked · App 2 waits",
    tone: "warn" as const,
    note: "What if two servers edit report.pdf at the exact same second? File locks let App 1 finish safely while App 2 waits its turn — preventing scrambled files.",
    anchor: { x: 472, y: 180 },
  },
  {
    pill: "4 · Network trade-off",
    state: "Extra hop (~2–5 ms)",
    tone: "info" as const,
    note: "Every read travels across the network (slightly slower than local Block disk), so skip it for heavy databases. Real tools: AWS EFS, NFS, SMB, Azure Files.",
    anchor: { x: 556, y: 98 },
  },
];

export function StorageFileScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), FILE_STEPS.length - 1);
  const step = FILE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how File Storage lets multiple servers mount one shared folder tree at the same time — with built-in file locks to stop clashes.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>File Storage</span>
            <span className={s.stageBadge} data-tone="file">AWS EFS · NFS · SMB</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 4 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Three app servers mounting a shared file storage folder tree">
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Wires from 3 App Servers down to Shared File Storage */}
              <path d="M 122 86 L 122 108 L 266 108 L 266 132" stroke={idx === 2 ? "#3d6b26" : "#2a2622"} strokeWidth="2" fill="none" />
              <path d="M 340 86 L 340 132" stroke={idx === 2 ? "#b7852b" : "#2a2622"} strokeWidth="2" strokeDasharray={idx === 2 ? "5 4" : undefined} fill="none" />
              <path d="M 558 86 L 558 108 L 414 108 L 414 132" stroke={idx === 3 ? "#2f4f9a" : "#2a2622"} strokeWidth="2" fill="none" />

              {/* Animated packets BEFORE status pills */}
              {(idx === 0 || idx === 1 || idx === 3) && (
                <>
                  <circle r="4.2" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2s" repeatCount="indefinite" begin="-0.4s" path="M 122 86 L 122 108 L 266 108 L 266 132" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.9s" path="M 340 86 L 340 132" />
                  </circle>
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.3s" path="M 558 86 L 558 108 L 414 108 L 414 132" />
                  </circle>
                </>
              )}
              {idx === 2 && (
                <circle r="4.5" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                  <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="M 122 86 L 122 108 L 266 108 L 266 132" />
                </circle>
              )}

              {/* Top 3 App Servers */}
              {[
                { x: 46, label: "App Server 1", sub: idx === 2 ? "Writing · Lock ✓" : "Mounted /team" },
                { x: 264, label: "App Server 2", sub: idx === 2 ? "Waiting safely…" : "Mounted /team" },
                { x: 482, label: "App Server 3", sub: "Reading /team" },
              ].map((srv, si) => {
                const isLockHolder = idx === 2 && si === 0;
                const isWaiting = idx === 2 && si === 1;
                return (
                  <g key={srv.label}>
                    <rect
                      x={srv.x}
                      y="22"
                      width="152"
                      height="64"
                      rx="13"
                      fill={isLockHolder ? "#e2f2d7" : isWaiting ? "#fff3d6" : "#dfebf9"}
                      stroke={isWaiting ? "#b7852b" : "#2a2622"}
                      strokeWidth="1.8"
                    />
                    <image href="/icons/storage/server-node.jpg" x={srv.x + 8} y="32" width="42" height="42" style={{ mixBlendMode: "multiply" }} />
                    <text x={srv.x + 56} y="50" fontSize="11.2" fontWeight="800" fill="#1e3568">{srv.label}</text>
                    <text x={srv.x + 56} y="67" fontSize="9.5" fontWeight="700" fill={isLockHolder ? "#244019" : isWaiting ? "#6b4910" : "#4f473f"}>
                      {srv.sub}
                    </text>
                  </g>
                );
              })}

              {/* Network hop pill on Step 4 */}
              {idx === 3 && (
                <g>
                  <rect x="460" y="96" width="186" height="22" rx="11" fill="#fee6cc" stroke="#2a2622" strokeWidth="1.3" />
                  <text x="553" y="110" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#7a4414">
                    Network hop (~2–5 ms vs Block)
                  </text>
                </g>
              )}

              {/* Shared Folder Tree Container */}
              <rect x="132" y="132" width="416" height="114" rx="16" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/file-folder.jpg" x="148" y="148" width="76" height="76" style={{ mixBlendMode: "multiply" }} />

              {/* Folder hierarchy box */}
              <rect x="236" y="146" width="296" height="86" rx="12" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
              <text x="252" y="167" fontSize="11.5" fontWeight="800" fill="#6b4910">/team/</text>
              <text x="270" y="185" fontSize="11" fontWeight="700" fill="#2a2622">└─ docs/</text>
              <text x="292" y="203" fontSize="11" fontWeight="800" fill="#1e3568">└─ report.pdf</text>
              <text x="292" y="220" fontSize="10.2" fontWeight="600" fill="#5b534a">└─ logo.png</text>

              {/* Lock badge inside folder tree on Step 3 */}
              {idx === 2 && (
                <g>
                  <rect x="396" y="186" width="122" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.5" />
                  <text x="457" y="201" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    LOCKED by App 1
                  </text>
                </g>
              )}
              {idx === 1 && (
                <g>
                  <rect x="392" y="162" width="126" height="24" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.4" />
                  <text x="455" y="177" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Shared by 3 VMs ✓
                  </text>
                </g>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="File storage steps">
                {FILE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />App server</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Shared folder / lock</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Active writer</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fee6cc" }} />Network hop</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {FILE_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 4. STEP 4 — DEDICATED OBJECT STORAGE (moments: 5)
 * ========================================================================== */

const OBJECT_STEPS = [
  {
    pill: "1 · Bucket + key",
    state: "Coat-check ticket",
    tone: "ok" as const,
    note: "Think of a valet coat-check: hand over a photo, get back a unique key (photos/u42/avatar.jpg) + metadata tag. No deep folder tree to maintain!",
    anchor: { x: 486, y: 60 },
  },
  {
    pill: "2 · Replace whole",
    state: "No edit-in-place",
    tone: "bad" as const,
    note: "Objects are immutable: you cannot change 1 byte in the middle. Updating means uploading a brand-new copy — great for photos, terrible for live database rows!",
    anchor: { x: 486, y: 196 },
  },
  {
    pill: "3 · Presigned URL",
    state: "5-min Presigned URL",
    tone: "info" as const,
    note: "Your app server hands the browser a 5-minute temporary valet pass (Presigned URL). The browser uploads the big file straight to the bucket so your server never chokes!",
    anchor: { x: 318, y: 214 },
  },
  {
    pill: "4 · Chunk upload",
    state: "Multipart retry",
    tone: "warn" as const,
    note: "Uploading a 4 GB video? Slice it into chunks (P1–P4). If Wi-Fi drops on P3, retry ONLY P3 instead of restarting the whole 4 GB upload!",
    anchor: { x: 340, y: 130 },
  },
  {
    pill: "5 · Multi-copy",
    state: "11 nines durability",
    tone: "ok" as const,
    note: "Object Storage automatically spreads copies across multiple drives and rooms (99.999999999% durability). Real tools: AWS S3, GCS, Cloudflare R2.",
    anchor: { x: 544, y: 132 },
  },
];

export function StorageObjectScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), OBJECT_STEPS.length - 1);
  const step = OBJECT_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          See how Object Storage stores billions of photos, videos, and backups using a flat bucket + unique key — plus direct uploads and chunk retries.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>Object Storage</span>
            <span className={s.stageBadge} data-tone="object">AWS S3 · GCS · R2</span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 5 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 270" role="img" aria-label="Object storage bucket with unique keys, presigned URLs, multipart chunks, and multi-copy safety">
              {/* Dynamic PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* Left top: Browser / User */}
              <rect x="20" y="34" width="136" height="72" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
              <text x="88" y="64" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">Browser / App</text>
              <text x="88" y="83" textAnchor="middle" fontSize="10" fontWeight="600" fill="#4f473f">HTTP PUT / GET</text>

              {/* Left bottom: App Server (active on step 3 for Presigned URL) */}
              <g opacity={idx === 2 ? 1 : 0.45}>
                <rect x="20" y="152" width="136" height="84" rx="14" fill="#f2eaf9" stroke="#2a2622" strokeWidth="1.6" />
                <image href="/icons/storage/server-node.jpg" x="28" y="164" width="44" height="44" style={{ mixBlendMode: "multiply" }} />
                <text x="76" y="182" fontSize="11" fontWeight="800" fill="#4f3285">App API</text>
                <text x="76" y="198" fontSize="9.2" fontWeight="700" fill="#5b534a">Signs 5-min</text>
                <text x="76" y="211" fontSize="9.2" fontWeight="700" fill="#5b534a">valet pass</text>
              </g>

              {/* Wires & Animations BEFORE pills */}
              {idx === 2 ? (
                <>
                  {/* Step 3: Browser asks App API for 5-min ticket, then uploads straight to Bucket */}
                  <path d="M 88 106 L 88 152" stroke="#4f3285" strokeWidth="2" strokeDasharray="4 3" fill="none" />
                  <path d="M 156 70 L 384 70" stroke="#3d6b26" strokeWidth="2.6" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.4s" path="M 88 152 L 88 106" />
                  </circle>
                  <circle r="4.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.8s" path="M 156 70 L 384 70" />
                  </circle>
                </>
              ) : (
                <>
                  <path d="M 156 70 L 384 70" stroke="#2a2622" strokeWidth="2.2" fill="none" />
                  <circle r="4.5" fill={idx === 1 ? "#a8402f" : "#3d6b26"} stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="M 156 70 L 384 70" />
                  </circle>
                </>
              )}

              {/* Middle contextual badge per step */}
              {idx === 0 && (
                <g>
                  <rect x="180" y="92" width="184" height="58" rx="12" fill="#fff3d6" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="272" y="114" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#6b4910">Valet Coat-Check Ticket</text>
                  <text x="272" y="132" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#2a2622">key: photos/u42/avatar.jpg</text>
                </g>
              )}

              {idx === 1 && (
                <g>
                  <rect x="176" y="92" width="192" height="72" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.6" />
                  <text x="272" y="114" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#7c271b">Replace whole file only!</text>
                  <text x="272" y="133" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#a8402f">v1 (old) → v2 (full new copy)</text>
                  <text x="272" y="150" textAnchor="middle" fontSize="9.2" fontWeight="600" fill="#5b534a">Never edit live DB rows here</text>
                </g>
              )}

              {idx === 2 && (
                <g>
                  <rect x="180" y="42" width="184" height="22" rx="11" fill="#e2f2d7" stroke="#244019" strokeWidth="1.3" />
                  <text x="272" y="56" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                    Direct upload · Server stays free!
                  </text>
                  <rect x="182" y="168" width="180" height="48" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="272" y="188" textAnchor="middle" fontSize="10" fontWeight="800" fill="#4f3285">1. Get 5-min Presigned URL</text>
                  <text x="272" y="204" textAnchor="middle" fontSize="9.4" fontWeight="600" fill="#5b534a">2. PUT file straight to Bucket</text>
                </g>
              )}

              {idx === 3 && (
                <g>
                  <rect x="172" y="96" width="200" height="112" rx="13" fill="#fff" stroke="#2a2622" strokeWidth="1.5" />
                  <text x="272" y="116" textAnchor="middle" fontSize="10.5" fontWeight="800" fill="#2a2622">4 GB Video → 4 Chunks</text>
                  {[
                    { id: "P1", status: "OK ✓", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                    { id: "P2", status: "OK ✓", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                    { id: "P3", status: "Retry!", fill: "#fff3d6", stroke: "#b7852b", text: "#6b4910" },
                    { id: "P4", status: "OK ✓", fill: "#e2f2d7", stroke: "#244019", text: "#244019" },
                  ].map((c, ci) => (
                    <g key={c.id}>
                      <rect x={182 + ci * 46} y="128" width="40" height="46" rx="8" fill={c.fill} stroke={c.stroke} strokeWidth="1.5" />
                      <text x={202 + ci * 46} y="147" textAnchor="middle" fontSize="10.5" fontWeight="800" fill={c.text}>{c.id}</text>
                      <text x={202 + ci * 46} y="164" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={c.text}>{c.status}</text>
                    </g>
                  ))}
                  <text x="272" y="194" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#6b4910">
                    Retry ONLY P3 — keep P1, P2, P4!
                  </text>
                </g>
              )}

              {idx === 4 && (
                <g>
                  <rect x="176" y="100" width="192" height="58" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.5" />
                  <text x="272" y="122" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">99.999999999% Safe</text>
                  <text x="272" y="141" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#244019">11 nines · Auto multi-copy</text>
                </g>
              )}

              {/* Right: Object Bucket */}
              <rect x="384" y="34" width="276" height="206" rx="16" fill="#e2f2d7" stroke="#2a2622" strokeWidth="1.8" />
              <image href="/icons/storage/object-bucket.jpg" x="396" y="44" width="66" height="66" style={{ mixBlendMode: "multiply" }} />
              <text x="470" y="68" fontSize="12.5" fontWeight="800" fill="#244019">Object Bucket</text>
              <text x="470" y="85" fontSize="9.8" fontWeight="700" fill="#4f473f">Flat key + bytes + metadata</text>

              {/* Key + metadata tag inside bucket */}
              <rect x="400" y="118" width="244" height="54" rx="11" fill="#fff" stroke="#2a2622" strokeWidth="1.4" />
              <text x="412" y="138" fontSize="10.2" fontWeight="800" fill="#1e3568">key: photos/u42/avatar.jpg</text>
              <text x="412" y="157" fontSize="9.5" fontWeight="600" fill="#5b534a">meta: type=image/jpg · size=2 MB</text>

              {/* Bottom inside bucket: 3-room multi-copy pills */}
              <g opacity={idx === 4 ? 1 : 0.55}>
                {["Room A ✓", "Room B ✓", "Room C ✓"].map((room, ri) => (
                  <g key={room}>
                    <rect
                      x={400 + ri * 83}
                      y="186"
                      width="78"
                      height="38"
                      rx="9"
                      fill={idx === 4 ? "#fff" : "#f5fbf0"}
                      stroke={idx === 4 ? "#244019" : "#9ec57f"}
                      strokeWidth="1.5"
                    />
                    <text x={439 + ri * 83} y="209" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#244019">
                      {room}
                    </text>
                  </g>
                ))}
              </g>
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillGroup} role="group" aria-label="Object storage steps">
                {OBJECT_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Browser / HTTP</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Object bucket</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Presigned pass</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Chunk retry</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {OBJECT_STEPS.map((st, i) => (
              <div key={st.pill} className={s.storyCard} data-active={idx === i}>
                <div className={s.storyHead}>
                  <b>{st.pill}</b>
                  <span className={s.storyState} data-tone={st.tone}>{st.state}</span>
                </div>
                <p className={s.storyText}>{st.note}</p>
                <button type="button" className={s.playStepBtn} onClick={() => jumpToStep(i)}>
                  Play step →
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================================
 * 5. STEP 5 — CHOOSE THE RIGHT STORAGE (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "db",
    title: "Postgres / MySQL DB",
    signal: "Tiny 4 KB row edits in under 1 ms",
    winner: "block" as const,
    winnerLabel: "Block Storage",
    winnerTools: "AWS EBS · Google PD · NVMe",
    why: "Databases constantly overwrite tiny 4 KB pages in place — Block Storage does this in under 1 ms, whereas Object Storage cannot edit in place at all.",
    watchOut: "Never rely on 1 disk alone: send daily database snapshots to Object Storage (S3) for cheap long-term safety.",
    blockNote: "Winner! <1 ms in-place edits",
    fileNote: "Network hop slows DB writes",
    objectNote: "Cannot edit 1 row in place",
  },
  {
    id: "cms",
    title: "Shared PDFs / CMS",
    signal: "10 app servers reading & writing same folder",
    winner: "file" as const,
    winnerLabel: "File Storage",
    winnerTools: "AWS EFS · NFS · SMB",
    why: "All 10 servers mount the exact same /team/docs folder simultaneously with file locks — no code rewrite required.",
    watchOut: "If you are building a brand-new public app serving millions of users, Object Storage + CDN scales much cheaper.",
    blockNote: "Blocked! Only 1 VM attaches",
    fileNote: "Winner! Shared folder + locks",
    objectNote: "Needs HTTP rewrite (no folder)",
  },
  {
    id: "media",
    title: "User Photos & Videos",
    signal: "Millions of uploads from phones & browsers",
    winner: "object" as const,
    winnerLabel: "Object Storage",
    winnerTools: "AWS S3 · GCS · Cloudflare R2",
    why: "Browsers upload directly via Presigned URLs + Multipart chunks, keeping your app servers tiny while scaling to petabytes cheaply.",
    watchOut: "Always put a CDN in front of your bucket so users around the world load photos and videos fast.",
    blockNote: "Fills up fast · costly per GB",
    fileNote: "Hard to scale to billions",
    objectNote: "Winner! Direct upload + scale",
  },
  {
    id: "ml",
    title: "Logs, Backups & ML Data",
    signal: "Write once, store terabytes cheaply for years",
    winner: "object" as const,
    winnerLabel: "Object Storage",
    winnerTools: "S3 Standard / Glacier · R2",
    why: "Write-once files never need in-place edits. Object Storage gives 11-nines durability, lifecycle archiving, and pennies-per-GB pricing.",
    watchOut: "Set lifecycle rules to move old logs to cheaper cold tiers automatically so your bill never creeps up.",
    blockNote: "3×–5× more expensive per GB",
    fileNote: "Overkill for write-once data",
    objectNote: "Winner! Cheapest + 11 nines",
  },
] as const;

export function StorageChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    { key: "block", label: "Block Storage", icon: "/icons/storage/block-disk.jpg", y: 18, note: c.blockNote, path: "M 164 91 L 260 91 L 260 44 L 330 44" },
    { key: "file", label: "File Storage", icon: "/icons/storage/file-folder.jpg", y: 74, note: c.fileNote, path: "M 164 91 L 330 91" },
    { key: "object", label: "Object Storage", icon: "/icons/storage/object-bucket.jpg", y: 130, note: c.objectNote, path: "M 164 91 L 260 91 L 260 154 L 330 154" },
  ] as const;

  const activeLane = lanes.find((l) => l.key === c.winner) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Practice matching real-world workloads to Block, File, or Object Storage in 5 seconds — and see why the other two lose.
        </span>
      </div>

      <div className={s.grid4}>
        {CHOOSE_CASES.map((item, i) => {
          const active = idx === i;
          return (
            <button
              key={item.id}
              type="button"
              className={s.shapeCard}
              data-active={active}
              data-point-now={active ? "" : undefined}
              data-point-under={active ? "" : undefined}
              onClick={() => pick(i)}
            >
              <div className={s.shapeHead}>
                <b>{item.title}</b>
                <span className={s.shapeBadge} data-tone={item.winner}>{item.winnerLabel}</span>
              </div>
              <span className={s.shapeMeta}>{item.signal}</span>
            </button>
          );
        })}
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{c.title} → {c.winnerLabel}</span>
            <span className={s.stageBadge} data-tone={c.winner}>{c.winnerTools}</span>
          </div>
        </div>

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing Block, File, and Object Storage for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires */}
          {lanes.map((lane) => {
            const win = lane.key === c.winner;
            return (
              <path
                key={lane.key}
                d={lane.path}
                stroke={win ? "#244019" : "#d6cfc4"}
                strokeWidth={win ? "2.6" : "1.5"}
                strokeDasharray={win ? undefined : "4 4"}
                fill="none"
              />
            );
          })}

          {/* Animated packet on winning wire */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => {
            const win = lane.key === c.winner;
            return (
              <g key={lane.key} opacity={win ? 1 : 0.45}>
                <rect
                  x="330"
                  y={lane.y}
                  width="334"
                  height="48"
                  rx="12"
                  fill={win ? "#e2f2d7" : "#f7f4ee"}
                  stroke={win ? "#244019" : "#cdbfab"}
                  strokeWidth={win ? "2" : "1.4"}
                />
                <image href={lane.icon} x="340" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
                <text x="386" y={lane.y + 21} fontSize="11.5" fontWeight="800" fill={win ? "#244019" : "#5b534a"}>
                  {lane.label}
                </text>
                <text x="386" y={lane.y + 37} fontSize="9.8" fontWeight="700" fill={win ? "#244019" : "#6f665c"}>
                  {lane.note}
                </text>
                {win && (
                  <>
                    <rect x="594" y={lane.y + 13} width="58" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                    <text x="623" y={lane.y + 27} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#244019">
                      PICK ✓
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick it:</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ Watch out:</b> {c.watchOut}</div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. STEP 6 — INTERACTIVE INTERVIEW WHITEBOARD (moments: 5)
 * ========================================================================== */

const INTERVIEW_TABS = [
  {
    label: "Full flow",
    say: "I split storage by how data is edited: Block for fast database rows, File for shared server folders, and Object for huge media and backups.",
    anchor: { x: 148, y: 26 },
  },
  {
    label: "Q1 · Postgres DB",
    say: "Point at Block Storage: Postgres updates tiny 4 KB pages in place constantly, so it needs sub-millisecond Block disk (EBS) — with snapshots copied to Object Storage.",
    anchor: { x: 506, y: 22 },
  },
  {
    label: "Q2 · Shared PDFs",
    say: "Point at File Storage: 10 app servers need the exact same folder tree with file locks, so I mount shared File Storage (EFS / NFS) instead of Block.",
    anchor: { x: 506, y: 104 },
  },
  {
    label: "Q3 · 10M Photos",
    say: "Point at Object Storage: Give browsers a 5-minute Presigned URL + Multipart upload straight to S3/R2, then serve downloads through a CDN.",
    anchor: { x: 506, y: 186 },
  },
  {
    label: "Q4 · Share Block?",
    say: "Point at the 1-VM lock on Block: A normal Block disk attaches to only 1 VM at a time! For multi-server sharing, switch to File Storage (EFS) or put a Database in front.",
    anchor: { x: 292, y: 54 },
  },
] as const;

const QA_CARDS = [
  { tab: 1, q: "Q1 · Where should Postgres live?", a: "Block Storage (EBS) for <1 ms in-place 4 KB edits + daily snapshots to S3." },
  { tab: 2, q: "Q2 · 10 servers sharing PDFs?", a: "File Storage (EFS / NFS) so every server mounts /team/docs safely with locks." },
  { tab: 3, q: "Q3 · 10M user photos & videos?", a: "Object Storage (S3 / R2) with Presigned URL direct uploads + Multipart chunks." },
  { tab: 4, q: "Q4 · Can 2 VMs share 1 Block disk?", a: "No by default — Block attaches to 1 VM at a time. Use File Storage or a DB instead." },
] as const;

const PITCH_30S =
  "I pick storage by how the app reads and edits data. For live databases like Postgres that edit tiny 4 KB pages in place, I use Block Storage like AWS EBS for sub-millisecond speed. When multiple servers must share one folder tree with locks, I use File Storage like EFS or NFS. For user photos, videos, logs, and backups, I use Object Storage like S3 or R2 with Presigned URLs for direct browser uploads and Multipart chunks for big files.";

const MEMORY_PILLS = [
  "Block = Fast DBs (<1 ms)",
  "File = Shared Folders + Locks",
  "Object = Flat Bucket + Key",
  "Presigned URL = Direct Upload",
  "Multipart = Retry 1 Chunk",
  "11 Nines = Multi-Copy Safety",
];

export function StorageInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), INTERVIEW_TABS.length - 1);
  const tab = INTERVIEW_TABS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const copyPitch = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(PITCH_30S).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
      }).catch(() => {});
    }
  };

  const showBlock = idx === 0 || idx === 1 || idx === 4;
  const showFile = idx === 0 || idx === 2;
  const showObject = idx === 0 || idx === 3;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Point to one simple whiteboard drawing during interviews: show how App / DB servers route to Block, File, and Object Storage cleanly.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillGroup} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pill} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard comparing Block, File, and Object Storage side by side">
          {/* Dynamic PanelLink anchor (unique per tab, cleared 6px from labels) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: App / DB Servers Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/storage/server-node.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">App / DB Servers</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.8" fontWeight="600" fill="#4f473f">+ User Browsers</text>

          {/* Wires from Hub to Block / File / Object */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={idx === 4 ? "#a8402f" : showBlock ? "#1e3568" : "#d6cfc4"} strokeWidth={showBlock ? "2.4" : "1.5"} strokeDasharray={idx === 4 ? "5 4" : undefined} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showFile ? "#6b4910" : "#d6cfc4"} strokeWidth={showFile ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 162 L 252 162 L 252 214 L 352 214" stroke={showObject ? "#244019" : "#d6cfc4"} strokeWidth={showObject ? "2.4" : "1.5"} fill="none" />

          {/* Animated packets painted BEFORE status pills */}
          {showBlock && idx !== 4 && (
            <circle r="4.3" fill="#2f4f9a" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showFile && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showObject && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 warning pill on Block wire */}
          {idx === 4 && (
            <g>
              <rect x="206" y="34" width="136" height="24" rx="12" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.5" />
              <text x="274" y="49" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#a8402f">
                1-VM attach limit ✕
              </text>
            </g>
          )}

          {/* Lane 1: Block Storage */}
          <g opacity={showBlock ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#dfebf9" stroke={idx === 1 ? "#1e3568" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/storage/block-disk.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12.5" fontWeight="800" fill="#1e3568">Block Storage</text>
            <text x="422" y="65" fontSize="10" fontWeight="700" fill="#4f473f">EBS · 4 KB in-place · Postgres DB</text>
          </g>

          {/* Lane 2: File Storage */}
          <g opacity={showFile ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 2 ? "#6b4910" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <image href="/icons/storage/file-folder.jpg" x="364" y="110" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="128" fontSize="12.5" fontWeight="800" fill="#6b4910">File Storage</text>
            <text x="422" y="145" fontSize="10" fontWeight="700" fill="#4f473f">EFS / NFS · Shared folders + locks</text>
          </g>

          {/* Lane 3: Object Storage */}
          <g opacity={showObject ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 3 ? "#244019" : "#2a2622"} strokeWidth={idx === 3 ? "2.3" : "1.6"} />
            <image href="/icons/storage/object-bucket.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12.5" fontWeight="800" fill="#244019">Object Storage</text>
            <text x="422" y="225" fontSize="10" fontWeight="700" fill="#4f473f">S3 / R2 · Keys · Presigned + CDN</text>
          </g>
        </svg>

        <div className={s.sayBar}>
          <span className={s.sayTag}>Say while pointing:</span>
          <span>{tab.say}</span>
        </div>
      </div>

      {/* Clickable Q&A cards */}
      <div className={s.qaGrid}>
        {QA_CARDS.map((card) => (
          <button
            key={card.q}
            type="button"
            className={s.qaCard}
            data-active={idx === card.tab}
            onClick={() => pick(card.tab)}
          >
            <b>{card.q}</b>
            <span>{card.a}</span>
          </button>
        ))}
      </div>

      {/* Speakable 30-second pitch */}
      <div className={s.pitchCard}>
        <div className={s.pitchHead}>
          <b>30-second interview answer</b>
          <button type="button" className={s.copyBtn} data-copied={copied} onClick={copyPitch}>
            {copied ? "Copied ✓" : "Copy answer"}
          </button>
        </div>
        <p className={s.pitchText}>{PITCH_30S}</p>
      </div>

      {/* 6 memory pills */}
      <div className={s.memoryRow}>
        {MEMORY_PILLS.map((m) => (
          <span key={m} className={s.memoryPill}>{m}</span>
        ))}
      </div>

      {/* 3-step story */}
      <div className={s.storyStrip}>
        <div className={s.storyStepBox}>
          <small>Step 1 · Clarify</small>
          <span>Ask: tiny edits, shared folders, or big media?</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Pick</small>
          <span>Block for DBs · File for shared · Object for media.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Trade-off</small>
          <span>Add Presigned URLs, CDN, or S3 snapshots.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;Put Postgres on Block (EBS) for sub-ms in-place edits, and upload user videos straight to Object (S3) with Presigned URLs.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We can just store our live database and all user videos in one S3 bucket or one shared EBS disk.&rdquo;
        </div>
      </div>
    </div>
  );
}
