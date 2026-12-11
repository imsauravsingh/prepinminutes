import type { Lesson } from "@/components/lessons/types";
import { introSystemDesignLesson } from "./system-design/intro-system-design";
import { loadBalancersLesson } from "./system-design/load-balancers-traffic";
import { requirementsLesson } from "./system-design/requirements-engineering";
import { estimationLesson } from "./system-design/back-of-envelope-estimation";
import { clientServerLesson } from "./system-design/client-server-request-lifecycle";
import { dnsLesson } from "./system-design/dns-domain-resolution";
import { tcpUdpLesson } from "./system-design/networking-protocols";
import { httpLesson } from "./system-design/http-https-tls";
import { urlShortenerLesson } from "./system-design/url-shortener";
import { syncAsyncLesson } from "./system-design/sync-vs-async-communication";
import { scalingLesson } from "./system-design/horizontal-vs-vertical-scaling";
import { consistentHashingLesson } from "./system-design/consistent-hashing";
import { spofRedundancyLesson } from "./system-design/spof-redundancy";
import { latencyThroughputLesson } from "./system-design/latency-vs-throughput";
import { availabilityLesson } from "./system-design/availability-reliability-durability";
import { statefulStatelessLesson } from "./system-design/stateful-vs-stateless";
import { sqlNosqlLesson } from "./system-design/sql-vs-nosql-modeling";
import { cachingFundamentalsLesson } from "./system-design/caching-fundamentals";
import { cdnEdgeCachingLesson } from "./system-design/cdn-edge-caching";
import { tradeoffsTechnologySelectionLesson } from "./system-design/tradeoffs-technology-selection";
import { apiCommunicationLesson } from "./system-design/api-communication-fundamentals";

/** Lessons keyed by curriculum topic slug. */
const LESSONS: Record<string, Lesson> = {
  [introSystemDesignLesson.slug]: introSystemDesignLesson,
  [loadBalancersLesson.slug]: loadBalancersLesson,
  [requirementsLesson.slug]: requirementsLesson,
  [estimationLesson.slug]: estimationLesson,
  [clientServerLesson.slug]: clientServerLesson,
  [dnsLesson.slug]: dnsLesson,
  [tcpUdpLesson.slug]: tcpUdpLesson,
  [httpLesson.slug]: httpLesson,
  [urlShortenerLesson.slug]: urlShortenerLesson,
  [syncAsyncLesson.slug]: syncAsyncLesson,
  [scalingLesson.slug]: scalingLesson,
  [consistentHashingLesson.slug]: consistentHashingLesson,
  [spofRedundancyLesson.slug]: spofRedundancyLesson,
  [latencyThroughputLesson.slug]: latencyThroughputLesson,
  [availabilityLesson.slug]: availabilityLesson,
  [statefulStatelessLesson.slug]: statefulStatelessLesson,
  [sqlNosqlLesson.slug]: sqlNosqlLesson,
  [cachingFundamentalsLesson.slug]: cachingFundamentalsLesson,
  [cdnEdgeCachingLesson.slug]: cdnEdgeCachingLesson,
  [tradeoffsTechnologySelectionLesson.slug]: tradeoffsTechnologySelectionLesson,
  [apiCommunicationLesson.slug]: apiCommunicationLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
