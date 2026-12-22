import type { Lesson, LessonStep } from "@/components/lessons/types";

/*
 * Service Discovery & Health Checking (CMP014).
 * Follows the approved gold standard:
 *   1 Three styles          · Client-side vs Server-side vs DNS-based (promoteMoment + analogies)
 *   2 Why discovery         · Live PrepFlow (autoPlay: true, promoteFocus, View full flow modal)
 *   3 Heartbeat & TTL       · Live Registry Table + 15 s TTL clock (crash → stale window → expire → graceful stop)
 *   4 Liveness vs Readiness · Interactive /livez vs /readyz probe simulator (Deadlock, Warming cache, DB blip!)
 *   5 Choose                · Unified white comic PrepCompare (promoted: true)
 *   6 Interview answer      · Reusable InterviewAnswerScene (whiteboard sketch, 30s pitch, follow-ups, say/avoid)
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

export const serviceDiscoveryLesson: Lesson = {
  slug: "service-discovery-health",
  title: "Service Discovery",
  subtitle: "How callers find live pods when IPs change every minute — registries, heartbeats, and health checks.",
  level: "Intermediate",
  minutes: 10,
  nodes: [
    { id: "caller", label: "Checkout", shape: "hex", color: "client", icon: "server", u: 0, v: 5, size: 1.0 },
    { id: "reg", label: "Registry", sub: "name → live IPs", shape: "cyl", color: "lb", u: 7, v: 5, size: 1.0 },
    { id: "a", label: "Pod A", sub: "10.0.0.4", shape: "hex", color: "server", icon: "server", u: 16, v: 0, size: 0.9 },
    { id: "b", label: "Pod B", sub: "10.0.0.9", shape: "hex", color: "server", icon: "server", u: 16, v: 10, size: 0.9 },
  ],
  links: [
    { a: "caller", b: "reg" },
    { a: "caller", b: "a", branch: true },
    { a: "caller", b: "b", branch: true },
    { a: "reg", b: "a", via: [[7, 0]] },
    { a: "reg", b: "b", via: [[16, 5]] },
  ],
  metricsSpec: [
    { id: "call", label: "Call to B", icon: "activity" },
    { id: "stale", label: "Stale window", icon: "gauge" },
    { id: "risk", label: "Watch for", icon: "alert" },
  ],
  learn: [
    "Explain why callers look up a service NAME instead of hardcoded IP addresses",
    "Compare Client-side, Server-side (Kubernetes), and DNS-based discovery",
    "Trace register → heartbeat → crash → stale window → TTL expiry → deregister",
    "Tell liveness (/livez) from readiness (/readyz) — and keep the DB out of liveness",
    "Survive a registry outage with a cached last-known list and retries",
  ],
  steps: [
    base({
      short: "Three styles",
      tag: "PROBLEM",
      title: "Three ways callers find live instances",
      scene: {
        kind: "discovery-styles",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Discovery styles",
        moments: [
          {
            label: "Client-side Discovery",
            html: true,
            text:
              rpPill("No extra proxy hop", "ok") +
              rpFlow("Caller", "Asks Registry → dials Pod B directly") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling <b>directory assistance</b> to get a plumber's current cell number, then dialing the plumber yourself.",
              ) +
              rpCard(
                "what",
                "What it is",
                "The calling service asks a registry (like <b>Consul</b> or <b>Eureka</b>) for live IPs, picks one itself (taking turns — called <i>load balancing</i>), and connects straight to that pod.",
              ) +
              rpCard(
                "bad",
                "Trade-off",
                "Every programming language your teams use (Python, Java, Go) needs a helper library (SDK) to look up and cache those IPs.",
              ),
          },
          {
            label: "Server-side Discovery",
            html: true,
            text:
              rpPill("Most popular today", "ok") +
              rpFlow("Caller", "K8s Service / LB → ready pod", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Dialing a <b>hotel front desk</b>. You remember one easy number; the receptionist connects you to whichever staff member is on duty.",
              ) +
              rpCard(
                "what",
                "What it is",
                "Callers send traffic to one stable address (like <code>payments:8080</code>). A load balancer or <b>Kubernetes Service</b> looks up ready pods and forwards the call.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Callers stay completely simple—no extra helper code (SDK) needed in Python, Java, Go, or anything else!",
              ),
          },
          {
            label: "DNS-based Discovery",
            html: true,
            text:
              rpPill("Universal · Slowest updates", "warn") +
              rpFlow("payments.internal", "Cached IPs until TTL ends", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saving a friend's number in your <b>phone contacts</b>. Works everywhere—until they change numbers and you keep calling the old one!",
              ) +
              rpCard(
                "what",
                "What it is",
                "A DNS server returns IP addresses with a <b>TTL</b> (cache timer, e.g. 30 s). Works with literally every client without extra code.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Computers and Java apps aggressively remember (cache) old DNS answers—so dead IPs keep getting dialed until the TTL timer expires.",
              ),
          },
        ],
      },
      text: ["Pick a discovery style to see who performs the lookup."],
      learned: 1,
    }),
    base({
      short: "Why discovery",
      tag: "TECHNIQUE",
      title: "Why discovery: end-to-end flow & real registry data",
      scene: {
        kind: "discovery-journey",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "End-to-end journey",
        moments: [
          {
            label: "Step 1: Fixed IPs in Config (Fragile)",
            html: true,
            text:
              rpPill("Works only if IPs never change", "warn") +
              rpFlow("Checkout config.json", "10.0.0.4, 10.0.0.5") +
              rpCard(
                "tip",
                "Think of it like…",
                "Writing your friend's phone number on a <b>sticky note</b>. It works fine today—until they buy a new SIM card and never tell you!",
              ) +
              rpCard(
                "what",
                "What happens here",
                "Checkout keeps a hardcoded list of raw server IP addresses inside its own config file (click <b>Checkout svc</b> on the diagram to see the exact JSON).",
              ) +
              rpCard(
                "why",
                "Why it matters",
                "Fine for 2 static office VMs that stay on all year. Completely breaks down in cloud/Kubernetes where pods restart and get brand-new IPs every day.",
              ) +
              rpCard("bad", "Main downside", "Adding, moving, or replacing even ONE payment server forces someone to manually edit and redeploy Checkout."),
          },
          {
            label: "Step 2: Pod B Restarts — Old IP Fails!",
            html: true,
            text:
              rpPill("50% requests fail!", "bad") +
              rpFlow("Checkout", "Dials dead 10.0.0.5 → ECONNREFUSED", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling your friend's <b>old disconnected number</b> while they are standing right down the street with a new phone.",
              ) +
              rpCard(
                "bad",
                "What just broke",
                "A deploy or crash replaced Pod B at a brand-new IP (<code>10.0.0.9:8080</code>). Because Checkout's <code>config.json</code> is still stuck on <code>.5</code>, half of all customer payments fail with <b>ECONNREFUSED</b> (<i>“nobody is listening here!”</i>).",
              ) +
              rpCard(
                "why",
                "Why it hurts real users",
                "Pod A (<code>.4</code>) keeps succeeding while Pod B (<code>.5</code>) drops every request—so shoppers see random checkout errors until a human edits and redeploys Checkout.",
              ),
          },
          {
            label: "Step 3: Pod B Registers in the Registry",
            html: true,
            text:
              rpPill("Auto-register + heartbeat", "ok") +
              rpFlow("Pod B (.9)", "POST /register → Registry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking into a <b>hotel lobby directory</b> the moment you arrive—now the front desk knows exactly which room (IP) you're in!",
              ) +
              rpCard(
                "what",
                "What gets saved",
                "On startup, Pod B sends <code>POST /register</code> to the golden Registry cylinder (click <b>Registry</b> to view its live table): service name <code>payments</code>, IP:port, zone, and a <b>15 s TTL</b> heartbeat clock.",
              ) +
              rpCard(
                "good",
                "Big win",
                "Zero humans touched any config file! Both <code>.4</code> and <code>.9</code> now keep themselves fresh by sending heartbeats every 5 seconds.",
              ),
          },
          {
            label: "Step 4: Checkout Looks Up by Name",
            html: true,
            text:
              rpPill("Name, never raw IP!", "ok") +
              rpFlow("GET /lookup?name=payments", "[.4, .9] (2 ms)", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Searching <b>'Mom'</b> in your phone contacts instead of memorizing 10 random digits.",
              ) +
              rpCard(
                "what",
                "What happens",
                "Checkout stops storing raw IPs and simply asks the Registry for the logical name <code>payments</code>. The Registry replies with every healthy IP (<code>.4</code> and <code>.9</code>).",
              ) +
              rpCard(
                "good",
                "Smart caching rule",
                "Checkout caches that answer locally for ~10 s so it doesn't hit the Registry on every single customer order—faster AND protects the Registry from traffic spikes!",
              ),
          },
          {
            label: "Step 5: Pick Healthy Pod & Call It",
            html: true,
            text:
              rpPill("200 OK · 0% errors", "ok") +
              rpFlow("Checkout", "POST 10.0.0.9:8080/charge → 200 OK", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Service Discovery</b> is Google Maps showing you which pizza shops are open right now. <b>Load Balancing</b> is picking one shop to order from!",
              ) +
              rpCard(
                "what",
                "Discovery vs Load Balancing",
                "Checkout gets the live list (<code>.4</code>, <code>.9</code>) from discovery, then uses <b>round-robin</b> (taking turns: A, B, A, B) to pick one pod for this request.",
              ) +
              rpCard(
                "good",
                "What the user feels",
                "Zero failed orders, zero manual config edits, and instant routing straight to the new Pod B (click <b>Pod B</b> to inspect the <code>200 OK</code> payload).",
              ),
          },
          {
            label: "Step 6: Autoscale 2 → 4 Pods (0 Edits!)",
            html: true,
            text:
              rpPill("Effortless scaling ✓", "ok") +
              rpFlow("Pods C & D boot", "Auto-register → Checkout uses all 4", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant opening <b>2 extra checkout counters</b> during a dinner rush—customers automatically split across all 4 without memorizing counter numbers.",
              ) +
              rpCard(
                "good",
                "Why every cloud uses this",
                "During a flash sale, autoscaling adds <code>.12</code> and <code>.14</code>. They register in ~100 ms and immediately receive traffic—<b>zero config edits, zero Checkout redeploys!</b>",
              ) +
              rpCard(
                "why",
                "Interview takeaway",
                "Whether you run 2 pods or 400 pods, callers only ever know ONE stable name: <code>payments</code>.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Full Journey: Start-to-End Service Discovery With Live Data",
        subtitle: "Watch how a real request resolves 'payments' to a healthy IP — even as pods restart and autoscale.",
        chain: ["Old IP Fails", "Pod Registers (.9)", "GET /lookup", "Call .9 (200 OK)", "Autoscale ×4"],
        items: [
          { badge: "Problem", label: "Pod B restarts with a brand-new IP (.9)", detail: "Hardcoded configs keep dialing dead .5 → 50% ECONNREFUSED errors!", tone: "bad" },
          { badge: "Register", label: "New Pod B sends POST /registry/register", detail: "Stores service name, IP:port, zone, status=UP, and ttl_sec=15.", tone: "info" },
          { badge: "Lookup", label: "Checkout asks GET /lookup?name=payments", detail: "Registry replies with [10.0.0.4:8080, 10.0.0.9:8080] plus cache_ttl_sec=10.", tone: "info" },
          { badge: "Connect", label: "Checkout picks .9 (round-robin) → 200 OK", detail: "Discovery finds candidates; load balancing chooses one.", tone: "ok" },
          { badge: "Scale", label: "Flash sale adds Pods C & D (.12, .14)", detail: "Zero config edits or redeploys on Checkout — ever!", tone: "ok" },
        ],
      },
      text: ["Step through 1→6 to trace the full diagram, live Registry JSON, and request/response payloads."],
      learned: 2,
    }),
    base({
      short: "Heartbeat & TTL",
      tag: "TECHNIQUE",
      title: "How the registry knows a pod died",
      scene: {
        kind: "discovery-lifecycle",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Registry lifecycle",
        moments: [
          {
            label: "Lifecycle 1: Pod Registers on Startup",
            html: true,
            text:
              rpPill("t = 0 s · Live", "ok") +
              rpFlow("Pod A & B", "POST /register → payments") +
              rpCard(
                "tip",
                "Think of it like…",
                "Checking in at the front desk when you start your shift—so the manager knows you're open for work!",
              ) +
              rpCard(
                "what",
                "What happens",
                "When a pod boots up, it registers its IP address under the service name <code>payments</code> (either by itself or automatically through Kubernetes). It also gets a <b>15 s TTL timer</b>.",
              ) +
              rpCard(
                "good",
                "Why it helps",
                "No human ever types IP addresses into a spreadsheet or config file—new servers simply announce themselves!",
              ),
          },
          {
            label: "Lifecycle 2: Sends Heartbeats Every 5 s",
            html: true,
            text:
              rpPill("Every 5 s · TTL 15 s", "ok") +
              rpFlow("Pod", "I'm alive! → resets 15 s clock", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Tapping your friend's shoulder every 5 seconds saying <i>“Still here!”</i> If you stop tapping for 15 seconds, they assume you went home.",
              ) +
              rpCard(
                "what",
                "What is TTL?",
                "<b>TTL (Time To Live)</b> is a countdown clock (here: 15 s = 3 missed heartbeats). Every beat refreshes it back to 15 s so healthy pods stay listed.",
              ) +
              rpCard(
                "why",
                "Why 3× the interval?",
                "Waiting for 3 missed beats prevents accidentally removing a healthy pod just because of one tiny 1-second network hiccup!",
              ),
          },
          {
            label: "Lifecycle 3: Pod B Crashes Silently",
            html: true,
            text:
              rpPill("Stale window begins!", "warn") +
              rpFlow("Pod B dead", "Still listed in Registry!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Unplugging a friend's Wi-Fi router—they disappear without getting a chance to text you <i>“bye!”</i>",
              ) +
              rpCard(
                "bad",
                "Why can't it say goodbye?",
                "If a server loses power, runs out of memory, or crashes hard, the dead program <b>cannot send a delete message</b>. The Registry simply hasn't noticed yet!",
              ) +
              rpCard(
                "what",
                "What callers feel right now",
                "Checkout still sees <code>[A, B]</code> when it asks for <code>payments</code>—so some requests hit dead Pod B and fail until the timer expires.",
              ),
          },
          {
            label: "Lifecycle 4: Stale Window (Dead Pod Listed)",
            html: true,
            text:
              rpPill("2 of 3 beats missed", "bad") +
              rpFlow("GET payments", "Returns dead Pod B!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "A shop that closed 5 minutes ago, but nobody flipped the door sign from <b>OPEN</b> to <b>CLOSED</b> yet!",
              ) +
              rpCard(
                "what",
                "What is a stale window?",
                "The gap between the moment Pod B <i>actually</i> died (<code>t = 6 s</code>) and the moment the Registry finally removes it (<code>t = 15 s</code>).",
              ) +
              rpCard(
                "why",
                "Key interview insight",
                "A service registry is <b>never 100% real-time accurate</b>. Callers MUST combine discovery with <b>short timeouts + retry on another healthy pod</b>!",
              ),
          },
          {
            label: "Lifecycle 5: TTL Expires → Dead Pod Removed",
            html: true,
            text:
              rpPill("t = 15 s · Removed", "ok") +
              rpFlow("3 missed beats", "Pod B removed from list", "ok") +
              rpCard(
                "good",
                "Back to 100% healthy",
                "After 15 seconds of silence (3 missed beats), the Registry automatically deletes dead Pod B. Every new lookup returns only healthy <b>Pod A</b>.",
              ) +
              rpCard(
                "tip",
                "Classic trade-off",
                "A super-short TTL (e.g. 2 s) catches crashes faster, but risks falsely kicking out live pods during tiny 1-second memory cleanups or Wi-Fi blips!",
              ),
          },
          {
            label: "Lifecycle 6: Graceful Stop (0 s Stale Window)",
            html: true,
            text:
              rpPill("0 s stale window!", "ok") +
              rpFlow("Deregister first", "Drain active calls → stop", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A cashier flipping their lane sign to <b>CLOSED</b> first, finishing the shoppers already in line, and only then turning off the light!",
              ) +
              rpCard(
                "good",
                "Zero dropped requests",
                "During planned deploys, the pod calls <code>DELETE /deregister</code> FIRST so new traffic stops immediately, finishes current requests, and exits cleanly.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Heartbeat & TTL Lifecycle (Why Stale Windows Exist)",
        subtitle: "Watch the 15-second gap between a silent crash and automatic eviction.",
        chain: ["Register", "Heartbeat 5s", "Pod Crashes", "Stale Window", "TTL Evict (15s)"],
        items: [
          { badge: "Live", label: "Pods register & beat every 5 s", detail: "Each beat resets the 15 s TTL timer.", tone: "ok" },
          { badge: "Crash", label: "Dead pod stops sending beats", detail: "Because a dead process can't deregister itself, it remains listed temporarily.", tone: "bad" },
          { badge: "Evict", label: "3 missed beats → removed at 15 s", detail: "Shorter TTLs catch crashes faster, but risk falsely dropping slow-but-alive pods!", tone: "warn" },
          { badge: "Deploy", label: "Planned stops deregister first", detail: "Graceful shutdown produces zero stale window.", tone: "ok" },
        ],
      },
      text: ["Step through 1→6 to watch the heartbeat timer catch a silent crash."],
      learned: 3,
    }),
    base({
      short: "Probes",
      tag: "TECHNIQUE",
      title: "Liveness (/livez) vs Readiness (/readyz)",
      scene: {
        kind: "discovery-probes",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Health check rules",
        moments: [
          {
            label: "Stuck Deadlock → Restart",
            html: true,
            text:
              rpPill("Liveness fails = RESTART", "bad") +
              rpFlow("/livez 500", "Orchestrator restarts pod", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "<b>Liveness</b> checks if you're unconscious (call an ambulance / restart). <b>Readiness</b> checks if you're busy cooking (don't seat new guests yet).",
              ) +
              rpCard(
                "what",
                "When to fail /livez",
                "Only when the app itself is unrecoverably stuck—like a <b>deadlock</b> (two tasks frozen waiting on each other forever) where waiting will never fix it.",
              ),
          },
          {
            label: "Warming Cache → Hold Traffic",
            html: true,
            text:
              rpPill("Readiness fails = NO TRAFFIC", "warn") +
              rpFlow("/readyz 503", "Keep pod alive, skip routing", "warn") +
              rpCard(
                "tip",
                "Think of it like…",
                "A chef unlocking the kitchen at 5 PM to chop veggies. They're healthy and working—just <b>don't seat guests at their table yet!</b>",
              ) +
              rpCard(
                "good",
                "Never restart a warming pod!",
                "If you tied cache warm-up to <code>/livez</code>, Kubernetes would kill the pod right before it finishes loading RAM—creating an endless crash loop!",
              ) +
              rpCard("why", "Bonus use case", "Readiness also lets a pod politely step out of rotation during graceful shutdown or config reloads."),
          },
          {
            label: "DB Blip → Keep DB Out!",
            html: true,
            text:
              rpPill("Classic trap!", "bad") +
              rpFlow("DB blip + deep /livez", "ALL pods restart together!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Firing <b>all 40 cashiers</b> just because the store's card machine lost Wi-Fi for 8 seconds—it makes the line 10× worse!",
              ) +
              rpCard(
                "bad",
                "Why deep checks cause outages",
                "If every pod's <code>/livez</code> queries Postgres, a tiny DB hiccup crash-restarts your ENTIRE fleet at once—turning an 8 s blip into a 20-minute outage!",
              ) +
              rpCard(
                "good",
                "Best practice",
                "Keep <code>/livez</code> fast &amp; local (just <i>“can my app reply to a ping?”</i>), and add <b>jitter</b> (small random delays) so all 40 pods don't ping at the exact same second.",
              ),
          },
        ],
      },
      flowOverview: {
        buttonLabel: "View full flow",
        title: "Liveness (/livez) vs Readiness (/readyz) Decision Guide",
        subtitle: "One simple question decides everything: should Kubernetes restart this pod, or just stop sending it traffic?",
        chain: ["Kubelet Probes", "Deadlock → Restart", "Warming → Hold Traffic", "DB Blip → Keep Local"],
        items: [
          { badge: "Deadlock", label: "/livez fails (500) → KILL & RESTART Pod B", detail: "Threads are frozen forever; only a fresh container recovers it.", tone: "bad" },
          { badge: "Warm-up", label: "/livez 200, /readyz 503 → HOLD traffic", detail: "Pod is healthy, just loading RAM cache. Never restart a warming pod!", tone: "warn" },
          { badge: "DB Blip", label: "Never run SELECT 1 inside /livez", detail: "An 8 s Postgres failover would restart ALL 40 healthy pods at once!", tone: "ok" },
        ],
      },
      text: ["Click each scenario to see the live diagram of what Kubelet checks and how traffic reacts."],
      learned: 4,
    }),
    base({
      short: "Choose",
      tag: "SOLUTION",
      title: "How should these services find each other?",
      scene: {
        kind: "discovery-choose",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Pick the right setup",
        moments: [
          {
            label: "Case 1: 3 Static Internal Servers",
            html: true,
            text:
              rpPill("Keep it simple!", "ok") +
              rpFlow("Caller", "Plain DNS name → 3 steady VMs", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Saving the phone numbers of <b>3 office desks</b> that never move. You don't need a full call-center directory!",
              ) +
              rpCard("what", "Why DNS wins here", "Zero extra servers to run or monitor when IPs barely ever change.") +
              rpCard("why", "When to upgrade later", "Once you start deploying daily or autoscaling servers up and down, switch to platform discovery."),
          },
          {
            label: "Case 2: Kubernetes With Autoscaling",
            html: true,
            text:
              rpPill("Most common in cloud", "ok") +
              rpFlow("Checkout", "payments:8080 (K8s Service) → Ready pods", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Calling a <b>hotel front desk</b>. You dial one easy number and they connect you to whichever staff member is free!",
              ) +
              rpCard("good", "Big win", "Kubernetes tracks every booting/dying pod automatically — zero discovery code inside your app.") +
              rpCard("why", "Beginner tip", "This is the default choice for almost every modern microservice interview unless there's a multi-cloud reason not to."),
          },
          {
            label: "Case 3: Multi-Region, 20 Teams",
            html: true,
            text:
              rpPill("Zero extra proxy hop", "ok") +
              rpFlow("Caller SDK", "Ask Consul → dial nearest pod directly", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Keeping a live map on your own dashboard so you drive straight to the closest open store—no middle receptionist hop!",
              ) +
              rpCard(
                "what",
                "When to use this",
                "When services run across multiple clouds/regions and you need ultra-low latency with zero extra proxy hop.",
              ) +
              rpCard(
                "bad",
                "Watch out",
                "Every programming language your teams use needs a discovery helper library (SDK) to talk to Consul or Eureka.",
              ),
          },
          {
            label: "Case 4: Registry Goes Down!",
            html: true,
            text:
              rpPill("Stay online!", "warn") +
              rpFlow("Registry down", "Use 40 s cached list + retry", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Even if Google Contacts is down for 2 minutes, you can still dial friends from your <b>Recent Calls</b> list!",
              ) +
              rpCard("good", "Life-saving rule", "Never turn a brief Registry blip into a total app outage. Keep serving from cached healthy IPs until the Registry returns.") +
              rpCard("bad", "When to stop trusting cache", "If the Registry stays dead for hours and many pods moved, stop retrying stale IPs and fail fast cleanly."),
          },
        ],
      },
      text: ["Click each real-world setup to see the winning architecture diagram and why it fits."],
      learned: 5,
    }),
    base({
      short: "Interview answer",
      tag: "RECAP",
      title: "How to explain Service Discovery simply",
      scene: {
        kind: "discovery-interview",
        fill: true,
        expand: true,
        promoteMoment: true,
        sectionLabel: "Fresher cheat sheet",
        moments: [
          {
            label: "Full Flow: How to Explain It Start to End",
            html: true,
            text:
              rpPill("Start simple · 30 seconds", "ok") +
              rpFlow("Checkout", "payments name → Registry → Ready Pods", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your phone's <b>Contacts list</b>. Friends change SIM cards (new IP addresses), so you call the name <i>‘Payments’</i>—never a hardcoded 10-digit number!",
              ) +
              rpCard(
                "what",
                "3-step order to speak",
                "<b>1)</b> In the cloud, pods restart with new IPs.<br/><b>2)</b> Each pod signs into a Registry and taps a heartbeat every 5 s.<br/><b>3)</b> Callers look up the name, skip unready pods, and cache the list as backup.",
              ) +
              rpCard(
                "why",
                "Why interviewers love this",
                "You explained <i>why</i> it exists before throwing out tools like Consul, etcd, or Kubernetes!",
              ),
          },
          {
            label: "Q1: Does Registry Know Right Away When a Pod Crashes?",
            html: true,
            text:
              rpPill("Stale window · 15 s TTL", "warn") +
              rpFlow("Pod B crashes", "Wait 15 s → Retry Pod A ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Your friend's phone battery dies during a call. You don't know immediately—you wait a few seconds before realizing they disappeared!",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“No, not right away! A crashed pod can't say goodbye, so it stays in the phonebook until its 15-second TTL clock runs out. During that small gap, Checkout uses a short timeout and retries healthy Pod A.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never say “the Registry removes it instantly.” A silent crash ALWAYS creates a brief stale window!",
              ),
          },
          {
            label: "Q2: Explain /livez vs /readyz Simply",
            html: true,
            text:
              rpPill("Restart vs Pause Traffic", "warn") +
              rpFlow("/livez fail", "RESTART · /readyz fail → HOLD", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "A restaurant chef! <b>Liveness (/livez)</b> asks <i>‘Did the chef faint?’</i> (call help / restart). <b>Readiness (/readyz)</b> asks <i>‘Is the kitchen warmed up?’</i> (don't seat guests yet, keep them working!).",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Failing <b>/livez</b> restarts a frozen container (like a deadlock — two tasks stuck waiting on each other). Failing <b>/readyz</b> keeps the pod alive and just pauses user traffic while it loads its cache or finishes active orders before deploy.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Tying cache warm-up to <code>/livez</code> traps your pod in an endless crash-restart loop!",
              ),
          },
          {
            label: "Q3: Should /livez Check Postgres?",
            html: true,
            text:
              rpPill("Big interview trap!", "bad") +
              rpFlow("DB blip + deep /livez", "ALL 40 pods crash!", "bad") +
              rpCard(
                "tip",
                "Think of it like…",
                "Imagine firing <b>all 40 cashiers</b> just because the store's card machine lost Wi-Fi for 8 seconds! Nobody is broken—firing everyone makes the line way worse.",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Never! If every pod runs <code>SELECT 1</code> on Postgres inside <code>/livez</code>, one tiny 8-second DB blip fails ALL 40 pods together and restarts your entire fleet at once. Keep <code>/livez</code> fast and local!”</i>",
              ) +
              rpCard(
                "good",
                "Extra credit phrase",
                "Mention adding <b>jitter</b> (small random delay between checks) so 40 pods don't ping at the exact same millisecond.",
              ),
          },
          {
            label: "Q4: What If the Service Registry Goes Down?",
            html: true,
            text:
              rpPill("Backup plan · Zero outage", "ok") +
              rpFlow("Registry DOWN", "40 s local cache → Pod A & B ✓", "ok") +
              rpCard(
                "tip",
                "Think of it like…",
                "Even if Google Contacts stops syncing for 2 minutes, you can still call people from your <b>Recent Calls</b> list! The friends (pods) are still alive.",
              ) +
              rpCard(
                "what",
                "Say this in simple words",
                "<i>“Two safety nets: first, run multiple backup copies of the Registry (they stay in sync so one crash never loses the phonebook). Second, Checkout keeps calling its 40-second saved list of healthy pods until the Registry comes back.”</i>",
              ) +
              rpCard(
                "bad",
                "Common fresher trap",
                "Never fail every customer request just because the phonebook blinked for 2 minutes!",
              ),
          },
        ],
      },
      text: ["Use the 3-step story, copy the 30-second pitch, and practice the 4 everyday follow-up questions."],
      learned: 5,
    }),
  ],
};
