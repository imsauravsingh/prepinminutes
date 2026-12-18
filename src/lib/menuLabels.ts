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
};

export function withMenuLabels(h: CurriculumHierarchyResponse): CurriculumHierarchyResponse {
  return {
    ...h,
    categories: h.categories.map((c) => ({
      ...c,
      topics: c.topics.map((t) => (MENU_LABELS[t.slug] ? { ...t, title: MENU_LABELS[t.slug] } : t)),
    })),
  };
}
