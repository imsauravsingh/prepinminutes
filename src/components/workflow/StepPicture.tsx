"use client";

/*
 * StepPicture: a picture inside a lesson step, moved by the lesson's own Back and Next (one moment at a time). One picture so far:
 * "drain" shows a websocket node being emptied before a deploy. Plain SVG, same look as StateWait. The words of each moment are in the lesson, not here.
 */
import type { CSSProperties } from "react";
import a from "./ScaleArt.module.css";
import s from "./StateArt.module.css";
import frame from "./LiveScene.module.css";
import shared from "./PromiseWait.module.css";
import styles from "./ScaleWait.module.css";
import { KeyScene, TtlScene } from "./CdnExplain";
import { GatewayBoundaryScene, GatewayPipelineScene, GatewayRolesScene } from "./GatewayScene";
import { MonolithShapesScene, MonolithStranglerScene } from "./MonolithScene";
import { PubSubChooseScene, PubSubFanoutScene, PubSubRisksScene, PubSubShapesScene } from "./PubSubScene";
import {
  DiscoveryChooseScene,
  DiscoveryInterviewScene,
  DiscoveryJourneyScene,
  DiscoveryLifecycleScene,
  DiscoveryProbesScene,
  DiscoveryStylesScene,
} from "./DiscoveryScene";
import { QueueChooseScene, QueueDlqScene, QueueShapesScene, QueueVisibilityScene } from "./QueueScene";
import { AcidAnomaliesScene, AcidChooseScene, AcidInterviewScene, AcidMvccScene, AcidPillarsScene, AcidTransferScene } from "./AcidScene";
import {
  IndexingBtreeScene,
  IndexingCausesScene,
  IndexingInterviewScene,
  IndexingNplus1Scene,
  IndexingPagingScene,
  IndexingPoolScene,
} from "./IndexingScene";
import {
  CachingChooseScene,
  CachingClusterScene,
  CachingEvictionScene,
  CachingInterviewScene,
  CachingPatternsScene,
  CachingPillarsScene,
} from "./CachingScene";
import {
  RateLimitAdmissionScene,
  RateLimitAlgosScene,
  RateLimitChooseScene,
  RateLimitDistributedScene,
  RateLimitInterviewScene,
  RateLimitPillarsScene,
} from "./RateLimitScene";
import {
  ResilienceBreakerScene,
  ResilienceBulkheadScene,
  ResilienceChooseScene,
  ResilienceInterviewScene,
  ResiliencePillarsScene,
  ResilienceRetriesScene,
} from "./ResilienceScene";
import {
  AuthChooseScene,
  AuthInterviewScene,
  AuthOauthScene,
  AuthPillarsScene,
  AuthRbacScene,
  AuthSessionsScene,
} from "./AuthScene";
import {
  SloBudgetScene,
  SloChooseScene,
  SloInterviewScene,
  SloMetricsScene,
  SloPillarsScene,
  SloTailScene,
} from "./SloScene";
import {
  FailoverCapacityScene,
  FailoverChooseScene,
  FailoverInterviewScene,
  FailoverPillarsScene,
  FailoverSplitBrainScene,
  FailoverStandbyScene,
} from "./FailoverScene";
import {
  BackpressureChooseScene,
  BackpressureInterviewScene,
  BackpressurePillarsScene,
  BackpressureQueuesScene,
  BackpressureShedScene,
  BackpressureSignalScene,
} from "./BackpressureScene";
import {
  ObsChooseScene,
  ObsInterviewScene,
  ObsLogsScene,
  ObsMetricsScene,
  ObsPillarsScene,
  ObsTracingScene,
} from "./ObservabilityScene";
import {
  AutoScaleChooseScene,
  AutoScaleFormulaScene,
  AutoScaleInterviewScene,
  AutoScaleLagScene,
  AutoScaleLimitsScene,
  AutoScalePillarsScene,
} from "./AutoScaleScene";
import {
  CapChooseScene,
  CapInterviewScene,
  CapNuanceScene,
  CapPacelcScene,
  CapPillarsScene,
  CapTheoremScene,
} from "./CapScene";
import {
  ReplShardChooseScene,
  ReplShardInterviewScene,
  ReplShardPillarsScene,
  ReplShardReplicationScene,
  ReplShardShardingScene,
  ReplShardTogetherScene,
} from "./ReplShardScene";
import {
  ConsistencyChooseScene,
  ConsistencyInterviewScene,
  ConsistencyPillarsScene,
  ConsistencySessionScene,
  ConsistencySpectrumScene,
  ConsistencySystemsScene,
} from "./ConsistencyScene";
import {
  NewSqlArchitectureScene,
  NewSqlChooseScene,
  NewSqlClocksScene,
  NewSqlDbsScene,
  NewSqlInterviewScene,
  NewSqlPillarsScene,
} from "./NewSqlScene";
import {
  LsmBtreeScene,
  LsmChooseScene,
  LsmEngineScene,
  LsmInterviewScene,
  LsmPillarsScene,
  LsmTradeoffsScene,
} from "./LsmScene";
import {
  ConsistentHashingPillarsScene,
  ConsistentHashingTuningScene,
} from "./ConsistentHashingScene";
import {
  QuorumChooseScene,
  QuorumConfigsScene,
  QuorumInterviewScene,
  QuorumPillarsScene,
  QuorumRepairScene,
  QuorumVotingScene,
} from "./QuorumScene";
import {
  IdGenApproachesScene,
  IdGenChooseScene,
  IdGenHazardsScene,
  IdGenInterviewScene,
  IdGenPillarsScene,
  IdGenSnowflakeScene,
} from "./IdGenScene";
import {
  ProbBloomScene,
  ProbChooseScene,
  ProbHllScene,
  ProbInterviewScene,
  ProbPillarsScene,
  ProbSystemsScene,
} from "./ProbScene";
import {
  KafkaChooseScene,
  KafkaConsumersScene,
  KafkaDurabilityScene,
  KafkaInterviewScene,
  KafkaLogScene,
  KafkaPillarsScene,
} from "./KafkaScene";
import {
  DeliveryCdcScene,
  DeliveryChooseScene,
  DeliveryDualWriteScene,
  DeliveryInterviewScene,
  DeliveryPatternsScene,
  DeliveryPillarsScene,
} from "./DeliveryScene";
import {
  SagaChooseScene,
  SagaCompareScene,
  SagaCqrsScene,
  SagaFlowsScene,
  SagaInterviewScene,
  SagaPillarsScene,
} from "./SagaCqrsScene";
import {
  ClocksChooseScene,
  ClocksInterviewScene,
  ClocksLamportScene,
  ClocksPillarsScene,
  ClocksSystemsScene,
  ClocksVectorScene,
} from "./ClocksScene";
import {
  LocksChooseScene,
  LocksFencingScene,
  LocksInterviewScene,
  LocksLeasesScene,
  LocksPillarsScene,
  LocksSystemsScene,
} from "./LocksScene";
import {
  RaftChooseScene,
  RaftElectionScene,
  RaftInterviewScene,
  RaftPillarsScene,
  RaftReplicationScene,
  RaftSystemsScene,
} from "./RaftScene";
import {
  GossipChooseScene,
  GossipEpidemicScene,
  GossipInterviewScene,
  GossipPillarsScene,
  GossipSwimScene,
  GossipSystemsScene,
} from "./GossipScene";
import {
  BftChooseScene,
  BftGeneralsScene,
  BftInterviewScene,
  BftPbftScene,
  BftPillarsScene,
  BftSystemsScene,
} from "./BftScene";
import {
  ConcBugsScene,
  ConcChooseScene,
  ConcInterviewScene,
  ConcModelsScene,
  ConcPillarsScene,
  ConcPrimitivesScene,
} from "./ConcurrencyScene";
import {
  CryptoChooseScene,
  CryptoEnvelopeScene,
  CryptoInterviewScene,
  CryptoPillarsScene,
  CryptoRotationScene,
  CryptoSystemsScene,
} from "./CryptoScene";
import {
  ThreatChooseScene,
  ThreatInterviewScene,
  ThreatLayersScene,
  ThreatPillarsScene,
  ThreatStrideScene,
  ThreatSystemsScene,
} from "./ThreatScene";
import {
  MrActiveScene,
  MrChooseScene,
  MrDataScene,
  MrInterviewScene,
  MrPatternsScene,
  MrPillarsScene,
} from "./MultiRegionScene";
import {
  DrChooseScene,
  DrDrillsScene,
  DrInterviewScene,
  DrMetricsScene,
  DrPillarsScene,
  DrTiersScene,
} from "./DrScene";
import {
  ApproachChooseScene,
  ApproachInterviewScene,
  ApproachMinutesScene,
  ApproachPillarsScene,
  ApproachSignalsScene,
  ApproachSizingScene,
} from "./ApproachScene";
import {
  UrlArchScene,
  UrlChooseScene,
  UrlDecisionsScene,
  UrlInterviewScene,
  UrlIntroScene,
  UrlPillarsScene,
  UrlSizingScene,
} from "./UrlShortenerScene";
import {
  AutocompleteArchScene,
  AutocompleteChooseScene,
  AutocompleteInterviewScene,
  AutocompleteIntroScene,
  AutocompletePillarsScene,
  AutocompleteSizingScene,
  AutocompleteTradeoffsScene,
} from "./AutocompleteScene";
import {
  LeaderboardArchScene,
  LeaderboardChooseScene,
  LeaderboardInterviewScene,
  LeaderboardIntroScene,
  LeaderboardPillarsScene,
  LeaderboardSizingScene,
  LeaderboardTradeoffsScene,
} from "./LeaderboardScene";
import {
  NotificationArchScene,
  NotificationChooseScene,
  NotificationInterviewScene,
  NotificationIntroScene,
  NotificationPillarsScene,
  NotificationSizingScene,
  NotificationTradeoffsScene,
} from "./NotificationScene";
import {
  UploadArchScene,
  UploadChooseScene,
  UploadInterviewScene,
  UploadIntroScene,
  UploadPillarsScene,
  UploadSizingScene,
  UploadTradeoffsScene,
} from "./UploadScene";
import {
  ChatArchScene,
  ChatChooseScene,
  ChatInterviewScene,
  ChatIntroScene,
  ChatPillarsScene,
  ChatSizingScene,
  ChatTradeoffsScene,
} from "./ChatScene";
import {
  FeedArchScene,
  FeedChooseScene,
  FeedInterviewScene,
  FeedIntroScene,
  FeedPillarsScene,
  FeedSizingScene,
  FeedTradeoffsScene,
} from "./FeedScene";
import {
  ShopArchScene,
  ShopChooseScene,
  ShopInterviewScene,
  ShopIntroScene,
  ShopPillarsScene,
  ShopSizingScene,
  ShopTradeoffsScene,
} from "./ShopScene";
import {
  TicketArchScene,
  TicketChooseScene,
  TicketInterviewScene,
  TicketIntroScene,
  TicketPillarsScene,
  TicketSizingScene,
  TicketTradeoffsScene,
} from "./TicketScene";
import {
  VideoArchScene,
  VideoChooseScene,
  VideoInterviewScene,
  VideoIntroScene,
  VideoPillarsScene,
  VideoSizingScene,
  VideoTradeoffsScene,
} from "./VideoScene";
import {
  SearchEngineArchScene,
  SearchEngineChooseScene,
  SearchEngineInterviewScene,
  SearchEngineIntroScene,
  SearchEnginePillarsScene,
  SearchEngineSizingScene,
  SearchEngineTradeoffsScene,
} from "./SearchEngineScene";
import {
  DriveSyncArchScene,
  DriveSyncChooseScene,
  DriveSyncInterviewScene,
  DriveSyncIntroScene,
  DriveSyncPillarsScene,
  DriveSyncSizingScene,
  DriveSyncTradeoffsScene,
} from "./DriveSyncScene";
import {
  MetricsArchScene,
  MetricsChooseScene,
  MetricsInterviewScene,
  MetricsIntroScene,
  MetricsPillarsScene,
  MetricsSizingScene,
  MetricsTradeoffsScene,
} from "./MetricsScene";
import {
  RideArchScene,
  RideChooseScene,
  RideInterviewScene,
  RideIntroScene,
  RidePillarsScene,
  RideSizingScene,
  RideTradeoffsScene,
} from "./RideScene";
import {
  PaymentArchScene,
  PaymentChooseScene,
  PaymentInterviewScene,
  PaymentIntroScene,
  PaymentPillarsScene,
  PaymentSizingScene,
  PaymentTradeoffsScene,
} from "./PaymentScene";
import {
  DynamoArchScene,
  DynamoChooseScene,
  DynamoInterviewScene,
  DynamoIntroScene,
  DynamoPillarsScene,
  DynamoSizingScene,
  DynamoTradeoffsScene,
} from "./DynamoScene";
import {
  FraudArchScene,
  FraudChooseScene,
  FraudInterviewScene,
  FraudIntroScene,
  FraudPillarsScene,
  FraudSizingScene,
  FraudTradeoffsScene,
} from "./FraudScene";
import {
  ConfArchScene,
  ConfChooseScene,
  ConfInterviewScene,
  ConfIntroScene,
  ConfPillarsScene,
  ConfSizingScene,
  ConfTradeoffsScene,
} from "./ConfScene";
import {
  CollabArchScene,
  CollabChooseScene,
  CollabInterviewScene,
  CollabIntroScene,
  CollabPillarsScene,
  CollabSizingScene,
  CollabTradeoffsScene,
} from "./CollabScene";
import {
  SchedulerArchScene,
  SchedulerChooseScene,
  SchedulerInterviewScene,
  SchedulerIntroScene,
  SchedulerPillarsScene,
  SchedulerSizingScene,
  SchedulerTradeoffsScene,
} from "./SchedulerScene";
import {
  DistRateArchScene,
  DistRateChooseScene,
  DistRateInterviewScene,
  DistRateIntroScene,
  DistRatePillarsScene,
  DistRateSizingScene,
  DistRateTradeoffsScene,
} from "./DistRateScene";
import {
  DistCacheArchScene,
  DistCacheChooseScene,
  DistCacheInterviewScene,
  DistCacheIntroScene,
  DistCachePillarsScene,
  DistCacheSizingScene,
  DistCacheTradeoffsScene,
} from "./DistCacheScene";
import {
  DistQueueArchScene,
  DistQueueChooseScene,
  DistQueueInterviewScene,
  DistQueueIntroScene,
  DistQueuePillarsScene,
  DistQueueSizingScene,
  DistQueueTradeoffsScene,
} from "./DistQueueScene";
import {
  WebhookArchScene,
  WebhookChooseScene,
  WebhookInterviewScene,
  WebhookIntroScene,
  WebhookPillarsScene,
  WebhookSizingScene,
  WebhookTradeoffsScene,
} from "./WebhookScene";
import {
  StorageBlockScene,
  StorageChooseScene,
  StorageFileScene,
  StorageInterviewScene,
  StorageObjectScene,
  StorageTypesScene,
} from "./StorageScene";
import {
  IntroSdBlueprintScene,
  IntroSdChooseScene,
  IntroSdFlowScene,
  IntroSdGrowthScene,
  IntroSdInterviewScene,
  IntroSdPillarsScene,
} from "./IntroSdScene";
import {
  IntroComicWhatScene,
  IntroRoadmapScene,
} from "./IntroSdComicScene";
import {
  AiIntroComicWhatScene,
  AiIntroRoadmapScene,
} from "./AiIntroComicScene";
import {
  CsChooseScene,
  CsInterviewScene,
  CsLatencyScene,
  CsLifecycleScene,
  CsPillarsScene,
  CsThinThickScene,
} from "./ClientServerScene";
import {
  ScaleChooseScene,
  ScaleInterviewScene,
  ScaleOutScene,
  ScalePillarsScene,
  ScalePlanScene,
  ScaleUpScene,
} from "./ScalingScene";
import {
  LbAlgosScene,
  LbChooseScene,
  LbHealthScene,
  LbInterviewScene,
  LbPillarsScene,
  LbStatelessScene,
} from "./LoadBalancerScene";
import {
  DnsChooseScene,
  DnsInterviewScene,
  DnsLookupScene,
  DnsPillarsScene,
  DnsRecordsScene,
  DnsTtlScene,
} from "./DnsScene";
import { InterviewAnswerScene, type InterviewAnswerSpec } from "./InterviewAnswerScene";
import { PimDecide } from "../decide/PimDecide";
import type { DecideCase } from "../decide/decideRules";
import type { Header, TtlStage } from "./cdnExplainRules";
import type { DatabaseLesson } from "@/components/database/types";

