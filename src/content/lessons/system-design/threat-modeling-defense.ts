import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Threat Modeling — Advanced System Design Lesson.
 * Core-concepts-first 6-step fresher-friendly blueprint:
 *   1 Core Approach  · STRIDE Threats & Defense in Depth side by side
 *   2 STRIDE Model   · What, Spoofing, Tampering, Repudiation, Info Leak, Denial (DoS), Priv Escalate
 *   3 Defense Layers · Why Layers, Edge WAF/DDoS, Gateway Auth, Input & SQLi, Least Priv, SSRF Egress, Audit & Alert
 *   4 Top Attacks    · SQLi / XSS, SSRF / IDOR, CSRF / Replay, Supply Chain
 *   5 Choose         · Public Signup API, Webhook Fetcher, Admin Billing Tool, Partner File Upload
 *   6 Interview      · Interactive whiteboard Q&As (Full flow, STRIDE DFD, Stop SSRF, Zero Trust, Blast Radius)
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

export const threatModelingLesson: Lesson = {
  slug: "threat-modeling-defense",
  title: "Threat Modeling",
  subtitle:
    "Map every attack surface with STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege) and layer Defense in Depth so no single failure breaks your system.",
  level: "Advanced",
  minutes: 17,
  noLegend: true,
  nodes: [],
  links: [],
  metricsSpec: [],
  learn: [
    "Draw a DFD (Data Flow Diagram) with trust boundaries and run STRIDE systematically before writing code",
    "Stack 6 independent Defense in Depth layers from edge WAF/DDoS filtering down to audit logs and alerting",
    "Prevent the top web and cloud attacks: SQLi, XSS, SSRF, IDOR, CSRF, replay, and supply chain compromises",
    "Select tailored security controls for signup APIs, webhook fetchers, admin billing tools, and partner uploads",
    "Explain STRIDE, SSRF defense, Zero Trust, and blast-radius containment clearly in system design interviews",
  ],
  steps: [
    base({
      short: "Core Approach",
      tag: "PROBLEM",
      title: "Two security pillars: find every threat, then stack independent defenses",
      scene: {
        kind: "threat-pillars",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Threat modeling & layered defense",
        moments: [
          {
            label: "1 · STRIDE Threats",
            html: true,
            text:
              rpPill("Find attacks before coding", "info") +
              rpFlow("Draw DFD + trust boundaries", "Check all 6 STRIDE threat classes", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>bank architect walking a blueprint with a friendly locksmith</b> before pouring concrete — spotting every unlocked window, air vent, and back door while fixing them costs a pencil erase instead of a vault rebuild!",
              ) +
              rpCard(
                "what",
                "What STRIDE threat modeling does",
                "<b>STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)</b> is a 6-letter checklist you apply to every arrow and box on your <b>DFD (Data Flow Diagram)</b>. Instead of guessing what might go wrong, you systematically ask how an attacker could fake an identity, alter data, hide tracks, leak secrets, flood traffic, or gain admin power.",
              ) +
              rpCard(
                "why",
                "Why do this at design time",
                "Fixing a broken trust boundary on a whiteboard takes <b>15 minutes</b>; patching a leaked <b>DB (database)</b> or broken authorization model in production costs weeks and customer trust.",
              ),
          },
          {
            label: "2 · Defense in Depth",
            html: true,
            text:
              rpPill("Never trust one wall", "ok") +
              rpFlow("Attacker bypasses Layer 1", "Layers 2–6 still block, contain & alert", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>medieval castle with a moat, outer gate, inner wall, guards, and a locked treasury</b> — even if someone swims the moat, four independent barriers still stop them before they touch the gold!",
              ) +
              rpCard(
                "what",
                "What Defense in Depth means",
                "<b>Defense in Depth</b> stacks multiple independent security controls — edge <b>WAF (Web Application Firewall)</b>, gateway authentication, parameterized queries, least-privilege <b>IAM (Identity and Access Management)</b>, strict egress filtering, and immutable audit logs — so one misconfigured rule or zero-day bug never hands over the entire system.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Relying on a single perimeter firewall (“hard shell, soft gooey center”) fails the instant an attacker lands inside one container or steals one <b>API (Application Programming Interface)</b> key.",
              ),
          },
        ],
      },
      text: ["Click each pillar to compare finding threats systematically with STRIDE versus stopping them with layered Defense in Depth."],
      learned: 1,
    }),

    base({
      short: "STRIDE Model",
      tag: "TECHNIQUE",
      title: "STRIDE threat modeling: walk every trust boundary with 6 concrete questions",
      scene: {
        kind: "threat-stride",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "STRIDE 6-category checklist",
        moments: [
          {
            label: "1 · What",
            html: true,
            text:
              rpPill("6-letter threat checklist", "info") +
              rpFlow("DFD + Trust Boundaries", "Apply S-T-R-I-D-E to every crossing", "info") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airline pilot's pre-flight checklist</b> — even veteran captains never rely on memory; they inspect fuel, flaps, radios, and doors in order so nothing obvious gets skipped!",
              ) +
              rpCard(
                "what",
                "How to run STRIDE on a DFD (Data Flow Diagram)",
                "Start by sketching a <b>DFD (Data Flow Diagram)</b> showing external users, services, data stores, and arrows between them. Draw dashed red lines at every <b>trust boundary</b> (where privilege changes, like Internet → API Gateway or App → Database). Then ask all 6 <b>STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)</b> questions at each boundary.",
              ) +
              rpCard(
                "good",
                "Key benefit",
                "Turns vague “make it secure” advice into concrete engineering tickets tied to exact endpoints, tokens, and tables.",
              ),
          },
          {
            label: "2 · Spoofing",
            html: true,
            text:
              rpPill("S · Fake identity", "bad") +
              rpFlow("Attacker forges token / user ID", "Counter: MFA + signed JWT + mTLS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Someone walking into a concert wearing a <b>photocopied VIP wristband</b> pretending to be the sound engineer!",
              ) +
              rpCard(
                "what",
                "What Spoofing attacks & how to stop it",
                "<b>Spoofing</b> violates <i>Authentication</i>: an attacker impersonates a user, service, or host using stolen passwords, forged cookies, or unsigned headers (like trusting <code>X-User-Id</code> from the browser). Stop it with <b>MFA (Multi-Factor Authentication)</b>, cryptographically signed short-lived <b>JWT (JSON Web Token)</b> credentials, and <b>mTLS (Mutual Transport Layer Security)</b> between internal services.",
              ) +
              rpCard(
                "bad",
                "Classic mistake",
                "Checking identity only at the login screen and trusting a raw client-supplied user ID on downstream microservices.",
              ),
          },
          {
            label: "3 · Tampering",
            html: true,
            text:
              rpPill("T · Alter data in transit or at rest", "warn") +
              rpFlow("Modify price / payload bytes", "Counter: TLS + HMAC + server validation", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Changing <b>$99 to $1 with a pen on a paper invoice</b> while the courier walks it from the sales desk to the cashier!",
              ) +
              rpCard(
                "what",
                "What Tampering attacks & how to stop it",
                "<b>Tampering</b> violates <i>Integrity</i>: modifying network packets, hidden form fields (like <code>price=1</code>), webhook bodies, or database rows. Stop it with <b>TLS (Transport Layer Security)</b> in transit, <b>HMAC (Hash-based Message Authentication Code)</b> signatures on webhooks, and recomputing prices and totals strictly on the server.",
              ) +
              rpCard(
                "good",
                "Golden rule",
                "Treat every byte arriving from a client browser or mobile app as untrusted input that an attacker edited in DevTools.",
              ),
          },
          {
            label: "4 · Repudiation",
            html: true,
            text:
              rpPill("R · Deny an action happened", "warn") +
              rpFlow("“I never wired that $50,000!”", "Counter: Immutable signed audit logs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A store clerk <b>erasing the cash-register paper roll</b> after issuing a fake refund so nobody can prove who pressed the button!",
              ) +
              rpCard(
                "what",
                "What Repudiation attacks & how to stop it",
                "<b>Repudiation</b> violates <i>Non-repudiation</i>: a malicious user or compromised admin performs a sensitive action (like deleting records or exporting customer data) and claims it never happened — or deletes local logs to hide tracks. Stop it with append-only, tamper-evident audit logs shipped off-host containing actor ID, timestamp, source <b>IP (Internet Protocol)</b>, and action hash.",
              ) +
              rpCard(
                "why",
                "Why incident teams rely on this",
                "Without immutable logs, you cannot tell which <b>PII (Personally Identifiable Information)</b> was accessed during a breach or satisfy compliance audits.",
              ),
          },
          {
            label: "5 · Info Leak",
            html: true,
            text:
              rpPill("I · Information Disclosure", "bad") +
              rpFlow("Exposed secrets / verbose errors", "Counter: Encrypt + scrub + IDOR checks", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A doctor's office leaving <b>patient folders open on the waiting-room counter</b> where anyone walking by can snap a photo!",
              ) +
              rpCard(
                "what",
                "What Information Disclosure attacks & how to stop it",
                "<b>Information Disclosure</b> violates <i>Confidentiality</i>: leaking data through public cloud buckets, stack traces in <b>HTTP (Hypertext Transfer Protocol)</b> responses, <b>IDOR (Insecure Direct Object Reference)</b> bugs (changing <code>/orders/101</code> to <code>/orders/102</code>), or plaintext logs. Stop it with encryption in transit and at rest, strict object-ownership checks, generic client error messages, and secret scanners in <b>CI/CD (Continuous Integration / Continuous Delivery)</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never log raw authorization headers, passwords, credit card numbers, or session cookies to centralized log aggregators.",
              ),
          },
          {
            label: "6 · Denial (DoS)",
            html: true,
            text:
              rpPill("D · Exhaust CPU, RAM or bandwidth", "bad") +
              rpFlow("100k req/s flood or regex hang", "Counter: Rate limits + CDN + timeouts", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A rival restaurant sending <b>500 prank callers to jam your phone line</b> so real hungry customers only hear a busy signal!",
              ) +
              rpCard(
                "what",
                "What Denial of Service attacks & how to stop it",
                "<b>Denial of Service (DoS)</b> — or <b>DDoS (Distributed Denial of Service)</b> from thousands of bots — violates <i>Availability</i> by exhausting bandwidth, connection pools, or CPU via expensive queries, huge uploads, or catastrophic regexes. Stop it with edge <b>CDN (Content Delivery Network)</b> absorption, per-IP and per-account rate limits returning <code>HTTP 429 (Too Many Requests)</code>, strict payload size caps, and query timeouts.",
              ) +
              rpCard(
                "good",
                "Smart extra layer",
                "Separate expensive endpoints (PDF export, search, password hashing) into isolated worker pools so one noisy feature cannot starve login.",
              ),
          },
          {
            label: "7 · Priv Escalate",
            html: true,
            text:
              rpPill("E · Elevation of Privilege", "bad") +
              rpFlow("Regular user → Admin / root", "Counter: RBAC + server authorization + least priv", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A hotel guest discovering their <b>room keycard also opens the manager's master safe</b> because nobody restricted the card's access level!",
              ) +
              rpCard(
                "what",
                "What Elevation of Privilege attacks & how to stop it",
                "<b>Elevation of Privilege</b> violates <i>Authorization</i>: a normal user calls an admin endpoint, sets <code>role: admin</code> via mass assignment, or escapes a container running as root. Stop it with server-side <b>RBAC (Role-Based Access Control)</b> on every handler, explicit field allowlists, non-root containers, and narrow least-privilege <b>IAM (Identity and Access Management)</b> roles.",
              ) +
              rpCard(
                "why",
                "Why this is the highest-impact threat",
                "Privilege escalation turns a low-value account compromise into full tenant takeover across every customer in the database.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "STRIDE Threat Modeling Workflow",
        subtitle: "How to turn an architecture diagram into a prioritized security mitigation plan in 5 repeatable steps.",
        chain: ["Draw DFD", "Mark trust boundaries", "Walk S-T-R-I-D-E", "Rank risk & impact", "Map concrete controls"],
        items: [
          {
            badge: "Step 1",
            label: "Draw the DFD (Data Flow Diagram)",
            detail: "List external actors, APIs, workers, queues, and data stores with every arrow showing how data moves.",
            tone: "info",
          },
          {
            badge: "Step 2",
            label: "Mark every trust boundary",
            detail: "Highlight where untrusted Internet traffic enters, where tenant isolation changes, and where services call databases or cloud metadata.",
            tone: "warn",
          },
          {
            badge: "Step 3",
            label: "Walk all 6 STRIDE letters",
            detail: "Test Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, and Elevation of Privilege at each boundary crossing.",
            tone: "bad",
          },
          {
            badge: "Step 4",
            label: "Prioritize by likelihood and blast radius",
            detail: "Fix internet-facing privilege escalation, SSRF, and data leaks first before low-impact internal edge cases.",
            tone: "warn",
          },
          {
            badge: "Step 5",
            label: "Attach verifiable controls",
            detail: "Turn every threat into a concrete control and automated security test (authorization tests, schema validation, egress rules).",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to learn how to run STRIDE on a Data Flow Diagram and stop every threat category."],
      learned: 2,
    }),

    base({
      short: "Defense Layers",
      tag: "TECHNIQUE",
      title: "Defense in Depth: 6 independent layers that contain any breach",
      scene: {
        kind: "threat-layers",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "6 layered security rings",
        moments: [
          {
            label: "1 · Why Layers",
            html: true,
            text:
              rpPill("Assume any single control can fail", "info") +
              rpFlow("6 independent rings", "Each failure still stopped by next ring", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Stacking <b>slices of Swiss cheese</b> — every slice has tiny holes, yet when you stack six different slices together, no straight arrow can pass all the way through!",
              ) +
              rpCard(
                "what",
                "Why layered defense beats a single perimeter",
                "Every real system eventually ships a bug, a misconfigured rule, or a vulnerable library. <b>Defense in Depth</b> places independent checks at the network edge, gateway, application code, identity layer, outbound network, and observability pipeline so one bypass never leads straight to crown-jewel data.",
              ) +
              rpCard(
                "good",
                "Interview mindset",
                "When asked “what if the WAF misses this attack?”, immediately point to the next ring (parameterized queries, least-privilege DB role, and anomaly alerts).",
              ),
          },
          {
            label: "2 · Edge WAF/DDoS",
            html: true,
            text:
              rpPill("Layer 1 · Network edge", "info") +
              rpFlow("Volumetric flood / bot probe", "CDN + WAF drops junk before origin", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Stadium security gates outside the parking lot</b> — they turn away troublemakers and fake tickets long before anyone crowds the indoor lobby!",
              ) +
              rpCard(
                "what",
                "What Edge WAF (Web Application Firewall) & DDoS protection do",
                "A global <b>CDN (Content Delivery Network)</b> absorbs volumetric <b>DDoS (Distributed Denial of Service)</b> floods at the network edge, while a <b>WAF (Web Application Firewall)</b> blocks known exploit signatures, credential-stuffing bots, and abusive IP ranges before requests ever burn origin CPU.",
              ) +
              rpCard(
                "bad",
                "Don't stop here",
                "A WAF is a great first filter, not a substitute for clean code — clever encodings and business-logic flaws easily slip past signature rules.",
              ),
          },
          {
            label: "3 · Gateway Auth",
            html: true,
            text:
              rpPill("Layer 2 · API Gateway & Zero Trust", "info") +
              rpFlow("Every request verified", "Valid JWT + rate limit + mTLS", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "An <b>airport security checkpoint plus boarding-gate scanner</b> — having a ticket at the front door doesn't let you walk onto any plane without checking your exact flight number!",
              ) +
              rpCard(
                "what",
                "What Gateway Authentication & Authorization enforce",
                "The <b>API (Application Programming Interface)</b> Gateway terminates <b>TLS (Transport Layer Security)</b>, verifies signed <b>JWT (JSON Web Token)</b> expiry and audience, enforces per-tenant quotas, and forwards verified identity claims over <b>mTLS (Mutual Transport Layer Security)</b>. Inside each microservice, handlers still check object-level permissions (Zero Trust: never trust network location alone).",
              ) +
              rpCard(
                "why",
                "Why both gateway and service checks matter",
                "The gateway stops unauthenticated noise cheaply, while the service owns the business rules needed to verify “does User A actually own Order 99?”",
              ),
          },
          {
            label: "4 · Input & SQLi",
            html: true,
            text:
              rpPill("Layer 3 · Safe parsing & queries", "ok") +
              rpFlow("Untrusted user input", "Schema allowlist + parameterized SQL", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>restaurant order slip with fixed checkboxes</b> instead of letting customers write raw instructions directly on the chef's stove!",
              ) +
              rpCard(
                "what",
                "How strict validation kills SQLi (SQL Injection) & XSS",
                "Validate every request body against a strict schema (type, length, allowed characters, max payload size). Always use <b>parameterized queries (prepared statements)</b> so user input is bound strictly as data — never concatenated into <b>SQL (Structured Query Language)</b> strings — eliminating <b>SQLi (SQL Injection)</b>. Pair with context-aware output encoding and a strict <b>CSP (Content Security Policy)</b> to stop <b>XSS (Cross-Site Scripting)</b>.",
              ) +
              rpCard(
                "good",
                "Bonus win",
                "Allowlisting exact writable fields also blocks mass-assignment bugs where attackers sneak <code>isAdmin: true</code> into a profile update.",
              ),
          },
          {
            label: "5 · Least Priv",
            html: true,
            text:
              rpPill("Layer 4 · Minimal IAM & blast radius", "warn") +
              rpFlow("Service compromised", "Can only read 1 table / 1 bucket", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Giving a <b>valet driver a valet key</b> that starts the car and opens the driver door, but physically cannot unlock the glovebox or trunk!",
              ) +
              rpCard(
                "what",
                "How Least Privilege IAM (Identity and Access Management) shrinks blast radius",
                "Grant every microservice, worker, and database user the absolute minimum permissions needed for its job — never <code>AdministratorAccess</code> or wildcard <code>*</code> policies. Use short-lived federated credentials instead of static keys, separate read-only vs write DB roles, and enforce <b>RBAC (Role-Based Access Control)</b> with row-level tenant isolation.",
              ) +
              rpCard(
                "why",
                "Why seniors obsess over this",
                "Even if an attacker achieves remote code execution in the thumbnail worker, least-privilege IAM ensures they cannot read the billing database or export user passwords.",
              ),
          },
          {
            label: "6 · SSRF Egress",
            html: true,
            text:
              rpPill("Layer 5 · Outbound network guard", "warn") +
              rpFlow("Server fetches user URL", "Block private IPs + IMDS + allowlist", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>mailroom clerk told to deliver packages only to public street addresses</b> — never to internal office safes or the building's private basement!",
              ) +
              rpCard(
                "what",
                "How Egress Filtering defeats SSRF (Server-Side Request Forgery)",
                "Whenever a server fetches a user-supplied <b>URL (Uniform Resource Locator)</b> (webhooks, link previews, PDF generators), an attacker can aim it at internal services or cloud metadata at <code>169.254.169.254</code> to steal <b>IAM (Identity and Access Management)</b> tokens. Route outbound calls through a dedicated egress proxy that resolves <b>DNS (Domain Name System)</b> once, blocks all private <b>CIDR (Classless Inter-Domain Routing)</b> ranges (<code>10.0.0.0/8</code>, <code>127.0.0.0/8</code>, <code>169.254.169.254</code>), disables blind redirects, and enforces <b>IMDS (Instance Metadata Service)</b> v2.",
              ) +
              rpCard(
                "bad",
                "Subtle trap",
                "Checking only the hostname string fails against DNS rebinding (a domain that resolves to a public IP during validation and <code>127.0.0.1</code> 50 ms later) — always validate the resolved IP right before opening the socket.",
              ),
          },
          {
            label: "7 · Audit & Alert",
            html: true,
            text:
              rpPill("Layer 6 · Detect & respond fast", "ok") +
              rpFlow("Suspicious spike / token abuse", "SIEM alert → Auto-revoke & contain", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Motion sensors and smoke detectors inside the building</b> — even if someone picks a lock quietly at 3 AM, the alarm still rings in seconds so security can lock the doors!",
              ) +
              rpCard(
                "what",
                "How Audit Logs & Alerting close the loop",
                "Stream structured security events (failed logins, <b>HTTP 403 (Forbidden)</b> spikes, privilege changes, unusual bulk DB reads, egress blocks) into an immutable <b>SIEM (Security Information and Event Management)</b> pipeline. Alert the <b>SOC (Security Operations Center)</b> or on-call engineer on anomalies and automate playbooks like revoking compromised sessions or quarantining a pod.",
              ) +
              rpCard(
                "good",
                "Metric that matters",
                "Shrinking mean time to detect (MTTD) from <b>weeks to under 5 minutes</b> stops data exfiltration before an attacker can map your internal network.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "6-Layer Defense in Depth Pipeline",
        subtitle: "How an incoming request passes through 6 independent security rings from the public internet to your database and logs.",
        chain: ["Edge WAF/DDoS", "Gateway Auth", "Input & SQLi", "Least Priv IAM", "SSRF Egress", "Audit & Alert"],
        items: [
          {
            badge: "Layer 1",
            label: "Edge WAF & DDoS absorption",
            detail: "CDN absorbs volumetric floods; WAF drops known exploit patterns and abusive bots before origin servers see them.",
            tone: "info",
          },
          {
            badge: "Layer 2",
            label: "Gateway Auth & Zero Trust",
            detail: "Verify TLS, signed JWTs, rate limits, and service-to-service mTLS; re-check authorization inside each service.",
            tone: "info",
          },
          {
            badge: "Layer 3",
            label: "Input validation & parameterized queries",
            detail: "Enforce strict schemas, prepared SQL statements (zero SQLi), and output encoding + CSP (zero XSS).",
            tone: "ok",
          },
          {
            badge: "Layer 4",
            label: "Least-privilege IAM & RBAC",
            detail: "Scope every service, container, and DB user to the exact tables and actions required to cap blast radius.",
            tone: "warn",
          },
          {
            badge: "Layer 5",
            label: "SSRF egress proxy & network policy",
            detail: "Default-deny outbound traffic, block private IP ranges and 169.254.169.254, and require IMDSv2.",
            tone: "warn",
          },
          {
            badge: "Layer 6",
            label: "Immutable audit logs & SIEM alerts",
            detail: "Detect credential stuffing, IDOR scraping, or privilege spikes within minutes and trigger automated revocation.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1→7 to stack all 6 Defense in Depth rings so no single failure ever compromises the whole platform."],
      learned: 3,
    }),

    base({
      short: "Top Attacks",
      tag: "TECHNIQUE",
      title: "The 8 highest-impact web & cloud attacks — and exact fixes",
      scene: {
        kind: "threat-systems",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "High-impact attack patterns",
        moments: [
          {
            label: "1/4 · SQLi / XSS",
            html: true,
            text:
              rpPill("Injection classics", "bad") +
              rpFlow("Untrusted input runs as code", "Prepared SQL + HTML escape + CSP", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Handing a <b>form letter where someone wrote extra legal clauses in the “Name” box</b> — if the clerk reads it blindly as instructions instead of a name, they accidentally sign away the building!",
              ) +
              rpCard(
                "what",
                "SQLi (SQL Injection) vs XSS (Cross-Site Scripting)",
                "<b>SQLi (SQL Injection)</b> tricks your database into executing attacker-supplied <b>SQL (Structured Query Language)</b> (like <code>' OR 1=1 --</code>) when strings are concatenated; fix it permanently with <b>parameterized queries</b>. <b>XSS (Cross-Site Scripting)</b> injects malicious JavaScript into another user's browser (stealing cookies or acting as the victim); fix it with auto-escaping templates, <code>HttpOnly</code> cookies, and a strict <b>CSP (Content Security Policy)</b>.",
              ) +
              rpCard(
                "good",
                "Memory hook",
                "SQLi attacks your <b>database</b>; XSS attacks your <b>users' browsers</b>. Both vanish when code and data stay strictly separated.",
              ),
          },
          {
            label: "2/4 · SSRF / IDOR",
            html: true,
            text:
              rpPill("Cloud & API favorites", "bad") +
              rpFlow("Abuse server fetch or object ID", "Egress IP block + ownership check", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>SSRF</b> is tricking a hotel receptionist into walking into the manager's office and reading a secret note aloud; <b>IDOR</b> is walking down the hallway trying room 102, 103, and 104 because none of the doors check your name!",
              ) +
              rpCard(
                "what",
                "SSRF (Server-Side Request Forgery) vs IDOR (Insecure Direct Object Reference)",
                "<b>SSRF (Server-Side Request Forgery)</b> abuses a server-side URL fetcher to reach internal <b>VPC (Virtual Private Cloud)</b> services or <code>169.254.169.254</code> cloud metadata; fix with an egress proxy blocking private <b>CIDR (Classless Inter-Domain Routing)</b> ranges + <b>IMDS (Instance Metadata Service)</b> v2. <b>IDOR (Insecure Direct Object Reference)</b> occurs when an endpoint like <code>GET /invoices/4821</code> checks that you are logged in, but forgets to verify <code>invoice.ownerId === currentUser.id</code>; fix with server-side ownership checks and unguessable <b>UUID (Universally Unique Identifier)</b> values.",
              ) +
              rpCard(
                "bad",
                "Why UUIDs alone aren't enough",
                "Random IDs make guessing harder, but if an ID leaks in a log or referral URL, only an explicit server-side authorization check truly stops IDOR.",
              ),
          },
          {
            label: "3/4 · CSRF / Replay",
            html: true,
            text:
              rpPill("Forged & repeated requests", "warn") +
              rpFlow("Auto-sent cookie or re-sent wire", "SameSite + CSRF token + nonce/TTL (Time To Live)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>CSRF</b> is slipping a pre-filled bank transfer slip under your pen while you sign a birthday card; <b>Replay</b> is photocopying a signed $100 check and cashing it five times!",
              ) +
              rpCard(
                "what",
                "CSRF (Cross-Site Request Forgery) vs Replay Attacks",
                "<b>CSRF (Cross-Site Request Forgery)</b> exploits browsers automatically attaching session cookies when a victim visits a malicious site that submits a state-changing request; fix with <code>SameSite=Lax/Strict</code> cookies, anti-CSRF synchronizer tokens, and checking <code>Origin</code> headers. <b>Replay attacks</b> capture a valid signed request (like a webhook or payment call) and send it again; fix with <b>TLS (Transport Layer Security)</b>, signed timestamps (reject older than <b>5 minutes</b>), and a unique nonce/idempotency key cached in Redis.",
              ) +
              rpCard(
                "good",
                "Clean pairing",
                "Bearer tokens in the <code>Authorization</code> header are naturally immune to classic cookie CSRF, while webhooks always need <b>HMAC (Hash-based Message Authentication Code)</b> + timestamp + nonce.",
              ),
          },
          {
            label: "4/4 · Supply Chain",
            html: true,
            text:
              rpPill("Compromised dependencies & builds", "bad") +
              rpFlow("Poisoned package / CI runner", "Lockfiles + SBOM + signed builds", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Locking every door of a restaurant kitchen while <b>never inspecting the sealed spice jars arriving from a third-party truck</b> — one tampered jar poisons every dish!",
              ) +
              rpCard(
                "what",
                "How Supply Chain attacks work & how to stop them",
                "Attackers compromise an upstream open-source package, typosquat a library name, or steal a <b>CI/CD (Continuous Integration / Continuous Delivery)</b> token to inject backdoors into your build artifacts. Defend with pinned lockfiles and exact container image digests, an automated <b>SBOM (Software Bill of Materials)</b> scanned for <b>CVE (Common Vulnerabilities and Exposures)</b> advisories, signed provenance attestations, and isolated ephemeral build runners with zero long-lived secrets.",
              ) +
              rpCard(
                "why",
                "Why this is a top boardroom risk",
                "Modern apps are 80%+ third-party code — verifying what you build and deploy is just as critical as securing the code you write.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Top Attacks to Exact Defenses",
        subtitle: "Quick reference mapping the 4 major attack families to the engineering control that eliminates each root cause.",
        chain: ["Stop SQLi / XSS", "Stop SSRF / IDOR", "Stop CSRF / Replay", "Lock Supply Chain"],
        items: [
          {
            badge: "1/4",
            label: "SQLi & XSS (Code vs Data)",
            detail: "Use parameterized SQL queries for databases, and auto-escaping templates + HttpOnly cookies + CSP for browsers.",
            tone: "bad",
          },
          {
            badge: "2/4",
            label: "SSRF & IDOR (Boundary & Ownership)",
            detail: "Route outbound URL fetches through a private-IP-blocking egress proxy with IMDSv2; enforce object ownership checks on every read/write.",
            tone: "bad",
          },
          {
            badge: "3/4",
            label: "CSRF & Replay (Intent & Freshness)",
            detail: "Enforce SameSite cookies + anti-CSRF tokens for browser sessions, and HMAC signatures + 5-minute timestamps + nonces for webhooks.",
            tone: "warn",
          },
          {
            badge: "4/4",
            label: "Supply Chain (Build Integrity)",
            detail: "Pin lockfiles and container digests, generate SBOMs with CVE alerts, and sign artifacts from short-lived CI/CD runners.",
            tone: "ok",
          },
        ],
      },
      text: ["Step through 1/4→4/4 to master the 8 most common attack patterns and the exact engineering control that stops each one."],
      learned: 4,
    }),

    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "Choose the right security stack for 4 real-world endpoints",
      scene: {
        kind: "threat-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick controls by feature",
        moments: [
          {
            label: "Public Signup API",
            html: true,
            text:
              rpPill("Primary threats: DoS · Spoofing · Info Leak", "warn") +
              rpFlow("POST /v1/signup", "Edge rate limit + generic errors + Argon2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>nightclub front door with a velvet rope and clicker counter</b> — it paces the crowd so bots cannot stampede the lobby, and never shouts out the names of people already inside!",
              ) +
              rpCard(
                "what",
                "Right security controls for a Public Signup API",
                "Protect <code>POST /v1/signup</code> against bot floods and account enumeration: enforce edge <b>WAF (Web Application Firewall)</b> + per-IP and per-<b>ASN (Autonomous System Number)</b> rate limits returning <code>HTTP 429 (Too Many Requests)</code>, progressive bot challenges, strict schema validation, constant-time generic responses (so attackers cannot probe which emails already exist), and slow memory-hard password hashing (<b>Argon2id</b>) with mandatory email verification.",
              ) +
              rpCard(
                "bad",
                "Common pitfall",
                "Returning “Email already registered” immediately leaks your entire customer directory to automated credential-stuffing scripts.",
              ),
          },
          {
            label: "Webhook Fetcher",
            html: true,
            text:
              rpPill("Primary threats: SSRF · DoS · Tampering", "bad") +
              rpFlow("POST user-supplied URL", "Egress proxy + block private CIDRs + HMAC", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Hiring an <b>outside courier company located across the street</b> to deliver customer postcards — that courier physically does not have a keycard to enter your internal office building!",
              ) +
              rpCard(
                "what",
                "Right security controls for a Webhook Fetcher",
                "Run outbound webhook workers in an isolated subnet with zero access to internal <b>VPC (Virtual Private Cloud)</b> services or <code>169.254.169.254</code>. Use an egress proxy that allows only <code>https://</code> on port 443, resolves <b>DNS (Domain Name System)</b> and blocks all private/link-local <b>CIDR (Classless Inter-Domain Routing)</b> IPs before connecting, disables redirects, enforces a <b>5-second</b> timeout and response size cap, and signs every payload with <b>HMAC (Hash-based Message Authentication Code)</b> + timestamp.",
              ) +
              rpCard(
                "good",
                "Interview standout",
                "Mentioning DNS-rebinding defense (validating the resolved IP at socket-connect time) immediately signals senior production experience.",
              ),
          },
          {
            label: "Admin Billing Tool",
            html: true,
            text:
              rpPill("Primary threats: Priv Escalate · Repudiation", "bad") +
              rpFlow("Issue $10,000 refund", "MFA + RBAC + 2-person approval + audit", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>nuclear launch console requiring two separate keys turned at the same time</b> while a tamper-proof camera records every second!",
              ) +
              rpCard(
                "what",
                "Right security controls for an Admin Billing Tool",
                "Place admin dashboards behind corporate <b>SSO (Single Sign-On)</b> + hardware-key <b>MFA (Multi-Factor Authentication)</b> and short <b>15-minute</b> sessions. Enforce strict server-side <b>RBAC (Role-Based Access Control)</b> with least-privilege scopes (support agents can view invoices but cannot export card data), require four-eyes (two-person) approval for refunds above a threshold (for example, <b>$500</b>), and write every action to an immutable append-only audit log.",
              ) +
              rpCard(
                "why",
                "Why internal tools need harder locks",
                "Admin portals hold the highest blast radius in the company — one phished employee cookie without MFA or RBAC can compromise every customer tenant.",
              ),
          },
          {
            label: "Partner File Upload",
            html: true,
            text:
              rpPill("Primary threats: XSS · Malware · DoS", "warn") +
              rpFlow("Upload CSV / PDF / image", "Presigned URL + isolate bucket + scan", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Inspecting <b>international luggage in a separate customs quarantine room</b> — X-raying every bag and re-tagging it before anything ever enters the main airport terminal!",
              ) +
              rpCard(
                "what",
                "Right security controls for Partner File Uploads",
                "Stream uploads directly to an isolated quarantine object-storage bucket via short-lived presigned URLs with strict size limits (for example, <b>25 MB</b>) so large files never exhaust app RAM. Validate true magic bytes (not just file extensions), scan asynchronously for malware, re-encode images to strip embedded scripts, rename files to random UUIDs, and serve downloads from a separate sandboxed domain with <code>Content-Disposition: attachment</code> to prevent stored <b>XSS (Cross-Site Scripting)</b>.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Never serve user-uploaded HTML or SVG files from your main app origin — an embedded script immediately inherits your users' session cookies.",
              ),
          },
        ],
      },
      text: ["Click each real-world feature to see the highest-risk threats and the exact Defense in Depth controls that neutralize them."],
      learned: 4,
    }),

    base({
      short: "Interview",
      tag: "RECAP",
      title: "How to explain Threat Modeling & Defense in Depth in an interview",
      scene: {
        kind: "threat-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Interview whiteboard",
        moments: [
          {
            label: "Full flow",
            html: true,
            text:
              rpPill("30-second pitch", "ok") +
              rpFlow("DFD + STRIDE", "6 Defense in Depth rings + contain blast radius", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Two halves of one security playbook</b>: first use <b>STRIDE</b> as your X-ray to find every weak spot on the blueprint, then wrap the system in <b>6 Defense in Depth rings</b> so no single failure is fatal!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Before writing code, I sketch a <b>DFD (Data Flow Diagram)</b>, mark every trust boundary, and walk <b>STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)</b> to list concrete threats. Then I apply <b>Defense in Depth</b> across six independent layers: edge <b>WAF/DDoS</b>, gateway auth with Zero Trust <b>mTLS</b>, strict schema validation and parameterized queries, least-privilege <b>IAM</b> and <b>RBAC</b>, private-IP-blocking <b>SSRF</b> egress proxies, and immutable <b>SIEM</b> audit alerts so any breach is detected and contained within minutes.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "It is structured, actionable, and connects threat modeling directly to concrete production controls instead of buzzwords.",
              ),
          },
          {
            label: "Q1 · STRIDE DFD",
            html: true,
            text:
              rpPill("Whiteboard walkthrough", "info") +
              rpFlow("Boxes + Arrows + Red Lines", "Ask S-T-R-I-D-E at each boundary", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Drawing a <b>subway map with red customs checkpoints</b> — you only need to inspect bags where passengers cross from outside the city into the secure terminal!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“I start a threat model with a simple <b>DFD (Data Flow Diagram)</b>: actors, services, data stores, and data flows. Next I draw dashed <b>trust boundaries</b> wherever privilege changes — public internet to gateway, gateway to internal service, app to database, and server to third-party webhooks. At every crossing, I run the 6 <b>STRIDE</b> questions (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege), rank findings by likelihood and blast radius, and attach a concrete mitigation and test to each.”</i>",
              ) +
              rpCard(
                "good",
                "Pro tip",
                "Always point out the <i>highest-risk boundary first</i> (usually unauthenticated internet input or outbound URL fetchers) to show prioritization.",
              ),
          },
          {
            label: "Q2 · Stop SSRF",
            html: true,
            text:
              rpPill("Cloud favorite · 169.254.169.254", "bad") +
              rpFlow("User URL fetch", "Isolated egress proxy + IP check + IMDSv2", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Putting a <b>one-way peephole and address verifier on the mailroom door</b> so a guest can never trick staff into delivering mail to the bank's own vault!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“To stop <b>SSRF (Server-Side Request Forgery)</b> on features like webhooks or link previews, I never rely on regex URL filtering alone. I route fetches through an isolated egress proxy outside the internal <b>VPC</b>, enforce <code>https://</code> only, resolve <b>DNS</b> and block all private/loopback/link-local <b>CIDR</b> ranges (including <code>169.254.169.254</code>) at connect time to defeat DNS rebinding, disable blind HTTP redirects, cap timeouts and response sizes, and enforce <b>IMDS (Instance Metadata Service)</b> v2 plus least-privilege <b>IAM</b> roles so even a slip yields no admin keys.”</i>",
              ) +
              rpCard(
                "why",
                "Why this answer scores top marks",
                "It layers network isolation, DNS-rebinding protection, redirect blocking, and IMDSv2 instead of a fragile URL blocklist.",
              ),
          },
          {
            label: "Q3 · Zero Trust",
            html: true,
            text:
              rpPill("Never trust, always verify", "info") +
              rpFlow("Inside VPC ≠ Trusted", "mTLS + short-lived tokens + per-call authorization", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A <b>high-security research lab where badge readers are on every internal room door</b>, not just the front lobby — getting past reception never lets you wander into the cleanroom!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Traditional perimeter security assumed everything inside the private network was safe, so one compromised container meant game over. <b>Zero Trust</b> assumes the network is already hostile: every human and service-to-service call is authenticated with short-lived credentials and <b>mTLS (Mutual Transport Layer Security)</b>, authorized per request using least-privilege <b>RBAC</b>, and encrypted in transit — even between two pods in the same cluster.”</i>",
              ) +
              rpCard(
                "good",
                "Concrete tie-in",
                "Pair Zero Trust with default-deny Kubernetes network policies so the billing service only accepts traffic from the checkout service, never from the blog renderer.",
              ),
          },
          {
            label: "Q4 · Blast Radius",
            html: true,
            text:
              rpPill("Assume breach · Contain damage", "warn") +
              rpFlow("1 worker compromised", "Least priv + segmentation + fast revoke", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Watertight bulkheads inside a ship's hull</b> — if a rock punctures one compartment, sealing that door keeps the other nine compartments dry so the ship stays afloat!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Good security assumes a component will eventually be breached and designs to minimize the <b>blast radius</b>. I isolate high-risk workloads (like file parsers or webhook workers) in separate accounts or subnets, give every service narrow least-privilege <b>IAM (Identity and Access Management)</b> and database roles, isolate tenants with strict row-level ownership checks, use short-lived credentials that auto-expire, and ship immutable logs to a <b>SIEM</b> so we detect and revoke compromised sessions in minutes.”</i>",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "Shows realistic staff-level engineering: you combine prevention (STRIDE), containment (least privilege & segmentation), and rapid recovery (logging & revocation).",
              ),
          },
        ],
      },
      text: ["Practice the 30-second pitch and all 4 interview follow-up questions on STRIDE DFDs, SSRF defense, Zero Trust, and blast radius."],
      learned: 5,
    }),
  ],
};
