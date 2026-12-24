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
import { apiCommunicationLesson } from "./system-design/api-communication-fundamentals";
import { apiGatewayLesson } from "./system-design/api-gateway-reverse-proxy";
import { monolithToMicroservicesLesson } from "./system-design/monolith-to-microservices";
import { dataSerializationLesson } from "./system-design/data-serialization-schema";
import { eventDrivenLesson } from "./system-design/event-driven-pub-sub";
import { messageQueuesLesson } from "./system-design/message-queues-async-processing";
import { acidLesson } from "./system-design/acid-transactions-consistency";
import { databaseIndexingLesson } from "./system-design/database-indexing-optimization";
import { backpressureLoadSheddingLesson } from "./system-design/backpressure-load-shedding";
import { serviceDiscoveryLesson } from "./system-design/service-discovery-health";
import { autoScalingLesson } from "./system-design/auto-scaling-elasticity";
import { observabilityLesson } from "./system-design/observability-logs-metrics-tracing";
import { faultToleranceLesson } from "./system-design/fault-tolerance-failover";
import { latencyThroughputSlosLesson } from "./system-design/latency-throughput-slos";
import { distributedCachingLesson } from "./system-design/distributed-caching-redis";
import { circuitBreakerLesson } from "./system-design/circuit-breaker-bulkhead";
import { rateLimitingLesson } from "./system-design/rate-limiting-admission-control";
import { blockFileObjectLesson } from "./system-design/block-file-object-storage";
import { authnAuthzIdentityLesson } from "./system-design/authn-authz-identity";
import { tradeoffsTechnologySelectionLesson } from "./system-design/tradeoffs-technology-selection";
import { capPacelcLesson } from "./system-design/cap-pacelc-theorems";
import { replShardLesson } from "./system-design/db-replication-sharding";
import { consistencyModelsLesson } from "./system-design/consistency-models";
import { distributedSqlLesson } from "./system-design/distributed-newsql-databases";
import { lsmTreesLesson } from "./system-design/storage-engines-lsm-trees";
import { quorumReadsWritesLesson } from "./system-design/quorum-reads-writes";
import { distributedIdLesson } from "./system-design/distributed-id-generation";
import { probabilisticLesson } from "./system-design/probabilistic-data-structures";
import { kafkaStreamingLesson } from "./system-design/kafka-event-streaming";
import { deliveryGuaranteesLesson } from "./system-design/transactional-outbox-cdc";
import { sagaCqrsLesson } from "./system-design/saga-pattern-cqrs";
import { clocksOrderingLesson } from "./system-design/distributed-clocks-ordering";
import { distributedLocksLesson } from "./system-design/distributed-locks-fencing";
import { leaderElectionRaftLesson } from "./system-design/leader-election-raft";
import { gossipMembershipLesson } from "./system-design/gossip-protocols-membership";
import { bftLesson } from "./system-design/byzantine-fault-tolerance";
import { concurrencyLesson } from "./system-design/os-concurrency-primitives";
import { encryptionLesson } from "./system-design/encryption-data-security";
import { threatModelingLesson } from "./system-design/threat-modeling-defense";
import { multiRegionLesson } from "./system-design/multi-region-architecture";
import { disasterRecoveryLesson } from "./system-design/disaster-recovery-rpo-rto";
import { interviewApproachLesson } from "./system-design/design-interview-approach";
import { searchAutocompleteLesson } from "./system-design/search-autocomplete-typeahead";
import { gamingLeaderboardLesson } from "./system-design/gaming-leaderboard";
import { notificationPlatformLesson } from "./system-design/notification-platform";
import { fileUploadStorageLesson } from "./system-design/file-upload-storage";
import { realtimeChatMessagingLesson } from "./system-design/realtime-chat-messaging";
import { socialNewsFeedLesson } from "./system-design/social-news-feed";
import { ecommercePlatformLesson } from "./system-design/ecommerce-platform";
import { ticketBookingPlatformLesson } from "./system-design/ticket-booking-platform";
import { videoStreamingPlatformLesson } from "./system-design/video-streaming-platform";
import { searchEngineCrawlerLesson } from "./system-design/search-engine-crawler";
import { cloudFileSyncLesson } from "./system-design/cloud-file-sync";
import { metricsObservabilityPlatformLesson } from "./system-design/metrics-observability-platform";
import { rideSharingDispatchLesson } from "./system-design/ride-sharing-dispatch";
import { paymentGatewayLedgerLesson } from "./system-design/payment-gateway-ledger";
import { distributedKeyValueStoreLesson } from "./system-design/distributed-key-value-store";
import { fraudRiskDetectionLesson } from "./system-design/fraud-risk-detection";
import { videoConferencingStreamingLesson } from "./system-design/video-conferencing-streaming";
import { collaborativeDocumentEditorLesson } from "./system-design/collaborative-document-editor";
import { distributedWorkflowSchedulerLesson } from "./system-design/distributed-workflow-scheduler";
import { distributedRateLimiterLesson } from "./system-design/design-distributed-rate-limiter";
import { distributedCacheLesson } from "./system-design/design-distributed-cache";
import { distributedMessageQueueLesson } from "./system-design/design-distributed-message-queue";
import { webhookDeliveryLesson } from "./system-design/design-webhook-delivery";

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
  [apiGatewayLesson.slug]: apiGatewayLesson,
  [eventDrivenLesson.slug]: eventDrivenLesson,
  [messageQueuesLesson.slug]: messageQueuesLesson,
  [acidLesson.slug]: acidLesson,
  [databaseIndexingLesson.slug]: databaseIndexingLesson,
  [serviceDiscoveryLesson.slug]: serviceDiscoveryLesson,
  [autoScalingLesson.slug]: autoScalingLesson,
  [observabilityLesson.slug]: observabilityLesson,
  [backpressureLoadSheddingLesson.slug]: backpressureLoadSheddingLesson,
  [faultToleranceLesson.slug]: faultToleranceLesson,
  [latencyThroughputSlosLesson.slug]: latencyThroughputSlosLesson,
  [distributedCachingLesson.slug]: distributedCachingLesson,
  [circuitBreakerLesson.slug]: circuitBreakerLesson,
  [rateLimitingLesson.slug]: rateLimitingLesson,
  [monolithToMicroservicesLesson.slug]: monolithToMicroservicesLesson,
  [dataSerializationLesson.slug]: dataSerializationLesson,
  [blockFileObjectLesson.slug]: blockFileObjectLesson,
  [authnAuthzIdentityLesson.slug]: authnAuthzIdentityLesson,
  [capPacelcLesson.slug]: capPacelcLesson,
  [replShardLesson.slug]: replShardLesson,
  [consistencyModelsLesson.slug]: consistencyModelsLesson,
  [distributedSqlLesson.slug]: distributedSqlLesson,
  [lsmTreesLesson.slug]: lsmTreesLesson,
  [quorumReadsWritesLesson.slug]: quorumReadsWritesLesson,
  [distributedIdLesson.slug]: distributedIdLesson,
  [probabilisticLesson.slug]: probabilisticLesson,
  [kafkaStreamingLesson.slug]: kafkaStreamingLesson,
  [deliveryGuaranteesLesson.slug]: deliveryGuaranteesLesson,
  [sagaCqrsLesson.slug]: sagaCqrsLesson,
  [clocksOrderingLesson.slug]: clocksOrderingLesson,
  [distributedLocksLesson.slug]: distributedLocksLesson,
  [leaderElectionRaftLesson.slug]: leaderElectionRaftLesson,
  [gossipMembershipLesson.slug]: gossipMembershipLesson,
  [bftLesson.slug]: bftLesson,
  [concurrencyLesson.slug]: concurrencyLesson,
  [encryptionLesson.slug]: encryptionLesson,
  [threatModelingLesson.slug]: threatModelingLesson,
  [multiRegionLesson.slug]: multiRegionLesson,
  [disasterRecoveryLesson.slug]: disasterRecoveryLesson,
  [interviewApproachLesson.slug]: interviewApproachLesson,
  [searchAutocompleteLesson.slug]: searchAutocompleteLesson,
  [gamingLeaderboardLesson.slug]: gamingLeaderboardLesson,
  [notificationPlatformLesson.slug]: notificationPlatformLesson,
  [fileUploadStorageLesson.slug]: fileUploadStorageLesson,
  [realtimeChatMessagingLesson.slug]: realtimeChatMessagingLesson,
  [socialNewsFeedLesson.slug]: socialNewsFeedLesson,
  [ecommercePlatformLesson.slug]: ecommercePlatformLesson,
  [ticketBookingPlatformLesson.slug]: ticketBookingPlatformLesson,
  [videoStreamingPlatformLesson.slug]: videoStreamingPlatformLesson,
  [searchEngineCrawlerLesson.slug]: searchEngineCrawlerLesson,
  [cloudFileSyncLesson.slug]: cloudFileSyncLesson,
  [metricsObservabilityPlatformLesson.slug]: metricsObservabilityPlatformLesson,
  [rideSharingDispatchLesson.slug]: rideSharingDispatchLesson,
  [paymentGatewayLedgerLesson.slug]: paymentGatewayLedgerLesson,
  [distributedKeyValueStoreLesson.slug]: distributedKeyValueStoreLesson,
  [fraudRiskDetectionLesson.slug]: fraudRiskDetectionLesson,
  [videoConferencingStreamingLesson.slug]: videoConferencingStreamingLesson,
  [collaborativeDocumentEditorLesson.slug]: collaborativeDocumentEditorLesson,
  [distributedWorkflowSchedulerLesson.slug]: distributedWorkflowSchedulerLesson,
  [distributedRateLimiterLesson.slug]: distributedRateLimiterLesson,
  [distributedCacheLesson.slug]: distributedCacheLesson,
  [distributedMessageQueueLesson.slug]: distributedMessageQueueLesson,
  [webhookDeliveryLesson.slug]: webhookDeliveryLesson,
};

export function getLesson(topicSlug: string | null | undefined): Lesson | null {
  return (topicSlug && LESSONS[topicSlug]) || null;
}
