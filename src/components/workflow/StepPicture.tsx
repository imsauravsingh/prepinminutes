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
  StorageBlockScene,
  StorageChooseScene,
  StorageFileScene,
  StorageInterviewScene,
  StorageObjectScene,
  StorageTypesScene,
} from "./StorageScene";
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