export type StepScene =
  | { kind: "drain"; moments: { label: string; text: string }[] }
  /** The cache key warehouse: each moment shows n boxes, with the ?utm tag in the key or not. */
  | { kind: "cdn-key"; fill?: boolean; moments: { label: string; text: string; n: number; utm: boolean }[] }
  /** PIM Decide: incidents as Problem, Why, Fix stories (src/components/decide). */
  | { kind: "decide"; fill?: boolean; moments: { label: string; text: string }[]; cases: DecideCase[] }
  /** The Cache-Control journey: each moment shows one stage under one header. */
  | { kind: "cdn-ttl"; fill?: boolean; moments: { label: string; text: string; stage: TtlStage; header: Header }[] }
  /** API Gateway interactive scenes (pipeline, roles, thin-vs-god boundary). */
  | {
      kind: "gateway-pipeline";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gateway-roles";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gateway-boundary";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Reusable interview-answer cheatsheet (whiteboard sketch, 30s pitch, follow-ups, do/don't). */
  | { kind: "interview-answer"; fill?: boolean; expand?: boolean; moments: { label: string; text: string }[]; answer: InterviewAnswerSpec }
  /** Monolith vs Microservices interactive scenes (3 shapes + 6-stage Strangler Fig migration). */
  | {
      kind: "monolith-shapes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "monolith-strangler";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Event-Driven & Pub/Sub interactive scenes (shapes, fan-out lanes, risks & fixes). */
  | {
      kind: "pubsub-shapes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "pubsub-fanout";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "pubsub-risks";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "pubsub-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Service Discovery & Health Checking interactive scenes. */
  | {
      kind: "discovery-styles";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "discovery-journey";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "discovery-lifecycle";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "discovery-probes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "discovery-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "discovery-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Message Queues & Async Processing interactive scenes. */
  | {
      kind: "queue-shapes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "queue-visibility";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "queue-dlq";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "queue-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Block, File & Object Storage interactive scenes (core-concepts-first). */
  | {
      kind: "storage-types";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "storage-block";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "storage-file";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "storage-object";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "storage-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "storage-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** ACID & Transactions interactive 3D scenes. */
  | {
      kind: "acid-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "acid-transfer";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "acid-anomalies";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      chapters: [DatabaseLesson, DatabaseLesson];
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "acid-mvcc";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "acid-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "acid-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Database Indexing & Query Optimization interactive scenes. */
  | {
      kind: "indexing-causes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "indexing-btree";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "indexing-paging";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      orderPageDb: DatabaseLesson;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "indexing-nplus1";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "indexing-pool";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "indexing-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed Caching (Redis) interactive scenes. */
  | {
      kind: "caching-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "caching-patterns";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "caching-eviction";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "caching-cluster";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "caching-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "caching-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Rate Limiting & Admission Control interactive scenes. */
  | {
      kind: "ratelimit-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "ratelimit-algos";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "ratelimit-distributed";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "ratelimit-admission";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "ratelimit-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "ratelimit-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Circuit Breakers, Retries, Jitter & Bulkheads interactive scenes. */
  | {
      kind: "resilience-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "resilience-breaker";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "resilience-retries";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "resilience-bulkhead";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "resilience-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "resilience-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Authentication, Authorization & Identity interactive scenes. */
  | {
      kind: "auth-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "auth-sessions";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "auth-oauth";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "auth-rbac";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "auth-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "auth-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** SLA, SLO, SLI, Tail Latency & Error Budgets interactive scenes. */
  | {
      kind: "slo-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "slo-metrics";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "slo-tail";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "slo-budget";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "slo-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "slo-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Fault Tolerance, High Availability & Failover interactive scenes. */
  | {
      kind: "failover-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "failover-standby";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "failover-capacity";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "failover-splitbrain";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "failover-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "failover-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Backpressure, Load Shedding & Graceful Degradation interactive scenes. */
  | {
      kind: "backpressure-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "backpressure-queues";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "backpressure-signal";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "backpressure-shed";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "backpressure-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "backpressure-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Observability: Logging, Metrics & Distributed Tracing interactive scenes. */
  | {
      kind: "obs-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "obs-metrics";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "obs-tracing";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "obs-logs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "obs-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "obs-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Auto Scaling & Elasticity interactive scenes. */
  | {
      kind: "scale-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "scale-formula";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "scale-lag";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "scale-limits";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "scale-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "scale-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** CAP & PACELC Theorems interactive scenes. */
  | {
      kind: "cap-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "cap-theorem";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "cap-pacelc";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "cap-nuance";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "cap-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "cap-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Replication & Sharding interactive scenes. */
  | {
      kind: "replshard-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "replshard-replication";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "replshard-sharding";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "replshard-together";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "replshard-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "replshard-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Consistency Models interactive scenes. */
  | {
      kind: "consistency-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistency-spectrum";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistency-session";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistency-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistency-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistency-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed SQL interactive scenes. */
  | {
      kind: "newsql-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "newsql-architecture";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "newsql-clocks";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "newsql-dbs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "newsql-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "newsql-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** B-Trees vs LSM-Trees interactive scenes. */
  | {
      kind: "lsm-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "lsm-btree";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "lsm-engine";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "lsm-tradeoffs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "lsm-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "lsm-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Consistent Hashing & Virtual Nodes interactive white-stage scenes (Steps 1 & 8). */
  | {
      kind: "consistent-hashing-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "consistent-hashing-tuning";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Quorum Reads & Writes interactive scenes. */
  | {
      kind: "quorum-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "quorum-voting";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "quorum-repair";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "quorum-configs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "quorum-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "quorum-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed ID Generation interactive scenes. */
  | {
      kind: "idgen-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "idgen-snowflake";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "idgen-hazards";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "idgen-approaches";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "idgen-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "idgen-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Bloom Filters & HyperLogLog interactive scenes. */
  | {
      kind: "prob-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "prob-bloom";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "prob-hll";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "prob-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "prob-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "prob-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Kafka & Event Streaming interactive scenes. */
  | {
      kind: "kafka-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "kafka-log";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "kafka-consumers";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "kafka-durability";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "kafka-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "kafka-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Delivery Guarantees (Transactional Outbox & CDC) interactive scenes. */
  | {
      kind: "delivery-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "delivery-dualwrite";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "delivery-cdc";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "delivery-patterns";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "delivery-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "delivery-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Sagas & CQRS interactive scenes. */
  | {
      kind: "saga-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "saga-flows";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "saga-cqrs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "saga-compare";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "saga-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "saga-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Time & Ordering (Distributed Clocks) interactive scenes. */
  | {
      kind: "clocks-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "clocks-lamport";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "clocks-vector";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "clocks-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "clocks-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "clocks-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed Locks & Fencing Tokens interactive scenes. */
  | {
      kind: "locks-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "locks-leases";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "locks-fencing";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "locks-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "locks-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "locks-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Leader Election & Raft interactive scenes. */
  | {
      kind: "raft-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "raft-election";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "raft-replication";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "raft-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "raft-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "raft-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Gossip & Membership (SWIM) interactive scenes. */
  | {
      kind: "gossip-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gossip-epidemic";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gossip-swim";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gossip-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gossip-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "gossip-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Byzantine Fault Tolerance interactive scenes. */
  | {
      kind: "bft-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "bft-generals";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "bft-pbft";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "bft-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "bft-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "bft-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Threads & Concurrency interactive scenes. */
  | {
      kind: "conc-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "conc-primitives";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "conc-bugs";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "conc-models";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "conc-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "conc-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Encryption & Key Management interactive scenes. */
  | {
      kind: "crypto-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "crypto-envelope";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "crypto-rotation";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "crypto-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "crypto-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "crypto-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Threat Modeling (STRIDE & Defense in Depth) interactive scenes. */
  | {
      kind: "threat-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "threat-stride";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "threat-layers";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "threat-systems";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "threat-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "threat-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Multi-Region Architecture interactive scenes. */
  | {
      kind: "mr-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "mr-active";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "mr-data";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "mr-patterns";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "mr-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "mr-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Disaster Recovery (RPO, RTO & Tiers) interactive scenes. */
  | {
      kind: "dr-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "dr-metrics";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "dr-tiers";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "dr-drills";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "dr-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "dr-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** System Design Interview Approach interactive scenes. */
  | {
      kind: "approach-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "approach-minutes";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "approach-sizing";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "approach-signals";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "approach-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "approach-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Design a URL Shortener interactive scenes. */
  | {
      kind: "url-intro";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-pillars";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-sizing";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-architecture";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-decisions";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-choose";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  | {
      kind: "url-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Search Autocomplete interactive scenes. */
  | {
      kind:
        | "auto-intro"
        | "auto-pillars"
        | "auto-sizing"
        | "auto-architecture"
        | "auto-tradeoffs"
        | "auto-choose"
        | "auto-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Gaming Leaderboard interactive scenes. */
  | {
      kind:
        | "lb-intro"
        | "lb-pillars"
        | "lb-sizing"
        | "lb-architecture"
        | "lb-tradeoffs"
        | "lb-choose"
        | "lb-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Notification System interactive scenes. */
  | {
      kind:
        | "notif-intro"
        | "notif-pillars"
        | "notif-sizing"
        | "notif-architecture"
        | "notif-tradeoffs"
        | "notif-choose"
        | "notif-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** File Upload Service interactive scenes. */
  | {
      kind:
        | "upl-intro"
        | "upl-pillars"
        | "upl-sizing"
        | "upl-architecture"
        | "upl-tradeoffs"
        | "upl-choose"
        | "upl-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Chat (WhatsApp / Slack) interactive scenes. */
  | {
      kind:
        | "chat-intro"
        | "chat-pillars"
        | "chat-sizing"
        | "chat-architecture"
        | "chat-tradeoffs"
        | "chat-choose"
        | "chat-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** News Feed (Twitter/X) interactive scenes. */
  | {
      kind:
        | "feed-intro"
        | "feed-pillars"
        | "feed-sizing"
        | "feed-architecture"
        | "feed-tradeoffs"
        | "feed-choose"
        | "feed-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** E-Commerce (Amazon) interactive scenes. */
  | {
      kind:
        | "shop-intro"
        | "shop-pillars"
        | "shop-sizing"
        | "shop-architecture"
        | "shop-tradeoffs"
        | "shop-choose"
        | "shop-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Ticket Booking interactive scenes. */
  | {
      kind:
        | "tkt-intro"
        | "tkt-pillars"
        | "tkt-sizing"
        | "tkt-architecture"
        | "tkt-tradeoffs"
        | "tkt-choose"
        | "tkt-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Video Streaming (YouTube) interactive scenes. */
  | {
      kind:
        | "vid-intro"
        | "vid-pillars"
        | "vid-sizing"
        | "vid-architecture"
        | "vid-tradeoffs"
        | "vid-choose"
        | "vid-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Search Engine & Crawler interactive scenes. */
  | {
      kind:
        | "se-intro"
        | "se-pillars"
        | "se-sizing"
        | "se-architecture"
        | "se-tradeoffs"
        | "se-choose"
        | "se-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Cloud Storage (Drive) interactive scenes. */
  | {
      kind:
        | "drv-intro"
        | "drv-pillars"
        | "drv-sizing"
        | "drv-architecture"
        | "drv-tradeoffs"
        | "drv-choose"
        | "drv-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Metrics & Monitoring interactive scenes. */
  | {
      kind:
        | "met-intro"
        | "met-pillars"
        | "met-sizing"
        | "met-architecture"
        | "met-tradeoffs"
        | "met-choose"
        | "met-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Ride-Sharing (Uber) interactive scenes. */
  | {
      kind:
        | "ride-intro"
        | "ride-pillars"
        | "ride-sizing"
        | "ride-architecture"
        | "ride-tradeoffs"
        | "ride-choose"
        | "ride-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Payment Gateway interactive scenes. */
  | {
      kind:
        | "pay-intro"
        | "pay-pillars"
        | "pay-sizing"
        | "pay-architecture"
        | "pay-tradeoffs"
        | "pay-choose"
        | "pay-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Key-Value Store (Dynamo) interactive scenes. */
  | {
      kind:
        | "dyn-intro"
        | "dyn-pillars"
        | "dyn-sizing"
        | "dyn-architecture"
        | "dyn-tradeoffs"
        | "dyn-choose"
        | "dyn-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Fraud Detection interactive scenes. */
  | {
      kind:
        | "frd-intro"
        | "frd-pillars"
        | "frd-sizing"
        | "frd-architecture"
        | "frd-tradeoffs"
        | "frd-choose"
        | "frd-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Video Conferencing (Zoom) interactive scenes. */
  | {
      kind:
        | "conf-intro"
        | "conf-pillars"
        | "conf-sizing"
        | "conf-architecture"
        | "conf-tradeoffs"
        | "conf-choose"
        | "conf-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Collaborative Editor (Docs) interactive scenes. */
  | {
      kind:
        | "col-intro"
        | "col-pillars"
        | "col-sizing"
        | "col-architecture"
        | "col-tradeoffs"
        | "col-choose"
        | "col-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Job Scheduler & Workflows interactive scenes. */
  | {
      kind:
        | "sch-intro"
        | "sch-pillars"
        | "sch-sizing"
        | "sch-architecture"
        | "sch-tradeoffs"
        | "sch-choose"
        | "sch-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed Rate Limiter interactive scenes. */
  | {
      kind:
        | "drl-intro"
        | "drl-pillars"
        | "drl-sizing"
        | "drl-architecture"
        | "drl-tradeoffs"
        | "drl-choose"
        | "drl-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed Cache interactive scenes. */
  | {
      kind:
        | "dch-intro"
        | "dch-pillars"
        | "dch-sizing"
        | "dch-architecture"
        | "dch-tradeoffs"
        | "dch-choose"
        | "dch-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Distributed Message Queue interactive scenes. */
  | {
      kind:
        | "dmq-intro"
        | "dmq-pillars"
        | "dmq-sizing"
        | "dmq-architecture"
        | "dmq-tradeoffs"
        | "dmq-choose"
        | "dmq-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Webhook Delivery interactive scenes. */
  | {
      kind:
        | "whk-intro"
        | "whk-pillars"
        | "whk-sizing"
        | "whk-architecture"
        | "whk-tradeoffs"
        | "whk-choose"
        | "whk-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Intro to System Design interactive scenes. */
  | {
      kind:
        | "intro-sd-pillars"
        | "intro-sd-growth"
        | "intro-sd-blueprint"
        | "intro-sd-flow"
        | "intro-sd-choose"
        | "intro-sd-interview"
        | "intro-comic-what"
        | "intro-roadmap"
        | "ai-intro-comic-what"
        | "ai-intro-roadmap";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Client–Server & Request Lifecycle interactive scenes. */
  | {
      kind:
        | "cs-pillars"
        | "cs-lifecycle"
        | "cs-latency"
        | "cs-thin-thick"
        | "cs-choose"
        | "cs-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Horizontal vs Vertical Scaling interactive scenes (collision-free scaling-*). */
  | {
      kind:
        | "scaling-pillars"
        | "scaling-up"
        | "scaling-out"
        | "scaling-plan"
        | "scaling-choose"
        | "scaling-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** Load Balancers interactive scenes (collision-free lbal-*). */
  | {
      kind:
        | "lbal-pillars"
        | "lbal-algos"
        | "lbal-stateless"
        | "lbal-health"
        | "lbal-choose"
        | "lbal-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    }
  /** DNS & Domain Resolution interactive scenes. */
  | {
      kind:
        | "dns-pillars"
        | "dns-lookup"
        | "dns-ttl"
        | "dns-records"
        | "dns-choose"
        | "dns-interview";
      fill?: boolean;
      expand?: boolean;
      promoteMoment?: boolean;
      sectionLabel?: string;
      moments: { label: string; text: string; html?: boolean }[];
    };
type Fact = { name: string; value: string; bad?: boolean };

type Node = { n: number; st: "accepting" | "draining" | "stopped" };
const DRAIN: { a: Node; b: Node; label: string }[] = [
  { a: { n: 10, st: "accepting" }, b: { n: 10, st: "accepting" }, label: "accepting" },
  { a: { n: 10, st: "draining" }, b: { n: 10, st: "accepting" }, label: "draining" },
  { a: { n: 7, st: "draining" }, b: { n: 13, st: "accepting" }, label: "draining" },
  { a: { n: 2, st: "draining" }, b: { n: 18, st: "accepting" }, label: "draining" },
  { a: { n: 0, st: "draining" }, b: { n: 20, st: "accepting" }, label: "draining" },
  { a: { n: 0, st: "stopped" }, b: { n: 20, st: "accepting" }, label: "stopped" },
  { a: { n: 6, st: "accepting" }, b: { n: 14, st: "accepting" }, label: "accepting (new version)" },
];
const fmt = (n: number) => (n * 100).toLocaleString("en-US");

function Node({ y, name, node, label }: { y: number; name: string; node: Node; label: string }) {
  const st = node.st === "draining" ? "hot" : node.st === "stopped" ? "down" : "ok";
  return (
    <g data-s={st}>
      <rect className={a.slot} x="196" y={y} width="204" height="94" rx="9" />
      <text className={a.name} x="208" y={y + 22}>{name}</text>
      <text className={s.note} x="392" y={y + 22} textAnchor="end">{label.replace(" (new version)", "")}</text>
      {Array.from({ length: node.n }, (_, i) => (
        <circle key={i} className={a.led} cx={210 + (i % 10) * 18} cy={y + 42 + Math.floor(i / 10) * 18} r="6" />
      ))}
      <text className={a.tiny} x="208" y={y + 86}>{fmt(node.n)} connections</text>
    </g>
  );
}

function DrainArt({ at }: { at: number }) {
  const f = DRAIN[Math.min(at, DRAIN.length - 1)];
  const aState = f.a.st;
  return (
    <figure className={a.fig}>
      <svg viewBox="0 0 420 262" role="img" aria-label={`Node A is ${f.label} with ${fmt(f.a.n)} connections. Node B has ${fmt(f.b.n)}.`}>
        <g className={a.crowd}>
          <g transform="translate(14 112)">
            <circle cx="10" cy="6" r="5.5" />
            <path d="M1 26c0-8 4-12 9-12s9 4 9 12z" />
          </g>
        </g>
        <text className={a.cap} x="4" y="18">Clients</text>
        <path className={a.flow} data-s="go" d="M44 128H78" />
        <g className={a.balancer}>
          <path d="M82 102q0-10 10-10h30q10 0 10 10v44q0 10-10 10h-30q-10 0-10-10z" />
          <path className={a.split} d="M92 124h12m0 0l12-12m-12 12h12m-12 0l12 12" />
        </g>
        <text className={a.tiny} x="78" y="174">Router</text>
        <path className={a.flow} data-s={aState === "accepting" ? "go" : "stop"} d="M132 124C160 124 160 67 192 67" />
        <path className={a.flow} data-s="go" d="M132 132C160 132 160 177 192 177" />
        <Node y={20} name={f.label.includes("new version") ? "Node A (new)" : "Node A"} node={f.a} label={f.label} />
        <Node y={130} name="Node B" node={f.b} label="accepting" />
        <text className={a.tiny} x="4" y="252">1 dot = 100 connections</text>
      </svg>
      <figcaption className={a.legend}>
        <span>{aState === "draining" ? "The router sends no new connections to A." : aState === "stopped" ? "A is empty, so it is safe to stop." : "Both nodes take new connections."}</span>
      </figcaption>
    </figure>
  );
}

export function StepPicture({ scene, at, onPick }: { scene: StepScene; at: number; onPick?: (idx: number) => void }) {
  const i = Math.min(Math.max(0, at), scene.moments.length - 1);
  if (scene.kind === "cdn-key") {
    const m = scene.moments[i];
    return <KeyScene n={m.n} utm={m.utm} fill={scene.fill} />;
  }
  if (scene.kind === "decide") return <PimDecide cases={scene.cases} at={i} fill={scene.fill} />;
  if (scene.kind === "cdn-ttl") {
    const m = scene.moments[i];
    return <TtlScene stage={m.stage} header={m.header} fill={scene.fill} />;
  }
  if (scene.kind === "gateway-pipeline") return <GatewayPipelineScene at={i} onPick={onPick} />;
  if (scene.kind === "gateway-roles") return <GatewayRolesScene at={i} onPick={onPick} />;
  if (scene.kind === "gateway-boundary") return <GatewayBoundaryScene at={i} />;
  if (scene.kind === "interview-answer") return <InterviewAnswerScene spec={scene.answer} at={i} onPick={onPick} />;
  if (scene.kind === "monolith-shapes") return <MonolithShapesScene at={i} onPick={onPick} />;
  if (scene.kind === "monolith-strangler") return <MonolithStranglerScene at={i} onPick={onPick} />;
  if (scene.kind === "pubsub-shapes") return <PubSubShapesScene at={i} onPick={onPick} />;
  if (scene.kind === "pubsub-fanout") return <PubSubFanoutScene at={i} onPick={onPick} />;
  if (scene.kind === "pubsub-risks") return <PubSubRisksScene at={i} onPick={onPick} />;
  if (scene.kind === "pubsub-choose") return <PubSubChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-styles") return <DiscoveryStylesScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-journey") return <DiscoveryJourneyScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-lifecycle") return <DiscoveryLifecycleScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-probes") return <DiscoveryProbesScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-choose") return <DiscoveryChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "discovery-interview") return <DiscoveryInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "queue-shapes") return <QueueShapesScene at={i} onPick={onPick} />;
  if (scene.kind === "queue-visibility") return <QueueVisibilityScene at={i} onPick={onPick} />;
  if (scene.kind === "queue-dlq") return <QueueDlqScene at={i} onPick={onPick} />;
  if (scene.kind === "queue-choose") return <QueueChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-types") return <StorageTypesScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-block") return <StorageBlockScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-file") return <StorageFileScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-object") return <StorageObjectScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-choose") return <StorageChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "storage-interview") return <StorageInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "acid-pillars") return <AcidPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "acid-transfer") return <AcidTransferScene at={i} onPick={onPick} />;
  if (scene.kind === "acid-anomalies") return <AcidAnomaliesScene at={i} chapters={scene.chapters} onPick={onPick} />;
  if (scene.kind === "acid-mvcc") return <AcidMvccScene at={i} onPick={onPick} />;
  if (scene.kind === "acid-choose") return <AcidChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "acid-interview") return <AcidInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "indexing-causes") return <IndexingCausesScene at={i} onPick={onPick} />;
  if (scene.kind === "indexing-btree") return <IndexingBtreeScene at={i} onPick={onPick} />;
  if (scene.kind === "indexing-paging") return <IndexingPagingScene at={i} orderPageDb={scene.orderPageDb} onPick={onPick} />;
  if (scene.kind === "indexing-nplus1") return <IndexingNplus1Scene at={i} onPick={onPick} />;
  if (scene.kind === "indexing-pool") return <IndexingPoolScene at={i} onPick={onPick} />;
  if (scene.kind === "indexing-interview") return <IndexingInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-pillars") return <CachingPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-patterns") return <CachingPatternsScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-eviction") return <CachingEvictionScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-cluster") return <CachingClusterScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-choose") return <CachingChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "caching-interview") return <CachingInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-pillars") return <RateLimitPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-algos") return <RateLimitAlgosScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-distributed") return <RateLimitDistributedScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-admission") return <RateLimitAdmissionScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-choose") return <RateLimitChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "ratelimit-interview") return <RateLimitInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-pillars") return <ResiliencePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-breaker") return <ResilienceBreakerScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-retries") return <ResilienceRetriesScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-bulkhead") return <ResilienceBulkheadScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-choose") return <ResilienceChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "resilience-interview") return <ResilienceInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-pillars") return <AuthPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-sessions") return <AuthSessionsScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-oauth") return <AuthOauthScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-rbac") return <AuthRbacScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-choose") return <AuthChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "auth-interview") return <AuthInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-pillars") return <SloPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-metrics") return <SloMetricsScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-tail") return <SloTailScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-budget") return <SloBudgetScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-choose") return <SloChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "slo-interview") return <SloInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-pillars") return <FailoverPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-standby") return <FailoverStandbyScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-capacity") return <FailoverCapacityScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-splitbrain") return <FailoverSplitBrainScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-choose") return <FailoverChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "failover-interview") return <FailoverInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-pillars") return <BackpressurePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-queues") return <BackpressureQueuesScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-signal") return <BackpressureSignalScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-shed") return <BackpressureShedScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-choose") return <BackpressureChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "backpressure-interview") return <BackpressureInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-pillars") return <ObsPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-metrics") return <ObsMetricsScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-tracing") return <ObsTracingScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-logs") return <ObsLogsScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-choose") return <ObsChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "obs-interview") return <ObsInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-pillars") return <AutoScalePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-formula") return <AutoScaleFormulaScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-lag") return <AutoScaleLagScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-limits") return <AutoScaleLimitsScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-choose") return <AutoScaleChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "scale-interview") return <AutoScaleInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-pillars") return <CapPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-theorem") return <CapTheoremScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-pacelc") return <CapPacelcScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-nuance") return <CapNuanceScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-choose") return <CapChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "cap-interview") return <CapInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-pillars") return <ReplShardPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-replication") return <ReplShardReplicationScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-sharding") return <ReplShardShardingScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-together") return <ReplShardTogetherScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-choose") return <ReplShardChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "replshard-interview") return <ReplShardInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-pillars") return <ConsistencyPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-spectrum") return <ConsistencySpectrumScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-session") return <ConsistencySessionScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-systems") return <ConsistencySystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-choose") return <ConsistencyChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "consistency-interview") return <ConsistencyInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-pillars") return <NewSqlPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-architecture") return <NewSqlArchitectureScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-clocks") return <NewSqlClocksScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-dbs") return <NewSqlDbsScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-choose") return <NewSqlChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "newsql-interview") return <NewSqlInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-pillars") return <LsmPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-btree") return <LsmBtreeScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-engine") return <LsmEngineScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-tradeoffs") return <LsmTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-choose") return <LsmChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "lsm-interview") return <LsmInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "consistent-hashing-pillars") return <ConsistentHashingPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "consistent-hashing-tuning") return <ConsistentHashingTuningScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-pillars") return <QuorumPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-voting") return <QuorumVotingScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-repair") return <QuorumRepairScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-configs") return <QuorumConfigsScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-choose") return <QuorumChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "quorum-interview") return <QuorumInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-pillars") return <IdGenPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-snowflake") return <IdGenSnowflakeScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-hazards") return <IdGenHazardsScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-approaches") return <IdGenApproachesScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-choose") return <IdGenChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "idgen-interview") return <IdGenInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-pillars") return <ProbPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-bloom") return <ProbBloomScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-hll") return <ProbHllScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-systems") return <ProbSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-choose") return <ProbChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "prob-interview") return <ProbInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-pillars") return <KafkaPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-log") return <KafkaLogScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-consumers") return <KafkaConsumersScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-durability") return <KafkaDurabilityScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-choose") return <KafkaChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "kafka-interview") return <KafkaInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-pillars") return <DeliveryPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-dualwrite") return <DeliveryDualWriteScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-cdc") return <DeliveryCdcScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-patterns") return <DeliveryPatternsScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-choose") return <DeliveryChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "delivery-interview") return <DeliveryInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-pillars") return <SagaPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-flows") return <SagaFlowsScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-cqrs") return <SagaCqrsScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-compare") return <SagaCompareScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-choose") return <SagaChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "saga-interview") return <SagaInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-pillars") return <ClocksPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-lamport") return <ClocksLamportScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-vector") return <ClocksVectorScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-systems") return <ClocksSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-choose") return <ClocksChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "clocks-interview") return <ClocksInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-pillars") return <LocksPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-leases") return <LocksLeasesScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-fencing") return <LocksFencingScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-systems") return <LocksSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-choose") return <LocksChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "locks-interview") return <LocksInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-pillars") return <RaftPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-election") return <RaftElectionScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-replication") return <RaftReplicationScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-systems") return <RaftSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-choose") return <RaftChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "raft-interview") return <RaftInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-pillars") return <GossipPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-epidemic") return <GossipEpidemicScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-swim") return <GossipSwimScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-systems") return <GossipSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-choose") return <GossipChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "gossip-interview") return <GossipInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-pillars") return <BftPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-generals") return <BftGeneralsScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-pbft") return <BftPbftScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-systems") return <BftSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-choose") return <BftChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "bft-interview") return <BftInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-pillars") return <ConcPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-primitives") return <ConcPrimitivesScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-bugs") return <ConcBugsScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-models") return <ConcModelsScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-choose") return <ConcChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "conc-interview") return <ConcInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-pillars") return <CryptoPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-envelope") return <CryptoEnvelopeScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-rotation") return <CryptoRotationScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-systems") return <CryptoSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-choose") return <CryptoChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "crypto-interview") return <CryptoInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-pillars") return <ThreatPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-stride") return <ThreatStrideScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-layers") return <ThreatLayersScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-systems") return <ThreatSystemsScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-choose") return <ThreatChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "threat-interview") return <ThreatInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-pillars") return <MrPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-active") return <MrActiveScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-data") return <MrDataScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-patterns") return <MrPatternsScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-choose") return <MrChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "mr-interview") return <MrInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-pillars") return <DrPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-metrics") return <DrMetricsScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-tiers") return <DrTiersScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-drills") return <DrDrillsScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-choose") return <DrChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "dr-interview") return <DrInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-pillars") return <ApproachPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-minutes") return <ApproachMinutesScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-sizing") return <ApproachSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-signals") return <ApproachSignalsScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-choose") return <ApproachChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "approach-interview") return <ApproachInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "url-intro") return <UrlIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "url-pillars") return <UrlPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "url-sizing") return <UrlSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "url-architecture") return <UrlArchScene at={i} onPick={onPick} />;
  if (scene.kind === "url-decisions") return <UrlDecisionsScene at={i} onPick={onPick} />;
  if (scene.kind === "url-choose") return <UrlChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "url-interview") return <UrlInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-intro") return <AutocompleteIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-pillars") return <AutocompletePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-sizing") return <AutocompleteSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-architecture") return <AutocompleteArchScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-tradeoffs") return <AutocompleteTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-choose") return <AutocompleteChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "auto-interview") return <AutocompleteInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-intro") return <LeaderboardIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-pillars") return <LeaderboardPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-sizing") return <LeaderboardSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-architecture") return <LeaderboardArchScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-tradeoffs") return <LeaderboardTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-choose") return <LeaderboardChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "lb-interview") return <LeaderboardInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-intro") return <NotificationIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-pillars") return <NotificationPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-sizing") return <NotificationSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-architecture") return <NotificationArchScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-tradeoffs") return <NotificationTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-choose") return <NotificationChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "notif-interview") return <NotificationInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-intro") return <UploadIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-pillars") return <UploadPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-sizing") return <UploadSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-architecture") return <UploadArchScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-tradeoffs") return <UploadTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-choose") return <UploadChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "upl-interview") return <UploadInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-intro") return <ChatIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-pillars") return <ChatPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-sizing") return <ChatSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-architecture") return <ChatArchScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-tradeoffs") return <ChatTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-choose") return <ChatChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "chat-interview") return <ChatInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-intro") return <FeedIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-pillars") return <FeedPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-sizing") return <FeedSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-architecture") return <FeedArchScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-tradeoffs") return <FeedTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-choose") return <FeedChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "feed-interview") return <FeedInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-intro") return <ShopIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-pillars") return <ShopPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-sizing") return <ShopSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-architecture") return <ShopArchScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-tradeoffs") return <ShopTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-choose") return <ShopChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "shop-interview") return <ShopInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-intro") return <TicketIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-pillars") return <TicketPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-sizing") return <TicketSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-architecture") return <TicketArchScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-tradeoffs") return <TicketTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-choose") return <TicketChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "tkt-interview") return <TicketInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-intro") return <VideoIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-pillars") return <VideoPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-sizing") return <VideoSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-architecture") return <VideoArchScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-tradeoffs") return <VideoTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-choose") return <VideoChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "vid-interview") return <VideoInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "se-intro") return <SearchEngineIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "se-pillars") return <SearchEnginePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "se-sizing") return <SearchEngineSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "se-architecture") return <SearchEngineArchScene at={i} onPick={onPick} />;
  if (scene.kind === "se-tradeoffs") return <SearchEngineTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "se-choose") return <SearchEngineChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "se-interview") return <SearchEngineInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-intro") return <DriveSyncIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-pillars") return <DriveSyncPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-sizing") return <DriveSyncSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-architecture") return <DriveSyncArchScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-tradeoffs") return <DriveSyncTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-choose") return <DriveSyncChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "drv-interview") return <DriveSyncInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "met-intro") return <MetricsIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "met-pillars") return <MetricsPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "met-sizing") return <MetricsSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "met-architecture") return <MetricsArchScene at={i} onPick={onPick} />;
  if (scene.kind === "met-tradeoffs") return <MetricsTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "met-choose") return <MetricsChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "met-interview") return <MetricsInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-intro") return <RideIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-pillars") return <RidePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-sizing") return <RideSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-architecture") return <RideArchScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-tradeoffs") return <RideTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-choose") return <RideChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "ride-interview") return <RideInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-intro") return <PaymentIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-pillars") return <PaymentPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-sizing") return <PaymentSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-architecture") return <PaymentArchScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-tradeoffs") return <PaymentTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-choose") return <PaymentChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "pay-interview") return <PaymentInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-intro") return <DynamoIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-pillars") return <DynamoPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-sizing") return <DynamoSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-architecture") return <DynamoArchScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-tradeoffs") return <DynamoTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-choose") return <DynamoChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "dyn-interview") return <DynamoInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-intro") return <FraudIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-pillars") return <FraudPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-sizing") return <FraudSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-architecture") return <FraudArchScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-tradeoffs") return <FraudTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-choose") return <FraudChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "frd-interview") return <FraudInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-intro") return <ConfIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-pillars") return <ConfPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-sizing") return <ConfSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-architecture") return <ConfArchScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-tradeoffs") return <ConfTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-choose") return <ConfChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "conf-interview") return <ConfInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "col-intro") return <CollabIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "col-pillars") return <CollabPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "col-sizing") return <CollabSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "col-architecture") return <CollabArchScene at={i} onPick={onPick} />;
  if (scene.kind === "col-tradeoffs") return <CollabTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "col-choose") return <CollabChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "col-interview") return <CollabInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-intro") return <SchedulerIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-pillars") return <SchedulerPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-sizing") return <SchedulerSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-architecture") return <SchedulerArchScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-tradeoffs") return <SchedulerTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-choose") return <SchedulerChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "sch-interview") return <SchedulerInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-intro") return <DistRateIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-pillars") return <DistRatePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-sizing") return <DistRateSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-architecture") return <DistRateArchScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-tradeoffs") return <DistRateTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-choose") return <DistRateChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "drl-interview") return <DistRateInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-intro") return <DistCacheIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-pillars") return <DistCachePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-sizing") return <DistCacheSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-architecture") return <DistCacheArchScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-tradeoffs") return <DistCacheTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-choose") return <DistCacheChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "dch-interview") return <DistCacheInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-intro") return <DistQueueIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-pillars") return <DistQueuePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-sizing") return <DistQueueSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-architecture") return <DistQueueArchScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-tradeoffs") return <DistQueueTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-choose") return <DistQueueChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "dmq-interview") return <DistQueueInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-intro") return <WebhookIntroScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-pillars") return <WebhookPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-sizing") return <WebhookSizingScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-architecture") return <WebhookArchScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-tradeoffs") return <WebhookTradeoffsScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-choose") return <WebhookChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "whk-interview") return <WebhookInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-pillars") return <IntroSdPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-growth") return <IntroSdGrowthScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-blueprint") return <IntroSdBlueprintScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-flow") return <IntroSdFlowScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-choose") return <IntroSdChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-sd-interview") return <IntroSdInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-comic-what") return <IntroComicWhatScene at={i} onPick={onPick} />;
  if (scene.kind === "intro-roadmap") return <IntroRoadmapScene at={i} onPick={onPick} />;
  if (scene.kind === "ai-intro-comic-what") return <AiIntroComicWhatScene at={i} onPick={onPick} />;
  if (scene.kind === "ai-intro-roadmap") return <AiIntroRoadmapScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-pillars") return <CsPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-lifecycle") return <CsLifecycleScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-latency") return <CsLatencyScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-thin-thick") return <CsThinThickScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-choose") return <CsChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "cs-interview") return <CsInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-pillars") return <ScalePillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-up") return <ScaleUpScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-out") return <ScaleOutScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-plan") return <ScalePlanScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-choose") return <ScaleChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "scaling-interview") return <ScaleInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-pillars") return <LbPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-algos") return <LbAlgosScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-stateless") return <LbStatelessScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-health") return <LbHealthScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-choose") return <LbChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "lbal-interview") return <LbInterviewScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-pillars") return <DnsPillarsScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-lookup") return <DnsLookupScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-ttl") return <DnsTtlScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-records") return <DnsRecordsScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-choose") return <DnsChooseScene at={i} onPick={onPick} />;
  if (scene.kind === "dns-interview") return <DnsInterviewScene at={i} onPick={onPick} />;
  const f = DRAIN[Math.min(i, DRAIN.length - 1)];
  const facts: Fact[] = [
    { name: "Node A connections", value: fmt(f.a.n) },
    { name: "Node B connections", value: fmt(f.b.n) },
    { name: "Node A state", value: f.label, bad: f.a.st === "draining" },
  ];
  return (
    <div className={frame.root}>
      <div className={frame.main}>
        <div className={frame.card}>
          <div className={styles.art}>
            <DrainArt at={i} />
          </div>
          <dl className={`${frame.result} ${shared.strip}`} style={{ "--n": facts.length } as CSSProperties} data-ready>
            {facts.map((f) => (
              <div key={f.name} data-tone={f.bad ? "bad" : undefined}>
                <dt>{f.name}</dt>
                <dd>{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </div>
  );
}
