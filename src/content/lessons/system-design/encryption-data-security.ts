import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Encryption & Key Management — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Three Layers    · In Transit (TLS), At Rest (AES), and Key Vault (KMS)
 *   2 Envelope Enc    · What, Why, Make DEK, Encrypt Data, Wrap w/ KEK, Store Bundle, and Decrypt
 *   3 Rotation & Hash · Why Rotate, KEK Rotate, Re-Wrap DEKs, Key Compromise, Field Encrypt, and Hashing vs Enc
 *   4 Real Tools      · Symmetric (AES), Asymmetric (RSA), Cloud KMS / HSM, and Secrets Manager
 *   5 Choose          · User Passwords, S3 File Backups, Card / SSN Column, and API Service Mesh
 *   6 Interview       · Interactive whiteboard Q&As (Full flow, Envelope Enc, Hash vs Enc, Rotate No-Down, Zero-Knowledge)
 *
 * All numbers are illustrative.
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

export const encryptionLesson: Lesson = {
  slug: "encryption-data-security",
  title: "Encryption & Key Management",
  subtitle:
    "Protect data in transit with TLS (Transport Layer Security), at rest with AES (Advanced Encryption Standard), and at scale with Envelope Encryption and KMS (Key Management Service).",
  level: "Advanced",
  minutes: 17,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Separate the three defense layers: TLS (Transport Layer Security) in transit, AES (Advanced Encryption Standard) at rest, and KMS (Key Management Service) for key custody",
    "Walk through Envelope Encryption step by step using a local DEK (Data Encryption Key) wrapped by a vault-held KEK (Key Encryption Key)",
    "Rotate keys with zero downtime via versioned KEKs, lazy DEK re-wrapping, and fast compromise containment",
    "Distinguish one-way password hashing (Argon2id / bcrypt) from reversible encryption and field-level PII (Personally Identifiable Information) protection",
    "Choose the right cryptographic tool for passwords, S3 backups, SSN columns, and mTLS (Mutual Transport Layer Security) service meshes in interviews",
  ],
  steps: [
    base({
      short: "Three Layers",
      tag: "PROBLEM",
      title: "Three layers of defense that keep sensitive data unreadable to attackers",
      scene: {
        kind: "crypto-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Three layers of data protection",
        moments: [
          {
            label: "1 · In Transit (TLS)",
            html: true,
            text:
              rpPill("Layer 1 · Wire protection", "info") +
              rpFlow("Plaintext HTTP request", "TLS (Transport Layer Security) encrypted tunnel", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Sending a confidential contract inside a <b>locked armored truck</b> instead of writing it on the back of a postcard — even if someone watches the highway, they cannot read or swap a single page!",
              ) +
              rpCard(
                "what",
                "What TLS (Transport Layer Security) protects",
                "<b>TLS (Transport Layer Security)</b> — specifically <b>TLS 1.3</b> — encrypts every byte traveling between a user's browser and your servers, and between internal microservices using <b>mTLS (Mutual Transport Layer Security)</b>. During the handshake (~<b>10 ms (milliseconds)</b>), both sides prove identity via certificates and agree on a fast temporary session key.",
              ) +
              rpCard(
                "bad",
                "What TLS does NOT protect",
                "Once the request arrives at your server, TLS unwraps it so your app can read it. If your database disk is stolen later, TLS cannot help — you need Layer 2 (encryption at rest).",
              ),
          },
          {
            label: "2 · At Rest (AES)",
            html: true,
            text:
              rpPill("Layer 2 · Disk & backup protection", "ok") +
              rpFlow("Plaintext rows & files", "AES-256-GCM ciphertext on disk", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking every filing cabinet and backup hard drive in a <b>code-scrambled safe</b> — even if a burglar steals the entire cabinet out of the data center, all they get is unreadable gibberish!",
              ) +
              rpCard(
                "what",
                "What AES (Advanced Encryption Standard) at rest protects",
                "<b>AES (Advanced Encryption Standard)</b> — specifically <b>AES-256-GCM (Galois/Counter Mode)</b> — scrambles data stored in databases, object storage, and snapshots. Because <b>GCM (Galois/Counter Mode)</b> includes an authentication tag, it detects both unauthorized reading <i>and</i> silent byte tampering.",
              ) +
              rpCard(
                "why",
                "Why disk encryption alone is not enough",
                "If you store the AES key in the same config file or database next to the scrambled data, an attacker who breaks into the app gets both the safe <i>and</i> the key taped to the front door!",
              ),
          },
          {
            label: "3 · Key Vault (KMS)",
            html: true,
            text:
              rpPill("Layer 3 · Hardware key custody", "warn") +
              rpFlow("App asks to wrap / unwrap key", "KMS (Key Management Service) + HSM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping your master safe combination inside a <b>bank vault with armed guards and an audit log</b> — the guards will lock or unlock a small box for you on request, but they <i>never</i> hand you the master combination!",
              ) +
              rpCard(
                "what",
                "What KMS (Key Management Service) does",
                "A <b>KMS (Key Management Service)</b> backed by an <b>HSM (Hardware Security Module)</b> — a tamper-resistant physical chip — generates, stores, rotates, and audits your master keys. Master keys <b>never leave the HSM in plaintext</b>; apps only send small wrap/unwrap API (Application Programming Interface) calls governed by strict <b>IAM (Identity and Access Management)</b> policies.",
              ) +
              rpCard(
                "good",
                "Why all 3 layers work together",
                "<b>TLS</b> guards the wire, <b>AES</b> guards the storage media, and <b>KMS</b> separates key custody from data custody so no single breach exposes everything.",
              ),
          },
        ],
      },
      text: ["Click each layer to see how TLS, AES, and KMS cover the wire, the disk, and the keys without leaving a blind spot."],
      learned: 1,
    }),

    base({
      short: "Envelope Enc",
      tag: "TECHNIQUE",
      title: "Envelope Encryption: fast local AES speed backed by hardware KMS custody",
      scene: {
        kind: "crypto-envelope",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Envelope Encryption step by step",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("2-key hierarchy · DEK + KEK", "info") +
              rpFlow("DEK encrypts data locally", "KEK wraps DEK inside KMS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a heavy stack of documents inside a <b>cheap padlock box (DEK)</b>, then sealing that tiny padlock key inside a <b>tamper-proof wax envelope (KEK)</b> signed by the bank vault!",
              ) +
              rpCard(
                "what",
                "What Envelope Encryption means",
                "<b>Envelope Encryption</b> uses two keys instead of one: a fast, unique <b>DEK (Data Encryption Key)</b> encrypts your actual file or database record locally in memory, and a master <b>KEK (Key Encryption Key)</b> living inside <b>KMS (Key Management Service)</b> encrypts (“wraps”) that tiny 32-byte <b>DEK (Data Encryption Key)</b>.",
              ) +
              rpCard(
                "good",
                "Core payoff",
                "You get the blazing local speed of <b>AES (Advanced Encryption Standard)</b> on gigabytes of data plus the hardware-grade security and audit trail of <b>KMS</b>.",
              ),
          },
          {
            label: "2 · Why",
            html: true,
            text:
              rpPill("Why not send files to KMS?", "bad") +
              rpFlow("Send 100 MB file to KMS API", "Rejected (4 KB payload limit + slow!)", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Shipping an entire <b>moving truck full of furniture to the bank vault</b> just to lock it up — the bank teller window is only big enough for a tiny key, not a sofa!",
              ) +
              rpCard(
                "what",
                "Why direct KMS encryption fails at scale",
                "Cloud <b>KMS (Key Management Service)</b> APIs enforce a strict ~<b>4 KB (kilobytes)</b> direct payload limit, add ~<b>10 ms (milliseconds)</b> of network round-trip latency per call, and rate-limit requests. Sending <b>TB (terabytes)</b> of videos or database backups over the network to KMS would choke bandwidth and blow up your cloud bill.",
              ) +
              rpCard(
                "why",
                "How Envelope Encryption solves it",
                "Only a tiny <b>32-byte</b> <b>DEK (Data Encryption Key)</b> ever touches KMS — while your app encrypts 100 <b>MB (megabytes)</b> locally on its own <b>CPU (Central Processing Unit)</b> at gigabytes per second!",
              ),
          },
          {
            label: "3 · Make DEK",
            html: true,
            text:
              rpPill("Step 1 · Generate fresh DEK", "info") +
              rpFlow("App calls GenerateDataKey()", "Returns Plaintext DEK + Encrypted DEK", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Asking the bank vault for a <b>brand-new, one-time padlock key</b> along with its already-sealed backup envelope — you use the shiny key once and throw it away!",
              ) +
              rpCard(
                "what",
                "How a fresh DEK (Data Encryption Key) is born",
                "When saving a sensitive file or tenant record, your app calls <code>GenerateDataKey</code> on <b>KMS (Key Management Service)</b> (typically ~<b>8 ms (milliseconds)</b>). KMS generates a random 256-bit <b>DEK (Data Encryption Key)</b> inside its <b>HSM (Hardware Security Module)</b> and returns two copies over <b>TLS (Transport Layer Security)</b>: a <b>Plaintext DEK</b> (for immediate RAM use) and a <b>Wrapped DEK</b> encrypted by the <b>KEK (Key Encryption Key)</b>.",
              ) +
              rpCard(
                "good",
                "Blast-radius win",
                "Using a unique <b>DEK</b> per file, object, or customer tenant means even if one DEK somehow leaks, attackers cannot read anyone else's data.",
              ),
          },
          {
            label: "4 · Encrypt Data",
            html: true,
            text:
              rpPill("Step 2 · Fast local AES-256-GCM", "ok") +
              rpFlow("Plaintext Data + Plaintext DEK", "Ciphertext + Auth Tag (~1 ms local)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Scrambling a 500-page book right on your own desk with a <b>high-speed cipher machine</b> in a blink — no courier trucks or network waits needed!",
              ) +
              rpCard(
                "what",
                "Local encryption on the app server",
                "Your app uses the <b>Plaintext DEK</b> and <b>AES (Advanced Encryption Standard)</b> in <b>AES-256-GCM (Galois/Counter Mode)</b> with a unique random nonce (number used once) to encrypt the payload locally. Modern CPUs include hardware AES instructions, encrypting hundreds of megabytes per second in under ~<b>1 ms (milliseconds)</b> for typical records.",
              ) +
              rpCard(
                "bad",
                "Critical hygiene step",
                "Immediately <b>zero out (wipe) the Plaintext DEK from RAM</b> the millisecond encryption finishes — never write a plaintext DEK to disk, logs, or cache!",
              ),
          },
          {
            label: "5 · Wrap w/ KEK",
            html: true,
            text:
              rpPill("Step 3 · Seal the DEK with KEK", "warn") +
              rpFlow("Plaintext DEK (32 bytes) + KEK v1", "Wrapped DEK blob (safe to store)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking the tiny apartment key inside a <b>steel lockbox that only the building manager's master key can open</b> — now you can safely leave the lockbox hanging right on the doorknob!",
              ) +
              rpCard(
                "what",
                "How the KEK (Key Encryption Key) protects the DEK",
                "The <b>KEK (Key Encryption Key)</b> inside <b>KMS (Key Management Service)</b> encrypts the 32-byte <b>DEK (Data Encryption Key)</b> into a <b>Wrapped DEK</b> (or already did so during <code>GenerateDataKey</code>). You can also bind an <i>encryption context</i> (like <code>tenant_id=42</code>) so KMS refuses to unwrap the DEK for any other tenant.",
              ) +
              rpCard(
                "why",
                "Why wrapping changes everything",
                "Because the <b>KEK</b> never leaves the hardware <b>HSM (Hardware Security Module)</b>, a stolen Wrapped DEK is completely useless to an attacker who lacks KMS IAM permissions.",
              ),
          },
          {
            label: "6 · Store Bundle",
            html: true,
            text:
              rpPill("Step 4 · Save ciphertext + wrapped DEK", "ok") +
              rpFlow("Ciphertext + Wrapped DEK + KEK ID", "Saved together in DB or S3", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Storing the <b>locked treasure chest with the sealed wax envelope taped right to its lid</b> — you never lose track of which key belongs to which chest, yet thieves still cannot open either one!",
              ) +
              rpCard(
                "what",
                "What gets persisted to storage",
                "Your app stores a self-contained bundle in the <b>DB (database)</b> or <b>S3 (Simple Storage Service)</b>: <code>{ ciphertext, nonce, authTag, wrappedDEK, kekVersionId }</code>. Notice that <b>zero plaintext keys</b> are ever saved on disk.",
              ) +
              rpCard(
                "good",
                "Why bundling simplifies scale",
                "Even with 100 million objects and 100 million unique DEKs, you do not need a separate key-lookup database — every record carries its own wrapped DEK and <b>KEK</b> version metadata.",
              ),
          },
          {
            label: "7 · Decrypt",
            html: true,
            text:
              rpPill("Step 5 · Unwrap & read on demand", "info") +
              rpFlow("Send Wrapped DEK to KMS (~8 ms)", "Unwrap DEK → Local AES decrypt → Wipe RAM", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing the tiny sealed envelope to the bank guard, getting your padlock key back for <b>one second to read the document</b>, and then immediately destroying the temporary copy!",
              ) +
              rpCard(
                "what",
                "The read / decrypt lifecycle",
                "1) App fetches the stored bundle from the <b>DB (database)</b>.<br/>2) App sends only the tiny <b>Wrapped DEK</b> + encryption context to <b>KMS (Key Management Service)</b> (<code>Decrypt</code> API).<br/>3) KMS checks <b>IAM (Identity and Access Management)</b> permissions, writes an audit log entry, unwraps the DEK using the matching <b>KEK (Key Encryption Key)</b> version, and returns the <b>Plaintext DEK</b> over <b>TLS</b>.<br/>4) App decrypts the ciphertext locally with <b>AES-256-GCM</b> and wipes the Plaintext DEK from memory.",
              ) +
              rpCard(
                "why",
                "Latency tip at high throughput",
                "For hot services doing 50,000 reads/sec, cache unwrapped DEKs briefly in RAM (e.g., 5 minutes with a max usage cap) to avoid hitting KMS rate limits while still honoring revocation quickly.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Envelope Encryption End-to-End Lifecycle",
        subtitle: "How a local DEK (Data Encryption Key) and vault-held KEK (Key Encryption Key) encrypt terabytes without bottlenecking KMS.",
        chain: ["Generate DEK", "AES Encrypt Locally", "Wrap DEK w/ KEK", "Store Bundle", "Unwrap & Decrypt"],
        items: [
          {
            badge: "Step 1",
            label: "Generate a fresh 256-bit DEK",
            detail: "Call KMS (Key Management Service) GenerateDataKey (~8 ms) to receive a Plaintext DEK and a KEK-wrapped DEK.",
            tone: "info",
          },
          {
            badge: "Step 2",
            label: "Encrypt payload locally with AES-256-GCM",
            detail: "Scramble MBs or GBs locally on the app CPU (~1 ms) without sending bulk data across the network, then wipe the Plaintext DEK from RAM.",
            tone: "ok",
          },
          {
            badge: "Step 3",
            label: "Store ciphertext + wrapped DEK together",
            detail: "Save ciphertext, nonce, auth tag, wrapped DEK, and KEK version ID in your DB or S3 bucket — zero plaintext keys on disk.",
            tone: "ok",
          },
          {
            badge: "Step 4",
            label: "Unwrap via KMS on read",
            detail: "Send only the tiny 32-byte wrapped DEK to KMS; KMS verifies IAM permissions, logs the audit event, and returns the Plaintext DEK to decrypt locally.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→7 to trace how Envelope Encryption pairs fast local AES with hardware-backed KMS keys."],
      learned: 2,
    }),

    base({
      short: "Rotation & Hash",
      tag: "TECHNIQUE",
      title: "Key rotation, compromise response, field encryption, and password hashing",
      scene: {
        kind: "crypto-rotation",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Key lifecycle & cryptographic hygiene",
        moments: [
          {
            label: "1 · Why Rotate",
            html: true,
            text:
              rpPill("Limit blast radius over time", "info") +
              rpFlow("1 static key for 5 years", "1 leak exposes 5 years of history", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Changing the <b>door code to an office building every quarter</b> — even if an old sticky note falls into the wrong hands, it only works on an old wing, not the whole company forever!",
              ) +
              rpCard(
                "what",
                "Why periodic key rotation is mandatory",
                "Every key ages with risk: employee departures, subtle memory leaks, or cryptographic wear limits (encrypting billions of messages under one key). Compliance standards like <b>PCI-DSS (Payment Card Industry Data Security Standard)</b> and <b>HIPAA (Health Insurance Portability and Accountability Act)</b> require regular key rotation (commonly every 90–365 days) to cap how much data any single key protects.",
              ) +
              rpCard(
                "good",
                "The real goal",
                "Rotation must happen <b>automatically with zero downtime</b> — if rotation requires taking your database offline, teams will avoid it until an audit forces a crisis.",
              ),
          },
          {
            label: "2 · KEK Rotate",
            html: true,
            text:
              rpPill("Zero-downtime versioned KEKs", "ok") +
              rpFlow("KEK v1 (decrypt only)", "KEK v2 (active for new writes)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>hotel upgrading to a new master keycard system</b>: new guests get v2 cards immediately, while the front desk keeps the v1 master in the vault until existing guests check out!",
              ) +
              rpCard(
                "what",
                "How versioned KEK (Key Encryption Key) rotation works",
                "In <b>KMS (Key Management Service)</b>, rotating a <b>KEK (Key Encryption Key)</b> does <i>not</i> delete the old version. KMS creates <code>KEK v2</code> and marks it active for all new wraps, while retaining <code>KEK v1</code> strictly for unwrapping older bundles tagged with <code>kekVersionId: v1</code>. Zero bytes of your <b>TB (terabytes)</b> of stored data have to be rewritten on day one!",
              ) +
              rpCard(
                "good",
                "Instant & invisible",
                "New reads and writes continue smoothly with <b>zero downtime</b> because every stored bundle tells KMS exactly which KEK version wrapped its DEK.",
              ),
          },
          {
            label: "3 · Re-Wrap DEKs",
            html: true,
            text:
              rpPill("Re-wrap 32 bytes, not 10 TB!", "ok") +
              rpFlow("Unwrap DEK w/ KEK v1", "Re-wrap same DEK w/ KEK v2 (no data touch)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Moving a tiny <b>house key from an old envelope into a brand-new envelope</b> without ever unpacking a single box inside the house!",
              ) +
              rpCard(
                "what",
                "Why re-wrapping DEKs is 1000× faster",
                "To retire <code>KEK v1</code> completely, a background worker calls KMS <code>ReEncrypt</code> on each record's tiny 32-byte <b>Wrapped DEK</b>: KMS unwraps with <code>KEK v1</code> and re-wraps with <code>KEK v2</code> inside the <b>HSM (Hardware Security Module)</b>. Your <b>TB (terabytes)</b> of bulk ciphertext never move, never decrypt, and never stall production traffic.",
              ) +
              rpCard(
                "why",
                "Two rollout patterns",
                "Pair <b>lazy re-wrapping</b> (re-wrap whenever a user reads/updates a row) with a low-priority <b>background sweeper</b> for cold records so you can safely disable <code>KEK v1</code> on schedule.",
              ),
          },
          {
            label: "4 · Key Compromise",
            html: true,
            text:
              rpPill("Emergency incident response", "bad") +
              rpFlow("DEK or KEK leaked!", "Revoke → New DEK + Re-encrypt ciphertext", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "When a <b>burglar copies your actual apartment key (DEK)</b>, putting that key in a new envelope does not help — you must <b>replace the door lock itself</b> and re-secure what is inside!",
              ) +
              rpCard(
                "what",
                "Routine rotation vs active compromise",
                "During a <i>routine</i> rotation, re-wrapping the <b>DEK (Data Encryption Key)</b> under a new <b>KEK (Key Encryption Key)</b> is enough. During an <i>active DEK compromise</i> (e.g., plaintext DEK leaked in logs), re-wrapping is <b>NOT enough</b> — you must generate a brand-new DEK and <b>re-encrypt the actual ciphertext</b>, revoke the compromised IAM credentials, and audit KMS logs to see which records were unwrapped.",
              ) +
              rpCard(
                "bad",
                "Common interview mistake",
                "Saying “just rotate the KEK” after a DEK leak — if an attacker already holds the plaintext DEK, they can still decrypt every byte locked with that old DEK!",
              ),
          },
          {
            label: "5 · Field Encrypt",
            html: true,
            text:
              rpPill("Column-level PII protection", "warn") +
              rpFlow("User row (id, city, SSN)", "Encrypt only SSN column w/ app-level DEK", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Leaving a <b>medical folder's cover label visible</b> for filing, while sealing the <b>patient's SSN and lab results inside a locked inner pouch</b> so even the filing clerk cannot peek!",
              ) +
              rpCard(
                "what",
                "Field-level encryption for PII (Personally Identifiable Information)",
                "Disk encryption protects against stolen hardware, but any database admin or SQL injection attack reading the live DB still sees plaintext. <b>Field-level (application-side) encryption</b> encrypts sensitive columns like <b>SSN (Social Security Number)</b> or credit card numbers <i>inside the app before writing to the DB</i>. To still look up a user by exact email or SSN without decrypting the whole table, store a separate <b>blind index</b> — an <b>HMAC (Hash-based Message Authentication Code)</b> computed with a dedicated secret key.",
              ) +
              rpCard(
                "why",
                "Trade-off to mention",
                "Encrypted columns lose SQL <code>LIKE</code>, range queries (<code>&gt;</code>, <code>&lt;</code>), and sorting — so encrypt only high-sensitivity <b>PII (Personally Identifiable Information)</b> fields, not every column.",
              ),
          },
          {
            label: "6 · Hashing vs Enc",
            html: true,
            text:
              rpPill("One-way vs two-way · Never mix them!", "warn") +
              rpFlow("Password → Salted Argon2id Hash", "One-way (cannot decrypt!) · Verify by re-hashing", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Encryption</b> is locking a diary in a safe so you can read it again later; <b>Hashing</b> is turning a potato into mashed potatoes — you can check if two batches match, but you can <i>never</i> turn mash back into the original potato!",
              ) +
              rpCard(
                "what",
                "Encryption vs Hashing (and why passwords use slow salted hashes)",
                "• <b>Encryption (AES / RSA)</b> is <b>two-way (reversible)</b> with a key — use it when your app must read the original value back (e.g., billing address, files, SSN).<br/>• <b>Hashing (SHA-256, Argon2id, bcrypt)</b> is <b>one-way (irreversible)</b> — use it when you only need to <i>verify</i> a match (passwords, file checksums).<br/>Always add a unique random <b>salt</b> per user (defeats rainbow tables) and use a deliberately <b>slow, memory-hard hash</b> like <b>Argon2id</b> or <b>bcrypt</b> (~<b>100 ms (milliseconds)</b> per check) — never fast <b>SHA-256 (Secure Hash Algorithm 256-bit)</b> for passwords, because GPUs can test billions of SHA-256 guesses per second!",
              ) +
              rpCard(
                "bad",
                "Instant interview red flag",
                "Saying “we encrypt user passwords with AES” — if your app can decrypt passwords, an attacker who breaches your app can steal every user's plaintext password!",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Key Rotation, Compromise & Hashing Playbook",
        subtitle: "How production teams rotate keys with zero downtime, contain breaches, protect PII columns, and hash passwords safely.",
        chain: ["Versioned KEK v2", "Re-Wrap 32B DEKs", "Full Re-Encrypt on Leak", "Field PII + Blind Index", "Salted Argon2id Passwords"],
        items: [
          {
            badge: "Rotate",
            label: "Create KEK v2 while keeping KEK v1 for reads",
            detail: "New records wrap with KEK v2 immediately; older records unwrap seamlessly using their stored kekVersionId with zero downtime.",
            tone: "ok",
          },
          {
            badge: "Re-Wrap",
            label: "Re-wrap 32-byte DEKs in the background",
            detail: "Call KMS ReEncrypt on wrapped DEKs without decrypting or moving terabytes of bulk ciphertext.",
            tone: "info",
          },
          {
            badge: "Breach",
            label: "Re-encrypt data if a DEK leaks",
            detail: "When a plaintext DEK is exposed, revoke IAM credentials, mint a new DEK, and re-encrypt the affected ciphertext.",
            tone: "bad",
          },
          {
            badge: "Passwords",
            label: "Never encrypt passwords — hash with Argon2id + salt",
            detail: "Use one-way, salted, memory-hard hashing (~100 ms) for passwords, and reversible field-level AES only for PII you must read back.",
            tone: "warn",
          },
        ],
      },
      text: ["Step through 1→6 to master zero-downtime key rotation, breach containment, field-level PII encryption, and password hashing."],
      learned: 3,
    }),

    base({
      short: "Real Tools",
      tag: "TECHNIQUE",
      title: "Four real-world cryptographic tools and where each one shines",
      scene: {
        kind: "crypto-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Cryptographic building blocks",
        moments: [
          {
            label: "1/4 · Symmetric (AES)",
            html: true,
            text:
              rpPill("1 shared key · Blazing fast", "ok") +
              rpFlow("Same 256-bit key locks & unlocks", "Gigabytes/sec · ~1 ms per record", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>standard house key</b>: the exact same key locks the door and unlocks it — super fast to use every day, as long as you have a safe way to share it with trusted roommates!",
              ) +
              rpCard(
                "what",
                "Symmetric Encryption — AES (Advanced Encryption Standard)",
                "In <b>symmetric encryption</b>, one secret key both encrypts and decrypts. <b>AES-256-GCM</b> (and <b>ChaCha20-Poly1305</b> on mobile CPUs) is the gold standard for bulk data: database storage, S3 objects, backups, and active <b>TLS (Transport Layer Security)</b> streams after the handshake.",
              ) +
              rpCard(
                "bad",
                "The one weakness",
                "<b>Key distribution</b>: how do two strangers over the open internet agree on that shared secret key without an eavesdropper copying it? That is why Tool 2 (Asymmetric) exists.",
              ),
          },
          {
            label: "2/4 · Asymmetric (RSA)",
            html: true,
            text:
              rpPill("2 keys · Public lock + Private key", "info") +
              rpFlow("Public key encrypts / verifies", "Private key decrypts / signs (~1000× slower)", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>mailbox slot with a padlock</b>: anyone in the world can drop a letter through your public slot, but <i>only you</i> hold the private key to open the back door and read it!",
              ) +
              rpCard(
                "what",
                "Asymmetric Encryption — RSA (Rivest–Shamir–Adleman) & ECC",
                "<b>Asymmetric (public-key) cryptography</b> uses a mathematically linked key pair: <b>RSA (Rivest–Shamir–Adleman)</b> (2048–4096 bits) or faster, smaller <b>ECC (Elliptic Curve Cryptography)</b> (256-bit keys). Because asymmetric math is ~<b>1000× slower</b> than AES, we never use it on bulk files — we use it for <b>TLS handshakes</b>, <b>digital signatures</b>, <b>JWT (JSON Web Token)</b> signing, and safely exchanging a tiny symmetric session key.",
              ) +
              rpCard(
                "good",
                "Hybrid superpower",
                "Real protocols like <b>TLS 1.3</b> combine both: <b>Asymmetric</b> to authenticate and swap a tiny key, then <b>Symmetric AES</b> for all the heavy data transfer.",
              ),
          },
          {
            label: "3/4 · Cloud KMS / HSM",
            html: true,
            text:
              rpPill("Tamper-resistant key vault", "warn") +
              rpFlow("AWS KMS / GCP KMS / CloudHSM", "Hardware-bound KEKs + IAM audit trail", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>nuclear launch chip sealed in epoxy</b>: even if an intruder physically steals the server rack and tries to probe the chip, it self-erases its master keys immediately!",
              ) +
              rpCard(
                "what",
                "Cloud KMS (Key Management Service) vs dedicated HSM (Hardware Security Module)",
                "<b>Managed KMS</b> (<b>AWS (Amazon Web Services) KMS</b>, <b>GCP (Google Cloud Platform) Cloud KMS</b>, Azure Key Vault) runs on multi-tenant <b>FIPS (Federal Information Processing Standards) 140-3</b> validated hardware, offers automatic annual rotation, and costs roughly $1/key/month. A <b>dedicated HSM (Hardware Security Module)</b> (like AWS CloudHSM) gives your company exclusive physical hardware when strict banking or government regulations forbid shared infrastructure.",
              ) +
              rpCard(
                "why",
                "What KMS is NOT built for",
                "KMS manages <i>cryptographic keys</i> (KEKs and DEKs) — do not abuse KMS to store database passwords or third-party API tokens; use a Secrets Manager for those.",
              ),
          },
          {
            label: "4/4 · Secrets Manager",
            html: true,
            text:
              rpPill("App credentials & auto-rotation", "ok") +
              rpFlow("Vault / AWS Secrets Manager", "Encrypts secrets via KMS + rotates DB creds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>automated password manager for your backend servers</b> — instead of pasting database passwords into Git or <code>.env</code> files, servers fetch short-lived credentials at startup and swap them automatically!",
              ) +
              rpCard(
                "what",
                "Secrets Manager (HashiCorp Vault, AWS Secrets Manager)",
                "A <b>Secrets Manager</b> stores application-level secrets — <b>DB (database)</b> passwords, Stripe <b>API (Application Programming Interface)</b> keys, and OAuth client secrets — encrypted under the hood using <b>KMS (Key Management Service)</b>. Better yet, tools like <b>HashiCorp Vault</b> can mint <b>dynamic short-lived credentials</b> (e.g., a PostgreSQL username that auto-expires in 1 hour) and rotate <b>RDS (Relational Database Service)</b> passwords automatically with zero human touch.",
              ) +
              rpCard(
                "good",
                "Interview clarity",
                "State the split cleanly: <b>KMS</b> holds cryptographic master keys (KEKs); <b>Secrets Manager</b> holds application credentials and automates credential rotation.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Choosing Among the 4 Real-World Crypto Tools",
        subtitle: "How Symmetric AES, Asymmetric RSA/ECC, Cloud KMS/HSM, and Secrets Manager divide the workload in production.",
        chain: ["Symmetric AES (Bulk)", "Asymmetric RSA/ECC (Handshake)", "KMS / HSM (Master Keys)", "Secrets Manager (App Creds)"],
        items: [
          {
            badge: "Bulk",
            label: "Symmetric AES-256-GCM for speed",
            detail: "Encrypts files, DB pages, and TLS data streams at gigabytes per second using a single shared secret key.",
            tone: "ok",
          },
          {
            badge: "Trust",
            label: "Asymmetric RSA / ECC for identity & key exchange",
            detail: "Proves server identity via certificates and negotiates session keys without ever sharing a private key.",
            tone: "info",
          },
          {
            badge: "Custody",
            label: "Cloud KMS / HSM for master KEKs",
            detail: "Keeps root keys inside tamper-resistant hardware with strict IAM access control and audit logs.",
            tone: "warn",
          },
          {
            badge: "Creds",
            label: "Secrets Manager for DB & API credentials",
            detail: "Replaces hardcoded .env secrets with encrypted, auto-rotated, or short-lived dynamic credentials.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to compare Symmetric AES, Asymmetric RSA/ECC, Cloud KMS/HSM, and Secrets Manager."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Pick the exact cryptographic design for 4 real-world production scenarios",
      scene: {
        kind: "crypto-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right security design",
        moments: [
          {
            label: "User Passwords",
            html: true,
            text:
              rpPill("Winner: Salted Argon2id (or bcrypt)", "ok") +
              rpFlow("Password + 16-byte random salt", "Argon2id hash (~100 ms) · Never decrypt!", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking a club member's <b>fingerprint against a blurred template</b> — you can verify they match every time they walk in, but nobody can reconstruct their real finger from the database!",
              ) +
              rpCard(
                "what",
                "Why one-way salted Argon2id wins",
                "You never need to read a user's original password back — only verify it at login. Hash it with <b>Argon2id</b> (or <b>bcrypt</b> / <b>scrypt</b>) plus a unique per-user random <b>salt</b>, tuned to ~<b>100 ms (milliseconds)</b> so brute-forcing a leaked database on GPUs becomes economically impossible. Optionally add a server-side <i>pepper</i> stored in your Secrets Manager.",
              ) +
              rpCard(
                "bad",
                "What fails here",
                "<b>AES encryption</b> (reversible if key leaks) and fast <b>SHA-256</b> (attackers crack billions of unsalted or fast hashes per second on consumer GPUs).",
              ),
          },
          {
            label: "S3 File Backups",
            html: true,
            text:
              rpPill("Winner: Envelope Encryption (AES + KMS)", "info") +
              rpFlow("10 TB backup → Local AES-256-GCM DEK", "Wrap 32B DEK w/ KMS KEK · Store together", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking every <b>shipping container with its own fast padlock (DEK)</b> and sealing each tiny key inside a bank-vault envelope (KEK) — fast to load, easy to rotate!",
              ) +
              rpCard(
                "what",
                "Why Envelope Encryption wins for S3 (Simple Storage Service) backups",
                "Encrypting <b>TB (terabytes)</b> of backups directly via <b>KMS (Key Management Service)</b> is impossible due to the 4 KB limit. With <b>Envelope Encryption</b> (such as S3 <b>SSE-KMS (Server-Side Encryption with KMS)</b>), every object gets a unique local <b>AES-256-GCM</b> <b>DEK (Data Encryption Key)</b> wrapped by a versioned <b>KEK (Key Encryption Key)</b> in KMS. Annual KEK rotation happens with zero re-upload of terabytes of cold backups.",
              ) +
              rpCard(
                "good",
                "Bonus defense",
                "Enable separate IAM roles for backup writers vs KMS decryptors so a compromised storage bucket policy alone cannot read a single backup.",
              ),
          },
          {
            label: "Card / SSN Column",
            html: true,
            text:
              rpPill("Winner: App Field-Level Enc + Blind Index", "warn") +
              rpFlow("App encrypts SSN w/ tenant DEK", "Store ciphertext + HMAC blind index in DB", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking each <b>customer's Social Security card in a personal pouch</b> before handing the folder to the database clerk — even if the clerk is compromised, every pouch stays sealed!",
              ) +
              rpCard(
                "what",
                "Why Field-Level Envelope Encryption wins for Card / SSN (Social Security Number)",
                "Disk encryption does not stop a curious <b>DBA (Database Administrator)</b> or SQL injection from running <code>SELECT ssn FROM users</code>. Encrypt <b>PII (Personally Identifiable Information)</b> like <b>SSN (Social Security Number)</b> or payment tokens inside the application layer using per-tenant Envelope Encryption (with <code>tenant_id</code> in the KMS encryption context). Add an <b>HMAC (Hash-based Message Authentication Code)</b> blind index column when you need exact-match lookups.",
              ) +
              rpCard(
                "why",
                "Compliance shortcut (GDPR & PCI-DSS)",
                "Under <b>GDPR (General Data Protection Regulation)</b> “right to be forgotten,” deleting a tenant's dedicated key (<i>crypto-shredding</i>) renders their historical backups unreadable instantly!",
              ),
          },
          {
            label: "API Service Mesh",
            html: true,
            text:
              rpPill("Winner: mTLS + Short-Lived Certs", "ok") +
              rpFlow("Service A ↔ Service B", "mTLS (Mutual TLS) · Auto-rotated 24h certs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Two <b>secret agents flashing holographic badges to each other</b> before speaking in code — both sides prove who they are, and every badge expires automatically at midnight!",
              ) +
              rpCard(
                "what",
                "Why mTLS (Mutual Transport Layer Security) wins inside a service mesh",
                "Standard <b>TLS (Transport Layer Security)</b> only proves the server's identity to the client. Inside a microservices cluster (e.g., Istio, Envoy, or Linkerd), <b>mTLS (Mutual Transport Layer Security)</b> makes <i>both</i> Service A and Service B present short-lived X.509 certificates (auto-rotated every 24 hours by a mesh certificate authority) so a rogue pod cannot impersonate the Payments API or sniff internal east-west traffic.",
              ) +
              rpCard(
                "good",
                "Zero app boilerplate",
                "Sidecar proxies handle the <b>Asymmetric</b> handshake, <b>Symmetric AES</b> stream encryption, and automatic certificate rotation transparently without touching business code.",
              ),
          },
        ],
      },
      text: ["Click each real-world scenario to match the exact cryptographic tool — and see why naive alternatives break."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to nail Encryption & Key Management questions in an interview",
      scene: {
        kind: "crypto-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second master pitch", "ok") +
              rpFlow("TLS (wire) + AES (disk) + KMS (keys)", "Envelope Encryption + Argon2id + mTLS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Building a <b>bank with armored trucks on the road (TLS), locked safes inside (AES), and a hardware vault holding the master keys (KMS)</b> — every layer covers the blind spot of the layer before it!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I protect data across three layers: <b>TLS (Transport Layer Security)</b> and <b>mTLS (Mutual Transport Layer Security)</b> in transit, <b>AES (Advanced Encryption Standard)</b> 256-GCM at rest, and a hardware-backed <b>KMS (Key Management Service)</b> so master keys never touch app disks. For large files and sensitive <b>PII (Personally Identifiable Information)</b> columns, I use <b>Envelope Encryption</b> — encrypting locally with a unique <b>DEK (Data Encryption Key)</b> wrapped by a versioned <b>KEK (Key Encryption Key)</b> in KMS — which enables zero-downtime rotation. Finally, I never encrypt passwords; I hash them one-way with salted <b>Argon2id</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Hits defense-in-depth, Envelope Encryption, zero-downtime rotation, and password hashing in 30 crisp seconds with zero buzzword fluff.",
              ),
          },
          {
            label: "Q1 · Envelope Enc",
            html: true,
            text:
              rpPill("Most-asked follow-up", "info") +
              rpFlow("Why 2 keys (DEK + KEK)?", "Speed (local AES) + Custody (HSM) + Fast Rotation", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Using a <b>local padlock for speed</b> and a <b>bank vault for custody</b> — you never ship a whole warehouse to the bank just to turn a lock!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Sending <b>TB (terabytes)</b> of data directly to <b>KMS (Key Management Service)</b> hits its 4 KB payload limit, adds network latency, and throttles APIs. With <b>Envelope Encryption</b>, the app encrypts data locally at gigabytes per second using a fresh 256-bit <b>DEK (Data Encryption Key)</b>, wipes the plaintext DEK from RAM, and stores the ciphertext alongside the 32-byte DEK wrapped by a <b>KEK (Key Encryption Key)</b> that never leaves the <b>HSM (Hardware Security Module)</b>. It also shrinks blast radius per object and lets us rotate KEKs without re-encrypting bulk data.”</i>",
              ) +
              rpCard(
                "good",
                "Bonus detail",
                "Mention binding a <code>tenant_id</code> <i>encryption context</i> so KMS refuses to unwrap Tenant A's DEK if Tenant B's code ever submits it.",
              ),
          },
          {
            label: "Q2 · Hash vs Enc",
            html: true,
            text:
              rpPill("Classic trap · Passwords vs PII", "warn") +
              rpFlow("Need original back? → Encrypt (AES)", "Only verify match? → Hash (Argon2id + salt)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>safe you can reopen (encryption)</b> versus a <b>paper shredder with a unique fingerprint (hashing)</b> — never store passwords in a safe that your own servers know how to unlock!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“<b>Encryption</b> is two-way and reversible with a key — I use it for <b>PII (Personally Identifiable Information)</b> like an <b>SSN (Social Security Number)</b> or files the system must read back. <b>Hashing</b> is one-way and irreversible — I use it for user passwords so even a full database and app compromise cannot reveal plaintext passwords. Specifically, I use a unique random <b>salt</b> per user plus a slow, memory-hard algorithm like <b>Argon2id</b> or <b>bcrypt</b> (~100 ms), never fast <b>SHA-256</b>.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers ask this",
                "Immediately filters out candidates who confuse encoding, hashing, and symmetric encryption.",
              ),
          },
          {
            label: "Q3 · Rotate No-Down",
            html: true,
            text:
              rpPill("Production operations test", "ok") +
              rpFlow("KEK v2 active + KEK v1 read-only", "Lazy + background DEK re-wrap → Retire v1", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Issuing <b>new v2 keycards to arriving guests</b> while keeping the v1 reader working quietly in the background until every old card has been swapped out!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I use <b>versioned KEKs</b>: every stored record tags its wrapped <b>DEK (Data Encryption Key)</b> with <code>kekVersionId</code>. When rotating from <code>v1</code> to <code>v2</code>, KMS immediately wraps all new writes with <code>v2</code> while keeping <code>v1</code> enabled for reads — zero downtime. Then a background worker plus lazy read-path updates call KMS <code>ReEncrypt</code> to re-wrap only the 32-byte DEKs under <code>v2</code> without touching terabytes of ciphertext. Once zero records reference <code>v1</code>, I disable <code>v1</code>. If a <b>DEK itself</b> was compromised, however, I must mint a new DEK and re-encrypt the actual ciphertext.”</i>",
              ) +
              rpCard(
                "why",
                "Senior-level distinction",
                "Explicitly separating <b>routine KEK rotation</b> (re-wrap DEKs only) from <b>DEK compromise</b> (must re-encrypt ciphertext) is a massive hire signal.",
              ),
          },
          {
            label: "Q4 · Zero-Knowledge",
            html: true,
            text:
              rpPill("End-to-End / Client-Side Encryption", "info") +
              rpFlow("Client derives key from master passphrase", "Server stores only blind ciphertext (0 access)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Renting a <b>private locker where you bring your own padlock</b> — the storage company keeps your box safe from fire and theft, but even the CEO cannot peek inside or reset your key if you lose it!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“In a <b>zero-knowledge (end-to-end encrypted)</b> system like 1Password, Signal, or WhatsApp, the client device derives the encryption key locally from the user's master password (via <b>Argon2id</b>) or device key pair, and encrypts data <b>before it ever leaves the phone or browser</b>. The server only sees opaque ciphertext and never holds the decryption key. The core trade-off is clear: maximum privacy even if our servers are breached, in exchange for <b>no server-side search, no server-side ML indexing, and no simple “Forgot Password” recovery</b> (users must save a recovery key).”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows you understand both standard server-side Envelope Encryption <i>and</i> when to push keys all the way to the client — along with the real UX trade-offs.",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-ups on Envelope Encryption, hashing, zero-downtime rotation, and zero-knowledge apps."],
      learned: 5,
    }),
  ],
};
