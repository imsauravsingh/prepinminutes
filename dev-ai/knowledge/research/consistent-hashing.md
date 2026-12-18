# Research: Consistent Hashing & Virtual Nodes (CMP024)
Date read: 2026-12-11. Rounds used: 2 of 2 (3 web searches, 2 PDF fetches that returned binary only).

## Verified
- Dynamo partitions its key space with consistent hashing; each physical node gets several "virtual nodes" (random points on the ring); count tuned to node capacity; a node owns keys between itself and predecessor; replicas = first N distinct physical nodes clockwise.
  Source: https://www.cs.cornell.edu/courses/cs5414/2017fa/papers/dynamo.pdf (also UCSB/Princeton copies) - confirmed via search-result summaries; PDF text not extractable by fetch tool. Section 4.2 reasons for vnodes (failed node's load spreads over many; new node takes a similar amount from many; heterogeneity) are from search summary + general knowledge; re-verify wording before quoting.
- Dynamo later revision: random tokens have downsides; alternative is Q equal-sized partitions decoupled from placement (strategy 3). Same source. Use as an "out of scope / aside".
- Cassandra 4.0 num_tokens default is 16 (older installs effectively 256 after vnodes default in 2.0; sources disagree on pre-4.0). More tokens = shares data with more peers = lower availability.
  Sources: https://cassandra.apache.org/doc/4.0/cassandra/configuration/cass_yaml_file.html ; https://cassandra.apache.org/doc/4.0/cassandra/getting_started/production.html ; https://thelastpickle.com/blog/2021/01/29/impacts-of-changing-the-number-of-vnodes.html
- libketama (memcached clients): each server hashed to 100-200 points on a 0..2^32 continuum; key goes to next point clockwise, wraps to first. Written to replace naive client key->server mapping.
  Source: https://www.metabrew.com/article/libketama-consistent-hashing-algo-memcached-clients ; https://github.com/RJ/ketama
- Envoy ring hash LB = "Ketama" hashing; min ring size / replication per host (1024 ring, 16 hosts = 64 each); needs a hash key from routing; Maglev is an alternative, less stable on host change.
  Source: https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/load_balancers

## Derived (arithmetic, verified in the check script, not a web claim)
- hash mod N -> mod N+1: a key keeps its node only if h mod N == h mod (N+1); for uniform hashes that is ~1/(N+1), so ~N/(N+1) of keys move (4->5: ~80%).
- Ring, adding the (N+1)th node: it takes over only the arcs just before its points; expected ~1/(N+1) of keys move (4->5: ~20%), all of them TO the new node, none shuffle between old nodes.
- Removing a node: only that node's keys move (~1/N), each to the next clockwise node (without vnodes all to ONE neighbour -> that neighbour can double its load).

## Not verified (do not state as fact in the lesson)
- Karger et al. 1997 bound (max load O(log N) x average with one point per node). Fetch of https://www.cs.princeton.edu/courses/archive/fall09/cos518/papers/chash.pdf returned binary. Lesson should say "can be several times the average" and show it with a seeded example, not cite the bound.
- Exact number of vnodes needed for e.g. <10% imbalance: depends on N and hash; use a seeded simulation in the check script, label "illustrative".

## Engine findings
- PrepFlow has a `ring` shape (scene.ts shapeRing): arcs are EQUAL slices, one per entry in `arcs`; key dots at fixed 0-1 positions; per-node static (no per-step override of arcs/keys); no lesson uses it yet. Steps can only `show` / hide nodes.
- PrepSim trace: vars/tape/frames, text only, no ring. PrepSim live: weighted paths over node boxes, no ring.

## Blocker 8cafa8ba3be0 — ring drawing (pilot-1)
- Root cause: PrepFlow `ring` drew equal arcs only, arcs/keys fixed per node, one key colour; PrepSim had no ring view.
- Alternatives: (a) existing engines only — O3/O4 weak, reinforces "equal arcs" misconception; (b) additive ring extension — all objectives, low cost, reusable; (c) new PrepSim kind — high cost, duplicates the ring.
- Chosen: (b). Reuse for db-replication-sharding, distributed-caching-redis, quorum-reads-writes, gossip-protocols-membership, leader-election-raft.
