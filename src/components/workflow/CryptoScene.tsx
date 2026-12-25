"use client";

/*
 * Bespoke white-stage visual scenes for Encryption & Key Management:
 *   1. CryptoPillarsScene   (Step 1, moments: 3) — 3 security pillars (In Transit TLS, At Rest AES, Key Vault KMS) + dynamic At a glance card
 *   2. CryptoEnvelopeScene  (Step 2, moments: 7) — Envelope Encryption flow (Plaintext -> DEK -> Ciphertext + KMS KEK wraps DEK)
 *   3. CryptoRotationScene  (Step 3, moments: 6) — Zero-downtime KEK v1->v2 re-wrap, compromise, field encryption, Hashing vs Encryption
 *   4. CryptoSystemsScene   (Step 4, moments: 4) — 2x2 Next-synced spotlight grid (Symmetric AES, Asymmetric RSA, Cloud KMS/HSM, Secrets Manager)
 *   5. CryptoChooseScene    (Step 5, moments: 4) — 4 real-world cases + animated winning lane + Why pick / When to switch later
 *   6. CryptoInterviewScene (Step 6, moments: 5) — 3-branch whiteboard + 5 synced tabs + 30s copyable pitch + Q&As
 */

import { useState } from "react";
import s from "./CryptoScene.module.css";

/* ============================================================================
 * 1. STEP 1 — THREE PILLARS OF DATA SECURITY (moments: 3)
 * ========================================================================== */

const CRYPTO_PILLARS = [
  {
    id: "client" as const,
    title: "1 · In Transit (TLS)",
    icon: null as string | null,
    badge: "1 of 3",
    meta: "Locks data while moving over Wi-Fi, internet cables, or microservice networks using TLS 1.3",
    heading: "Encryption In Transit (TLS — Transport Layer Security) — At a glance",
    tag: "Moving Data · HTTPS / mTLS",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like sending cash inside an armored truck with tamper-proof seals — anyone watching the road sees only steel walls.",
      },
      {
        label: "How handshake works",
        text: "Asymmetric RSA (Rivest-Shamir-Adleman) or ECDHE (Elliptic Curve Diffie-Hellman Ephemeral) negotiates a fast symmetric session key in ~1 round trip.",
      },
      {
        label: "Service-to-service",
        text: "Internal microservices use mTLS (Mutual Transport Layer Security) so BOTH client and server verify certificates before talking.",
      },
      {
        label: "What it stops",
        text: "Blocks public Wi-Fi packet sniffers, ISP (Internet Service Provider) eavesdropping, and MITM (Man-in-the-Middle) tampering.",
      },
    ],
    pro: "Protects every request automatically with near-zero latency overhead once the TLS 1.3 session ticket is established.",
    con: "TLS (Transport Layer Security) stops at the load balancer or server memory — once data lands on disk, you still need Encryption At Rest!",
  },
  {
    id: "server" as const,
    title: "2 · At Rest (AES)",
    icon: "/icons/crypto/envelope-lock.jpg",
    badge: "2 of 3",
    meta: "Scrambles stored database rows, S3 backups, and disks using AES-256-GCM symmetric keys",
    heading: "Encryption At Rest (AES — Advanced Encryption Standard) — At a glance",
    tag: "Stored Data · Disk & DB",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like locking jewelry inside a fireproof vault — even if someone steals the physical hard drive, they only see scrambled bytes.",
      },
      {
        label: "Industry cipher",
        text: "AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) gives both confidentiality and tamper-detection auth tags at GB/s speed.",
      },
      {
        label: "Disk vs Field level",
        text: "Full-disk encryption guards stolen drives; Field-Level Encryption locks sensitive PII (Personally Identifiable Information) columns even from DBAs (Database Administrators).",
      },
      {
        label: "Envelope pattern",
        text: "A fast local DEK (Data Encryption Key) encrypts the file, then a vault KEK (Key Encryption Key) locks that tiny DEK.",
      },
    ],
    pro: "Hardware CPU instructions (AES-NI) encrypt gigabytes per second with under 2% CPU overhead.",
    con: "If you store the encryption key right next to the database in plaintext, an attacker who dumps both unlocks everything!",
  },
  {
    id: "db" as const,
    title: "3 · Key Vault (KMS)",
    icon: "/icons/crypto/kms-key.jpg",
    badge: "3 of 3",
    meta: "Holds master KEKs inside tamper-proof HSM hardware with strict IAM audit trails and rotation",
    heading: "Key Management Service (KMS) & HSM (Hardware Security Module) — At a glance",
    tag: "Master Keys · Zero Export",
    pointers: [
      {
        label: "Everyday analogy",
        text: "Like a bank vault manager who stamps and unlocks safe-deposit keys inside the vault room without ever handing you the master key.",
      },
      {
        label: "Master key never leaves",
        text: "Your KEK (Key Encryption Key) stays trapped inside FIPS 140-3 (Federal Information Processing Standards) HSM (Hardware Security Module) chips.",
      },
      {
        label: "Separation of duties",
        text: "Even if a hacker steals your S3 (Simple Storage Service) backup or DB (Database) snapshot, IAM (Identity and Access Management) blocks KMS decryption calls.",
      },
      {
        label: "Audit & rotation",
        text: "Every Decrypt API (Application Programming Interface) call is logged for SOC 2 / PCI-DSS audits, and KEKs rotate yearly with zero downtime.",
      },
    ],
    pro: "Turns a catastrophic database leak into useless random ciphertext because the attacker lacks KMS (Key Management Service) permission.",
    con: "KMS APIs have a 4 KB payload cap and per-call network latency — never send huge files directly to KMS; use Envelope Encryption!",
  },
] as const;

