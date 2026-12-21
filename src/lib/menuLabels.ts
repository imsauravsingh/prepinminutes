import type { CurriculumHierarchyResponse } from "@/types/curriculum";

/**
 * One-line menu names for topics, by slug. Only the label changes: links and slugs stay as they are.
 * Used by the left menu and the learning path page.
 */
const MENU_LABELS: Record<string, string> = {
  "requirements-engineering": "Functional vs Non-Functional",
  "back-of-envelope-estimation": "Capacity Estimation",
  "client-server-request-lifecycle": "Client–Server Basics",
  "dns-domain-resolution": "DNS",
  "availability-reliability-durability": "Availability & Reliability",
  "sync-vs-async-communication": "Sync vs Async",
  "spof-redundancy": "Single Point of Failure",
  "stateful-vs-stateless": "Stateful vs Stateless",
  "load-balancers-traffic": "Load Balancers",
  "sql-vs-nosql-modeling": "SQL vs NoSQL",
  "caching-fundamentals": "Caching Basics",
  "cdn-edge-caching": "CDN & Edge Caching",
  "tradeoffs-technology-selection": "Design Trade-offs",
  "api-communication-fundamentals": "API Protocols",
  "data-serialization-schema": "Serialization & Schemas",
  "api-gateway-reverse-proxy": "Proxies & API Gateway",
  "monolith-to-microservices": "Monolith vs Microservices",
  "event-driven-pub-sub": "Event-Driven & Pub/Sub",
  "service-discovery-health": "Service Discovery",
  "message-queues-async-processing": "Message Queues",
  "acid-transactions-consistency": "ACID & Transactions",
  "database-indexing-optimization": "Database Indexing",
  "block-file-object-storage": "Block, File & Object Storage",
  "distributed-caching-redis": "Distributed Caching (Redis)",
  "rate-limiting-admission-control": "Rate Limiting",
  "circuit-breaker-bulkhead": "Circuit Breakers & Retries",
  "authn-authz-identity": "Authentication & Authorization",
  "latency-throughput-slos": "SLA, SLO & SLI",
  "fault-tolerance-failover": "Fault Tolerance & Failover",
  "backpressure-load-shedding": "Backpressure & Load Shedding",
  "observability-logs-metrics-tracing": "Observability",
  "auto-scaling-elasticity": "Auto Scaling",
  "cap-pacelc-theorems": "CAP & PACELC",
  "db-replication-sharding": "Replication & Sharding",
  "consistency-models": "Consistency Models",
  "distributed-newsql-databases": "Distributed SQL",
  "storage-engines-lsm-trees": "B-Trees vs LSM-Trees",
  "consistent-hashing": "Consistent Hashing",
  "quorum-reads-writes": "Quorum Reads & Writes",
  "distributed-id-generation": "Distributed ID Generation",
  "probabilistic-data-structures": "Bloom Filters & HyperLogLog",
  "kafka-event-streaming": "Kafka & Event Streaming",
  "transactional-outbox-cdc": "Delivery Guarantees",
  "saga-pattern-cqrs": "Sagas & CQRS",
  "distributed-clocks-ordering": "Time & Ordering",
  "distributed-locks-fencing": "Distributed Locks",
  "leader-election-raft": "Leader Election & Raft",
  "gossip-protocols-membership": "Gossip & Membership",
  "byzantine-fault-tolerance": "Byzantine Fault Tolerance",
  "os-concurrency-primitives": "Threads & Concurrency",
  "encryption-data-security": "Encryption & Key Management",
  "threat-modeling-defense": "Threat Modeling",
  "multi-region-architecture": "Multi-Region Design",
  "disaster-recovery-rpo-rto": "Disaster Recovery",
  "design-interview-approach": "Interview Approach",
  "url-shortener": "URL Shortener",
  "pastebin-service": "Pastebin",
  "search-autocomplete-typeahead": "Search Autocomplete",
  "gaming-leaderboard": "Gaming Leaderboard",
  "notification-platform": "Notification System",
  "file-upload-storage": "File Upload Service",
  "realtime-chat-messaging": "Chat (WhatsApp / Slack)",
  "social-news-feed": "News Feed (Twitter/X)",
  "ecommerce-platform": "E-Commerce (Amazon)",
  "ticket-booking-platform": "Ticket Booking",
  "video-streaming-platform": "Video Streaming (YouTube)",
  "search-engine-crawler": "Search Engine & Crawler",
  "cloud-file-sync": "Cloud Storage (Drive)",
  "metrics-observability-platform": "Metrics & Monitoring",
  "email-campaign-system": "Email Campaign Engine",
  "ride-sharing-dispatch": "Ride-Sharing (Uber)",
  "payment-gateway-ledger": "Payment Gateway",
  "distributed-key-value-store": "Key-Value Store (Dynamo)",
  "fraud-risk-detection": "Fraud Detection",
  "video-conferencing-streaming": "Video Conferencing (Zoom)",
  "massive-live-event-chat": "Live Event Chat (1M+)",
  "collaborative-document-editor": "Collaborative Editor (Docs)",
  "distributed-workflow-scheduler": "Job Scheduler & Workflows",
  "ota-firmware-update-platform": "OTA Firmware Updates",
  "design-distributed-rate-limiter": "Distributed Rate Limiter",
  "design-distributed-cache": "Distributed Cache",
  "design-distributed-message-queue": "Distributed Message Queue",
  "design-webhook-delivery": "Webhook Delivery",
};

export function withMenuLabels(h: CurriculumHierarchyResponse): CurriculumHierarchyResponse {
  const categories = h.categories
    .map((c) => ({
      ...c,
      topics: c.topics
        .filter((t) => !MENU_HIDDEN.has(t.slug))
        .map((t) => (MENU_LABELS[t.slug] ? { ...t, title: MENU_LABELS[t.slug] } : t)),
    }))
    .filter((c) => c.topics.length > 0);
  return {
    ...h,
    categories,
    sections: h.sections?.filter((s) => categories.some((c) => c.section?.slug === s.slug)),
  };
}

/**
 * Topics hidden from the menu and learning path for now (their lesson files remain intact).
 */
export const MENU_HIDDEN: ReadonlySet<string> = new Set([
  "tradeoffs-technology-selection",
  "api-communication-fundamentals",
  "data-serialization-schema",
]);

/**
 * Topics the left menu shows as "Soon" even though a lesson exists (Intermediate, until each one is reviewed).
 * Delete a slug from this list to open that topic in the menu. The dashboard list is not affected.
 */
export const MENU_SOON: ReadonlySet<string> = new Set([
  "monolith-to-microservices",
  "event-driven-pub-sub",
  "service-discovery-health",
  "message-queues-async-processing",
  "acid-transactions-consistency",
  "database-indexing-optimization",
  "block-file-object-storage",
  "distributed-caching-redis",
  "rate-limiting-admission-control",
  "circuit-breaker-bulkhead",
  "authn-authz-identity",
  "latency-throughput-slos",
  "fault-tolerance-failover",
  "backpressure-load-shedding",
  "observability-logs-metrics-tracing",
  "auto-scaling-elasticity",
]);
