# system-design progress — 2026-12-11 12:58 UTC

Done 17/87 · in progress 0 · legacy 0 · to do 70 · session agent runs 50/60

## Agents working now
- Caching Fundamentals: content reviewer + UX reviewer — all 4 automated checks PASS; reviews running (UX opens only full-page shots + 2 steps)
- Relational vs NoSQL & Access Patterns: content reviewer (UX next) — all 4 automated checks PASS; reviews running

## Stuck / needs you
- Cost cut applied today: builders no longer take screenshots (types + lesson check + layout lint only); checks.sh takes screenshots once; UX reviewer opens only full-page shots + look.txt steps; after a fix round, reviewers that passed carry their PASS (orch carry) instead of re-running.
- Session budget: 50 of 60 agent runs used; after these reviews and fixes I write the handoff and stop.

## Next
1. Fix round for Caching / Relational vs NoSQL if reviews find blocking issues, then mark Done
2. CDN & Edge Caching — last Fundamentals topic (next session)
3. Fundamentals checkpoint: all checks, commit, push, phone screenshots
4. Then Intermediate (20), Advanced (21 left), Practice (28 left)

## Fundamentals
| # | Topic | Phase | Detail | Fix rounds | Agent runs |
|---|---|---|---|---|---|
| 1 | Functional & Non-Functional Requirements | Done | Built earlier (before the factory); kept as is |  |  |
| 2 | Back-of-the-Envelope Estimation | Done | Built earlier (before the factory); kept as is |  |  |
| 3 | Client–Server & the Request Lifecycle | Done | Built earlier (before the factory); kept as is |  |  |
| 4 | DNS & Domain Resolution | Done | Built earlier (before the factory); kept as is |  |  |
| 5 | TCP vs UDP | Done | Built earlier (before the factory); kept as is |  |  |
| 6 | HTTP, HTTPS & TLS | Done | Built earlier (before the factory); kept as is |  |  |
| 7 | Synchronous vs Asynchronous Communication | Done | All gates passed | 2/2 | 8/10 |
| 8 | Latency vs Throughput | Done | All gates passed | 2/2 | 12/13 |
| 9 | Availability, Reliability & Durability | Done | All gates passed | 1/2 | 9/13 |
| 10 | Single Point of Failure & Redundancy | Done | All gates passed | 1/2 | 10/13 |
| 11 | Horizontal vs Vertical Scaling | Done | All gates passed | 2/2 | 12/13 |
| 12 | Stateful vs Stateless Architecture | Done | All gates passed | 1/2 | 9/13 |
| 13 | Load Balancers & Traffic Distribution | Done | Built earlier (before the factory); kept as is |  |  |
| 14 | Relational vs NoSQL & Access Patterns | Done | All gates passed | 1/2 | 5/16 |
| 15 | Caching Fundamentals | Done | All gates passed | 0/2 | 5/13 |
| 16 | CDN & Edge Caching Architecture | Todo |  |  |  |

## Intermediate
| # | Topic | Phase | Detail | Fix rounds | Agent runs |
|---|---|---|---|---|---|
| 17 | System Design Trade-offs & Technology Selection Framework | Todo |  |  |  |
| 18 | REST, GraphQL, gRPC, WebSockets & API Protocols | Todo |  |  |  |
| 19 | Data Serialization, Binary Formats & Schema Evolution | Todo |  |  |  |
| 20 | API Gateway & Reverse Proxy Architecture | Todo |  |  |  |
| 21 | Architecture Styles: Monolith to Microservices | Todo |  |  |  |
| 22 | Event-Driven Architecture & Pub/Sub Brokers | Todo |  |  |  |
| 23 | Service Discovery & Health Checking | Todo |  |  |  |
| 24 | Message Queues & Asynchronous Processing | Todo |  |  |  |
| 25 | ACID Properties, Isolation & Transactions | Todo |  |  |  |
| 26 | Database Indexing, Query Optimization & Connection Pooling | Todo |  |  |  |
| 27 | Storage Systems: Block, File & Object Storage Architecture | Todo |  |  |  |
| 28 | Distributed Caching: Redis, Strategies, Eviction & Invalidation | Todo |  |  |  |
| 29 | Rate Limiter, Throttling & Admission Control | Todo |  |  |  |
| 30 | Circuit Breakers, Retries, Jitter & Bulkheads | Todo |  |  |  |
| 31 | Authentication, Authorization & Identity | Todo |  |  |  |
| 32 | SLA, SLO, SLI, Tail Latency & Error Budgets | Todo |  |  |  |
| 33 | Fault Tolerance, High Availability & Failover | Todo |  |  |  |
| 34 | Backpressure, Load Shedding & Graceful Degradation | Todo |  |  |  |
| 35 | Observability: Logging, Metrics & Distributed Tracing | Todo |  |  |  |
| 36 | Auto Scaling & Elasticity | Todo |  |  |  |

