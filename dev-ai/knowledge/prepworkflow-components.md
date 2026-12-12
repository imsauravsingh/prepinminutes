# PrepWorkflow: components and levels for System Design

Plan for showing each built System Design topic in its first section. Every topic gets its own picture.
The API Gateway sample is approved. Order of work, rules and status: [PLAN-prepworkflow-rollout.md](../PLAN-prepworkflow-rollout.md).
The wording of each level is checked against its lesson before it is built.

The four levels always zoom out:

1. **One** – follow a single request, message or row.
2. **Inside** – open the main component and see what it uses.
3. **System** – put it in place, next to everything it talks to.
4. **Failure and growth** – what breaks, and what keeps it working.

## Components

| Component | Shows | Status |
| --- | --- | --- |
| Box with icon | client, service, database, cache, queue, worker, balancer, storage, person | Ready |
| Stages | steps in order, each can pass or refuse, with a way back | Ready |
| Table rows | routes, records, index entries; the row in use lights up | Ready |
| Token bucket | calls left, refilled over time | Ready |
| Counter and bars | totals, good and failed answers | Ready |
| Health state | up, slow, down | Ready |
| Moving card | request, message or answer with its own label and colour | Ready |
| Queue slots | waiting messages, full queue, dead-letter queue | Written, not yet seen in a browser |
| Topic log | numbered messages and each reader's position | Written, not yet seen in a browser |
| Pool | threads or connections, free and in use | Written, not yet seen in a browser |
| Switch | circuit breaker: closed, open, half-open | Written, not yet seen in a browser |
| Gauge | load, error budget, time left | Written, not yet seen in a browser |
| Trace bars | where the time of one request went | Written, not yet seen in a browser |
| Tree | index pages from root to leaf | Written, not yet seen in a browser |
| Blocks and objects | blocks, folders, objects with keys | Written, not yet seen in a browser |
| Group border | zone, region, team or trust boundary | Written, not yet seen in a browser |
| Copies that come and go | auto scaling, failover | Written, not yet seen in a browser |

## Intermediate (20)

| Topic | 1. One | 2. Inside | 3. System | 4. Failure and growth | New components |
| --- | --- | --- | --- | --- | --- |
| API Gateway | five checks | routes, key, limit, timeout | clients, gateway, services | second copy, slow service | built |
| API Communication | one call and its answer | method, path, body, status | REST, GraphQL and gRPC callers | retries and duplicate calls | none |
| Data Serialization & Schema | object to bytes and back | fields and tags | producer, schema registry, consumer | old and new versions together | none |
| Monolith to Microservices | one order in one app | modules and one database | services with their own data | a service is down; move one part at a time | group border |
| Event-Driven & Pub/Sub | one event | topic log and positions | several independent consumers | slow consumer, replay, duplicates | topic log |
| Service Discovery & Health | one lookup | registry rows and heartbeats | callers, registry, instances | an instance dies and leaves the list | copies |
| Message Queues | one message: take, work, confirm | waiting and in-progress slots | producers, queue, workers | worker crash, retry, dead-letter queue | queue slots |
| ACID Transactions | one transfer | log, locks, rows | two transactions at once | crash and recovery | group border |
| Database Indexing | one lookup | tree pages to row | reads and writes share the index | scan against index, write cost | tree |
| Block, File & Object Storage | one save | blocks, folder path, object key | app, metadata, storage | lost disk and copies | blocks and objects |
| Distributed Caching | one read: hit or miss | keys, expiry, eviction | app, cache nodes, database | node lost, many misses at once | pool |
| Rate Limiting | one call takes a token | bucket and refill | many servers, one shared counter | burst, 429, counter down | none |
| Circuit Breaker & Bulkhead | one call through the breaker | error count and state | a pool for each dependency | slow service stays contained | switch, pool |
| Authentication & Authorization | one login | token parts and checks | login service, API, data | expired or stolen token | none |
| Latency, Throughput & SLOs | one request's time | percentiles | users, service, measurements | error budget runs low | gauge, trace bars |
| Fault Tolerance & Failover | one write copied | primary and replica | two zones | primary lost, replica promoted | group border, copies |
| Backpressure & Load Shedding | one job waits | queue limit | producer slows down | low-priority work refused | queue slots, gauge |
| Observability | one request leaves a trace | logs, metrics, spans | many services, one trace | alert to cause | trace bars |
| Auto Scaling | one measurement | rule, minimum, maximum | balancer and copies | spike, start-up delay, scale in | copies, gauge |
| Trade-offs & Technology Selection | – | – | – | – | weak fit |

## Fundamentals (16)

| Topic | 1. One | 2. Inside | 3. System | 4. Failure and growth | New components |
| --- | --- | --- | --- | --- | --- |
| Client-Server Request Lifecycle | one click to one answer | DNS, connect, send, render | browser, server, database | slow or lost step | trace bars |
| DNS | one name lookup | cached answers and expiry | resolver, root, TLD, owner | server down, old answer | none |
| Networking Protocols | one packet confirmed | order numbers and resend | TCP and UDP side by side | lost packets | queue slots |
| HTTP, HTTPS & TLS | one handshake | certificate and keys | browser, server, certificate authority | expired certificate | none |
| Sync vs Async | one call waits | caller, queue, worker | both paths together | slow worker | queue slots |
| Latency vs Throughput | one request | a queue at a busy server | several servers | overload | gauge, pool |
| Availability, Reliability, Durability | one request and one save | copies of the data | zones | which promise breaks | group border |
| SPOF & Redundancy | one path | the part with no spare | a spare for each part | remove any one part | copies |
| Horizontal vs Vertical Scaling | one server's limit | CPU and memory | one large or many small | one server lost | gauge, copies |
| Stateful vs Stateless | one login, next request | where the session lives | any server can answer | server lost | none |
| Load Balancers | one choice | rule and health list | clients, balancer, servers | server fails, balancer pair | copies |
| SQL vs NoSQL | keep PrepDB, already approved | – | – | – | no change |
| Caching | one hit, one miss | keys and expiry | app, cache, database | old data, eviction | none |
| CDN & Edge Caching | one image | edge store | users, edges, origin | purge, origin down | group border |
| Requirements Engineering | – | – | – | – | weak fit |
| Back-of-Envelope Estimation | – | – | – | – | weak fit |

Also built: **Consistent Hashing** needs a ring, which its current engine already draws. **URL Shortener** fits well with
ready components (write a link, short-code table, cache and database, read spike).

Weak fit means nothing flows through a running system. Those three lessons teach a way of deciding or calculating, so their
current first section stays.

## Later

Node.js (event loop, queues, thread pool), Java (heap, threads, class loading) and Python (interpreter, GIL) can use the same
four levels with the queue, pool and stages components. Not started.