export function CryptoPillarsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CRYPTO_PILLARS.length - 1);
  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };
  const current = CRYPTO_PILLARS[idx];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Protect user data across all 3 defense layers: In Transit with TLS (Transport Layer Security), At Rest with AES (Advanced Encryption Standard), and Key Management inside KMS (Key Management Service).
        </span>
      </div>

      <div className={s.grid3}>
        {CRYPTO_PILLARS.map((t, i) => {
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
              {t.icon ? (
                <img src={t.icon} alt={t.title} className={s.clayIcon} />
              ) : (
                <svg
                  className={s.inlineBadgeIcon}
                  viewBox="0 0 70 70"
                  role="img"
                  aria-label="In Transit TLS tunnel shield badge"
                >
                  <rect x="6" y="6" width="58" height="58" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2.2" />
                  <path
                    d="M 35 16 L 51 22 V 35 C 51 45 43 52 35 55 C 27 52 19 45 19 35 V 22 Z"
                    fill="#fff"
                    stroke="#1e3568"
                    strokeWidth="2.1"
                    strokeLinejoin="round"
                  />
                  <rect x="28" y="33" width="14" height="11" rx="3" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <path
                    d="M 31 33 V 29 A 4 4 0 0 1 39 29 V 33"
                    fill="none"
                    stroke="#244019"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                  />
                  <circle cx="35" cy="38.5" r="1.6" fill="#244019" />
                </svg>
              )}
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

        {/* Synced animated mini overview SVG matching the selected pillar */}
        <div className={s.miniOverviewBox}>
          {idx === 0 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="TLS 1.3 encrypted tunnel between browser and API server blocking a network sniffer">
              {/* Wires painted BEFORE pills */}
              <path d="M 152 59 L 528 59" stroke="#1e3568" strokeWidth="2.4" fill="none" />
              <path d="M 340 86 L 340 104" stroke="#a8402f" strokeWidth="1.8" strokeDasharray="4 3" fill="none" />
              <circle r="4.1" fill="#1e3568" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 152 59 L 528 59" />
              </circle>
              <circle r="3.8" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.7s" repeatCount="indefinite" begin="-1.1s" path="M 528 59 L 152 59" />
              </circle>

              {/* Browser */}
              <rect x="16" y="24" width="136" height="70" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="84" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Browser / App</text>
              <text x="84" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">HTTPS Client</text>

              {/* TLS Tunnel */}
              <rect x="206" y="20" width="268" height="66" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="340" y="44" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">TLS 1.3 Encrypted Tunnel</text>
              <text x="340" y="62" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Wire bytes: 9f3a8c...d14e (unreadable)</text>
              <text x="340" y="77" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Cert verified + Forward Secrecy ✓</text>

              {/* Sniffer blocked note */}
              <rect x="228" y="92" width="224" height="22" rx="10" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.3" />
              <text x="340" y="106" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#7c271b">Wi-Fi Sniffer sees random noise ✕</text>

              {/* API Server */}
              <rect x="528" y="24" width="136" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="596" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">API Server</text>
              <text x="596" y="72" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Decrypts in RAM</text>
            </svg>
          )}

          {idx === 1 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="AES-256-GCM encrypting plaintext into ciphertext stored on disk or S3">
              {/* Wires */}
              <path d="M 152 59 L 254 59" stroke="#244019" strokeWidth="2.2" fill="none" />
              <path d="M 426 59 L 528 59" stroke="#4f3285" strokeWidth="2.2" fill="none" />
              <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 152 59 L 254 59" />
              </circle>
              <circle r="4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 426 59 L 528 59" />
              </circle>

              {/* Plaintext */}
              <rect x="16" y="24" width="136" height="70" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="84" y="53" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#6b4910">Plaintext</text>
              <text x="84" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">SSN / PDF / Row</text>

              {/* AES Engine */}
              <rect x="254" y="20" width="172" height="78" rx="13" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
              <text x="340" y="45" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#244019">AES-256-GCM</text>
              <text x="340" y="63" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">+ 32-byte DEK + IV</text>
              <text x="340" y="81" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Fast GB/s + Auth Tag ✓</text>

              {/* Storage */}
              <rect x="528" y="24" width="136" height="70" rx="12" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.6" />
              <text x="596" y="53" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">DB / S3 Disk</text>
              <text x="596" y="71" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Ciphertext Only</text>
            </svg>
          )}

          {idx === 2 && (
            <svg className={s.svg} viewBox="0 0 680 118" role="img" aria-label="App server sending a tiny DEK to Cloud KMS HSM vault where the master KEK wraps it without leaving hardware">
              {/* Wires */}
              <path d="M 164 46 L 266 46" stroke="#4f3285" strokeWidth="2.1" fill="none" />
              <path d="M 266 74 L 164 74" stroke="#244019" strokeWidth="2.1" fill="none" />
              <path d="M 454 59 L 520 59" stroke="#b7852b" strokeWidth="2.1" strokeDasharray="4 3" fill="none" />
              <circle r="3.9" fill="#4f3285" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 164 46 L 266 46" />
              </circle>
              <circle r="3.9" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                <animateMotion dur="1.6s" repeatCount="indefinite" begin="-1.0s" path="M 266 74 L 164 74" />
              </circle>

              {/* App Server */}
              <rect x="16" y="22" width="148" height="74" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.6" />
              <text x="90" y="52" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#1e3568">App Service</text>
              <text x="90" y="70" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">IAM Role Verified</text>

              {/* KMS HSM Vault */}
              <rect x="266" y="18" width="188" height="82" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
              <text x="360" y="42" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">Cloud KMS / HSM</text>
              <text x="360" y="60" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#2a2622">Master KEK stays inside</text>
              <text x="360" y="78" textAnchor="middle" fontSize="8.8" fontWeight="800" fill="#244019">Wraps / Unwraps 32B DEK</text>

              {/* Audit Log */}
              <rect x="520" y="22" width="144" height="74" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.6" />
              <text x="592" y="52" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#6b4910">Audit Trail</text>
              <text x="592" y="70" textAnchor="middle" fontSize="9" fontWeight="700" fill="#4f473f">Who decrypted &amp; when</text>
            </svg>
          )}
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
 * 2. STEP 2 — ENVELOPE ENCRYPTION FLOW (moments: 7)
 * ========================================================================== */

const ENVELOPE_STEPS = [
  {
    pill: "1 · What",
    state: "2-tier key hierarchy",
    tone: "info" as const,
    note: "Envelope Encryption uses TWO keys: a fast local DEK (Data Encryption Key) locks your actual file or database row, and a vault-protected KEK (Key Encryption Key) inside KMS (Key Management Service) locks that tiny DEK like sealing a key inside an envelope!",
    anchor: { x: 340, y: 18 },
  },
  {
    pill: "2 · Why",
    state: "4 KB KMS cap vs GB/s",
    tone: "warn" as const,
    note: "Why not send files straight to KMS (Key Management Service)? Cloud KMS APIs cap payloads at 4 KB and add network round trips. Envelope Encryption lets your app encrypt gigabytes locally with AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) and only sends the 32-byte DEK to KMS!",
    anchor: { x: 486, y: 20 },
  },
  {
    pill: "3 · Make DEK",
    state: "GenerateDataKey",
    tone: "db" as const,
    note: "Step 1 of writing: Your app calls KMS (Key Management Service) GenerateDataKey. KMS creates a fresh random 256-bit DEK (Data Encryption Key) and returns TWO copies: Plaintext DEK (for immediate RAM use) and Encrypted DEK (already wrapped by the master KEK).",
    anchor: { x: 548, y: 26 },
  },
  {
    pill: "4 · Encrypt Data",
    state: "Local AES-256-GCM",
    tone: "ok" as const,
    note: "Step 2 of writing: Your app encrypts Plaintext (like a 50 MB invoice PDF or user record) locally in memory using the Plaintext DEK + AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) + random nonce/IV (Initialization Vector) → produces tamper-proof Ciphertext.",
    anchor: { x: 132, y: 26 },
  },
  {
    pill: "5 · Wrap w/ KEK",
    state: "Wipe plaintext DEK",
    tone: "db" as const,
    note: "Step 3 of writing: The Encrypted DEK (wrapped by KMS master KEK — Key Encryption Key) is safe to keep, while the Plaintext DEK is IMMEDIATELY wiped from application RAM so no memory dump can leak it!",
    anchor: { x: 548, y: 26 },
  },
  {
    pill: "6 · Store Bundle",
    state: "Ciphertext + Enc DEK",
    tone: "info" as const,
    note: "Step 4 of writing: Save the self-contained bundle [Ciphertext + Encrypted DEK + KEK Version ID] together in PostgreSQL or Amazon S3 (Simple Storage Service). Even if someone steals the entire storage bucket, the Encrypted DEK is useless without KMS IAM access!",
    anchor: { x: 340, y: 254 },
  },
  {
    pill: "7 · Decrypt",
    state: "Unwrap DEK -> Local",
    tone: "ok" as const,
    note: "Reading data back: Fetch [Ciphertext + Encrypted DEK] from storage, send ONLY the tiny 32-byte Encrypted DEK to KMS (Key Management Service) Decrypt, receive Plaintext DEK in RAM, decrypt Ciphertext locally in microseconds, then wipe DEK from memory!",
    anchor: { x: 340, y: 254 },
  },
] as const;

export function CryptoEnvelopeScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ENVELOPE_STEPS.length - 1);
  const step = ENVELOPE_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Envelope Encryption: 2-Key Hierarchy"
      : idx === 1
        ? "Why Envelope Encryption Beats Direct KMS"
        : idx === 6
          ? "Envelope Decrypt Flow: Storage -> KMS -> App"
          : "Envelope Write Flow: App + KMS -> Storage";

  const stageBadgeTone =
    idx === 0
      ? "client"
      : idx === 1
        ? "warn"
        : idx === 2 || idx === 4
          ? "db"
          : idx === 3 || idx === 6
            ? "server"
            : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Walk through Envelope Encryption step by step: encrypt big data locally with a fast DEK (Data Encryption Key), wrap that tiny DEK with a KMS (Key Management Service) master KEK (Key Encryption Key), and store them together safely.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 7 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Envelope Encryption interactive walkthrough from 2-key hierarchy and KMS payload limits to GenerateDataKey, local AES-256 encryption, KEK wrapping, storage bundle, and decryption">
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHAT IS ENVELOPE ENCRYPTION */}
              {idx === 0 && (
                <>
                  {/* Wires behind boxes */}
                  <path d="M 340 88 L 340 124" stroke="#4f3285" strokeWidth="2.4" fill="none" />
                  <path d="M 340 184 L 340 214" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.2" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 340 88 L 340 124" />
                  </circle>
                  <circle r="4.2" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.9s" path="M 340 184 L 340 214" />
                  </circle>

                  {/* Top tier: KEK */}
                  <rect x="120" y="18" width="440" height="70" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <image href="/icons/crypto/kms-key.jpg" x="134" y="27" width="52" height="52" style={{ mixBlendMode: "multiply" }} />
                  <text x="364" y="45" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#4f3285">
                    Layer 1 · KEK (Key Encryption Key) in Cloud KMS
                  </text>
                  <text x="364" y="64" textAnchor="middle" fontSize="9.6" fontWeight="700" fill="#2a2622">
                    Never leaves HSM hardware · Only wraps/unwraps tiny 32-byte DEKs
                  </text>
                  <text x="364" y="79" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#6f665c">
                    1 Master KEK can protect millions of DEKs safely
                  </text>

                  {/* Middle tier: DEK */}
                  <rect x="148" y="124" width="384" height="60" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="340" y="148" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1e3568">
                    Layer 2 · DEK (Data Encryption Key · 256-bit)
                  </text>
                  <text x="340" y="167" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#4f473f">
                    Fresh per object / tenant · Encrypts actual data at GB/s locally
                  </text>

                  {/* Bottom tier: Stored Bundle */}
                  <rect x="86" y="214" width="508" height="40" rx="12" fill="#e2f2d7" stroke="#244019" strokeWidth="1.8" />
                  <text x="340" y="238" textAnchor="middle" fontSize="10.8" fontWeight="800" fill="#244019">
                    Stored Together in DB / S3: [ Ciphertext Data ] + [ KEK-Wrapped Encrypted DEK ] ✓
                  </text>
                </>
              )}

              {/* STEP 2: WHY NOT SEND DATA DIRECTLY TO KMS */}
              {idx === 1 && (
                <>
                  {/* Left: Bad Direct KMS */}
                  <rect x="20" y="20" width="300" height="228" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="170" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">
                    Direct KMS Encryption ✕
                  </text>
                  <text x="170" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#a8402f">
                    Sending raw files to KMS API fails fast:
                  </text>
                  <rect x="38" y="78" width="264" height="42" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="170" y="96" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">4 KB Hard Payload Limit</text>
                  <text x="170" y="111" textAnchor="middle" fontSize="8.9" fontWeight="600" fill="#5b534a">Cannot send 50 MB PDFs or DB blobs</text>

                  <rect x="38" y="130" width="264" height="42" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="170" y="148" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#7c271b">Network Bottleneck + Cost</text>
                  <text x="170" y="163" textAnchor="middle" fontSize="8.9" fontWeight="600" fill="#5b534a">Every read/write burns KMS rate quotas</text>

                  <rect x="38" y="182" width="264" height="48" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="170" y="202" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#a8402f">Key Rotation Nightmare</text>
                  <text x="170" y="218" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">Must re-upload TBs just to rotate key</text>

                  {/* Right: Good Envelope Encryption */}
                  <rect x="344" y="20" width="316" height="228" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="502" y="46" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Envelope Encryption (DEK + KEK) ✓
                  </text>
                  <text x="502" y="64" textAnchor="middle" fontSize="9.3" fontWeight="700" fill="#244019">
                    Best of both worlds: local speed + HSM security
                  </text>

                  <rect x="362" y="78" width="280" height="42" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="502" y="96" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Unlimited File Size (GB/s)</text>
                  <text x="502" y="111" textAnchor="middle" fontSize="8.9" fontWeight="600" fill="#4f473f">App runs AES-256-GCM locally in RAM</text>

                  <rect x="362" y="130" width="280" height="42" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="502" y="148" textAnchor="middle" fontSize="10.2" fontWeight="800" fill="#244019">Tiny 32-Byte KMS Call</text>
                  <text x="502" y="163" textAnchor="middle" fontSize="8.9" fontWeight="600" fill="#4f473f">Only DEK crosses network; optional short cache</text>

                  <rect x="362" y="182" width="280" height="48" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="502" y="202" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#6b4910">Instant KEK Rotation</text>
                  <text x="502" y="218" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Re-wrap tiny DEKs without touching TB files ✓</text>
                </>
              )}

              {/* STEPS 3–7: ANIMATED LIVE ENVELOPE ENCRYPTION FLOW */}
              {idx >= 2 && (
                <>
                  {/* Wires painted BEFORE boxes */}
                  {/* App <-> KMS wire */}
                  <path
                    d="M 244 74 L 436 74"
                    stroke={idx === 2 || idx === 4 || idx === 6 ? "#4f3285" : "#d6cfc4"}
                    strokeWidth={idx === 2 || idx === 4 || idx === 6 ? "2.6" : "1.6"}
                    strokeDasharray={idx === 4 ? "5 4" : undefined}
                    fill="none"
                  />
                  {/* App <-> Storage wire */}
                  <path
                    d="M 132 146 L 132 208 L 210 208"
                    stroke={idx === 5 || idx === 6 ? "#1e3568" : "#d6cfc4"}
                    strokeWidth={idx === 5 || idx === 6 ? "2.6" : "1.6"}
                    fill="none"
                  />
                  {/* KMS -> Storage reference wire */}
                  <path
                    d="M 548 146 L 548 208 L 470 208"
                    stroke={idx === 4 || idx === 5 ? "#4f3285" : "#d6cfc4"}
                    strokeWidth={idx === 4 || idx === 5 ? "2.4" : "1.5"}
                    strokeDasharray="4 4"
                    fill="none"
                  />

                  {/* Animated packets painted BEFORE boxes/pills */}
                  {idx === 2 && (
                    <circle r="4.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 436 74 L 244 74" />
                    </circle>
                  )}
                  {idx === 3 && (
                    <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.3s" repeatCount="indefinite" begin="-0.2s" path="M 44 106 L 220 106" />
                    </circle>
                  )}
                  {idx === 4 && (
                    <circle r="4.6" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.4s" path="M 548 146 L 548 208 L 470 208" />
                    </circle>
                  )}
                  {idx === 5 && (
                    <circle r="4.6" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                      <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.3s" path="M 132 146 L 132 208 L 210 208" />
                    </circle>
                  )}
                  {idx === 6 && (
                    <>
                      <circle r="4.4" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.2s" path="M 210 208 L 132 208 L 132 146" />
                      </circle>
                      <circle r="4.4" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
                        <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 244 74 L 436 74 L 244 74" />
                      </circle>
                    </>
                  )}

                  {/* Top-Left Box: App Server (Local AES-256-GCM) */}
                  <rect
                    x="20"
                    y="26"
                    width="224"
                    height="120"
                    rx="15"
                    fill={idx === 3 || idx === 6 ? "#e2f2d7" : "#dfebf9"}
                    stroke={idx === 3 || idx === 6 ? "#244019" : "#2a2622"}
                    strokeWidth={idx === 3 || idx === 6 ? "2.2" : "1.8"}
                  />
                  <image href="/icons/crypto/envelope-lock.jpg" x="30" y="38" width="46" height="46" style={{ mixBlendMode: "multiply" }} />
                  <text x="152" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">
                    App Server (RAM)
                  </text>
                  <text x="152" y="71" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    {idx === 6 ? "Local AES-256 Decrypt" : "Local AES-256-GCM"}
                  </text>
                  <rect x="34" y="92" width="196" height="42" rx="10" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="132" y="110" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#2a2622">
                    {idx === 2
                      ? "Receives Plain DEK + Enc DEK"
                      : idx === 3
                        ? "Plaintext + DEK → Ciphertext ✓"
                        : idx === 4
                          ? "Plaintext DEK wiped from RAM ✓"
                          : idx === 5
                            ? "Sends Bundle to DB / S3 →"
                            : "Unwraps DEK → Plaintext ✓"}
                  </text>
                  <text x="132" y="125" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6f665c">
                    {idx === 4 ? "Zero plaintext keys left in memory" : "Speed: ~1–4 GB/s with AES-NI"}
                  </text>

                  {/* Top-Right Box: Cloud KMS / HSM */}
                  <rect
                    x="436"
                    y="26"
                    width="224"
                    height="120"
                    rx="15"
                    fill="#f2eaf9"
                    stroke={idx === 2 || idx === 4 || idx === 6 ? "#4f3285" : "#2a2622"}
                    strokeWidth={idx === 2 || idx === 4 || idx === 6 ? "2.2" : "1.8"}
                  />
                  <image href="/icons/crypto/kms-key.jpg" x="448" y="38" width="46" height="46" style={{ mixBlendMode: "multiply" }} />
                  <text x="568" y="54" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#4f3285">
                    Cloud KMS / HSM
                  </text>
                  <text x="568" y="71" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#4f473f">
                    Master KEK (Never Leaves)
                  </text>
                  <rect x="450" y="92" width="196" height="42" rx="10" fill="#fff" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="548" y="110" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f3285">
                    {idx === 2
                      ? "GenerateDataKey() ✓"
                      : idx === 4
                        ? "KEK Wraps DEK → Enc DEK ✓"
                        : idx === 6
                          ? "Decrypt(Enc DEK) → DEK ✓"
                          : "Idle · Master KEK Sealed"}
                  </text>
                  <text x="548" y="125" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#6f665c">
                    Only touches 32-byte keys + logs call
                  </text>

                  {/* Center Wire Status Pill */}
                  <rect x="266" y="42" width="148" height="24" rx="12" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="340" y="57" textAnchor="middle" fontSize="9" fontWeight="800" fill="#6b4910">
                    {idx === 2
                      ? "← DEK + Enc DEK"
                      : idx === 4
                        ? "Enc DEK sealed ✓"
                        : idx === 6
                          ? "Enc DEK ↔ Plain DEK"
                          : "32-byte key channel"}
                  </text>

                  {/* Bottom Box: DB / S3 Storage Bundle */}
                  <rect
                    x="210"
                    y="168"
                    width="260"
                    height="86"
                    rx="15"
                    fill={idx === 5 ? "#e2f2d7" : "#fbfaf7"}
                    stroke={idx === 5 ? "#244019" : "#2a2622"}
                    strokeWidth={idx === 5 ? "2.2" : "1.8"}
                  />
                  <text x="340" y="191" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#2a2622">
                    DB Row / S3 Object Storage
                  </text>
                  <rect x="224" y="201" width="112" height="38" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="280" y="218" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#1e3568">Ciphertext</text>
                  <text x="280" y="232" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#4f473f">50 MB + Nonce</text>

                  <rect x="344" y="201" width="112" height="38" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="400" y="218" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#4f3285">Encrypted DEK</text>
                  <text x="400" y="232" textAnchor="middle" fontSize="8.2" fontWeight="700" fill="#4f473f">32B + KEK v1</text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Envelope encryption steps">
                {ENVELOPE_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />App / DEK (local AES-256)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />Cloud KMS / KEK (HSM)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Verified / Stored Bundle</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ENVELOPE_STEPS.map((st, i) => (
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
 * 3. STEP 3 — KEY ROTATION, FIELD ENCRYPTION & HASHING (moments: 6)
 * ========================================================================== */

const ROTATION_STEPS = [
  {
    pill: "1 · Why Rotate",
    state: "Shrink blast radius",
    tone: "warn" as const,
    note: "Rotating encryption keys yearly (or on compliance schedules like PCI-DSS and SOC 2) limits how much data one leaked key can ever expose and stops cryptographic nonce wear-out over billions of records.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "2 · KEK Rotate",
    state: "KEK v1 -> KEK v2",
    tone: "db" as const,
    note: "Zero-downtime KEK (Key Encryption Key) rotation creates KEK v2 as the active primary while keeping KEK v1 enabled for decrypt-only! New writes use v2 immediately; old rows still read smoothly via their stored Key Version ID.",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "3 · Re-Wrap DEKs",
    state: "Zero TB file decrypt",
    tone: "ok" as const,
    note: "The magic of Envelope Encryption: a background worker unwraps each tiny 32-byte Encrypted DEK (Data Encryption Key) with KEK v1 and re-wraps it with KEK v2 — ZERO decryption of terabytes of S3 (Simple Storage Service) files or database blobs!",
    anchor: { x: 340, y: 248 },
  },
  {
    pill: "4 · Key Compromise",
    state: "Contain & re-encrypt",
    tone: "bad" as const,
    note: "If a single DEK (Data Encryption Key) leaks, only that object or tenant is affected — generate a brand-new DEK, re-encrypt just that scope, revoke the compromised key version, and inspect KMS (Key Management Service) audit logs!",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "5 · Field Encrypt",
    state: "Lock PII columns",
    tone: "info" as const,
    note: "Disk encryption does NOT stop a rogue DBA (Database Administrator) or SQL injection dump. Application-level Field Encryption locks sensitive PII (Personally Identifiable Information) like SSN (Social Security Number) and card numbers BEFORE writing to the DB (Database)!",
    anchor: { x: 340, y: 20 },
  },
  {
    pill: "6 · Hashing vs Enc",
    state: "One-way vs Two-way",
    tone: "ok" as const,
    note: "Never encrypt user passwords! Encryption (AES — Advanced Encryption Standard) is TWO-WAY (reversible with a key). Password Hashing (Argon2id or bcrypt + unique random Salt) is ONE-WAY and intentionally slow so even your own engineers cannot read user passwords!",
    anchor: { x: 506, y: 22 },
  },
] as const;

export function CryptoRotationScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), ROTATION_STEPS.length - 1);
  const step = ROTATION_STEPS[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const jumpToStep = (i: number) => {
    setView("step");
    pick(i);
  };

  const stageTitle =
    idx === 0
      ? "Why Key Rotation Limits Blast Radius"
      : idx === 1
        ? "Zero-Downtime KEK Versioning (v1 -> v2)"
        : idx === 2
          ? "Background Re-Wrap: Zero TB File Decryption"
          : idx === 3
            ? "Key Compromise Playbook & Containment"
            : idx === 4
              ? "Application Field-Level Encryption (PII)"
              : "Password Hashing (One-Way) vs Encryption (Two-Way)";

  const stageBadgeTone =
    idx === 0
      ? "warn"
      : idx === 1
        ? "db"
        : idx === 2 || idx === 5
          ? "server"
          : idx === 3
            ? "bad"
            : "client";

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Master real-world key lifecycle operations: rotate KEKs (Key Encryption Keys) from v1 to v2 with zero downtime, protect PII (Personally Identifiable Information) columns, and never confuse one-way password hashing with two-way encryption.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>{stageTitle}</span>
            <span className={s.stageBadge} data-tone={stageBadgeTone}>
              {step.state}
            </span>
          </div>
          <div className={s.modeToggle} role="group" aria-label="View mode">
            <button type="button" className={s.modeBtn} aria-pressed={view === "step"} onClick={() => setView("step")}>
              Step by step
            </button>
            <button type="button" className={s.modeBtn} aria-pressed={view === "all"} onClick={() => setView("all")}>
              See all 6 steps
            </button>
          </div>
        </div>

        {view === "step" ? (
          <>
            <svg className={s.svg} viewBox="0 0 680 268" role="img" aria-label="Key rotation from KEK v1 to v2, background DEK re-wrapping without touching terabyte files, key compromise containment, field encryption, and hashing versus encryption">
              {/* Outer-rim PanelLink anchor */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* STEP 1: WHY ROTATE */}
              {idx === 0 && (
                <>
                  <rect x="20" y="20" width="306" height="224" rx="15" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="173" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#7c271b">
                    1 Forever Key (5 Years) ✕
                  </text>
                  <rect x="40" y="68" width="266" height="44" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="173" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">100% Blast Radius</text>
                  <text x="173" y="102" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">One leak decrypts 5 years of history</text>
                  <rect x="40" y="124" width="266" height="44" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.3" />
                  <text x="173" y="143" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7c271b">Fails Compliance Audits</text>
                  <text x="173" y="158" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">Violates PCI-DSS, HIPAA, SOC 2 rules</text>
                  <rect x="40" y="180" width="266" height="44" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.3" />
                  <text x="173" y="199" textAnchor="middle" fontSize="10" fontWeight="800" fill="#a8402f">AES-GCM Nonce Wear-Out</text>
                  <text x="173" y="214" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#5b534a">Too many writes under one key weakens GCM</text>

                  <rect x="354" y="20" width="306" height="224" rx="15" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="507" y="48" textAnchor="middle" fontSize="12" fontWeight="800" fill="#244019">
                    Scheduled Rotation (v1 → v2 → v3) ✓
                  </text>
                  <rect x="374" y="68" width="266" height="44" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="507" y="87" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Small Time Window</text>
                  <text x="507" y="102" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#4f473f">Each key version covers limited records</text>
                  <rect x="374" y="124" width="266" height="44" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="507" y="143" textAnchor="middle" fontSize="10" fontWeight="800" fill="#244019">Automatic KMS Rotation</text>
                  <text x="507" y="158" textAnchor="middle" fontSize="8.8" fontWeight="600" fill="#4f473f">Cloud KMS rotates backing material yearly</text>
                  <rect x="374" y="180" width="266" height="44" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="507" y="199" textAnchor="middle" fontSize="10" fontWeight="800" fill="#6b4910">Zero App Downtime</text>
                  <text x="507" y="214" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#5b534a">Key ID metadata picks right version</text>
                </>
              )}

              {/* STEP 2: KEK ROTATE (v1 -> v2 COEXISTENCE) */}
              {idx === 1 && (
                <>
                  {/* Wires */}
                  <path d="M 188 92 L 260 66" stroke="#b7852b" strokeWidth="2.2" strokeDasharray="5 4" fill="none" />
                  <path d="M 188 144 L 260 172" stroke="#244019" strokeWidth="2.5" fill="none" />
                  <circle r="4.2" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.3s" path="M 188 92 L 260 66" />
                  </circle>
                  <circle r="4.4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.8s" path="M 188 144 L 260 172" />
                  </circle>

                  {/* Left: KMS Alias */}
                  <rect x="18" y="48" width="170" height="146" rx="15" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.9" />
                  <image href="/icons/crypto/kms-key.jpg" x="72" y="58" width="60" height="60" style={{ mixBlendMode: "multiply" }} />
                  <text x="103" y="136" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#4f3285">KMS Key Alias</text>
                  <text x="103" y="154" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">alias/payments-key</text>
                  <rect x="34" y="164" width="138" height="20" rx="9" fill="#fff" stroke="#4f3285" strokeWidth="1.2" />
                  <text x="103" y="177" textAnchor="middle" fontSize="8.6" fontWeight="800" fill="#244019">Zero downtime swap</text>

                  {/* Right Top: KEK v1 (Decrypt Only) */}
                  <rect x="260" y="20" width="400" height="96" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="280" y="46" fontSize="11.8" fontWeight="800" fill="#6b4910">KEK v1 · Decrypt-Only (Old Reads)</text>
                  <text x="280" y="65" fontSize="9.4" fontWeight="700" fill="#4f473f">
                    Old rows carry tag key_version = v1 → KMS unwraps smoothly ✓
                  </text>
                  <rect x="280" y="76" width="206" height="26" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="383" y="93" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#6b4910">Never used for new writes</text>
                  <rect x="498" y="76" width="144" height="26" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="570" y="93" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Zero broken reads ✓</text>

                  {/* Right Bottom: KEK v2 (Primary Active) */}
                  <rect x="260" y="134" width="400" height="106" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2.1" />
                  <text x="280" y="160" fontSize="11.8" fontWeight="800" fill="#244019">KEK v2 · Primary Active (All New Writes)</text>
                  <text x="280" y="179" fontSize="9.4" fontWeight="700" fill="#2a2622">
                    Every new GenerateDataKey() wraps DEK under KEK v2 automatically!
                  </text>
                  <rect x="280" y="194" width="188" height="28" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="374" y="212" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#244019">Tag: key_version = v2</text>
                  <rect x="480" y="194" width="162" height="28" rx="9" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="561" y="212" textAnchor="middle" fontSize="9.3" fontWeight="800" fill="#1e3568">No app code change ✓</text>
                </>
              )}

              {/* STEP 3: RE-WRAP DEKS WITHOUT DECRYPTING TB FILES */}
              {idx === 2 && (
                <>
                  {/* Wires */}
                  <path d="M 222 86 L 284 86" stroke="#b7852b" strokeWidth="2.4" fill="none" />
                  <path d="M 396 86 L 458 86" stroke="#244019" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 222 86 L 284 86" />
                  </circle>
                  <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.9s" path="M 396 86 L 458 86" />
                  </circle>

                  {/* Left: Old Wrapped DEK */}
                  <rect x="20" y="34" width="202" height="104" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.8" />
                  <text x="121" y="60" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">Old Encrypted DEK</text>
                  <text x="121" y="79" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Wrapped by KEK v1</text>
                  <rect x="42" y="92" width="158" height="28" rx="9" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="121" y="110" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Size: Only 32 Bytes!</text>

                  {/* Middle: KMS ReEncrypt API */}
                  <rect x="284" y="28" width="112" height="116" rx="14" fill="#f2eaf9" stroke="#4f3285" strokeWidth="2" />
                  <text x="340" y="54" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">KMS</text>
                  <text x="340" y="70" textAnchor="middle" fontSize="10.6" fontWeight="800" fill="#4f3285">ReEncrypt()</text>
                  <text x="340" y="92" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#2a2622">v1 unwrap →</text>
                  <text x="340" y="106" textAnchor="middle" fontSize="8.8" fontWeight="700" fill="#244019">v2 re-wrap</text>
                  <text x="340" y="128" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#4f3285">Inside HSM ✓</text>

                  {/* Right: New Wrapped DEK */}
                  <rect x="458" y="34" width="202" height="104" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="559" y="60" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">New Encrypted DEK</text>
                  <text x="559" y="79" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Wrapped by KEK v2 ✓</text>
                  <rect x="480" y="92" width="158" height="28" rx="9" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="559" y="110" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Same DEK · New Lock</text>

                  {/* Bottom untouched TB storage */}
                  <rect x="52" y="166" width="576" height="82" rx="14" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.8" />
                  <text x="340" y="192" textAnchor="middle" fontSize="11.8" fontWeight="800" fill="#1e3568">
                    10 TB of Encrypted S3 Backups &amp; DB Blobs — UNTOUCHED! ✓
                  </text>
                  <text x="340" y="212" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#2a2622">
                    Zero terabytes downloaded or re-encrypted — once all DEKs use v2, disable KEK v1 cleanly!
                  </text>
                  <text x="340" y="232" textAnchor="middle" fontSize="9" fontWeight="800" fill="#244019">
                    Millions of tiny DEK headers re-wrapped in minutes at pennies of cost
                  </text>
                </>
              )}

              {/* STEP 4: KEY COMPROMISE RESPONSE */}
              {idx === 3 && (
                <>
                  {/* Wires */}
                  <path d="M 218 118 L 244 118" stroke="#a8402f" strokeWidth="2.2" fill="none" />
                  <path d="M 436 118 L 462 118" stroke="#244019" strokeWidth="2.2" fill="none" />
                  <circle r="4" fill="#a8402f" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.2s" path="M 218 118 L 244 118" />
                  </circle>
                  <circle r="4" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.1">
                    <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.7s" path="M 436 118 L 462 118" />
                  </circle>

                  {/* Card 1: Detect & Scope */}
                  <rect x="20" y="20" width="198" height="196" rx="14" fill="#fce0dc" stroke="#a8402f" strokeWidth="1.9" />
                  <text x="119" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#7c271b">1 · Contain Leak</text>
                  <text x="119" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">Tenant B DEK exposed!</text>
                  <rect x="34" y="84" width="170" height="52" rx="10" fill="#fff" stroke="#e09a8e" strokeWidth="1.2" />
                  <text x="119" y="105" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#2a2622">Per-Tenant DEK Isolation</text>
                  <text x="119" y="121" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#5b534a">Tenants A, C, D stay safe ✓</text>
                  <rect x="34" y="148" width="170" height="48" rx="10" fill="#fff" stroke="#a8402f" strokeWidth="1.2" />
                  <text x="119" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#7c271b">Revoke IAM + Key Version</text>
                  <text x="119" y="183" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#5b534a">Block further KMS Decrypts</text>

                  {/* Card 2: Re-Encrypt Affected Scope */}
                  <rect x="244" y="20" width="192" height="196" rx="14" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.9" />
                  <text x="340" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#6b4910">2 · Mint New DEK</text>
                  <text x="340" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#5b534a">Re-encrypt Tenant B only</text>
                  <rect x="258" y="84" width="164" height="52" rx="10" fill="#fff" stroke="#e2c179" strokeWidth="1.2" />
                  <text x="340" y="105" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#6b4910">Fresh DEK + New Nonce</text>
                  <text x="340" y="121" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#5b534a">Old DEK can no longer unlock</text>
                  <rect x="258" y="148" width="164" height="48" rx="10" fill="#fff" stroke="#b7852b" strokeWidth="1.2" />
                  <text x="340" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">Zero Global Outage</text>
                  <text x="340" y="183" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#5b534a">Other customers unaffected</text>

                  {/* Card 3: Audit */}
                  <rect x="462" y="20" width="198" height="196" rx="14" fill="#e2f2d7" stroke="#244019" strokeWidth="1.9" />
                  <text x="561" y="48" textAnchor="middle" fontSize="11.4" fontWeight="800" fill="#244019">3 · Forensic Audit</text>
                  <text x="561" y="68" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#244019">CloudTrail / KMS Logs</text>
                  <rect x="476" y="84" width="170" height="52" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.2" />
                  <text x="561" y="105" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#244019">Exact Access Proof</text>
                  <text x="561" y="121" textAnchor="middle" fontSize="8.6" fontWeight="600" fill="#4f473f">Every Decrypt caller &amp; IP</text>
                  <rect x="476" y="148" width="170" height="48" rx="10" fill="#fff" stroke="#244019" strokeWidth="1.2" />
                  <text x="561" y="168" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">Destroy Compromised Key</text>
                  <text x="561" y="183" textAnchor="middle" fontSize="8.5" fontWeight="600" fill="#4f473f">Crypto-shredding complete ✓</text>

                  <rect x="116" y="228" width="448" height="26" rx="11" fill="#fbfaf7" stroke="#d6cfc4" strokeWidth="1.3" />
                  <text x="340" y="245" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#4f473f">
                    Rule: Never share one global DEK across all tenants — per-tenant keys shrink blast radius!
                  </text>
                </>
              )}

              {/* STEP 5: APPLICATION FIELD-LEVEL ENCRYPTION */}
              {idx === 4 && (
                <>
                  {/* Wire */}
                  <path d="M 224 114 L 284 114" stroke="#1e3568" strokeWidth="2.4" fill="none" />
                  <circle r="4.3" fill="#1e3568" stroke="#2a2622" strokeWidth="1.2">
                    <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 224 114 L 284 114" />
                  </circle>

                  {/* App Layer */}
                  <rect x="20" y="20" width="204" height="190" rx="15" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.9" />
                  <text x="122" y="48" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">App Service</text>
                  <text x="122" y="66" textAnchor="middle" fontSize="9.2" fontWeight="700" fill="#4f473f">Encrypts PII before SQL</text>
                  <rect x="34" y="80" width="176" height="36" rx="9" fill="#fff" stroke="#9bbbe8" strokeWidth="1.2" />
                  <text x="122" y="96" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#2a2622">name: &quot;Asha Rao&quot;</text>
                  <text x="122" y="110" textAnchor="middle" fontSize="8.4" fontWeight="600" fill="#6f665c">Searchable plaintext</text>
                  <rect x="34" y="126" width="176" height="68" rx="9" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.4" />
                  <text x="122" y="146" textAnchor="middle" fontSize="9.4" fontWeight="800" fill="#4f3285">ssn: &quot;123-45-6789&quot;</text>
                  <text x="122" y="164" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">AES-256-GCM(DEK) →</text>
                  <text x="122" y="182" textAnchor="middle" fontSize="8.6" fontWeight="700" fill="#4f3285">+ Blind Index HMAC ✓</text>

                  {/* DB Table */}
                  <rect x="284" y="20" width="376" height="190" rx="15" fill="#fff" stroke="#2a2622" strokeWidth="1.9" />
                  <rect x="284" y="20" width="376" height="34" rx="14" fill="#fbfaf7" stroke="#e2d6c6" strokeWidth="1.2" />
                  <text x="472" y="42" textAnchor="middle" fontSize="11.2" fontWeight="800" fill="#2a2622">
                    PostgreSQL users Table (What DBA / SQL Dump Sees)
                  </text>

                  <text x="304" y="76" fontSize="9.4" fontWeight="800" fill="#6f665c">ID</text>
                  <text x="348" y="76" fontSize="9.4" fontWeight="800" fill="#6f665c">NAME</text>
                  <text x="444" y="76" fontSize="9.4" fontWeight="800" fill="#4f3285">SSN_ENC (LOCKED)</text>

                  <rect x="296" y="86" width="352" height="34" rx="8" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="304" y="107" fontSize="9.6" fontWeight="800" fill="#2a2622">42</text>
                  <text x="348" y="107" fontSize="9.6" fontWeight="700" fill="#2a2622">Asha Rao</text>
                  <text x="444" y="107" fontSize="9.2" fontWeight="800" fill="#4f3285">enc_v2:9f8a2c7b1e...</text>

                  <rect x="296" y="128" width="352" height="34" rx="8" fill="#f2eaf9" stroke="#c5afe8" strokeWidth="1.2" />
                  <text x="304" y="149" fontSize="9.6" fontWeight="800" fill="#2a2622">43</text>
                  <text x="348" y="149" fontSize="9.6" fontWeight="700" fill="#2a2622">Leo Park</text>
                  <text x="444" y="149" fontSize="9.2" fontWeight="800" fill="#4f3285">enc_v2:4b11d0fa8c...</text>

                  <rect x="296" y="172" width="352" height="26" rx="9" fill="#e2f2d7" stroke="#244019" strokeWidth="1.2" />
                  <text x="472" y="189" textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    Even a full SQL dump leaks ZERO plaintext SSNs! ✓
                  </text>

                  <rect x="92" y="224" width="496" height="28" rx="11" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.4" />
                  <text x="340" y="242" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#6b4910">
                    Need exact-match lookup on encrypted email? Store an HMAC-SHA256 blind index column!
                  </text>
                </>
              )}

              {/* STEP 6: HASHING VS ENCRYPTION */}
              {idx === 5 && (
                <>
                  {/* Left: Password Hashing (One-Way) */}
                  <rect x="20" y="22" width="306" height="226" rx="16" fill="#e2f2d7" stroke="#244019" strokeWidth="2" />
                  <text x="173" y="50" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#244019">
                    Password Hashing (ONE-WAY)
                  </text>
                  <rect x="52" y="60" width="242" height="24" rx="12" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="173" y="76" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#244019">
                    Argon2id / bcrypt + Random Salt
                  </text>

                  <rect x="38" y="96" width="270" height="48" rx="10" fill="#fff" stroke="#9ec57f" strokeWidth="1.3" />
                  <text x="173" y="116" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    &quot;MyPass!&quot; + Salt → $argon2id$v=19...
                  </text>
                  <text x="173" y="133" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#a8402f">
                    Irreversible! No key can decrypt it ✕
                  </text>

                  <rect x="38" y="156" width="270" height="76" rx="10" fill="#fff3d6" stroke="#b7852b" strokeWidth="1.3" />
                  <text x="173" y="176" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#6b4910">
                    Why Salt + Slow Memory-Hard?
                  </text>
                  <text x="173" y="194" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Salt kills rainbow tables; ~150 ms cost
                  </text>
                  <text x="173" y="210" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    blocks GPU brute-force · Verify by re-hash!
                  </text>

                  {/* Center VS badge */}
                  <circle cx="340" cy="135" r="18" fill="#fce0dc" stroke="#a8402f" strokeWidth="2" />
                  <text x="340" y="140" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#a8402f">VS</text>

                  {/* Right: Encryption (Two-Way) */}
                  <rect x="354" y="22" width="306" height="226" rx="16" fill="#dfebf9" stroke="#1e3568" strokeWidth="2" />
                  <text x="507" y="50" textAnchor="middle" fontSize="12.2" fontWeight="800" fill="#1e3568">
                    Encryption (TWO-WAY)
                  </text>
                  <rect x="386" y="60" width="242" height="24" rx="12" fill="#fff" stroke="#1e3568" strokeWidth="1.3" />
                  <text x="507" y="76" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#1e3568">
                    AES-256-GCM + Secret DEK
                  </text>

                  <rect x="372" y="96" width="270" height="48" rx="10" fill="#fff" stroke="#9bbbe8" strokeWidth="1.3" />
                  <text x="507" y="116" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#2a2622">
                    Plaintext ↔ Ciphertext (with Key)
                  </text>
                  <text x="507" y="133" textAnchor="middle" fontSize="9.1" fontWeight="700" fill="#1e3568">
                    Reversible whenever app needs original data ✓
                  </text>

                  <rect x="372" y="156" width="270" height="76" rx="10" fill="#f2eaf9" stroke="#4f3285" strokeWidth="1.3" />
                  <text x="507" y="176" textAnchor="middle" fontSize="9.6" fontWeight="800" fill="#4f3285">
                    Use For Recoverable Secrets
                  </text>
                  <text x="507" y="194" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    Credit cards, SSNs, OAuth refresh tokens,
                  </text>
                  <text x="507" y="210" textAnchor="middle" fontSize="8.9" fontWeight="700" fill="#4f473f">
                    medical PDFs, S3 backups — NOT passwords!
                  </text>
                </>
              )}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Key rotation and hashing steps">
                {ROTATION_STEPS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />KEK v1 (decrypt-only)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />KEK v2 / One-Way Hash</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Field / Two-Way AES</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fce0dc" }} />Compromise / Risk</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {ROTATION_STEPS.map((st, i) => (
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
 * 4. STEP 4 — 4 CRYPTO BUILDING BLOCKS (2x2 NEXT-SYNCED SPOTLIGHT, moments: 4)
 * ========================================================================== */

const CRYPTO_SYSTEMS = [
  {
    pill: "1/4 · Symmetric (AES)",
    title: "1/4 · Symmetric (AES-256-GCM)",
    state: "Same key · GB/s speed",
    tone: "ok" as const,
    fill: "#e2f2d7",
    stroke: "#244019",
    chip: "Bulk Data & Session Traffic",
    line1: "1 shared secret key locks & unlocks data",
    line2: "Hardware-accelerated (~1–4 GB/s) + auth tag",
    tools: "AES-256-GCM · ChaCha20-Poly1305",
    note: "Symmetric encryption uses the SAME secret key to lock and unlock. AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) and ChaCha20-Poly1305 are ~1000x faster than asymmetric math — use them for files, DB rows, and active TLS (Transport Layer Security) streams!",
    anchor: { x: 175, y: 46 },
    x: 18,
    y: 46,
  },
  {
    pill: "2/4 · Asymmetric (RSA)",
    title: "2/4 · Asymmetric (RSA / ECC)",
    state: "Public + Private pair",
    tone: "info" as const,
    fill: "#dfebf9",
    stroke: "#1e3568",
    chip: "Handshakes & Digital Signatures",
    line1: "Public key encrypts/verifies · Private stays secret",
    line2: "Slow math — used for TLS handshake & JWTs",
    tools: "RSA-2048/4096 · ECDSA · Ed25519",
    note: "Asymmetric cryptography uses a matched Public + Private key pair. Anyone can verify a signature or lock a handshake with your Public Key, while only your Private Key can sign or unlock. Too slow for bulk files — use it for TLS (Transport Layer Security) handshakes, SSH, and JWT (JSON Web Token) signing!",
    anchor: { x: 505, y: 46 },
    x: 350,
    y: 46,
  },
  {
    pill: "3/4 · Cloud KMS / HSM",
    title: "3/4 · Cloud KMS / HSM",
    state: "Master KEK hardware",
    tone: "db" as const,
    fill: "#f2eaf9",
    stroke: "#4f3285",
    chip: "Master Keys Never Leave",
    line1: "Stores root KEKs inside tamper-proof HSMs",
    line2: "Generates & wraps DEKs + full IAM audit trail",
    tools: "AWS KMS · Google Cloud KMS · CloudHSM",
    note: "Cloud KMS (Key Management Service) backed by FIPS 140-3 HSM (Hardware Security Module) hardware holds your master KEKs (Key Encryption Keys) so raw key bytes never touch application servers. Use KMS to generate/wrap DEKs (Data Encryption Keys) and enforce strict IAM (Identity and Access Management) policies!",
    anchor: { x: 175, y: 266 },
    x: 18,
    y: 160,
  },
  {
    pill: "4/4 · Secrets Manager",
    title: "4/4 · Secrets Manager",
    state: "App creds & API keys",
    tone: "warn" as const,
    fill: "#fff3d6",
    stroke: "#b7852b",
    chip: "Passwords, Tokens & Rotation",
    line1: "Stores DB passwords, Stripe keys & OAuth creds",
    line2: "Auto-rotates credentials (no hardcoded .env!)",
    tools: "AWS Secrets Manager · HashiCorp Vault",
    note: "Do NOT confuse KMS (Key Management Service) with Secrets Manager! KMS holds cryptographic keys that never leave hardware; Secrets Manager (like AWS Secrets Manager or HashiCorp Vault) stores and auto-rotates application credentials (DB passwords, third-party API keys) encrypted under KMS!",
    anchor: { x: 505, y: 266 },
    x: 350,
    y: 160,
  },
] as const;

export function CryptoSystemsScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const [view, setView] = useState<"step" | "all">("step");
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CRYPTO_SYSTEMS.length - 1);
  const step = CRYPTO_SYSTEMS[idx];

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
          Know the exact job of all 4 production security building blocks: Symmetric AES (Advanced Encryption Standard), Asymmetric RSA (Rivest-Shamir-Adleman) / ECC (Elliptic Curve Cryptography), Cloud KMS (Key Management Service) / HSM (Hardware Security Module), and Secrets Manager.
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.stageTopBar}>
          <div className={s.stageTitleWrap}>
            <span className={s.stageTitle}>4 Cryptography &amp; Key Management Tools</span>
            <span className={s.stageBadge} data-tone={idx === 0 ? "server" : idx === 1 ? "client" : idx === 2 ? "db" : "warn"}>
              {step.state}
            </span>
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
            <svg className={s.svg} viewBox="0 0 680 272" role="img" aria-label="2 by 2 spotlight grid comparing Symmetric AES, Asymmetric RSA, Cloud KMS HSM, and Secrets Manager">
              {/* Outer-rim PanelLink anchor (top row on top rim y=46, bottom row on bottom rim y=266) */}
              <rect x={step.anchor.x} y={step.anchor.y} width="2" height="2" fill="none" data-point-now="" />

              {/* 1-line top summary strip */}
              <rect x="18" y="8" width="644" height="28" rx="12" fill="#fbfaf7" stroke="#2a2622" strokeWidth="1.5" />
              <text x="340" y="26" textAnchor="middle" fontSize="9.8" fontWeight="800" fill="#2a2622">
                Rule of thumb: Asymmetric starts trust → Symmetric moves bulk bytes → KMS guards keys → Vault rotates app secrets
              </text>

              {/* 2x2 Next-Synced Spotlight Grid */}
              {CRYPTO_SYSTEMS.map((card, i) => {
                const active = idx === i;
                return (
                  <g
                    key={card.pill}
                    opacity={active ? 1 : 0.36}
                    style={{ cursor: "pointer", transition: "opacity 160ms ease" }}
                    onClick={() => pick(i)}
                  >
                    <rect
                      x={card.x}
                      y={card.y}
                      width="312"
                      height="106"
                      rx="14"
                      fill={card.fill}
                      stroke={active ? "#2a2622" : card.stroke}
                      strokeWidth={active ? "2.4" : "1.6"}
                    />
                    <text x={card.x + 14} y={card.y + 24} fontSize="11.6" fontWeight="800" fill={card.stroke}>
                      {card.title}
                    </text>
                    <rect x={card.x + 14} y={card.y + 32} width="284" height="20" rx="8" fill="#fff" stroke={card.stroke} strokeWidth="1.1" />
                    <text x={card.x + 156} y={card.y + 45} textAnchor="middle" fontSize="8.9" fontWeight="800" fill={card.stroke}>
                      {card.chip}
                    </text>
                    <text x={card.x + 14} y={card.y + 68} fontSize="9.3" fontWeight="700" fill="#2a2622">
                      • {card.line1}
                    </text>
                    <text x={card.x + 14} y={card.y + 84} fontSize="9.1" fontWeight="600" fill="#4f473f">
                      • {card.line2}
                    </text>
                    <text x={card.x + 14} y={card.y + 99} fontSize="8.7" fontWeight="800" fill={card.stroke}>
                      Tools: {card.tools}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className={s.footerBar}>
              <div className={s.pillRowSingle} role="group" aria-label="Cryptography building blocks">
                {CRYPTO_SYSTEMS.map((st, i) => (
                  <button key={st.pill} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
                    {st.pill}
                  </button>
                ))}
              </div>
              <div className={s.stepNote}>{step.note}</div>
              <div className={s.legendRow}>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#e2f2d7" }} />Symmetric (bulk)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#dfebf9" }} />Asymmetric (trust)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#f2eaf9" }} />KMS / HSM (master KEK)</span>
                <span className={s.legendItem}><i className={s.legendDot} style={{ background: "#fff3d6" }} />Secrets Manager (app creds)</span>
              </div>
            </div>
          </>
        ) : (
          <div className={s.storyboardGrid}>
            {CRYPTO_SYSTEMS.map((st, i) => (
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
 * 5. STEP 5 — CHOOSE THE RIGHT PROTECTION PATTERN (moments: 4)
 * ========================================================================== */

const CHOOSE_CASES = [
  {
    id: "passwords",
    title: "1 · User Passwords",
    signal: "Login credentials stored in auth DB — even admins must never see plaintext",
    winner: "hash" as const,
    winnerTone: "server" as const,
    winnerLabel: "Argon2id + Salt",
    winnerTools: "Argon2id · bcrypt · Per-User Salt",
    why: "Passwords never need to be decrypted! One-way memory-hard hashing with Argon2id (or bcrypt) plus a unique random Salt per user blocks rainbow tables and slows GPU cracking to a crawl.",
    switchLater: "Add a server-side Pepper (stored in KMS/Secrets Manager) or offer Passkeys / WebAuthn as your login security matures.",
    hashNote: "Winner! One-way + unique Salt ✓",
    envNote: "Wrong: reversible if key leaks!",
    mtlsNote: "Only protects login over the wire",
  },
  {
    id: "s3",
    title: "2 · S3 File Backups",
    signal: "Terabytes of user uploads, invoices, and nightly database snapshots",
    winner: "envelope" as const,
    winnerTone: "db" as const,
    winnerLabel: "Envelope (SSE-KMS)",
    winnerTools: "AES-256-GCM · Cloud KMS · S3",
    why: "Envelope Encryption encrypts multi-gigabyte backups locally with fast AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) DEKs (Data Encryption Keys) and wraps each tiny DEK with a Cloud KMS KEK (Key Encryption Key) for painless rotation.",
    switchLater: "Upgrade to CMK (Customer-Managed Keys) or BYOK (Bring Your Own Key) when enterprise clients demand independent revocation.",
    hashNote: "Impossible: you cannot restore hashes!",
    envNote: "Winner! GB/s local + KMS KEK ✓",
    mtlsNote: "Protects upload, not stored files",
  },
  {
    id: "pii",
    title: "3 · Card / SSN Column",
    signal: "High-risk PII columns in PostgreSQL — must survive rogue DBA or SQL dump",
    winner: "envelope" as const,
    winnerTone: "db" as const,
    winnerLabel: "Field Enc + KMS",
    winnerTools: "App-Level AES-256 · Per-Tenant DEK",
    why: "Full-disk encryption still exposes plaintext to anyone with SELECT access. Encrypting the Card or SSN (Social Security Number) column in the application using per-tenant Envelope Encryption keeps SQL dumps unreadable.",
    switchLater: "Offload payment cards to a PCI-DSS tokenization vault (like Stripe) so raw card numbers never touch your servers at all.",
    hashNote: "Breaks billing/tax display needs",
    envNote: "Winner! Locks column before DB ✓",
    mtlsNote: "Does not hide columns inside DB",
  },
  {
    id: "mesh",
    title: "4 · API Service Mesh",
    signal: "Hundreds of internal microservices calling each other inside a cloud VPC",
    winner: "mtls" as const,
    winnerTone: "client" as const,
    winnerLabel: "TLS 1.3 + mTLS",
    winnerTools: "Envoy / Istio · Short-Lived Certs",
    why: "Zero-trust networks assume internal wires can be sniffed. mTLS (Mutual Transport Layer Security) over TLS 1.3 encrypts every hop and proves BOTH caller and receiver identities with short-lived auto-rotated certificates.",
    switchLater: "Add SPIFFE / SPIRE workload identities and strict L7 (Layer 7) authorization policies once you cross multi-region clusters.",
    hashNote: "Not for live network payloads",
    envNote: "Too heavy for every RPC frame",
    mtlsNote: "Winner! Mutual cert auth + TLS ✓",
  },
] as const;

export function CryptoChooseScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
  const [manual, setManual] = useState<{ at: number; idx: number } | null>(null);
  const idx = Math.min(Math.max(0, manual && manual.at === at ? manual.idx : at), CHOOSE_CASES.length - 1);
  const c = CHOOSE_CASES[idx];

  const pick = (i: number) => {
    setManual({ at, idx: i });
    onPick?.(i);
  };

  const lanes = [
    {
      key: "hash",
      label: "One-Way Hash (Argon2id + Salt)",
      icon: null as string | null,
      y: 18,
      note: c.hashNote,
      path: "M 164 91 L 256 91 L 256 44 L 326 44",
      isWin: c.winner === "hash",
    },
    {
      key: "envelope",
      label: "Envelope / Field Enc (AES + KMS)",
      icon: "/icons/crypto/envelope-lock.jpg",
      y: 74,
      note: c.envNote,
      path: "M 164 91 L 326 91",
      isWin: c.winner === "envelope",
    },
    {
      key: "mtls",
      label: "In-Transit mTLS (TLS 1.3 Certs)",
      icon: "/icons/crypto/kms-key.jpg",
      y: 130,
      note: c.mtlsNote,
      path: "M 164 91 L 256 91 L 256 154 L 326 154",
      isWin: c.winner === "mtls",
    },
  ];

  const activeLane = lanes.find((l) => l.isWin) ?? lanes[0];

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>End goal</span>
        <span>
          Match 4 classic interview workloads to the right security mechanism — One-Way Hashing, Envelope / Field Encryption, or mTLS (Mutual Transport Layer Security) — in 5 seconds.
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
                <span className={s.shapeBadge} data-tone={item.winnerTone}>{item.winnerLabel}</span>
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
            <span className={s.stageBadge} data-tone={c.winnerTone}>{c.winnerTools}</span>
          </div>
        </div>

        <svg className={s.svg} viewBox="0 0 680 194" role="img" aria-label={`Comparing password hashing, envelope encryption, and mTLS for ${c.title}`}>
          {/* Left workload box */}
          <rect x="16" y="52" width="148" height="78" rx="14" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <text x="90" y="84" textAnchor="middle" fontSize="11.1" fontWeight="800" fill="#1e3568">{c.title}</text>
          <text x="90" y="103" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#4f473f">Winning pick →</text>

          {/* Connecting wires */}
          {lanes.map((lane) => (
            <path
              key={lane.key}
              d={lane.path}
              stroke={lane.isWin ? "#244019" : "#d6cfc4"}
              strokeWidth={lane.isWin ? "2.6" : "1.5"}
              strokeDasharray={lane.isWin ? undefined : "4 4"}
              fill="none"
            />
          ))}

          {/* Animated packet on winning wire */}
          <circle r="4.6" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
            <animateMotion dur="1.6s" repeatCount="indefinite" begin="-0.5s" path={activeLane.path} />
          </circle>

          {/* Right comparison lanes */}
          {lanes.map((lane) => (
            <g key={lane.key} opacity={lane.isWin ? 1 : 0.45}>
              <rect
                x="326"
                y={lane.y}
                width="338"
                height="48"
                rx="12"
                fill={lane.isWin ? "#e2f2d7" : "#f7f4ee"}
                stroke={lane.isWin ? "#244019" : "#cdbfab"}
                strokeWidth={lane.isWin ? "2" : "1.4"}
              />
              {lane.icon ? (
                <image href={lane.icon} x="336" y={lane.y + 6} width="36" height="36" style={{ mixBlendMode: "multiply" }} />
              ) : (
                <g>
                  <rect x="338" y={lane.y + 8} width="32" height="32" rx="8" fill="#fff" stroke="#244019" strokeWidth="1.4" />
                  <text x="354" y={lane.y + 28} textAnchor="middle" fontSize="13" fontWeight="900" fill="#244019">#</text>
                </g>
              )}
              <text x="382" y={lane.y + 21} fontSize="10.8" fontWeight="800" fill={lane.isWin ? "#244019" : "#5b534a"}>
                {lane.label}
              </text>
              <text x="382" y={lane.y + 37} fontSize="9.3" fontWeight="700" fill={lane.isWin ? "#244019" : "#6f665c"}>
                {lane.note}
              </text>
              {lane.isWin && (
                <>
                  <rect x="600" y={lane.y + 13} width="54" height="22" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.3" />
                  <text x="627" y={lane.y + 27} textAnchor="middle" fontSize="9.2" fontWeight="800" fill="#244019">
                    PICK ✓
                  </text>
                </>
              )}
            </g>
          ))}
        </svg>

        <div className={s.proConRow}>
          <div className={s.proBox}><b>✓ Why pick this?</b> {c.why}</div>
          <div className={s.conBox}><b>⚠ When to switch later:</b> {c.switchLater}</div>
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
    say: "Point at the App & Data Security Hub: I defend data in 3 layers — TLS 1.3 (Transport Layer Security) / mTLS in transit, Envelope Encryption with AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) + Cloud KMS (Key Management Service) at rest, and one-way Argon2id hashing for passwords.",
    anchor: { x: 97, y: 64 },
  },
  {
    label: "Q1 · Envelope Enc",
    say: "Point at Branch 1 (Envelope Encryption): Because KMS (Key Management Service) APIs cap payloads at 4 KB, we generate a fast local 256-bit DEK (Data Encryption Key) to encrypt gigabytes via AES-256-GCM, wrap that 32-byte DEK with the HSM-backed KEK (Key Encryption Key), wipe the plaintext DEK from RAM, and store [Ciphertext + Encrypted DEK] together.",
    anchor: { x: 506, y: 20 },
  },
  {
    label: "Q2 · Hash vs Enc",
    say: "Point at Branch 2 (Hashing vs Field Enc): Never encrypt user passwords — hash them one-way with Argon2id or bcrypt plus a unique per-user Salt so nobody can decrypt them. Use two-way Field-Level Encryption only for recoverable PII (Personally Identifiable Information) like SSNs or OAuth tokens!",
    anchor: { x: 506, y: 100 },
  },
  {
    label: "Q3 · Rotate No-Down",
    say: "Point at Branch 3 (Rotation & Zero-Knowledge): To rotate keys with zero downtime, mint KEK v2 for new writes while keeping KEK v1 decrypt-only. A background worker calls KMS ReEncrypt on the tiny 32-byte Encrypted DEKs — zero terabytes of S3 or database blobs ever get decrypted!",
    anchor: { x: 506, y: 248 },
  },
  {
    label: "Q4 · Zero-Knowledge",
    say: "Point at the Q4 pill on Branch 3 wire (Zero-Knowledge E2EE): For password managers or E2EE (End-to-End Encryption) chat, derive the encryption key on the user device from their master password (Argon2id/PBKDF2) so the server only ever stores opaque ciphertext and cannot decrypt user data even under subpoena!",
    anchor: { x: 272, y: 226 },
  },
] as const;

const QA_CARDS = [
  {
    tab: 1,
    q: "Q1 · How does Envelope Encryption work at scale?",
    a: "Encrypt bulk data locally with a fast AES-256-GCM DEK (Data Encryption Key), wrap the 32-byte DEK with a Cloud KMS KEK (Key Encryption Key), wipe plaintext DEK from RAM, and store both together.",
  },
  {
    tab: 2,
    q: "Q2 · Why hash passwords instead of encrypting them?",
    a: "Hashing (Argon2id/bcrypt + unique Salt) is one-way and slow against GPU brute force; encryption is two-way and exposes every password if the key leaks.",
  },
  {
    tab: 3,
    q: "Q3 · How do you rotate keys across 10 TB with zero downtime?",
    a: "Activate KEK v2 for new writes, keep KEK v1 decrypt-only using stored Key Version IDs, and re-wrap only the tiny 32-byte Encrypted DEKs in the background.",
  },
  {
    tab: 4,
    q: "Q4 · How would you design Zero-Knowledge / E2EE storage?",
    a: "Derive keys client-side on the user device before upload so servers store only ciphertext — trade-off: lost master passwords cannot be recovered by support.",
  },
] as const;

const PITCH_30S =
  "I protect production data across three layers. In transit, I enforce TLS 1.3 (Transport Layer Security) at the edge and mTLS (Mutual Transport Layer Security) between internal services. At rest, I use Envelope Encryption: each object or tenant gets a fast local 256-bit AES-256-GCM (Advanced Encryption Standard 256-bit Galois/Counter Mode) DEK (Data Encryption Key), while a Cloud KMS (Key Management Service) HSM-backed KEK (Key Encryption Key) wraps that tiny 32-byte DEK and never leaves hardware. That gives us GB/s local speed, strict IAM (Identity and Access Management) audit logs, and zero-downtime key rotation by re-wrapping DEKs from KEK v1 to v2 without touching terabytes of files. For high-risk PII (Personally Identifiable Information) like SSNs, I add application Field-Level Encryption; for user passwords, I never encrypt — I hash one-way with Argon2id plus a unique per-user Salt; and for database credentials, I use Secrets Manager with automatic rotation.";

const MEMORY_PILLS = [
  "TLS 1.3 / mTLS = In Transit",
  "Envelope Enc = Local DEK + KMS KEK",
  "Master KEK Never Leaves HSM",
  "Rotate v1 -> v2 = Re-Wrap 32B DEKs",
  "Passwords = Argon2id + Salt (One-Way)",
  "KMS (Keys) != Secrets Manager (Creds)",
];

export function CryptoInterviewScene({ at, onPick }: { at: number; onPick?: (idx: number) => void }) {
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

  const showEnvelope = idx === 0 || idx === 1;
  const showHash = idx === 0 || idx === 2;
  const showRotate = idx === 0 || idx === 3 || idx === 4;

  return (
    <div className={s.wrap}>
      <div className={s.goalBanner}>
        <span className={s.goalTag}>Big picture</span>
        <span>
          Draw one clean 3-branch whiteboard in your interview: connect App &amp; Data Security to Envelope Encryption, Password Hashing vs Field Encryption, and Zero-Downtime Rotation &amp; Zero-Knowledge E2EE (End-to-End Encryption).
        </span>
      </div>

      <div className={s.openStage}>
        <div className={s.pillRowSingle} role="group" aria-label="Interview whiteboard focus">
          {INTERVIEW_TABS.map((t, i) => (
            <button key={t.label} type="button" className={s.pillCompact} aria-pressed={idx === i} onClick={() => pick(i)}>
              {t.label}
            </button>
          ))}
        </div>

        <svg className={s.svg} viewBox="0 0 680 264" role="img" aria-label="Interview whiteboard connecting App and Data Security to Envelope Encryption, Hashing versus Field Encryption, and Key Rotation with Zero-Knowledge E2EE">
          {/* Dynamic outer-rim PanelLink anchor (flush on top/bottom rims, never inside pill text) */}
          <rect x={tab.anchor.x} y={tab.anchor.y} width="2" height="2" fill="none" data-point-now="" />

          {/* Left: Security Hub */}
          <rect x="20" y="64" width="154" height="136" rx="16" fill="#dfebf9" stroke="#2a2622" strokeWidth="1.8" />
          <image href="/icons/crypto/envelope-lock.jpg" x="62" y="76" width="70" height="70" style={{ mixBlendMode: "multiply" }} />
          <text x="97" y="164" textAnchor="middle" fontSize="11.6" fontWeight="800" fill="#1e3568">Data Security</text>
          <text x="97" y="182" textAnchor="middle" fontSize="9.6" fontWeight="600" fill="#4f473f">TLS · AES · KMS</text>

          {/* Wires from Hub to 3 Branches */}
          <path d="M 174 102 L 252 102 L 252 54 L 352 54" stroke={showEnvelope ? "#4f3285" : "#d6cfc4"} strokeWidth={showEnvelope ? "2.4" : "1.5"} fill="none" />
          <path d="M 174 132 L 352 132" stroke={showHash ? "#244019" : "#d6cfc4"} strokeWidth={showHash ? "2.4" : "1.5"} fill="none" />
          <path
            d="M 174 162 L 252 162 L 252 214 L 352 214"
            stroke={idx === 4 ? "#1e3568" : showRotate ? "#b7852b" : "#d6cfc4"}
            strokeWidth={showRotate ? "2.4" : "1.5"}
            strokeDasharray={idx === 4 ? "5 4" : undefined}
            fill="none"
          />

          {/* Animated packets painted BEFORE status pills */}
          {showEnvelope && (
            <circle r="4.3" fill="#4f3285" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.7s" repeatCount="indefinite" begin="-0.4s" path="M 174 102 L 252 102 L 252 54 L 352 54" />
            </circle>
          )}
          {showHash && (
            <circle r="4.3" fill="#3d6b26" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.9s" path="M 174 132 L 352 132" />
            </circle>
          )}
          {showRotate && idx !== 4 && (
            <circle r="4.3" fill="#b7852b" stroke="#2a2622" strokeWidth="1.2">
              <animateMotion dur="1.9s" repeatCount="indefinite" begin="-1.3s" path="M 174 162 L 252 162 L 252 214 L 352 214" />
            </circle>
          )}

          {/* Q4 Zero-Knowledge pill on Branch 3 wire (bottom rim y=226 matches anchor!) */}
          {idx === 4 && (
            <g>
              <rect x="198" y="202" width="148" height="24" rx="12" fill="#dfebf9" stroke="#1e3568" strokeWidth="1.5" />
              <text x="272" y="217" textAnchor="middle" fontSize="9.1" fontWeight="800" fill="#1e3568">
                Client-Side E2EE Key ✓
              </text>
            </g>
          )}

          {/* Branch 1: Envelope Encryption */}
          <g opacity={showEnvelope ? 1 : 0.34}>
            <rect x="352" y="20" width="308" height="68" rx="14" fill="#f2eaf9" stroke={idx === 1 ? "#4f3285" : "#2a2622"} strokeWidth={idx === 1 ? "2.3" : "1.6"} />
            <image href="/icons/crypto/kms-key.jpg" x="364" y="30" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="48" fontSize="12" fontWeight="800" fill="#4f3285">1 · Envelope Encryption</text>
            <text x="422" y="65" fontSize="9.6" fontWeight="700" fill="#4f473f">Local AES-256 DEK + KMS KEK</text>
          </g>

          {/* Branch 2: Hashing vs Field Encryption */}
          <g opacity={showHash ? 1 : 0.34}>
            <rect x="352" y="100" width="308" height="68" rx="14" fill="#e2f2d7" stroke={idx === 2 ? "#244019" : "#2a2622"} strokeWidth={idx === 2 ? "2.3" : "1.6"} />
            <rect x="366" y="112" width="44" height="44" rx="11" fill="#fff" stroke="#244019" strokeWidth="1.5" />
            <text x="388" y="140" textAnchor="middle" fontSize="18" fontWeight="900" fill="#244019">#</text>
            <text x="422" y="128" fontSize="12" fontWeight="800" fill="#244019">2 · Hash vs Field Enc</text>
            <text x="422" y="145" fontSize="9.6" fontWeight="700" fill="#4f473f">Argon2id Passwords · PII Columns</text>
          </g>

          {/* Branch 3: Zero-Downtime Rotation & Zero-Knowledge */}
          <g opacity={showRotate ? 1 : 0.34}>
            <rect x="352" y="180" width="308" height="68" rx="14" fill="#fff3d6" stroke={idx === 3 || idx === 4 ? "#b7852b" : "#2a2622"} strokeWidth={idx === 3 || idx === 4 ? "2.3" : "1.6"} />
            <image href="/icons/crypto/envelope-lock.jpg" x="364" y="190" width="48" height="48" style={{ mixBlendMode: "multiply" }} />
            <text x="422" y="208" fontSize="12" fontWeight="800" fill="#6b4910">3 · Rotate &amp; Zero-Know.</text>
            <text x="422" y="225" fontSize="9.6" fontWeight="700" fill="#4f473f">KEK v1→v2 Re-Wrap · E2EE Client</text>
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
          <small>Step 1 · Classify Data</small>
          <span>Separate Passwords (one-way hash), PII (field encryption), and Bulk Files (envelope).</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 2 · Separate Keys</small>
          <span>Keep master KEKs in Cloud KMS HSMs; store only KMS-wrapped 32-byte DEKs with data.</span>
        </div>
        <div className={s.storyStepBox}>
          <small>Step 3 · Plan Lifecycle</small>
          <span>Version KEKs (v1 → v2) for zero-downtime re-wraps and audit every Decrypt via IAM.</span>
        </div>
      </div>

      {/* Say This / Avoid This */}
      <div className={s.proConRow}>
        <div className={s.proBox}>
          <b>✓ Say this:</b> &ldquo;We enforce TLS 1.3 and mTLS in transit, use Envelope Encryption with local AES-256-GCM DEKs wrapped by a Cloud KMS KEK at rest, rotate KEKs by re-wrapping tiny DEKs with zero downtime, and hash passwords one-way with Argon2id plus a unique Salt.&rdquo;
        </div>
        <div className={s.conBox}>
          <b>✕ Avoid this:</b> &ldquo;We will encrypt user passwords with AES in the database, store the AES key in an environment file, and send all uploaded files directly to AWS KMS.&rdquo;
        </div>
      </div>
    </div>
  );
}