## Advanced
| # | Topic | Phase | Detail | Fix rounds | Agent runs |
|---|---|---|---|---|---|
| 37 | CAP & PACELC Theorems in Practice | Todo |  |  |  |
| 38 | Database Replication, Sharding & Partitioning | Todo |  |  |  |
| 39 | Consistency Models: Linearizability to Eventual | Todo |  |  |  |
| 40 | Distributed SQL & NewSQL Architecture | Todo |  |  |  |
| 41 | Storage Engines: B-Trees vs LSM-Trees | Todo |  |  |  |
| 42 | Consistent Hashing & Virtual Nodes | Done | All gates passed | 2/2 | 15/16 |
| 43 | Quorum-Based Reads & Writes | Todo |  |  |  |
| 44 | Distributed ID Generation: UUID & Snowflake | Todo |  |  |  |
| 45 | Bloom Filters, HyperLogLog & Probabilistic Data Structures | Todo |  |  |  |
| 46 | Message Queues & Event Streaming: Kafka | Todo |  |  |  |
| 47 | Delivery Semantics: Outbox, CDC, Idempotency & DLQ | Todo |  |  |  |
| 48 | Distributed Transactions, Saga & CQRS Patterns | Todo |  |  |  |
| 49 | Distributed Time, Ordering & Failure Models | Todo |  |  |  |
| 50 | Distributed Locks & Fencing Tokens | Todo |  |  |  |
| 51 | Leader Election & Consensus (Raft / Paxos) | Todo |  |  |  |
| 52 | Gossip Protocols, Cluster Membership & Failure Detection | Todo |  |  |  |
| 53 | Byzantine Fault Tolerance & Adversarial Systems | Todo |  |  |  |
| 54 | OS & Execution Primitives: Processes, Threads, Concurrency & Memory | Todo |  |  |  |
| 55 | Data Security: Encryption, Key Management & Secure Protocols | Todo |  |  |  |
| 56 | System Threat Modeling & Defense Strategies | Todo |  |  |  |
| 57 | Multi-Region & Geo-Distributed Architecture | Todo |  |  |  |
| 58 | Disaster Recovery, RPO, RTO & Business Continuity | Todo |  |  |  |

## Practice
| # | Topic | Phase | Detail | Fix rounds | Agent runs |
|---|---|---|---|---|---|
| 59 | How to Approach a Design Interview | Todo |  |  |  |
| 60 | Design a URL Shortener (TinyURL) | Done | Built earlier (before the factory); kept as is |  |  |
| 61 | Design a Pastebin / Text Sharing Platform | Todo |  |  |  |
| 62 | Design Search Autocomplete / Typeahead (Google) | Todo |  |  |  |
| 63 | Design a Real-Time Gaming Leaderboard | Todo |  |  |  |
| 64 | Design a Multi-Channel Notification Platform | Todo |  |  |  |
| 65 | Design a File Upload & Storage Service (S3-like) | Todo |  |  |  |
| 66 | Design Real-Time Chat (WhatsApp / Slack) | Todo |  |  |  |
| 67 | Design a Social Media News Feed (Twitter/X) | Todo |  |  |  |
| 68 | Design an E-Commerce Platform (Amazon) | Todo |  |  |  |
| 69 | Design Ticket Booking (Ticketmaster) | Todo |  |  |  |
| 70 | Design Video Streaming & VOD Distribution (YouTube / Netflix) | Todo |  |  |  |
| 71 | Design a Search Engine & Web Crawler | Todo |  |  |  |
| 72 | Design Cloud File Storage & Sync (Google Drive / Dropbox) | Todo |  |  |  |
| 73 | Design Metrics, Telemetry & Observability (Prometheus/Datadog) | Todo |  |  |  |
| 74 | Design an Email Delivery & Campaign Engine | Todo |  |  |  |
| 75 | Design Ride-Sharing & Dispatch (Uber / Lyft) | Todo |  |  |  |
| 76 | Design a Payment Gateway & Accounting Ledger | Todo |  |  |  |
| 77 | Design a Distributed Key-Value Store (Dynamo/Cassandra) | Todo |  |  |  |
| 78 | Design Real-Time Fraud & Risk Detection Engine (Stripe Radar) | Todo |  |  |  |
| 79 | Design Video Conferencing & Live Streaming (Zoom/Twitch) | Todo |  |  |  |
| 80 | Design Massive-Scale Live Event & Fan-Out Chat (1M+ in 1 Room) | Todo |  |  |  |
| 81 | Design Real-Time Collaborative Editor (Google Docs / Figma) | Todo |  |  |  |
| 82 | Design a Distributed Job Scheduler & Durable Workflow Engine (Temporal) | Todo |  |  |  |
| 83 | Design an OTA Firmware Update Platform for Connected Devices | Todo |  |  |  |
| 84 | Design a Distributed Rate Limiter | Todo |  |  |  |
| 85 | Design a Distributed Cache | Todo |  |  |  |
| 86 | Design a Distributed Message Queue | Todo |  |  |  |
| 87 | Design a Webhook Delivery Platform | Todo |  |  |  |

## Token usage
- Orchestrator (this main chat) used 1.9M fresh tokens = 23% of all; subagents 6.7M.
- Biggest role: lesson-engineer — 2.6M over 11 runs (237k per run).
- A finished topic costs about 740k fresh subagent tokens on average (9 topics); 70 topics left → rough remaining 51.8M.
- Re-reviews after fixes: 21 runs, 1.5M — every fix round re-runs reviewers.

| Role | Runs | Fresh tokens |
|---|---|---|
| lesson-engineer | 11 | 2.6M |
| ux-interaction-reviewer | 18 | 1.5M |
| learning-architect | 9 | 651k |
| technical-reviewer | 9 | 538k |
| technical-reviewer + candidate-reviewer | 7 | 523k |
| candidate-reviewer | 9 | 515k |
| lesson-engineer + technical-reviewer + candidate-reviewer + ux-interaction-reviewer | 2 | 155k |
| technical-reviewer + candidate-reviewer + ux-interaction-reviewer | 1 | 107k |
| blocker-resolver | 1 | 59k |
| lesson-engineer + technical-reviewer + candidate-reviewer | 1 | 53k |

