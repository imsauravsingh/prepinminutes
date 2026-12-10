# Curriculum visualization matrix

All 4711 topics from the local curriculum DB (read-only, 2026-12-10). **First pass, keyword-classified** — every row is a proposal to review, not a decision.

## Engine rule

| Engine | Use when | Never for |
|---|---|---|
| PrepFlow | Parts connect and a request/data moves between them | Internals that change state step by step |
| PrepSim | State changes over time: queues, memory, structures, message order | Architecture, comparisons, facts |
| Board | Compare, classify, pick, recall | Anything that moves |
| Try It | "What happens if X breaks" — always attached to a diagram | Standalone |
| PrepMotion | Motion layer for all of the above | Deciding what is shown |

## Totals

| Engine | Topics | Share |
|---|---|---|
| Board | 2237 | 47% |
| PrepFlow | 1181 | 25% |
| PrepSim | 1069 | 22% |
| Try It | 224 | 4% |

| Visualization type | Topics |
|---|---|
| Flashcards / output prediction | 1742 |
| Architecture / request flow | 1126 |
| Memory / scope view | 257 |
| Timeline / queue sim | 254 |
| Classify / pick | 247 |
| What-if failure sim | 224 |
| State machine / lifecycle | 172 |
| Data-structure simulator | 157 |
| Scenario pick + flashcards | 141 |
| Index / storage structure | 113 |
| Comparison table (guided) | 107 |
| Sequence diagram | 65 |
| Flow diagram + live counters | 55 |
| Algorithm step trace | 51 |

## Proof-of-concept topics

| Topic | Engine | Visual |
|---|---|---|
| JS Event Loop | PrepSim | Timeline / queue sim |
| Closures | PrepSim | Memory / scope view |
| Promises | PrepSim | Timeline / queue sim |
| Node Request Lifecycle | PrepFlow | Request flow |
| React Virtual DOM | PrepSim | State machine / lifecycle (tree diff) |
| Binary Search | PrepSim | Algorithm step trace |
| DB Indexing | PrepSim | Index / storage structure |
| Kafka Producer-Consumer | PrepFlow | Flow diagram + live counters |
| Load Balancing | PrepFlow | Architecture (reference standard) |
| OAuth2 | PrepSim | Sequence diagram |

## AI System Design & GenAI Infra (100)

Board 42 · PrepFlow 34 · PrepSim 22 · Try It 2

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| AI Application Architecture | AI Application Data & Storage Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI Application Architecture | Conversation State & AI Memory | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| AI Application Architecture | Function Calling & Tool Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI Application Architecture | Multimodal AI Systems | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI Application Basics | AI Model Types, Capabilities & Selection | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| AI Application Basics | LLM APIs, Streaming & Structured Outputs | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| AI Application Basics | Prompt Engineering & Context Engineering | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| AI Infrastructure & Enterprise Platforms | Design a Large-Scale LLM Serving Platform | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI Infrastructure & Enterprise Platforms | Design a Multi-Tenant Enterprise AI Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI Infrastructure & Enterprise Platforms | Design an AI Observability & Evaluation Platform | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI Infrastructure & Enterprise Platforms | Design an Enterprise AI Gateway | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AI-Powered Applications | Design a Multimodal AI Assistant | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI-Powered Applications | Design a Real-Time AI Tutor | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI-Powered Applications | Design an AI Coding Assistant like GitHub Copilot | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI-Powered Applications | Design an AI Content Generation Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI-Powered Applications | Design an AI Interview Preparation Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| AI-Powered Applications | Design an AI Recommendation System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Agentic Architecture | Agent Planning, Delegation & Collaboration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Agentic Architecture | Agent-to-Agent Communication (A2A) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Agentic Architecture | Durable Agent Execution & State Recovery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Agentic Architecture | Long-Term Agent Memory & Personalization | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Advanced Agentic Architecture | Multi-Agent System Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Knowledge Architecture | Advanced RAG Architecture & Retrieval Patterns | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Advanced Knowledge Architecture | Agentic RAG Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Knowledge Architecture | GraphRAG & Knowledge Graphs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Advanced Knowledge Architecture | Long-Context vs RAG vs Fine-Tuning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Knowledge Architecture | Query Decomposition, Rewriting & Multi-Step Retrieval | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Agentic AI & Integration | AI Agents vs AI Workflows | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Agentic AI & Integration | AI Workflow Orchestration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Agentic AI & Integration | Agent Architecture & Execution Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Agentic AI & Integration | Agentic Design Patterns (ReAct, Reflection, Planning) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Agentic AI & Integration | Model Context Protocol (MCP) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Agentic AI Systems | Design a Multi-Agent Orchestration Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Agentic AI Systems | Design an AI Research Agent | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Agentic AI Systems | Design an AI Workflow Automation Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Agentic AI Systems | Design an Autonomous Software Engineering Agent | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Conversational AI Systems | Design a Personalized AI Assistant | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Conversational AI Systems | Design a Real-Time AI Voice Assistant | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Conversational AI Systems | Design an AI Chatbot like ChatGPT | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Conversational AI Systems | Design an AI Customer Support System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise AI Architecture | AI Architecture Patterns & Design Trade-offs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Enterprise AI Architecture | Multi-Tenant AI System Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Getting Started | AI System Requirements & Quality Attributes | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Getting Started | AI vs ML vs Deep Learning vs Generative AI | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Getting Started | Introduction to AI System Design & Architectural Thinking | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Knowledge & Retrieval Systems | Design a Large-Scale Enterprise RAG Platform | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Design an AI PDF & Document Assistant | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Design an AI Search Engine like Perplexity | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Knowledge & Retrieval Systems | Design an Enterprise Knowledge Assistant | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Document Ingestion, Parsing & Chunking | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | RAG Evaluation & Retrieval Quality | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Reranking & Retrieval Optimization | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Retrieval-Augmented Generation (RAG) | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Knowledge & Retrieval Systems | Semantic, Keyword & Hybrid Search | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Knowledge & Retrieval Systems | Vector Databases & Vector Indexing | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| LLM Foundations | Embeddings & Semantic Similarity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| LLM Foundations | LLM Training, Inference & Generation Parameters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| LLM Foundations | Large Language Models & Transformer Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| LLM Foundations | Tokenization, Tokens & Context Window | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Model Engineering & Architecture | Mixture of Experts (MoE) Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Model Engineering & Architecture | Model Fine-Tuning, LoRA & QLoRA | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Model Engineering & Architecture | Reasoning Models & Test-Time Compute | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 1: Security | AI Authentication, Authorization & Access Control | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 1: Security | Agent, Tool & MCP Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 1: Security | Data Poisoning & Model Supply Chain Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 1: Security | Multi-Tenant Data Isolation & AI Threat Modelling | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Pillar 1: Security | PII Protection, Data Privacy & Data Leakage Prevention | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Pillar 1: Security | Prompt Injection & Jailbreak Prevention | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 1: Security | Secure RAG & Document-Level Access Control | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | AI Governance, Compliance & Audit Trails | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | AI Guardrails & Input/Output Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | AI Policy Enforcement & Control Plane Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 2: Control | Agent Permissions, Sandboxing & Execution Boundaries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | Hallucination Mitigation, Grounding & Verification | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | Human-in-the-Loop & Approval Workflows | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 2: Control | Model, Prompt & Configuration Version Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Pillar 3: Observability | AI Logging, Metrics & Distributed Tracing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 3: Observability | Agent Execution Tracing & Tool Monitoring | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 3: Observability | LLM Monitoring & Inference Performance Metrics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 3: Observability | Model Quality Drift, Regression Detection & Alerting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 3: Observability | Online & Offline AI Evaluation Pipelines | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 3: Observability | RAG Observability & Retrieval Performance Monitoring | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Pillar 3: Observability | Token Usage, Cost Tracking & Usage Analytics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 4: Optimization | AI Caching — Exact, Semantic, Prefix & KV Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 4: Optimization | AI Cost Optimization, Token Budgets & Usage Limits | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 4: Optimization | Context Optimization, Prompt Compression & Pruning | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 4: Optimization | End-to-End AI Latency & Performance Optimization | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Pillar 4: Optimization | Inference Optimization, Batching & Speculative Decoding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 4: Optimization | Model Quantization & Knowledge Distillation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 4: Optimization | Smart Model Routing & Model Cascading | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pillar 5: Scalability | AI Capacity Planning, Fault Tolerance & Model Fallback | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 5: Scalability | AI Load Balancing, Rate Limiting & Backpressure | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 5: Scalability | Asynchronous AI Processing, Queues & Concurrency | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Pillar 5: Scalability | Distributed Inference & Model Parallelism | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 5: Scalability | GPU Architecture, Resource Management & Auto-Scaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 5: Scalability | LLM Serving, Deployment & LLMOps Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pillar 5: Scalability | Vector Database Scaling, Sharding & Replication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production AI Foundations | AI Gateway & LLM Proxy Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production AI Foundations | Introduction to the Five Pillars of AI Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production AI Foundations | LLM Evaluation & Quality Metrics | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |

## Angular (253)

Board 115 · PrepSim 74 · PrepFlow 38 · Try It 26

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Advanced DI | APP_INITIALIZER & provideAppInitializer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced DI | DI in Standalone Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced DI | Injection Context & runInInjectionContext | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced DI | Resolution Modifiers: Optional, Self, SkipSelf & Host | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced DI | Testing with DI Overrides | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Advanced Routing | Breadcrumbs & Route Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | Handling 404 & Redirects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | Named Outlets & Auxiliary Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | Route Reuse Strategy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | View Transitions with the Router | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Security | Authentication in Angular Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Security | JWT & Interceptors for Auth | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| App Security | Route Guards for Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Security | XSRF Protection with HttpClient | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Architecting Large Angular Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Facade Pattern in Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Feature-Based Structure & Domains | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Micro-Frontends with Module Federation in Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Migrating AngularJS to Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Migrating to Standalone & Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture | Nx Monorepos with Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Shared Libraries & Design Systems | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Smart vs Presentational Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Upgrading Angular Versions with ng update | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Basics | Components: Template, Class & Styles | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Control Flow: @if, @for & @switch | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Pipes: Built-in & Custom | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Property, Event & Two-Way Binding | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Standalone Components | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Templates & Interpolation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Change Detection | Change Detection & Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | ChangeDetectorRef: markForCheck & detectChanges | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | ExpressionChangedAfterItHasBeenChecked Errors | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | How Change Detection Works | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | Immutability & Change Detection | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | OnPush Change Detection | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | Running Outside the Angular Zone | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | Zone.js & NgZone | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Change Detection | Zoneless Angular | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Client Security | Angular's Built-in XSS Protection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Content Security Policy in Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Sanitisation & DomSanitizer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Template Injection Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Trusted Types in Angular | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Client Security | bypassSecurityTrust Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Angular Best Practices | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Code Review for Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | ESLint for Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Jest & Vitest in Angular | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Component Building | Build a Data Table with Sorting & Pagination | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Component Building | Build a Dynamic Form from JSON | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Reusable Modal with CDK Overlay | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Star Rating as a Custom Form Control | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Component Building | Build a Tabs Component with Content Projection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Toast Notification Service | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Todo App with Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Component Building | Build an Autocomplete with RxJS | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Component Building | Build an Infinite Scroll List | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Component Communication Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Components | Component Lifecycle Hooks | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Components | Content Projection with ng-content | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Host Bindings & Host Listeners | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Inputs & Outputs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Signal Inputs, Outputs & model() | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Components | Signal Queries: viewChild() & contentChild() | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Components | View Encapsulation & Styling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | ViewChild, ContentChild & Queries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Dependency Injection in Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Element vs Environment Injectors | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Dependency Injection | Hierarchical Injectors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Injection Tokens | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Multi Providers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Providers: useClass, useValue, useFactory & useExisting | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | Services & @Injectable | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Dependency Injection | inject() Function vs Constructor Injection | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Dependency Injection | providedIn: root & Tree-Shakable Providers | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Directives & Pipes | Attribute Directives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Directives & Pipes | Built-in Directives: NgClass & NgStyle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Directives & Pipes | Custom Pipes & Pure vs Impure | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Directives & Pipes | Custom Structural Directives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Directives & Pipes | Directive Composition API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Directives & Pipes | Writing Reusable UI Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Form Patterns | Accessible Forms in Angular | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Form Patterns | Displaying Validation Errors | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Form Patterns | Form State: dirty, touched & pristine | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Form Patterns | Large & Multi-Step Forms | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Form Patterns | Signal Forms (Experimental) | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| HTTP | Caching HTTP Responses | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | Error Handling for HTTP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | File Uploads & Progress | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | Functional Interceptors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | HTTP Interceptors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | HttpClient Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP | Retry & Timeouts | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| HTTP | WebSockets in Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Load Performance | Bundle Optimisation & Budgets | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Core Web Vitals in Angular Apps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Image Optimisation with NgOptimizedImage | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Lazy Loading & Code Splitting | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Preloading & Prefetching | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Tree Shaking & Standalone APIs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Load Performance | esbuild & the Application Builder | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Operators | Combination Operators: combineLatest, forkJoin & withLatestFrom | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Operators | Error Handling: catchError & retry | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Operators | Flattening Operators: switchMap, mergeMap, concatMap & exhaustMap | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Operators | Marble Diagrams & Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Operators | Schedulers in RxJS | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Operators | debounceTime & distinctUntilChanged | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Operators | shareReplay & Multicasting | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Performance & Debugging Challenges | Add @defer to a Heavy Page | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Add SSR & Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance & Debugging Challenges | Convert to OnPush | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Fix ExpressionChangedAfterItHasBeenChecked | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Fix a Hydration Mismatch | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance & Debugging Challenges | Fix a Slow Template | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Reduce Bundle Size | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Upgrade an App with ng update | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Virtualise a Large List | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Platform | Angular CLI & Workspace Structure | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Angular Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Angular Versions: 14 to 21 & What Changed | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | AngularJS vs Angular | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Platform | What Angular Is & Why It Exists | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Production & Debugging | Building & Deploying Angular Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | CI/CD for Angular Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | Debugging Change Detection Issues | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Production & Debugging | Debugging Production Angular Errors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Debugging with Angular DevTools | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Docker & Nginx for Angular | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Environment Config at Runtime | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Error Handling with ErrorHandler | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Error Monitoring & Logging in Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | PWAs & Service Workers in Angular | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reactivity & RxJS Challenges | Cancel Stale HTTP Requests | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Combine Multiple API Calls with forkJoin | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Convert Observables to Signals | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Fix a Subscription Memory Leak | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Polling with RxJS | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Real-Time Updates with WebSockets | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Search with debounceTime & switchMap | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Shopping Cart with Signals | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reactivity & RxJS Challenges | Undo/Redo with Signals | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Routing | Angular Router Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Child & Nested Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Functional Guards & Resolvers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Lazy Loading Routes & loadComponent | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Preloading Strategies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Guards: CanActivate, CanMatch & CanDeactivate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Input Binding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Parameters & Query Params | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Router Events | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & HTTP Challenges | Auth Guard with Redirect | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Auth Interceptor with Token Refresh | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Custom Async Validator | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | File Upload with Progress | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Global HTTP Error Handling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Lazy-Loaded Feature Routes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Multi-Step Reactive Form | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Resolver for Route Data | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing, Forms & HTTP Challenges | Unsaved Changes Guard | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Performance | Avoiding Expensive Template Expressions | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Deferrable Views for Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Memory Leaks in Angular Apps | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Runtime Performance | OnPush & Signals for Performance | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Runtime Performance | Performance Profiling with Angular DevTools | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Pure Pipes for Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Virtual Scrolling | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Web Workers in Angular | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | trackBy & @for track | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| RxJS Basics | Cold vs Hot Observables | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | Creation Operators | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | Observables, Observers & Subscriptions | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | Pipeable Operators: map, filter & tap | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | Subjects: Subject, BehaviorSubject & ReplaySubject | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | Unsubscribing & takeUntilDestroyed | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Basics | async Pipe | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Patterns | Memory Leaks from Subscriptions | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Patterns | Polling & Real-Time Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Patterns | RxJS for HTTP Calls | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| RxJS Patterns | Search with RxJS | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| SSR & Hydration | Event Replay | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Hybrid Rendering & Route-Level Render Modes | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Hydration & Incremental Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Platform Checks: isPlatformBrowser | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Prerendering & Static Generation | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Server-Side Rendering in Angular | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| SSR & Hydration | Transfer State & HTTP Caching on the Server | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Setup | Angular Style Guide | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | Bootstrapping an Angular App | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | Environments & Configuration | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | NgModules (Legacy) & Migrating to Standalone | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | TypeScript in Angular | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Signals | Interop: toSignal & toObservable | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Signals | Signal Pitfalls | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | Signal-Based Components | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | Signals Fundamentals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | Signals vs RxJS | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Signals | computed() Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | effect() & When to Use It | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | linkedSignal | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Signals | resource() & httpResource | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State & Architecture Challenges | Design a Reusable Component Library | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | Facade Service for a Feature | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | Micro-Frontend with Module Federation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | Migrate a Component to Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State & Architecture Challenges | Migrate a Module to Standalone | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | NgRx Signal Store | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State & Architecture Challenges | NgRx Store for a Feature | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | Nx Monorepo with Shared Library | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State & Architecture Challenges | Smart & Presentational Split | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State Management | Choosing a State Approach | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | Component Store | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | NGXS & Akita Overview | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | NgRx Effects | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | NgRx Entity | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | NgRx Signal Store | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State Management | NgRx Store: Actions, Reducers & Selectors | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | Normalising State | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | Service with Signals as a Store | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State Management | State Management Options in Angular | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Styling & UI | Angular Material | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Animations in Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | CDK: Overlay, Drag & Drop & Virtual Scroll | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Component Styles & :host | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Internationalisation with Angular i18n | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Tailwind with Angular | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Theming & Design Tokens in Angular | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Template-Driven & Reactive Forms | Async Validators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | Built-in & Custom Validators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | ControlValueAccessor & Custom Form Controls | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Template-Driven & Reactive Forms | Cross-Field Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | Dynamic Forms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | FormBuilder | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | Reactive Forms: FormControl, FormGroup & FormArray | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Template-Driven & Reactive Forms | Template-Driven Forms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template-Driven & Reactive Forms | Typed Reactive Forms | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Templates | @defer Blocks & Lazy Loading in Templates | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Templates | @let Template Variables | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Templates | Dynamic Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Templates | Structural Directives (Legacy *ngIf & *ngFor) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Templates | Template Reference Variables | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Templates | Template Type Checking | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Templates | ng-template & ngTemplateOutlet | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Testing | Component Harnesses | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | End-to-End Testing with Playwright & Cypress | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | TestBed Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Components | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Forms | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Routing & Guards | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing RxJS with Marble Tests | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Testing | Testing Services & HTTP with HttpTestingController | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testing Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Testing | Testing Strategy for Angular Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |

## Backend & Runtime Engineering (162)

PrepFlow 63 · PrepSim 56 · Board 42 · Try It 1

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| API Design & Contracts | API Batch & Bulk Operations | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | API Idempotency & Webhook Delivery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | API Request & Response Schema Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | API Versioning & Backward Compatibility | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | Error Responses & Problem Details | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | File Upload, Multipart Requests & Streaming | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| API Design & Contracts | OpenAPI / Swagger & Contract-First Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Design & Contracts | Pagination, Filtering & Sorting | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| API Design & Contracts | Resource Modelling & URL Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Protocols | API Gateways & Backend-for-Frontend (BFF) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Protocols | Choosing a Protocol: REST vs gRPC vs GraphQL vs SOAP | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| API Protocols | GraphQL: Schemas, Resolvers & DataLoader | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| API Protocols | REST API Design Principles | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Protocols | REST APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Protocols | Service-to-Service Communication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Protocols | gRPC & Protocol Buffers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | CORS, CSRF & Secure Headers | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Application & API Security | Dependency & Supply Chain Security | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | Encryption, Hashing & Digital Signatures | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | Input Validation, SQL Injection & XSS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | OWASP API Security Top 10 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | OWASP Top 10 for Backend | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application & API Security | SSRF & Broken Object-Level Authorization (BOLA) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Asynchronous I/O | Async/Await, Futures & Coroutines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Asynchronous I/O | Blocking vs Non-Blocking vs Async I/O | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Asynchronous I/O | Event Loop & Event-Driven Execution | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Asynchronous I/O | Non-Blocking I/O & Network Multiplexing | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Authentication | API Keys | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication | JWT Authentication | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication | Multi-Factor Authentication | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | OAuth 2.0 | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication | OpenID Connect | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Password Storage & Hashing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Session-Based Authentication | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Single Sign-On (SSO) | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authorization | Multi-Tenant Access Control | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authorization | RBAC vs ABAC vs ACL | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Authorization | Service-to-Service Auth (mTLS, Tokens) | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Backend Foundations | Client-Server Architecture & Backend Responsibilities | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Backend Foundations | Configuration, Environments & Secrets | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Backend Foundations | Introduction to Backend Engineering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Backend Foundations | Monolith vs Microservices vs Serverless | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Backend Foundations | Stateless vs Stateful Services | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Backend Foundations | Web Servers vs Application Servers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Background Jobs & Scheduling | Background Jobs & Worker Queues | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Background Jobs & Scheduling | Cron Jobs & Scheduled Tasks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Background Jobs & Scheduling | Long-Running Tasks & Job Status Tracking | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Parallelism | Distributed Locks & Fencing Tokens | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency & Parallelism | Optimistic vs Pessimistic Concurrency | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Concurrency & Parallelism | Race Conditions, Locks & Deadlocks | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency & Parallelism | Synchronization Primitives: Mutex, Semaphore & Atomic Operations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Parallelism | Worker Pools & Backpressure | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Engines & Transactions | ACID Isolation Levels & Concurrency Control | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Database Engines & Transactions | B-Trees, LSM-Trees & Index Tuning | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Database Engines & Transactions | ORM Internals & The N+1 Query Problem | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Deployment & Operational Readiness | Blue-Green, Canary & Zero-Downtime Deployments | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Operational Readiness | CI/CD for Backend Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Operational Readiness | Containers & Docker Basics for Backend | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | CRUD REST API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Centralized Error Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | File Upload Service | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Health Check & Config Service | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Easy | Paginated Search API | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Easy | Request Logging Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Request Validation Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Todo/Notes REST API with Auth | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | URL Shortener API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | User Authentication API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Go (Golang) Ecosystem | GMP Scheduler, Escape Analysis & Tri-Color GC | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Go (Golang) Ecosystem | Go Slices, Structs, Pointers & Receivers | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Go (Golang) Ecosystem | Goroutines, Channels & Context Pipelines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Hard | API Gateway with Auth & Rate Limiting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Concurrent Ticket Booking Backend | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Distributed Job Scheduler | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Hard | Event-Driven Order Processing (Outbox) | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Hard | Fault-Tolerant Message Consumer | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Hard | Large File Processing Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Multi-Tenant SaaS Backend | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Observable & Fault-Tolerant Backend Service | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Hard | Real-Time Chat Backend | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Reliable Payment Processing Backend | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| In-Memory Caching & State Management | Cache Invalidation & Stampede Defense | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Java & JVM Ecosystem | JVM Memory, JMM & Garbage Collection | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Java & JVM Ecosystem | Java Core, Collections & Generics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Java & JVM Ecosystem | Multithreading & Spring Boot Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Medium | Application Caching Layer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Background Job Queue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Medium | Notification Service (Email/SMS/Push) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Payment API with Idempotency | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Rate-Limited Public API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Refresh Token Rotation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Resilient Third-Party API Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Role-Based Access Control System | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Server-Sent Events Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Webhook Delivery Service | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Memory & Resource Management | Connection Pooling & Thread Starvation | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Resource Management | File Handles, Sockets & Resource Limits | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Resource Management | Garbage Collection Concepts | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Resource Management | Memory Allocation: Stack vs Heap | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Resource Management | Memory Leaks & Resource Cleanup | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Message Delivery & Processing | At-Most-Once, At-Least-Once & Exactly-Once Delivery | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Message Delivery & Processing | Dead Letter Queues & Poison Messages | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Message Delivery & Processing | Message Acknowledgement, Offset Management & Reprocessing | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Message Delivery & Processing | Message Deduplication | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Message Delivery & Processing | Message Ordering | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Message Delivery & Processing | Schema Evolution & Schema Registry | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Message Delivery & Processing | Transactional Outbox Pattern | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Message Queues & Brokers | Kafka vs RabbitMQ vs SQS | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Message Queues & Brokers | Message Queues: Concepts & Use Cases | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Message Queues & Brokers | Producers, Consumers & Consumer Groups | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Modern PHP Ecosystem | Modern PHP 8+ Types, Collections & OOP | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modern PHP Ecosystem | PHP-FPM Worker Model & Laravel IoC | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern PHP Ecosystem | Persistent Memory (Swoole) & Fibers | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Networking & Communication | DNS, Load Balancers & Reverse Proxies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | HTTP/1.1 vs HTTP/2 vs HTTP/3 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | Keep-Alive & Persistent Connections | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | OSI & TCP/IP Model for Backend Engineers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | TCP vs UDP & Connection Management | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | TLS/HTTPS & Certificates | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Node.js Server Runtime | Async Flows, Streams & Web Architecture | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Node.js Server Runtime | JS Core Scopes & Node.js Architecture | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Node.js Server Runtime | Libuv Event Loop, V8 Heap & Workers | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Observability & Debugging | Correlation IDs & Context Propagation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Debugging | Debugging Production Issues | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Debugging | Distributed Tracing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Debugging | Metrics, Dashboards & Alerting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Debugging | OpenTelemetry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Debugging | Structured Logging | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Traffic Management | Application-Level Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Traffic Management | Compression, Payload Size & Latency | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance & Traffic Management | Profiling & Performance Bottlenecks | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance & Traffic Management | Rate Limiting & Traffic Shaping | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Processes & Threads | Context Switching & Scheduling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Processes & Threads | OS Processes, Threads & Memory Atomics | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Processes & Threads | Thread-per-Request vs Event-Driven Servers | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Publish-Subscribe | Event-Driven Architecture & Domain Events | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Publish-Subscribe | Fan-Out, Topics & Subscriptions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Publish-Subscribe | Pub-Sub vs Point-to-Point | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Python Ecosystem | AsyncIO, Coroutines & Frameworks (FastAPI) | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Python Ecosystem | CPython GIL, Multiprocessing & Memory GC | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Python Ecosystem | Python Mechanics, Data Model & Dunder Idioms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time Communication | Polling vs Long Polling vs Server-Sent Events | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Real-Time Communication | Real-Time Presence & Notifications | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time Communication | WebSockets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time Communication | Webhooks & Callbacks | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reliability & Fault Tolerance | Bulkhead Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Reliability & Fault Tolerance | Circuit Breaker | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reliability & Fault Tolerance | Graceful Shutdown & Health Checks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability & Fault Tolerance | Retry Policies, Exponential Backoff & Jitter | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reliability & Fault Tolerance | Timeouts, Graceful Degradation & Fallbacks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Request-Response Lifecycle | Content Negotiation & Content Types | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Request-Response Lifecycle | Cookies, Sessions & State Handling | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Request-Response Lifecycle | HTTP Methods, Status Codes & Headers | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Request-Response Lifecycle | Request Lifecycle: Client to Server and Back | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Request-Response Lifecycle | Request Validation & Serialization | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Request-Response Lifecycle | Routing, Middleware & Request Pipelines | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Testing & Code Quality | Contract Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | End-to-End API Testing & Testcontainers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing & Code Quality | Integration Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Load & Performance Testing | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Testing & Code Quality | Mocking, Test Doubles & Test Data | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Unit Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |

## Behavioral, Leadership & Management (156)

Board 129 · PrepSim 14 · Try It 10 · PrepFlow 3

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Business Decisions | Aligning Engineering Decisions with Business Goals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Business Decisions | Data-Driven Decision Making | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Business Decisions | Decisions with Incomplete Information | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Business Decisions | Frugality & Cost-Conscious Engineering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Business Decisions | Measuring Business Outcomes & Return on Investment | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Common Openers | Questions to Ask the Interviewer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Common Openers | Tell Me About Yourself | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Common Openers | Why This Company & Why This Role | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Communication & Alignment | Active Listening & Asking Clarifying Questions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication & Alignment | Communicating Complex Technical Concepts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication & Alignment | Communicating Risks, Blockers & Bad News | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Communication & Alignment | Communicating with Non-Technical Stakeholders | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Communication & Alignment | Managing Stakeholder Expectations | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Company Frameworks | Amazon Leadership Principles & Bar Raiser | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Company Frameworks | Googleyness & Intellectual Humility | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Company Frameworks | Meta Core Values | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Company Frameworks | Microsoft Growth Mindset Culture | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Company Frameworks | Netflix Culture: Freedom & Responsibility | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Company Frameworks | Startup Culture-Fit Interviews | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Conflict & Feedback | Conflict with Your Manager | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Conflict & Feedback | Difficult Stakeholders & Escalation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Conflict & Feedback | Giving Difficult Feedback | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Conflict & Feedback | Receiving Critical Feedback | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Conflict & Feedback | Technical Disagreements & Disagree and Commit | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Customer Focus | Customer Obsession & Working Backwards | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Customer Focus | Product Thinking for Engineers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Customer Focus | Tech Debt vs Feature Delivery | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Customer Focus | Translating Customer Needs into Engineering Outcomes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A College or Internship Project | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Project You're Proud Of | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Small Mistake You Made | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Helped a Teammate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Improved a Process | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Learned Something Quickly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Met a Tight Deadline | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Received Feedback | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Easy | A Time You Went Beyond Your Role | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | A Time You Worked with Another Team | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Explaining Something Complex Simply | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Stating Your Salary Expectations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Why We Should Hire You | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Why You Are Leaving Your Current Job | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Your Strengths & Weaknesses | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Failure & Recovery | Major Project Failures & Architectural Regrets | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Failure & Recovery | Production Outages & Post-Mortem Leadership | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Failure & Recovery | Rebuilding Lost Trust | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Failure & Recovery | Taking Corrective Action & Preventing Recurrence | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Failure & Recovery | Your Biggest Mistake | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| HR Round Essentials | Career Goals: Where Do You See Yourself | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HR Round Essentials | Explaining Career Gaps, Job Changes & Reasons for Leaving | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HR Round Essentials | Strengths & Weaknesses | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HR Round Essentials | What the HR Round Evaluates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HR Round Essentials | Why Should We Hire You | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | A Decision You Regret | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | A Time You Had to Let Someone Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | An Ethical Dilemma at Work | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Delivering Bad News to Senior Leadership | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hard | Disagreeing with Senior Leadership | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hard | Driving an Organization-Wide Transformation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Evaluating the IC vs Management Career Path | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Hard | Growing an Engineer into a Senior Role | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Influencing Multiple Teams Without Authority | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Leading Through a Reorg or Layoff | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Managing an Underperformer | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hard | Rebuilding Trust After a Major Outage | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Hard | Resolving Conflict Between Two Teams | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hard | Setting a Multi-Year Technical Direction | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Turning Around a Failing Project | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hiring & Organization | Hiring Bar & Interview Loops | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hiring & Organization | Leading Remote & Distributed Teams | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hiring & Organization | Team Topologies & Reorganizations | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Hiring & Organization | Workforce Planning & Hiring Prioritization | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| How Behavioral Interviews Work | Behavioral vs Situational Interview Questions | Board | Comparison table (guided) | Differences read best side by side, row by row |
| How Behavioral Interviews Work | Common Behavioral Interview Mistakes | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| How Behavioral Interviews Work | Handling Follow-Up & Probing Questions | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| How Behavioral Interviews Work | Tailoring Stories Across Experience Levels & Roles | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| How Behavioral Interviews Work | What Interviewers Evaluate in Behavioral Rounds | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Influence | Driving Consensus Across Teams | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Influence | Ethical Leadership & Integrity | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Influence | Influence Without Authority | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Influence | Leading Without Being the Manager | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Learning & Adaptability | Adapting to Change & Reorgs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Learning & Adaptability | Growth Mindset & Self-Improvement | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Learning & Adaptability | Learning a New Technology Quickly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Learning & Adaptability | Recognizing Knowledge Gaps & Seeking Help | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Learning & Adaptability | Working Under Pressure | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Manager Round | Culture Alignment, Values & Culture Contribution | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Manager Round | What the Hiring Manager Round Evaluates | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Manager Round | Working Style, Management Expectations & Team Alignment | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Managing Up & Across | Balancing Team, Product & Business Priorities | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Managing Up & Across | Budget, Headcount & Resource Negotiation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Managing Up & Across | Executive Communication & Buy-In | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Managing Up & Across | Managing Managers | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Medium | A Conflict with a Teammate | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Medium | A Decision with Incomplete Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | A Project That Failed | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | A Time You Disagreed with Your Manager | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Medium | A Time You Missed a Deadline | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Changing Someone's Mind with Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Delivering Under Ambiguous Requirements | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Explaining a Gap in Your Career | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Justifying a Senior-Level Compensation Ask | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Leading a Production Incident | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Medium | Prioritizing Competing Requests | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Pushing Back on a Product Request | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Recognizing When to Seek Help & Escalate a Critical Blocker | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Medium | Responding to a Counter Offer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Saying No to a Stakeholder | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Mentorship & Culture | Knowledge Sharing: Tech Talks, Docs & Design Reviews | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Mentorship & Culture | Mentoring & Coaching Engineers | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Mentorship & Culture | Psychological Safety & Code Review Culture | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Offer & Logistics | Compensation Expectations & Negotiation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Offer & Logistics | Counter Offers & Resigning Professionally | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Offer & Logistics | Handling Multiple Offers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Offer & Logistics | Notice Period, Joining Date & Relocation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Organizational Impact | Balancing Team Needs with Organization-Wide Goals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Organizational Impact | Developing Technical Leaders & Successors | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Organizational Impact | Driving Cross-Organization Technical Initiatives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Organizational Impact | Establishing Technical Direction Across Multiple Teams | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Ownership | Accountability & Taking Responsibility for Outcomes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Ownership | Bias for Action vs Calculated Risk | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Ownership | Delivering Under Ambiguity | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Ownership | End-to-End Ownership & Unblocking Dependencies | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Ownership | Going Beyond Your Scope | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance & Delivery | Engineering Metrics: DORA & SPACE | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Delivery | Handling Layoffs & Difficult Announcements | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Delivery | Performance Management & PIPs | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance & Delivery | Performance Reviews, Promotions & Calibration | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Delivery | Setting Goals, OKRs & Measuring Team Outcomes | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Prioritization & Delivery | Driving a Project from Zero to Launch | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Prioritization & Delivery | Handling Missed Deadlines | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Prioritization & Delivery | Managing Risks, Expectations & Delivery Commitments | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Prioritization & Delivery | Prioritization & Scope Negotiation | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Prioritization & Delivery | Quality vs Speed Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Stories Without Work Experience | Answering Challenge Questions with Academic Examples | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Stories Without Work Experience | Hackathons, Open Source & Clubs as Evidence | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Stories Without Work Experience | Showing Ownership & Teamwork as a Fresher | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Stories Without Work Experience | Using College Projects & Internships as Stories | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storytelling | Building Your Story Bank | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storytelling | Demonstrating Individual Contribution in Team Projects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storytelling | Quantifying Engineering & Business Impact | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storytelling | STAR, CAR & SOAR Frameworks | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Storytelling | Structuring Clear & Concise Answers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Team Health & Growth | 1-on-1s, Career Pathing & Burnout Prevention | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Team Health & Growth | Building Inclusive & High-Performing Teams | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Team Health & Growth | Building a New Team from Scratch | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Team Health & Growth | Delegation & Empowering the Team | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Team Health & Growth | Handling Attrition & Retention | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Teamwork | Collaborating Across Time Zones | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Teamwork | Cross-Functional Collaboration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Teamwork | Helping & Unblocking Teammates | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Teamwork | Working with Difficult Teammates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Technical Strategy | Architectural Governance & Legacy Migration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Technical Strategy | Organizational Change & Transformation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Technical Strategy | Raising Engineering Standards | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Technical Strategy | Technical Vision & Multi-Year Roadmaps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |

## C# & .NET (287)

Board 139 · PrepFlow 70 · PrepSim 63 · Try It 15

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| .NET Patterns | Decorators & Pipeline Behaviours | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| .NET Patterns | Dependency Injection Patterns & Anti-Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| .NET Patterns | Mediator & Notifications | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| .NET Patterns | Options, Factory & Builder Patterns in .NET | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| .NET Patterns | Strategy Pattern & Keyed Services | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| .NET Patterns | Value Objects & Strongly-Typed IDs | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| .NET Vulnerabilities | CSRF & Antiforgery Tokens | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| .NET Vulnerabilities | Insecure Deserialization in .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| .NET Vulnerabilities | Over-Posting & Mass Assignment | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| .NET Vulnerabilities | SQL Injection & Parameterised Queries in .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| .NET Vulnerabilities | XSS & Encoding in Razor | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| APIs | API Versioning in ASP.NET Core | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | CORS in ASP.NET Core | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| APIs | Content Negotiation & JSON Options | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Filters: Action, Exception & Result | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Minimal APIs vs Controllers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Model Binding & Validation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | OpenAPI Documentation in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Output Caching & Response Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Problem Details & Error Handling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Rate Limiting Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | CRUD Minimal API with EF Core | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | Custom Middleware for Correlation IDs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | Fix N+1 in an EF Core Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | JWT Authentication & Policy Authorisation | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| ASP.NET Core & API Challenges | Pagination, Filtering & Sorting API | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| ASP.NET Core & API Challenges | Per-Client Rate Limiting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | Validation & Problem Details Responses | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| ASP.NET Core & API Challenges | Webhook Receiver with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | CQRS with MediatR | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Clean Architecture in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Domain-Driven Design in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Modular Monolith in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Repository & Unit of Work with EF Core | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Structuring Large .NET Solutions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Vertical Slice Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Clean Architecture Solution Layout | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Distributed Caching with Redis & HybridCache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Event-Driven Order Workflow with MassTransit | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture & Scaling Challenges | Migrate a .NET Framework App to .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Multi-Tenant ASP.NET Core API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor a Fat Controller with CQRS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Saga for Order Fulfilment | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Architecture & Scaling Challenges | Split a Monolith into Modules | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Transactional Outbox with EF Core | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Async & Concurrency Challenges | Background Job Processor with IHostedService | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Async & Concurrency Challenges | Fix an async Deadlock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Async & Concurrency Challenges | Parallel API Calls with Cancellation & Timeouts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async & Concurrency Challenges | Producer-Consumer with Channels | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async & Concurrency Challenges | Real-Time Notifications with SignalR | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Async & Concurrency Challenges | Retry with Polly & Exponential Backoff | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Async & Concurrency Challenges | Stream Large Results with IAsyncEnumerable | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async & Concurrency Challenges | Thread-Safe Cache with ConcurrentDictionary | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async & Concurrency Challenges | Throttle Concurrency with SemaphoreSlim | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Async/Await | Async Exception Handling & Fire-and-Forget | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | Async Streams: IAsyncEnumerable | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | Cancellation with CancellationToken | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | Deadlocks from .Result & .Wait() | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | How async/await Works: The State Machine | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | SynchronizationContext & ConfigureAwait | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | Tasks & the Task Parallel Library | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | Timeouts with Task.WhenAny & WaitAsync | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async/Await | ValueTask vs Task | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Authentication & Authorisation | ASP.NET Core Identity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Authentication in ASP.NET Core | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Entra ID (Azure AD) Integration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | JWT Bearer Authentication | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | OAuth2 & OpenID Connect in .NET | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Policy-Based & Resource-Based Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | .editorconfig & Code Style | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | C# Best Practices & Code Review | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Code Coverage with Coverlet | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Mutation Testing with Stryker.NET | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Nullable Warnings as a Quality Gate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Roslyn Analyzers & Code Analysis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Choosing the Right Collection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Concurrent Collections | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | IEnumerable vs ICollection vs IList | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Collections | Immutable & Frozen Collections | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Iterators & yield return | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | List, Dictionary & HashSet Internals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core | ASP.NET Core Request Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core | Configuration & the Options Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Core | Dependency Injection: Transient, Scoped & Singleton Lifetimes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Core | Environments & Feature Flags | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core | Generic Host & Program.cs Startup | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Core | Kestrel Web Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core | Middleware: Order & Custom Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core | Routing & Endpoint Routing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Allocation-Free Parser with Span<T> | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Build a Simple DI Container | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Custom IEnumerable with yield | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Immutable Domain Model with Records | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Implement IDisposable Correctly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Implement a Generic LRU Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core C# Challenges | LINQ Query Transformations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core C# Challenges | Pattern-Matching Rules Engine | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Core C# Challenges | Predict the Output: Boxing, Equality & Closures | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Debugging Deadlocks & Hangs | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging | Debugging in Visual Studio & Rider | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Diagnosing Thread Pool Starvation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging | High CPU Investigations in .NET | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Memory Dumps with dotnet-dump | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Reading Stack Traces & Exception Logs | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | dotnet-counters & dotnet-trace | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Add OpenTelemetry Tracing to a Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Diagnose High CPU in Production | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Find a Memory Leak with dotnet-dump | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix HttpClient Socket Exhaustion | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Fix Slow EF Core Queries | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix Thread Pool Starvation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging & Production Challenges | Graceful Shutdown on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Reduce Allocations in a Hot Path | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Shrink Startup Time with Native AOT | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Deployment & Delivery | .NET Version Upgrades in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | .NET on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | CI Pipelines for .NET Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Deploying to Azure App Service & Azure Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Docker Images for .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Publishing: Framework-Dependent vs Self-Contained | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Serverless .NET on AWS Lambda | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed .NET | .NET Aspire for Distributed Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed .NET | Idempotent Message Consumers in .NET | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Distributed .NET | Microservices with .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed .NET | Migrating from .NET Framework to Modern .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed .NET | Multi-Tenancy in ASP.NET Core | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed .NET | Sagas & Process Managers in .NET | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Distributed .NET | Transactional Outbox Implementation in .NET | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| EF Core | Change Tracking & AsNoTracking | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | DbContext Lifetime & Pooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | EF Core Fundamentals: DbContext & Entities | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | EF Core vs Dapper | Board | Comparison table (guided) | Differences read best side by side, row by row |
| EF Core | Loading: Eager, Lazy & Explicit | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | Migrations in EF Core | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | N+1 Queries in EF Core | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | Raw SQL, Compiled Queries & Bulk Operations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | Relationships & Navigation Properties | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| EF Core | Transactions & Concurrency Tokens | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Errors & Resources | Attributes & Reflection Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Errors & Resources | Checked Arithmetic & Overflow | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Resources | Custom Exception Design | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Errors & Resources | Exceptions & Exception Filters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Resources | IAsyncDisposable & await using | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Errors & Resources | IDisposable & the using Statement | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Resources | Result Pattern vs Exceptions | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Execution | Assemblies, Loading & AssemblyLoadContext | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | Native AOT | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | ReadyToRun & Startup Performance | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Execution | Reflection, Emit & Source Generators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | The CLR: JIT, Tiered Compilation & PGO | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | Type System: Method Tables & Object Headers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions & Modern Features | Collection Expressions (C# 12) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Modern Features | Delegates, Func & Action | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Modern Features | Events in C# | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Modern Features | Lambdas & Closures | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Modern Features | Pattern Matching in Depth | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Functions & Modern Features | Tuples & Deconstruction | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Modern Features | ref, out, in & ref readonly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Modern Features | required Members & Object Initialisers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Generics | Covariance & Contravariance | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generic Math & Static Abstracts | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generics & Constraints | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Span<T>, Memory<T> & ReadOnlySpan | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Generics | ref struct & Stack-Only Types | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Hardening | Cryptography APIs in .NET | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Hardening | Data Protection API & Key Management | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hardening | HTTPS, HSTS & Security Headers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hardening | NuGet Supply Chain Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | Secrets: User Secrets, Key Vault & Environment Variables | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Hosting & Clients | Hosting Behind IIS, Nginx & Reverse Proxies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hosting & Clients | HttpClientFactory & Typed Clients | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hosting & Clients | Resilience with Polly & Microsoft.Extensions.Resilience | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hosting & Clients | Worker Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Serialisation | Dates & Time: DateTime, DateTimeOffset & TimeProvider | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Serialisation | Decimal, Money & Numeric Precision | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Serialisation | Globalisation & Culture Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Serialisation | Regular Expressions & Source-Generated Regex | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Serialisation | Streams, Files & System.IO.Pipelines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| I/O & Serialisation | System.Text.Json vs Newtonsoft.Json | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Integrations | Azure Service Bus & Event Hubs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Integrations | File & Blob Storage in .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Kafka & RabbitMQ Clients in .NET | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Messaging with MassTransit & NServiceBus | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Receiving & Verifying Webhooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| LINQ | Deferred vs Immediate Execution | Board | Comparison table (guided) | Differences read best side by side, row by row |
| LINQ | Expression Trees | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| LINQ | Grouping, Joins & Aggregation in LINQ | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| LINQ | IEnumerable vs IQueryable | Board | Comparison table (guided) | Differences read best side by side, row by row |
| LINQ | LINQ Fundamentals: Query vs Method Syntax | Board | Comparison table (guided) | Differences read best side by side, row by row |
| LINQ | LINQ Performance Pitfalls | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| LINQ | Writing Custom LINQ Operators | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Control Flow & Pattern-Based switch | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Language Basics | Nullable Value Types & Nullable Reference Types | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Operators, Casting & Boxing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Strings, StringBuilder & Interpolation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Value Types vs Reference Types | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Variables, var, const & readonly | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Memory & GC | ArrayPool, MemoryPool & Reducing Allocations | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Finalizers & SafeHandle | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Garbage Collector: Generations 0, 1 & 2 | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Large Object Heap & Pinned Object Heap | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Memory Leaks in .NET: Events, Statics & Caches | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Stack vs Heap in .NET | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Weak References & ConditionalWeakTable | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & GC | Workstation vs Server GC & GC Settings | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Networking | HTTP/2 & HTTP/3 in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | HttpClient Internals & Socket Exhaustion | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Microsoft.Extensions Libraries Overview | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Serialisation Formats: Protobuf & MessagePack | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Networking | Sockets & TCP in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Timers: PeriodicTimer & Timer Types | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Health & Readiness Checks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Logging with ILogger & Serilog | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics with System.Diagnostics.Metrics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Structured Logging & Log Levels | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Other Data Stores | Caching: IMemoryCache, IDistributedCache & HybridCache | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Other Data Stores | Dapper & ADO.NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Other Data Stores | MongoDB with .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Other Data Stores | Redis with StackExchange.Redis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Allocation-Free Code with Span & Pooling | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Async Performance & ValueTask | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Benchmarking with BenchmarkDotNet | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Caching Strategies in .NET | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | EF Core Query Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | GC Tuning for Throughput & Latency | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Profiling with dotTrace & Visual Studio | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Startup Time & Native AOT Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Performance | String & StringBuilder Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | System.Text.Json Performance & Source Generation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Pipelines & Background Work | Background Services & IHostedService | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pipelines & Background Work | Producer-Consumer Pipelines | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Pipelines & Background Work | System.Threading.Channels | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Pipelines & Background Work | TPL Dataflow | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform | .NET Framework vs .NET (Core) vs Mono | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Platform | .NET Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | .NET Versions, LTS vs STS & Support Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Platform | How C# Compiles: Roslyn, IL & the CLR | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What .NET Is: Runtime, SDK & Languages | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time & UI | Blazor Overview: Server vs WebAssembly | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Real-Time & UI | GraphQL with Hot Chocolate | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Real-Time & UI | Razor Pages & MVC Views | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time & UI | SignalR & Real-Time Communication | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Real-Time & UI | Static Files & Response Compression | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Real-Time & UI | gRPC in .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Graceful Shutdown in .NET Hosts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Incident Debugging for .NET Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing .NET APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability | Resilience Patterns in Production .NET Services | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Runtime Behaviour | Exceptions & Their Runtime Cost | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Runtime Behaviour | Interop: P/Invoke & Native Libraries | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Runtime Behaviour | Struct Layout & Unsafe Code | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Runtime Behaviour | Thread Pool Internals & Starvation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Testing | Architecture Tests with NetArchTest | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Integration Tests with Testcontainers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Integration Tests with WebApplicationFactory | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking with Moq & NSubstitute | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | NUnit & MSTest Compared | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Testing | Snapshot Testing with Verify | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Test Data with AutoFixture & Bogus | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Async & Time-Dependent Code | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing EF Core: In-Memory, SQLite & Real Databases | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Testing | xUnit Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Threads & Synchronisation | Interlocked, volatile & the .NET Memory Model | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Threads & Synchronisation | Parallel.For, PLINQ & Data Parallelism | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Threads & Synchronisation | SemaphoreSlim, Mutex & ReaderWriterLockSlim | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Threads & Synchronisation | Thread Safety & Race Conditions in .NET | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Threads & Synchronisation | ThreadLocal & AsyncLocal State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Threads & Synchronisation | Threads vs Tasks vs Thread Pool | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Threads & Synchronisation | lock, Monitor & the Lock Type (.NET 9) | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Tooling & Projects | Configuration: appsettings, Environments & Options | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Projects | NuGet Packages & Central Package Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Tooling & Projects | Projects, Solutions & the .csproj File | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Tooling & Projects | Target Frameworks & Multi-Targeting | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Tooling & Projects | The dotnet CLI: new, build, run & test | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Access Modifiers & sealed | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Classes, Structs & Records | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Default Interface Methods & Static Abstract Members | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Equality: Equals, GetHashCode & IEquatable | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Extension Methods & Extension Members (C# 14) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Inheritance, Abstract Classes & Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Partial Classes & Partial Members | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Primary Constructors (C# 12) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & OOP | Properties, Indexers & Init-Only Setters | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |

## Cloud, DevOps & SRE (249)

PrepFlow 135 · Board 89 · PrepSim 20 · Try It 5

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| AWS Enterprise Cloud Architecture | AWS Enterprise Architecture: Organizations, Control Tower, SCPs & Transit Gateway | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AWS Enterprise Cloud Architecture | AWS Managed Compute & Kubernetes: EKS Architecture, Node Groups & Karpenter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AWS Enterprise Cloud Architecture | AWS Managed Data & Event Services: RDS Aurora, S3 Storage Tiers, DynamoDB & EventBridge | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AWS Enterprise Cloud Architecture | AWS Networking & Identity: VPC, Subnets, Gateways, Security Groups & IAM | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| AWS Enterprise Cloud Architecture | AWS Security Governance, Disaster Recovery & Multi-Region Resilience | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Integration | Event Routing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Integration | Message Queues | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Application Integration | Publish-Subscribe Messaging | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Integration | Workflow Orchestration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Architecture Patterns | Cloud Architecture Principles & Trade-offs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Patterns | Cloud Migration Strategies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Patterns | Cloud Resource Quotas & Service Limits | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Patterns | High Availability & Multi-Zone Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Patterns | Landing Zones & Resource Organization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Patterns | Multi-Region & Multi-Cloud Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Azure Enterprise Cloud Architecture | Azure Enterprise Landing Zones, Hub-Spoke Peering & Azure Front Door | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Azure Enterprise Cloud Architecture | Azure Governance, Policy, Microsoft Defender & Multi-Region Resilience | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Azure Enterprise Cloud Architecture | Azure Kubernetes Service (AKS): Architecture, Azure CNI & Managed Identities | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Azure Enterprise Cloud Architecture | Azure Managed Data, Integration & Serverless: Cosmos DB, Key Vault, Service Bus & Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Azure Enterprise Cloud Architecture | Azure Subscriptions, Entra ID, Virtual Networks (VNets) & NSGs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compliance & Governance | Audit Logging & Cloud Governance | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compliance & Governance | Cloud Security Posture Management | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compliance & Governance | Compliance Frameworks: SOC 2, ISO 27001 & HIPAA | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compliance & Governance | Network Segmentation & Defense in Depth | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compliance & Governance | Vulnerability & Patch Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Compute | Compute Autoscaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compute | Compute Selection & Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Compute | Container Registry | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compute | Managed Containers | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Compute | Managed Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compute | Serverless Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compute | Spot & Preemptible Instances | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compute | Virtual Machines & Instance Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Configuration Management | Ansible, Chef & Puppet | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Configuration Management | Golden Images & Packer | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Configuration Management | Immutable vs Mutable Infrastructure | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Containers | Container Registries & Image Tagging | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Containers | Container Runtimes: OCI, containerd & runc | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Containers | Containers vs Virtual Machines | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Containers | Docker Compose | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Containers | Docker Networking & Volumes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Containers | Dockerfile Engineering & Image Hardening | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Continuous Delivery | Continuous Delivery vs Continuous Deployment | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Continuous Delivery | Database Migrations in Pipelines | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Continuous Delivery | Feature Flags & Dark Launches | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Continuous Delivery | Progressive Delivery: Canary, Blue-Green & Argo Rollouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Continuous Delivery | Release Management & Rollback | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Continuous Integration | Branching Strategies & Trunk-Based Development | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Continuous Integration | Build Artifacts, Repositories & Promotion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Continuous Integration | CI Pipelines: GitHub Actions, Parallelization & Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Continuous Integration | Jenkins, GitLab CI & CI Tool Comparison | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Continuous Integration | Pipeline Security, Secrets & Permissions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Continuous Integration | Test Automation in Pipelines | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Cloud Deployment Models: Public, Private, Hybrid & Multi-Cloud | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Cloud Service Models: IaaS, PaaS & SaaS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | DORA Metrics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | DevOps Culture & CALMS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Introduction to DevOps & SRE | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Regions, Availability Zones & Edge Locations | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Shared Responsibility Model | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DevOps & Cloud Foundations | Virtualization & Hypervisors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Bash Script for Log Rotation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | CI Pipeline for a Web Application | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Cloud Application Monitoring | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Cloud Identity & Least-Privilege Access | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Cloud Serverless REST API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Cloud Static Website Deployment | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Cloud Web Application Deployment | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Configure Docker Networking & Persistent Volumes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Configure HTTPS with Let's Encrypt | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Configure Kubernetes ConfigMaps & Secrets | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Configure Nginx as a Reverse Proxy | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Configure a CI Pipeline with Automated Testing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Create a Helm Chart | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Debug DNS & Network Connectivity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Debug a CrashLoopBackOff Pod | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Easy | Deploy an Application to Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Prometheus & Grafana Monitoring Setup | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Provision a Virtual Network with Terraform | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Easy | Troubleshoot Linux CPU, Memory & Disk Issues | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Easy | Write a Production Dockerfile | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| FinOps | Cloud Budgets, Forecasting & Anomaly Detection | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FinOps | Cloud FinOps & Cost Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FinOps | Cloud Pricing & Commitment Models | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FinOps | Cloud Unit Economics & Resource Utilization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FinOps | Kubernetes Cost Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FinOps | Tagging, Cost Allocation & Showback | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| GCP Enterprise Cloud Architecture | GCP Enterprise Networking: Shared VPC, VPC Service Controls & Cloud Armor | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GCP Enterprise Cloud Architecture | GCP Fleet Management, Security Command Center & Multi-Region SRE | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GCP Enterprise Cloud Architecture | GCP Managed Data, Messaging & Serverless: Cloud Spanner, Cloud SQL, Pub/Sub & Cloud Run | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| GCP Enterprise Cloud Architecture | GCP Resource Hierarchy, IAM Policies, VPC Networks & Firewall Rules | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| GCP Enterprise Cloud Architecture | Google Kubernetes Engine (GKE): Autopilot vs Standard & GKE Networking | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GitOps | Advanced GitOps: ApplicationSets & Multi-Cluster | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GitOps | Environment Promotion Strategies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| GitOps | GitOps Core: Argo CD & Flux | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Build an Internal Developer Platform | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Cloud Architecture & Cost Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Cloud Distributed Application Troubleshooting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Cloud Highly Available Three-Tier Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Cloud Multi-Region Disaster Recovery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Cloud Secure Resource Organization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Design a Highly Available CI/CD Platform | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Disaster Recovery Plan & Failover Drill | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Incident Response Simulation (SEV-1) | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Hard | Kubernetes Platform for 100+ Teams | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Migrate a Monolith to Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Multi-Cluster Kubernetes Fleet | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Multi-Region Active-Active Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Multi-Tenant Observability Platform | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Optimize a Large Cloud Infrastructure Bill | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Secure Multi-Environment Cloud Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Secure Software Supply Chain Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Troubleshoot a Cascading Production Failure | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Hard | Zero Trust Network for Microservices | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Zero-Downtime Kubernetes Cluster Upgrade | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| IaC & Terraform | Dependency Graph & Resource Lifecycle | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| IaC & Terraform | IaC Principles: Declarative vs Imperative | Board | Comparison table (guided) | Differences read best side by side, row by row |
| IaC & Terraform | IaC Secrets Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| IaC & Terraform | IaC Testing & Policy Checks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| IaC & Terraform | Native vs Cross-Platform IaC | Board | Comparison table (guided) | Differences read best side by side, row by row |
| IaC & Terraform | OpenTofu Concepts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| IaC & Terraform | Pulumi & Programming-Based IaC | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| IaC & Terraform | Remote Backends & State Locking | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| IaC & Terraform | Terraform Core | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| IaC & Terraform | Terraform Modules & Terragrunt | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| IaC & Terraform | Terraform State, Imports & Drift | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Identity & Access | Cloud IAM: RBAC, ABAC & Least Privilege | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Identity & Access | Kubernetes RBAC & Service Accounts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Identity & Access | SSO & Federated Access | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Identity & Access | Workload Identity & Zero Trust | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Incident Management | Blameless Post-Mortems & Root Cause Analysis | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Incident Management | Distributed System Troubleshooting | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Incident Management | Escalation Policies & On-Call Health | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Incident Management | Incident Management & On-Call | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Kubernetes Architecture | Cluster Upgrades & Lifecycle Management | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Kubernetes Architecture | ConfigMaps, Secrets & Environment Configuration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Kubernetes Control Plane Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Kubernetes Fundamentals: Pods, ReplicaSets & Deployments | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Kubernetes High Availability & etcd Recovery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Kubernetes Security & Pod Security Standards | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Namespaces, Labels & Resource Quotas | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Architecture | Pod Lifecycle, Probes, Eviction & QoS | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Kubernetes Networking | Ingress & Gateway API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Networking | Multi-Cluster Networking | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Networking | Network Policies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Networking | Service Discovery & CoreDNS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Networking | Service Mesh | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Kubernetes Networking | Services, kube-proxy & CNI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Linux & Systems | Bash Scripting & Automation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Filesystem, Permissions & Users | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Linux Fundamentals & the Shell | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Linux Kernel & System Calls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Linux Troubleshooting Tools: top, ps, lsof, strace, ss & tcpdump | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Namespaces & cgroups | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Linux & Systems | Package Management & Services | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Linux & Systems | Process Management, Signals & systemd | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Linux & Systems | System Performance: CPU, Memory, Disk & I/O | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Medium | Automated Deployment Rollback | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Autoscale a Service on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Blue-Green Deployment Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Centralized Logging Stack | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Medium | Cloud Asynchronous Processing System | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Cloud Containerized Application Deployment | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Cloud Event-Driven File Processing | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Medium | Cloud Scalable Web Application | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Debug High Latency in Production | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Medium | Distributed Tracing with OpenTelemetry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | GitOps Setup with Argo CD | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Medium | Implement Kubernetes RBAC & Network Policies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Multi-Environment Promotion Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Recover Terraform State & Resolve Drift | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Reusable Terraform Module Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Medium | SLOs & Burn-Rate Alerts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Secrets Management with Vault | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Medium | Secure Cloud Network | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Troubleshoot Kubernetes Networking & DNS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Zero-Downtime Database Migration | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Networking | DNS Resolution & Records | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | IP Addressing, Subnetting & CIDR | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Linux Packet Flow & Firewalls | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Networking | Load Balancing: L4 vs L7 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | OSI & TCP/IP for DevOps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Proxies, Reverse Proxies & NAT | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | TCP Connection Lifecycle, UDP & Congestion Control | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Networking | TLS, Certificates & PKI | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Networking | eBPF | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | API Gateway & API Management | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | CDN & Edge Delivery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | Cloud DNS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | Cloud Load Balancers & Global Traffic | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | Cloud Network Security & Firewalls | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Networking & Content Delivery | Private Endpoints & Service Access | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | Routing, NAT & Transit Gateways | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | VPN, Peering & Dedicated Connectivity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Content Delivery | Virtual Networks & Subnets | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Alerting Strategy & Alert Fatigue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Centralized Logging & Telemetry Cost | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Dashboards with Grafana | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Distributed Tracing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Golden Signals, RED & USE Methods | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Observability | Observability Fundamentals: Metrics, Logs & Traces | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Prometheus & PromQL | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | SLO Burn-Rate Alerting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform Engineering | Developer Experience Metrics | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform Engineering | Developer Portals & Software Catalogs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform Engineering | Golden Paths, Self-Service & Platform APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform Engineering | Multi-Tenancy in Shared Platforms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform Engineering | Platform Engineering & Internal Developer Platforms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Resilience & Disaster Recovery | Backup & Restore Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Resilience & Disaster Recovery | Business Continuity Planning | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Resilience & Disaster Recovery | Chaos Engineering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Resilience & Disaster Recovery | Disaster Recovery: RPO, RTO & Failover | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Secrets & Encryption | Certificate Management & cert-manager | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Secrets & Encryption | Encryption at Rest & in Transit | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Secrets & Encryption | Secrets Management: Vault, KMS & Rotation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Site Reliability Engineering | Availability Calculations & Reliability Trade-offs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Site Reliability Engineering | Capacity Planning | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Site Reliability Engineering | Production Readiness Reviews | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Site Reliability Engineering | Runbooks & Operational Automation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Site Reliability Engineering | SLIs, SLOs, SLAs & Error Budgets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Site Reliability Engineering | SRE Principles & Toil Reduction | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Storage & Databases | Backups, Snapshots & Lifecycle Policies | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Storage & Databases | Block Storage | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Storage & Databases | File Storage | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Databases | Managed Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Storage & Databases | Managed NoSQL Databases | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Storage & Databases | Managed Relational Databases | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Storage & Databases | Object Storage | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Databases | Storage & Database Selection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Extensibility | Helm Charts & Packaging | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Extensibility | Kustomize & Manifest Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Storage & Extensibility | Operators & Custom Resource Definitions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Storage & Extensibility | Persistent Volumes, Storage Classes & CSI | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Extensibility | StatefulSets & Persistent Workloads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage & Extensibility | Volume Snapshots | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | Admission Controllers & Policy-as-Code | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | Container Image Scanning | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | DevSecOps: Shifting Security Left | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | Runtime Security & Threat Detection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | SBOM & Artifact Signing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain & Policy | SLSA & Build Provenance | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Workloads & Scheduling | Jobs, CronJobs & DaemonSets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Workloads & Scheduling | Kubernetes Troubleshooting & Debugging | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Workloads & Scheduling | Node Autoscaling: Cluster Autoscaler & Karpenter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Workloads & Scheduling | Resource Requests, Limits & Right-Sizing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Workloads & Scheduling | Rolling Updates & Rollbacks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Workloads & Scheduling | Scheduling, Affinity, Taints & Tolerations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Workloads & Scheduling | Workload Autoscaling: HPA, VPA & KEDA | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |

## Data Engineering & Big Data Systems (30)

PrepFlow 15 · PrepSim 11 · Board 3 · Try It 1

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Apache Kafka & Distributed Log Streaming | Apache Kafka Storage Internals: Commit Log, Partitions & Zero-Copy I/O | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Apache Kafka & Distributed Log Streaming | Consumer Groups, Partition Assignment & Rebalance Protocols | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Apache Kafka & Distributed Log Streaming | Kafka Delivery Guarantees: Exactly-Once Semantics (EOS) & Schema Registry | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Apache Spark Engine Architecture & Optimization | Spark Core Architecture: DAG Execution, Stages, Tasks & Shuffle Mechanics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Apache Spark Engine Architecture & Optimization | Spark Optimization: Join Strategies, Data Skew & Memory Management | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Apache Spark Engine Architecture & Optimization | Spark Structured Streaming: Micro-Batching, State Stores & Triggers | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Columnar Storage, Serialization & Object Stores | Columnar Storage Formats: Apache Parquet, ORC, Avro & Compression | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Columnar Storage, Serialization & Object Stores | Object Storage Performance, S3/GCS Throughput & The Small File Problem | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Data Contracts, Quality, Observability & Security | Data Contracts, Schema Enforcement & Automated Quality Testing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Contracts, Quality, Observability & Security | Data Lineage, Metadata Catalogs & Compliance (GDPR / CCPA) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Contracts, Quality, Observability & Security | Data Observability, Freshness & Pipeline SLAs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Contracts, Quality, Observability & Security | Data Security, Privacy & Access Control (RBAC/ABAC & Masking) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Dimensional Modeling & Cloud Data Warehouses | Cloud Data Warehouses: Snowflake Micro-Partitioning & BigQuery Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Dimensional Modeling & Cloud Data Warehouses | Kimball Dimensional Modeling: Star Schemas, Conformed Dimensions & SCDs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Dimensional Modeling & Cloud Data Warehouses | Large-Scale Analytical Query Tuning & Physical Schema Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed Query Engines & Federation | Distributed SQL Query Execution: Trino (Presto) Architecture & Connectors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed Query Engines & Federation | Vectorized In-Memory Execution: DuckDB & Apache Arrow | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Lakehouse Architecture, Operations, FinOps & Data Products | Data Platform Cloud FinOps, Compute Rightsizing & Cost Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Lakehouse Architecture, Operations, FinOps & Data Products | Data Platform Production Incidents, Pipeline Debugging & Disaster Recovery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Lakehouse Architecture, Operations, FinOps & Data Products | Data Products, Data Mesh & Data Platform Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Lakehouse Architecture, Operations, FinOps & Data Products | Modern Big Data Architecture: Lambda vs. Kappa vs. Unified Lakehouse | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Modern Orchestration, Ingestion & Transformations | Apache Airflow Architecture: Schedulers, Executors & Idempotent DAGs | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Modern Orchestration, Ingestion & Transformations | Batch Data Ingestion, APIs, Connectors & Incremental Loading (CDC) | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Modern Orchestration, Ingestion & Transformations | Data Transformations with dbt: Medallion Architecture & Testing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Open Lakehouse Table Formats (Iceberg & Delta Lake) | Apache Iceberg Architecture: Metadata Trees, ACID & Partition Evolution | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Open Lakehouse Table Formats (Iceberg & Delta Lake) | Delta Lake & Apache Hudi: Transaction Logs, Compaction & Time Travel | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| SQL & Data Engineering Programming | Advanced SQL, Query Execution & Optimization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL & Data Engineering Programming | Python for Data Engineering & Data Processing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Stateful Stream Processing with Apache Flink | Event Time, Watermarks, Windowing & Out-of-Order Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Stateful Stream Processing with Apache Flink | Flink State Management, RocksDB & Asynchronous Barrier Checkpointing | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |

## Data Structures & Algorithms (51)

PrepSim 47 · Board 4

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Arrays & Intervals | 2D Matrix | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Intervals | Intervals | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Intervals | Kadane's Algorithm | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Intervals | Prefix Sums | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Arrays & Intervals | Sliding Window | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Arrays & Strings | Anagrams & Frequency Counting | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Strings | Arrays & Hashing Basics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Strings | String Parsing & Palindromes | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Strings | Two Pointers | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Binary Search | Binary Search on Answer | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Binary Search | Rotated & Modified Arrays | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Core Tools | Classic Binary Search | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Core Tools | Recursion Basics | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Core Tools | Stack Foundations | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| DP & Backtracking | 1D Dynamic Programming & LIS | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DP & Backtracking | Backtracking | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DP & Bits | Bit Manipulation | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DP & Bits | DP on Subsequences & Stocks | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DP & Bits | Knapsack, Grid & String DP | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Expert Extras | Math & Number Theory | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Expert Extras | Median of Two Sorted Arrays | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Expert Extras | Monotonic Deque & Circular Queue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Expert Extras | Segment Tree & Fenwick Tree | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Expert Extras | Serialize & Largest BST | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Getting Started | Big-O & Complexity | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Getting Started | How to Approach a Coding Round | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Graphs | Cycle Detection & Bipartite Graphs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graphs | Graph Traversals & Islands | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graphs | Minimum Spanning Tree | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graphs | Shortest Paths & Disjoint Set Union | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graphs | Topological Sort | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Heap & Greedy | Greedy Interval Scheduling | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Heap & Greedy | Greedy Optimization | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Heap & Greedy | Heaps & Top-K | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Heap & Greedy | Two Heaps & Streaming Medians | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Linked List | LRU Cache | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Linked List | Merging & Arithmetic | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Linked List | Reversal & Fast/Slow Pointers | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Stack | Next Greater Element | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Strings & Pointers | Complex Pointer Manipulation | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Strings & Pointers | Monotonic Stack: Histograms & Water | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Strings & Pointers | Pattern Matching: KMP & Rabin-Karp | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Trees | BST Conversions & Iterators | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Trees | BST Validation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Trees | Lowest Common Ancestor & Path Sums | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Trees | Tree BFS & Views | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Trees | Tree Construction & Flattening | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Trees | Tree DFS & Depth | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Trees | Tree DP | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Trie | Trie & Word Search | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Trie | Trie Foundations | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |

## Databases (200)

Board 109 · PrepSim 52 · PrepFlow 37 · Try It 2

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Advanced SQL Features | Full-Text Search in SQL | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Advanced SQL Features | ID Generation: Sequences, UUID & ULID | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced SQL Features | JSON in Relational Databases | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced SQL Features | Stored Procedures, Functions & Triggers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced SQL Features | Views & Materialized Views | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Backup & Recovery | Crash Recovery & WAL Replay | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Backup & Recovery | Database Disaster Recovery: RPO & RTO | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Backup & Recovery | Logical vs Physical Backups | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Backup & Recovery | Point-in-Time Recovery | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Caching Patterns | Cache Invalidation & Stampede Defense | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching Patterns | Cache Warming, Preloading & Negative Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching Patterns | Cache-Aside, Read-Through, Write-Through & Write-Behind | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching Patterns | Eviction Policies: LRU, LFU & TTL | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching Patterns | Hot Keys & Large Keys | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching Patterns | Keeping Cache and Database Consistent | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Choosing Databases | Comparing PostgreSQL, MySQL, MongoDB & Cassandra | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Choosing Databases | Polyglot Persistence | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Control | Deadlocks: Detection & Prevention | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Control | Lock Granularity, Lock Escalation & Contention | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Control | Locking: Row, Table, Shared & Exclusive | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Control | Lost Updates & Concurrent Write Conflicts | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Concurrency Control | MVCC | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Control | Pessimistic vs Optimistic Locking | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Control | SELECT FOR UPDATE, SKIP LOCKED & Queues in SQL | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Concurrency Control | Serializable Snapshot Isolation | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Data Access from Applications | ORM Internals & The N+1 Query Problem | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Access from Applications | ORMs vs Query Builders vs Raw SQL | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Data Access from Applications | Prepared Statements & Batching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Access from Applications | Transaction Boundaries & Connection Management | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Data Synchronization | Change Data Capture (CDC) | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Data Synchronization | Log-Based Replication & Change Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Database Foundations | Analytical Databases: Columnar Engines & When to Use Them | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Foundations | Choosing a Database by Access Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Database Foundations | Data Models: Relational, Document, Key-Value & Graph | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Database Foundations | Data Warehouses, Data Lakes & Lakehouses: An Overview | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Foundations | Database Architecture: Query Processor & Storage Engine | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Database Foundations | Introduction to Databases & DBMS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Foundations | Keys, Tables, Schemas & Constraints Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Database Foundations | OLTP vs OLAP Workloads | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Database Operations | Capacity Planning & Sizing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Operations | Configuration Tuning | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Database Operations | Connection Pooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Operations | Data Retention, Archival & Safe Deletion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Operations | Database Monitoring & Key Metrics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Database Operations | Database Performance Troubleshooting | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Database Operations | Database Upgrades & Version Compatibility | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Operations | Multi-Tenant Database Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Database Operations | Online Index Creation & Maintenance | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Database Operations | Schema Migrations & Zero-Downtime Changes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Operations | Vacuum, Bloat & Maintenance | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Database Security | Auditing, Data Masking & Compliance | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Security | Encryption at Rest & in Transit | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Security | Roles, Privileges & Least Privilege | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Security | Row-Level Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Consistency | Conflict Resolution, Version Vectors & Last-Write-Wins | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Distributed Consistency | How Real Databases Behave Under CAP & PACELC | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Consistency | Session Consistency & Monotonic Reads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Transactions | Idempotent Writes, Deduplication & Exactly-Once Semantics | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Distributed Transactions | Two-Phase Commit & XA | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Document Databases | Document Database Internals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Document Databases | Document Indexes & Aggregation Pipelines | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Document Databases | Document Model: Embedding vs Referencing | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Document Databases | Document Transactions & Consistency | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Easy | Add an Index for a Slow Lookup | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Easy | Count Orders by Status | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Customers Who Never Ordered | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Daily Active Users Count | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Design a Blog Schema with Comments & Tags | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design a Library Schema | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Employees Earning More Than Their Managers | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Easy | Find Duplicate Records | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Latest Order per Customer | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Easy | Paginated Feed Query | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Second Highest Salary | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Soft Delete with a Unique Email | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Store and Query JSON Settings | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Upsert a User Profile | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Users Table with Constraints | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Graph, Time-Series & Specialised | Geospatial Data & Indexes | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graph, Time-Series & Specialised | Graph Databases & Traversal Queries | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Graph, Time-Series & Specialised | Search Engines as Datastores | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Graph, Time-Series & Specialised | Time-Series Databases | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Hard | Booking System Without Double Booking | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Cache Layer with Consistency Guarantees | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Choose Databases for a Ride-Sharing App | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Debug a Production Deadlock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hard | Fix Bugs Caused by Replication Lag | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Fix Table Bloat & Vacuum Problems | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hard | Gaps and Islands Analysis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Hot Partition in a Wide-Column Store | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Ledger with Exact Balances | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Migrate from MySQL to PostgreSQL | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Point-in-Time Restore After Bad Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Row-Level Audit History | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Shard a Users Table | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hard | Time-Series Storage for Metrics | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Zero-Downtime Column Rename on a 1B-Row Table | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| In-Memory Databases | Memcached vs Redis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| In-Memory Databases | Redis Data Structures & Use Cases | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| In-Memory Databases | Redis Memory Management & Data Structure Internals | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| In-Memory Databases | Redis Persistence: RDB & AOF | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| In-Memory Databases | Redis Replication, Sentinel & Cluster | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| In-Memory Databases | Redis Transactions, Lua & Pipelining | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Indexing | B-Trees, LSM-Trees & Index Tuning | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Indexing | Clustered vs Non-Clustered Indexes | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Composite Indexes & Column Order | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Covering, Partial & Expression Indexes | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Hash, GIN, GiST & BRIN Indexes | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Index Costs: Write Overhead & Bloat | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Index Fundamentals & How Lookups Work | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Indexing | Index Selectivity & Cardinality | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Key-Value & Wide-Column | Key-Value Store Design | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Key-Value & Wide-Column | Single-Table Design | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Key-Value & Wide-Column | Tunable Consistency & Quorums | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Key-Value & Wide-Column | Wide-Column Model & Partition Keys | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Consecutive Login Streaks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Design a Multi-Tenant SaaS Schema | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design an E-Commerce Order Schema | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Fix an N+1 Query | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Funnel Conversion Query | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Inventory Reservation Without Overselling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Job Queue with SKIP LOCKED | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Medium | Keyset Pagination for a Large Table | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Model a Followers Graph | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Medium | Model an Order System in DynamoDB from Access Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Month-over-Month Growth | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Rate Limiter with Redis | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Read an EXPLAIN Plan and Fix It | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Redis Leaderboard | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Running Totals with Window Functions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Top 3 Salaries per Department | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| NoSQL Engines | Cassandra Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| NoSQL Engines | DynamoDB Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| NoSQL Engines | Elasticsearch & OpenSearch Architecture | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| NoSQL Engines | MongoDB Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| NoSQL Foundations | Access-Pattern-First Data Modelling | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| NoSQL Foundations | BASE vs ACID | Board | Comparison table (guided) | Differences read best side by side, row by row |
| NoSQL Foundations | NoSQL Types & When to Use Them | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| NoSQL Foundations | Schema Evolution in Schemaless Stores | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Partitioning & Sharding | Consistent Hashing & Data Distribution | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Partitioning & Sharding | Cross-Shard Queries & Joins | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Partitioning & Sharding | Distributed Query Execution & Coordination | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Partitioning & Sharding | Partitioning vs Sharding | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Partitioning & Sharding | Range, Hash & List Partitioning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Partitioning & Sharding | Shard Keys, Hotspots & Resharding | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Query Optimization | Join Algorithms: Nested Loop, Hash & Merge | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Query Optimization | Pagination: Offset vs Keyset | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Query Optimization | Partition Pruning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Query Optimization | Query Plan Caching & Parameter Sensitivity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Query Optimization | Query Planner & Cost-Based Optimization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Query Optimization | Reading EXPLAIN & EXPLAIN ANALYZE | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Query Optimization | Sargability & Predicate Pushdown | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Query Optimization | Slow Query Diagnosis & Query Rewriting | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Query Optimization | Statistics, Cardinality & Bad Plans | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Relational & Distributed SQL Engines | Distributed SQL: CockroachDB, YugabyteDB & Spanner | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Relational & Distributed SQL Engines | MariaDB Architecture & MySQL Compatibility | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Relational & Distributed SQL Engines | Microsoft SQL Server Architecture & Features | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Relational & Distributed SQL Engines | MySQL & InnoDB Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Relational & Distributed SQL Engines | Oracle Database Architecture & Features | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Relational & Distributed SQL Engines | PostgreSQL Architecture & Features | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Relational & Distributed SQL Engines | SQLite & Embedded Databases | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Replication | Failover & Leader Promotion | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Replication | Leader-Follower Replication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Replication | Multi-Leader & Leaderless Replication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Replication | Read Replicas & Read-Your-Writes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Replication | Split-Brain Prevention & Fencing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Replication | Sync vs Async Replication & Replication Lag | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| SQL Querying | Aggregation, GROUP BY & HAVING | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Conditional Expressions: CASE, COALESCE & NULLIF | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Joins: Inner, Outer, Cross & Self | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Recursive Queries & Hierarchical Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | SELECT, Filtering & Sorting | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| SQL Querying | SQL Execution Order & Query Semantics | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Set Operations & NULL Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Subqueries & CTEs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Upserts, MERGE & Bulk Writes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SQL Querying | Window Functions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Schema Design | Choosing Data Types | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Constraints & Data Integrity | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Denormalization Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Schema Design | Entity-Relationship Modelling | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Normalization: 1NF to BCNF | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | One-to-Many & Many-to-Many Relationships | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Primary, Foreign, Natural & Surrogate Keys | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Schema Design for Read-Heavy & Write-Heavy Workloads | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Soft Deletes, Auditing & Temporal Data | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Schema Design | Timestamps, Time Zones & Money Storage | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Storage Internals | Buffer Pool & Page Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Storage Internals | Compaction Strategies & Trade-offs | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Storage Internals | Database I/O & Disk Access Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Storage Internals | Pages, Records & B+ Tree Storage | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Storage Internals | Read, Write & Space Amplification | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage Internals | Row vs Column Storage | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Storage Internals | SSTables, Memtables & Bloom Filters | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Storage Internals | Storage Engines: InnoDB, RocksDB & WiredTiger | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Storage Internals | Write-Ahead Logging (WAL) | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Transactions | ACID Isolation Levels & Concurrency Control | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Transactions | Long-Running Transactions & Their Cost | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Transactions | Read Anomalies: Dirty Reads, Phantoms & Write Skew | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Transactions | Transaction Lifecycle, Savepoints & Autocommit | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |

## Frontend & Web Architecture (248)

Board 128 · PrepFlow 72 · PrepSim 37 · Try It 11

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Accessibility Fundamentals | Accessible Names & Descriptions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Accessibility Fundamentals | Semantic HTML & Accessibility Tree | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Accessibility Fundamentals | WAI-ARIA Roles, States & Properties | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Accessibility Fundamentals | Web Accessibility & WCAG | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Accessibility Testing | Accessibility Audits & Remediation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Accessibility Testing | Automated Accessibility Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Accessibility Testing | Manual Accessibility & Screen Reader Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Accessible Interaction | Accessible Forms & Error Messages | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Accessible Interaction | Accessible Modals, Menus & Dynamic Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Accessible Interaction | Keyboard Navigation & Focus Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Accessible Interaction | Live Regions & Dynamic Content Announcements | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Accessible Interaction | Screen Reader Compatibility | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Architecture | Backend-for-Frontend (BFF) Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Feature Flags & Runtime Configuration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Feature-Based & Domain-Based Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Frontend Architectural Patterns: MVC, MVP & MVVM | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Frontend Architecture Trade-offs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Micro-Frontend Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Module Boundaries & Dependency Inversion | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Module Federation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Monorepos & Shared Packages | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Multi-Tenant & White-Label Frontend Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Routing & Navigation Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Security | Frontend Dependency & Supply Chain Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Security | Privacy, Consent Management & Tracking | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Application Security | Secure Client-Side Input Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Security | Secure Cross-Origin Communication (postMessage) | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Application Security | Subresource Integrity (SRI) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Application Security | Third-Party Script Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Data Protection | Frontend Authentication Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication & Data Protection | OAuth 2.0, OIDC & PKCE | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Data Protection | Protected Routes & Authorization Boundaries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Data Protection | Sensitive Data Handling & Browser Storage Security | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Data Protection | Session Management & Token Refresh | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Authentication & Data Protection | Token Storage & Secure Cookies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Architecture | Browser Architecture, Multi-Process Model & Site Isolation | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Browser Architecture | Browser Navigation, History API & Page Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Browser Architecture | Browser Networking & Resource Loading | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser Architecture | Browser Storage & Cache Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser Architecture | DOM, CSSOM & Render Tree | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Browser Execution & Events | Browser Event Loop, Tasks & Microtasks | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Browser Execution & Events | Browser Memory Management | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Browser Execution & Events | DOM Events: Bubbling, Capturing & Delegation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Execution & Events | Intersection, Resize & Mutation Observers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser Execution & Events | Service Workers & Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Browser Execution & Events | Web Workers & Shared Workers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Execution & Events | requestAnimationFrame & requestIdleCallback | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Browser Security | Clickjacking & iframe Sandboxing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Content Security Policy (CSP) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Cross-Origin Resource Sharing (CORS) | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Browser Security | Cross-Site Request Forgery (CSRF) | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Browser Security | Cross-Site Scripting (XSS), DOM-Based XSS & Trusted Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Browser Security | Same-Origin Policy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Secure Contexts & Browser Permissions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Build Tooling & Package Management | Bundle Analysis & Optimization | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build Tooling & Package Management | Bundlers: Webpack, Vite, Rollup & esbuild | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build Tooling & Package Management | Dependency Resolution & Lockfiles | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Build Tooling & Package Management | Package Management: npm, Yarn & pnpm | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build Tooling & Package Management | Polyfills & Build-Time Browser Targets | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build Tooling & Package Management | Source Maps & Minification | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build Tooling & Package Management | Transpilation: Babel & SWC | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| CSS & Layout | Animations & Transitions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | Box Model, Cascade & Specificity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | CSS Architecture: BEM, CSS Modules & CSS-in-JS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| CSS & Layout | CSS Grid | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | CSS Positioning & Stacking Contexts | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| CSS & Layout | CSS Selectors & Inheritance | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | CSS Variables, Logical Properties & Modern CSS | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| CSS & Layout | Container Queries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | Flexbox | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| CSS & Layout | Responsive Design & Media Queries | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| CSS & Layout | Utility-First CSS & Tailwind CSS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Architecture | Component API Design & Extensibility | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Component Communication Patterns | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Component Composition & Reusability | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Component Design Principles | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Component State & Data Flow | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Controlled vs Uncontrolled Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Headless Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Architecture | Web Components & Shadow DOM | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching & Communication | Cross-Tab Communication & State Synchronization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching & Communication | Data Fetching, Caching & Revalidation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching & Communication | Data Loading, Error & Empty States | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching & Communication | GraphQL Client Architecture | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Data Fetching & Communication | Offline-First Architecture & Data Synchronization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching & Communication | Optimistic Updates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching & Communication | Progressive Web Apps (PWA) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching & Communication | REST API Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching & Communication | Request Deduplication & Cancellation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching & Communication | Request Retry, Timeout & Failure Recovery | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Data Fetching & Communication | WebSockets & Server-Sent Events | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery & Operational Readiness | Cache Busting & Application Versioning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery & Operational Readiness | Environment Configuration & Preview Deployments | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery & Operational Readiness | Frontend CI/CD | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery & Operational Readiness | Release Strategies, A/B Testing & Progressive Rollouts | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Delivery & Operational Readiness | Runtime Browser Compatibility & Progressive Enhancement | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Delivery & Operational Readiness | Static Asset Deployment & CDN Configuration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Design Systems | Component Documentation & Storybook | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Design Systems | Component Library Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Design Systems | Component Versioning & Distribution | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Design Systems | Design System Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Design Systems | Design System Governance & Adoption | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Design Systems | Design Tokens & Theming | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Accessible Dropdown Menu | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Accordion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Debounce & Throttle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Image Carousel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Modal Dialog | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Pagination Component | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Progress Bar | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Star Rating | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Easy | Tabs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Toast Notifications | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Todo App | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Easy | Tooltip & Popover | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms & User Experience | Dynamic & Multi-Step Forms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms & User Experience | Enterprise Forms & Schema Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms & User Experience | Form State & Error Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms & User Experience | Skeletons, Spinners & Feedback UX | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| HTML | Forms & Native Inputs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HTML | HTML Document Structure & Metadata | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HTML | Native Interactive Elements | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HTML | Responsive Images & Media | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| HTML | Semantic HTML5 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Collaborative Text Editor | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Design a Component Library | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Large-Scale Search Interface | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Hard | Design a Micro-Frontend Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Multi-Tenant SaaS Frontend | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a News Feed | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Photo Gallery (Pinterest) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Real-Time Trading Dashboard | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Video Player | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Visual Page Builder | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design an Analytics Dashboard | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design an E-commerce Product Page | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design an Offline-First Web Application | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Real-Time Chat UI | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hard | Spreadsheet / Excel Grid | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Inclusive Design | Accessible Design Systems | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Inclusive Design | Color Contrast & High Contrast Modes | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Inclusive Design | Reduced Motion & Animation Accessibility | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Inclusive Design | Text Scaling, Zoom & Reflow | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Internationalization & Discoverability | Internationalization (i18n) & Localization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Internationalization & Discoverability | Metadata, Structured Data & Social Previews | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Internationalization & Discoverability | RTL Layout & Locale-Aware Formatting | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Internationalization & Discoverability | SEO for Client-Side & Server-Rendered Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Internationalization & Discoverability | Technical SEO | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript Language Ecosystem | Asynchronous JS, Event Loop & Combinators | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| JavaScript Language Ecosystem | JS Fundamentals, Scopes & Prototypes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| JavaScript Language Ecosystem | V8 Engine Internals, Memory & Proxies | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Loading & Network Optimization | CDN Integration & Static Asset Delivery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Code Splitting & Dynamic Imports | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Compression & Asset Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Font Loading & Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | HTTP Caching & Cache-Control | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Image Optimization & Responsive Images | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Lazy Loading & Prefetching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Third-Party Script Optimization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Loading & Network Optimization | Tree-Shaking & Dead Code Elimination | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Medium | Accessible Combobox | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Autocomplete / Typeahead | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Medium | Data Table with Sorting & Filtering | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Medium | Date Picker | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Drag & Drop List | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Dynamic Form Builder | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | File Explorer Tree | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Medium | Image Upload with Preview & Progress | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Infinite Scroll | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Interactive Calendar | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Kanban Board | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Multi-Step Form with Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Nested Comments | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Shopping Cart | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Medium | Virtualized List | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Angular Ecosystem (v17/18/19+) | Angular Signals, Zoneless Reactivity & Defer | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Modern Angular Ecosystem (v17/18/19+) | Modern Dependency Injection & RxJS Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Modern Angular Ecosystem (v17/18/19+) | Standalone Architecture & Modern Control Flow | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Next.js Fullstack Architecture | App Router, Routing Conventions & Layouts | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Next.js Fullstack Architecture | React Server Components (RSC), Streaming & Hydration | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Next.js Fullstack Architecture | Rendering Strategies (SSR, SSG, ISR) & Middleware | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Observability & Reliability | Client-Side Logging & Telemetry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Reliability | Distributed Tracing from Frontend | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Reliability | Error Boundaries, Recovery & Graceful Degradation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Reliability | Frontend Error Monitoring | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Reliability | Production Debugging | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability & Reliability | Production Performance Monitoring & Alerts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance Fundamentals | Core Web Vitals: LCP, INP & CLS | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Fundamentals | Field vs Lab Measurement: RUM & Synthetic | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Performance Fundamentals | Lighthouse & WebPageTest | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Fundamentals | Performance Budgets | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Fundamentals | Performance Metrics: TTFB, FCP & TBT | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| React.js Ecosystem | Hooks Deep-Dive, Stale Closures & Memoization | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| React.js Ecosystem | React Fiber Architecture & Concurrent Scheduling | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| React.js Ecosystem | React Fundamentals, JSX & State Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Pipeline | Browser Rendering Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Pipeline | Critical Rendering Path | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Pipeline | Fonts, Images & Media Rendering | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Pipeline | GPU Acceleration & Compositor Layers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Pipeline | Reflow, Repaint & Compositing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Pipeline | Resource Hints: Preload, Prefetch & Preconnect | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Strategies | Client-Side Rendering (CSR) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies | Edge Rendering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies | Hydration & Partial Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Strategies | Incremental Static Regeneration (ISR) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies | Islands Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Strategies | Rendering Strategy Selection & Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Rendering Strategies | Server-Side Rendering (SSR) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Strategies | Static Site Generation (SSG) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies | Streaming Rendering | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Runtime Performance | Browser Performance Profiling | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Debouncing & Throttling | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Layout Thrashing & Forced Synchronous Layout | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | List Virtualization & Windowing | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Long Tasks & Main Thread Optimization | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Memoization & Computation Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Performance | Memory Leaks & Detached DOM | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Runtime Performance | Rendering & DOM Optimization | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Web Workers for CPU-Intensive Tasks | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| State Management | Centralized Store Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| State Management | Derived State & State Normalization | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | Finite State Machines in Frontend | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State Management | Flux & Unidirectional Data Flow | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | Local vs Global State | Board | Comparison table (guided) | Differences read best side by side, row by row |
| State Management | Server State vs Client State | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| State Management | State Persistence & Synchronization | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Management | URL & Form State | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Testing & Code Quality | API Mocking: MSW | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing & Code Quality | Component Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | End-to-End Testing: Playwright & Cypress | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Frontend Contract Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Frontend Integration Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Frontend Testing Strategy | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Frontend Unit Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Static Analysis, Linting & Code Quality | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing & Code Quality | Visual Regression & Cross-Browser Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript UI Architecture | Polymorphic Components & Advanced Compiler AST | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| TypeScript UI Architecture | Type Narrowing, Discriminated Unions & Form Schemas | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| TypeScript UI Architecture | TypeScript Primitives, Generics & Interfaces in UI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Vue.js & Nuxt Ecosystem | Composition API, Composables & Pinia State | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Vue.js & Nuxt Ecosystem | Vue 3 Fundamentals, Templates & Reactivity | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Vue.js & Nuxt Ecosystem | Vue 3 Proxy Reactivity Internals & Nuxt SSR | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Web Foundations | Browser APIs & the DOM | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web Foundations | Client-Server Communication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web Foundations | HTTP, HTTPS & HTTP Headers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web Foundations | How the Web Works: URL to Pixels | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Web Foundations | Introduction to Frontend Engineering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Web Foundations | Web Storage: Cookies, LocalStorage, SessionStorage & IndexedDB | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |

## Go (269)

Board 123 · PrepSim 73 · PrepFlow 59 · Try It 14

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| APIs | Building REST APIs in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | GraphQL in Go with gqlgen | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| APIs | OpenAPI & Code Generation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | WebSockets in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | gRPC Interceptors, Streaming & Deadlines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| APIs | gRPC in Go: Protobuf & Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Build a Reverse Proxy | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Caching Layer with Redis | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Circuit Breaker for External APIs | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture & Scaling Challenges | Distributed Job Scheduler with Leader Election | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Architecture & Scaling Challenges | Event-Driven Order Service with Kafka | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture & Scaling Challenges | In-Memory Key-Value Store over TCP | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Architecture & Scaling Challenges | Multi-Tenant API with Per-Tenant Limits | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Plugin-Style Handler Registry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor a Service into Hexagonal Layers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication & Authorisation | JWT in Go | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | OAuth2 & OIDC in Go | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Password Hashing in Go: bcrypt & argon2 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Service-to-Service Authentication & mTLS in Go | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Code Quality | Documentation & godoc | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Effective Go & Idiomatic Code Review | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | go vet, staticcheck & golangci-lint | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | gofmt, goimports & Code Style | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler | Inlining & Bounds-Check Elimination | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler | Profile-Guided Optimisation (PGO) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Bounded Parallel Fetch with errgroup | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Concurrent Web Crawler | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Fix a Data Race | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Fix a Goroutine Leak | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Concurrency Challenges | Pipeline with Fan-Out/Fan-In | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Concurrency Challenges | Pub-Sub Broker with Channels | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Concurrency Challenges | Rate Limiter with a Token Bucket | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Concurrency Challenges | Timeout & Cancellation with context | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Worker Pool with Results | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Patterns | Bounded Concurrency with Semaphores | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Concurrency Patterns | Graceful Cancellation Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Concurrency Patterns | Pipelines & Fan-Out/Fan-In | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Concurrency Patterns | Pub-Sub & Broadcast Patterns | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Concurrency Patterns | Rate Limiting with x/time/rate | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Concurrency Patterns | Worker Pools | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Context | Cancellation & Deadline Propagation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Context | Common context Mistakes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Context | Context Values: Use & Misuse | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Context | Context in HTTP & Database Calls | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Context | context Package Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Go Challenges | Build an LRU Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core Go Challenges | Custom Error Types with Wrapping | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Go Challenges | Functional Options Constructor | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Go Challenges | Implement a Generic Stack & Queue | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Core Go Challenges | Implement an Iterator with Range-over-Func | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Go Challenges | Parse & Aggregate a Large Log File | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Go Challenges | Predict the Output: Slices & Aliasing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Go Challenges | Predict the Output: defer & Closures | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Core Go Challenges | Struct Tags & JSON Encoding Edge Cases | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Packages | Structured Logging with log/slog | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core Packages | embed & Static Assets | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Packages | os/exec & Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Core Packages | strings, strconv & bytes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Packages | time: Durations, Timers, Tickers & the Monotonic Clock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging | Debugging Deadlocks & Races | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging | Debugging GC Pressure | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Debugging with Delve | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing High CPU in Go Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Goroutine Dumps & Stuck Goroutines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Debugging | Live Profiling Endpoints & Their Security | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Panic Stack Traces & Crash Analysis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Debug a Deadlocked Service from a Goroutine Dump | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Debugging & Production Challenges | Diagnose High CPU from a CPU Profile | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Find a Memory Leak with pprof | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix CPU Throttling in Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Fix Connection Pool Exhaustion | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix GC Pressure in a Hot Path | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Graceful Shutdown for an HTTP Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Reduce Allocations in a JSON API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Upgrade a Service to a New Go Version | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Deployment & Delivery | Building Static Binaries | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | CI Pipelines for Go Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Docker Images for Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Go Version Upgrades in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Go on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Serverless Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Zero-Downtime Deploys for Go Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Errors | Error Handling Patterns at Scale | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Errors | Error Values & the error Interface | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Errors | Sentinel Errors vs Error Types | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Errors | Wrapping Errors: %w, errors.Is & errors.As | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors | defer Semantics & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors | panic, recover & When to Use Them | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Frameworks & Routers | Choosing the Standard Library vs a Framework | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Frameworks & Routers | Echo & Fiber | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Frameworks & Routers | Gin | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Frameworks & Routers | Request Validation & Binding | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Frameworks & Routers | chi & Lightweight Routers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Garbage Collection | GC Traces & Pause Analysis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | GOGC Tuning | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | Green Tea GC (Experimental, 1.25) | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | Tri-Colour Concurrent Mark & Sweep | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | Write Barriers & GC Pacing | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Generics | Constraints & Type Sets | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generic Data Structures & Functions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generic Type Aliases (1.24) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generics Basics: Type Parameters | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generics Implementation & Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Generics | When Not to Use Generics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Go Idioms & Patterns | Accept Interfaces, Return Structs | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Go Idioms & Patterns | Constructors & Useful Zero Values | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Go Idioms & Patterns | Decorators & Middleware Chains | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Go Idioms & Patterns | Error Architecture in Go Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Go Idioms & Patterns | Functional Options Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Go Idioms & Patterns | Small Interfaces & Interface Segregation in Go | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Go Vulnerabilities | Command Injection & os/exec | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Go Vulnerabilities | Path Traversal in Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Go Vulnerabilities | Resource Exhaustion: Body Limits & Timeouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Go Vulnerabilities | SQL Injection & Safe Queries in Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Go Vulnerabilities | SSRF from Go Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Goroutines & Channels | Channel Direction, Closing & Ranging | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | Channels vs Mutexes | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | Concurrency vs Parallelism in Go | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | Goroutine Leaks & How to Prevent Them | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | Goroutine Lifecycle | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | Unbuffered vs Buffered Channels | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | nil Channels & Channel Axioms | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Goroutines & Channels | select Statement & Timeouts | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Hardening | Minimal & Distroless Images for Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | Secrets Management in Go Services | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hardening | Supply Chain Security: govulncheck & Module Verification | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Hardening | TLS Configuration in Go | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Hardening | crypto Packages & crypto/rand | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| I/O & Encoding | Files & the os Package | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| I/O & Encoding | Other Encodings: XML, CSV, gob & Protobuf | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Encoding | Streaming JSON & Large Payloads | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| I/O & Encoding | bufio & Buffered I/O | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Encoding | encoding/json: Marshalling & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Encoding | io.Reader & io.Writer Composition | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | AWS SDK for Go v2 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Background Jobs & Schedulers in Go | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Integrations | Distributed Locks & Leader Election in Go | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Integrations | Kafka Clients in Go | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Object Storage & Signed URLs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | RabbitMQ & NATS in Go | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Receiving & Verifying Webhooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Language Basics | Basic Types, Conversions & Untyped Constants | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Control Flow: for, switch & Loop Variable Semantics (1.22) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Functions, Multiple Returns & Named Results | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Pointers in Go | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Strings, Bytes & Runes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Variables, Constants, iota & Zero Values | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Low-Level Networking | Building a TCP Server with Goroutines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Low-Level Networking | DNS & Connection Handling in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Low-Level Networking | The net Package: TCP & UDP Servers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Memory | GOMEMLIMIT & Soft Memory Limits | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Allocator: mcache, mcentral & mheap | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Leak Causes in Go | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Stack vs Heap & Escape Analysis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Struct Layout, Alignment & Padding | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Value Semantics & Copying Costs | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | sync.Pool & Object Reuse | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory Model & Bugs | Data Races & the Race Detector | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory Model & Bugs | Deadlocks in Go | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory Model & Bugs | Go Memory Model & Happens-Before | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Observability | Health & Readiness Checks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Logs, Correlation & Log Levels in Go Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics with Prometheus in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Benchmark-Driven Optimisation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | CPU Throttling & GOMAXPROCS in Production | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Execution Tracer & Flight Recorder (1.25) | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | JSON Performance & Alternatives | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Mutex & Block Contention Profiles | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Performance | Profiling with pprof: CPU & Heap | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Reducing Allocations | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Startup Time & Binary Size | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance | String & Byte Slice Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Persistence | Database Migrations in Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | GORM: Usage & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | MongoDB Go Driver | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Prepared Statements & Query Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Persistence | Redis Clients in Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Transactions in Go | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Persistence | database/sql: Connections & Pooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | pgx for PostgreSQL | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | sqlc: Type-Safe SQL | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Persistence | sqlx & Query Builders | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Go Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Go Versions, Release Cycle & the Compatibility Promise | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Platform | How Go Programs Compile & Run | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What Go Is & Where It Fits | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Project Structure | Avoiding Import Cycles | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Project Structure | Configuration Management in Go | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Project Structure | Dependency Injection in Go: Manual & Wire | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Project Structure | Internal Packages & API Boundaries | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Project Structure | Package Design & Naming | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Project Structure | Project Layout for Go Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reflection & Code Generation | Code Generation with go generate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reflection & Code Generation | Struct Tags & Encoding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reflection & Code Generation | The reflect Package | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reflection & Code Generation | The unsafe Package & Its Risks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Graceful Shutdown in Go | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Incident Debugging for Go Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing Go Services | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Timeouts, Retries & Circuit Breakers in Go | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Scheduler | GOMAXPROCS & Container Awareness (1.25) | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scheduler | Goroutine Stack Growth | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scheduler | Goroutines vs OS Threads | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scheduler | Syscalls, the Netpoller & Blocking | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scheduler | The GMP Scheduler Model | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scheduler | Work Stealing & Preemption | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Service Architecture | Event-Driven Go Services | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Hexagonal & Clean Architecture in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Idempotent Message Consumers in Go | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Microservices in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Monorepos & Shared Libraries in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Transactional Outbox Implementation in Go | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Slices & Maps | Arrays vs Slices | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Slices & Maps | Maps: Internals (Swiss Tables, 1.24) & Iteration Order | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slices & Maps | Range-over-Func Iterators (1.23) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slices & Maps | Slice Aliasing & Gotchas | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slices & Maps | Slice Internals: Length, Capacity & Growth | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slices & Maps | The slices & maps Packages | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Benchmarks with testing.B | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Fuzzing in Go | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Golden Files & Coverage | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | HTTP Testing with httptest | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Integration Tests with Testcontainers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking with Interfaces & Fakes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Subtests & Parallel Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Test Helpers, Fixtures & testdata | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Concurrent Code with testing/synctest (1.25) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | The testing Package & Table-Driven Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | errgroup & Concurrent Error Handling | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync.Cond | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync.Map: When It Helps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync.Mutex & RWMutex | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync.Once, OnceFunc & OnceValue | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync.WaitGroup | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| The sync Package | sync/atomic & Atomic Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Toolchain & Modules | Build Tags, Cross-Compilation & cgo Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Toolchain & Modules | Go Modules: go.mod, go.sum & Versioning | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Toolchain & Modules | Module Proxy, Checksum DB & Private Modules | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Toolchain & Modules | Packages, Imports & Exported Names | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Toolchain & Modules | The go Command: build, run, test & vet | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Toolchain & Modules | Workspaces (go work) & Multi-Module Repos | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Composition over Inheritance in Go | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Empty Interface & any | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Function Types & Closures | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Types & Methods | Interface Values, nil Interfaces & Type Assertions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Interfaces & Implicit Implementation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Methods & Receivers: Value vs Pointer | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Types & Methods | Structs & Struct Embedding | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Types & Methods | Type Switches | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Web & API Challenges | File Upload & Streaming Download | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Web & API Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | JWT Auth Middleware | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Web & API Challenges | Pagination & Filtering API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | REST API with net/http | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | Request Logging & Panic Recovery Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | WebSocket Chat Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | Webhook Receiver with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | gRPC Service with Streaming | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| net/http | HTTP Client: Transports, Timeouts & Connection Reuse | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| net/http | HTTP/2 & TLS in Go | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| net/http | Handlers, HandlerFunc & ServeMux Routing (1.22) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| net/http | Middleware in Go | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| net/http | Request Context & Cancellation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| net/http | Server Timeouts & Slowloris Protection | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| net/http | Streaming Responses & Server-Sent Events | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| net/http | net/http Server Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |

## Java (300)

Board 124 · PrepSim 89 · PrepFlow 71 · Try It 16

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Application Architecture | Configuration & Feature Flags in Java Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | DTOs, Mappers & MapStruct | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Domain-Driven Design in Java | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Error Architecture & Problem Details (RFC 9457) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Hexagonal & Clean Architecture in Java | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Layered Architecture in Spring Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Modular Monolith with Spring Modulith | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Caching Layer with Spring Cache & Redis | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Circuit Breaker with Resilience4j | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture & Scaling Challenges | Distributed Scheduler with ShedLock | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Architecture & Scaling Challenges | Event-Driven Order Service | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture & Scaling Challenges | Multi-Tenant Spring Boot Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Reactive Endpoint with WebFlux | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor a Spring App into Hexagonal Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Reliable Event Publishing from a Spring Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Split a Monolith Module into a Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication & Authorisation | JWT & OAuth2 Resource Servers in Spring | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Method-Level Security & Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | OAuth2 Login & OIDC with Spring | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Service-to-Service Authentication & mTLS | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Spring Security Architecture & Filter Chain | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication & Authorisation | Spring Security Authentication Flow & Providers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Build & Packaging | Classpath vs Module Path | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Build & Packaging | Dependency Conflicts & Version Resolution | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build & Packaging | Gradle: Tasks, Builds & Dependency Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Build & Packaging | JAR, Fat JAR & Packaging | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Build & Packaging | Java Platform Module System (JPMS) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Build & Packaging | Maven: Lifecycle, Dependencies & Scopes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Class Loading & Execution | Bytecode Execution & the Interpreter | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Class Loading & Execution | Class Loader Hierarchy & Delegation Model | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Class Loading & Execution | Class Loading Phases: Load, Link & Initialise | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Class Loading & Execution | Escape Analysis & JIT Optimisations | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Class Loading & Execution | GraalVM & Native Image Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Class Loading & Execution | JIT Compilation: C1, C2 & Tiered Compilation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Java Engineering Best Practices & Code Review | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Lombok: Benefits & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Static Analysis, Style & Formatting: SonarQube, SpotBugs & Checkstyle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | ArrayList vs LinkedList | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Collections Framework Overview | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Comparable vs Comparator | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Collections | Concurrent Collections: CopyOnWriteArrayList & ConcurrentSkipListMap | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Fail-Fast, Weakly Consistent & Snapshot Iterators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | HashMap Internals: Hashing, Buckets & Treeification | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | HashSet, TreeSet & Set Semantics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Immutable & Unmodifiable Collections | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | LinkedHashMap, TreeMap & Ordering | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Queues, Deques & PriorityQueue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Sequenced Collections (Java 21) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Find & Fix a Deadlock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Challenges | Implement a Thread Pool | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Migrate a Thread Pool to Virtual Threads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Parallel Aggregation with CompletableFuture | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Concurrency Challenges | Print Odd & Even with Two Threads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Challenges | Producer-Consumer with BlockingQueue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Concurrency Challenges | Rate Limiter with Semaphores | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Concurrency Challenges | Thread-Safe Counter: synchronized vs Atomic vs LongAdder | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Concurrency Challenges | Thread-Safe Singleton | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency Problems | Deadlock, Livelock & Starvation in Java | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency Problems | Race Conditions & Thread-Safety Strategies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Java & Collections Challenges | Build an Immutable Class | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Java & Collections Challenges | Custom Comparator Sorting | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Core Java & Collections Challenges | Generic Type-Safe Container | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Java & Collections Challenges | Implement a Custom Iterator | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Java & Collections Challenges | Implement a HashMap from Scratch | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Core Java & Collections Challenges | Implement equals & hashCode Correctly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Java & Collections Challenges | LRU Cache with LinkedHashMap | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Core Java & Collections Challenges | Predict the Output: String Pool & Autoboxing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Java & Collections Challenges | Stream API Data Transformations | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Cryptography & Hardening | CSRF, CORS & Security Headers in Spring | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Cryptography & Hardening | Dependency Vulnerability Scanning | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Cryptography & Hardening | Java Cryptography Architecture: JCA & JCE | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Cryptography & Hardening | Password Encoding & Secrets in Java Apps | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Cryptography & Hardening | Running Java with Least Privilege | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Cryptography & Hardening | TLS, Keystores & Truststores | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Debugging | Debugging Spring Boot Startup Failures | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging | Diagnosing High CPU in Java | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Heap Dumps & Eclipse MAT | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | JVM Tools: jcmd, jstat & jmap | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Metaspace & Class Loader Leaks | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Remote Debugging & Breakpoints | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Thread Dumps & Diagnosing Concurrency Bugs | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Diagnose High CPU from Thread Dumps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Find a Memory Leak from a Heap Dump | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix Connection Pool Exhaustion | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix LazyInitializationException in Production | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix Long GC Pauses | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix an OOMKilled JVM in Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Reduce Spring Boot Startup Time | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging & Production Challenges | Tune a Thread Pool Under Load | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Upgrade a Service from Java 8 to 25 | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Deployment & Delivery | CI Pipelines for Java Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Docker Images for Java | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | JVM Container Resource Limits & OOMKilled Troubleshooting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Java & Spring Upgrades: Java 8 → 11 → 17 → 21 → 25 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Java on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Serverless Java & Cold Starts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Zero-Downtime Deploys for Spring Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Exceptions | Checked vs Unchecked Exceptions | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Exceptions | Exception Handling Best Practices | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Exceptions | Exception Hierarchy & Custom Exceptions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Exceptions | Stack Traces, Suppressed & Chained Exceptions | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Exceptions | try-with-resources & AutoCloseable | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functional Java | Collectors: Grouping & Partitioning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Functional Java | Lambdas & Functional Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functional Java | Method References | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functional Java | Parallel Streams & Their Pitfalls | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functional Java | Spliterator & Custom Stream Sources | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functional Java | Stream Laziness & Performance | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functional Java | Streams API: Intermediate & Terminal Operations | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Garbage Collection | Choosing a Garbage Collector | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | G1 Garbage Collector | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | GC Fundamentals: Roots, Marking & Reachability | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | GC Logs & Pause Analysis | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | GC Tuning Flags & Heap Sizing | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | Memory Leak Causes in Java | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | Serial & Parallel Collectors | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Garbage Collection | ZGC & Shenandoah | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Generics | Bounded Types & Wildcards (PECS) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generic Methods & Type Inference | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generics Basics & Type Safety | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generics | Generics Pitfalls: Raw Types & Heap Pollution | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Generics | Type Erasure & Its Consequences | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Hibernate & Spring Data in Practice | @Transactional: Propagation, Isolation & Rollback | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hibernate & Spring Data in Practice | Hibernate First- & Second-Level Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hibernate & Spring Data in Practice | Lazy vs Eager Loading & LazyInitializationException | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Hibernate & Spring Data in Practice | N+1 Queries in Hibernate & Fixes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hibernate & Spring Data in Practice | Optimistic & Pessimistic Locking with JPA | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hibernate & Spring Data in Practice | Spring Data JPA Repositories & Queries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hibernate & Spring Data in Practice | Spring Data R2DBC & Reactive Persistence | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hibernate & Spring Data in Practice | jOOQ, MyBatis & Alternatives to JPA | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O | Character Encoding & Charsets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O | Java Serialization & Its Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O | NIO.2: Files & Paths | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O | NIO: Buffers, Channels, Selectors & Memory-Mapped Files | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| I/O | java.io Streams, Readers & Writers | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Integrations | Distributed Scheduled Jobs & Locks with ShedLock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Integrations | JSON with Jackson: Mapping & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Kafka with Spring Kafka | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | MongoDB with Spring Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | RabbitMQ with Spring AMQP | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Redis with Spring Data Redis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Schema Migrations with Flyway & Liquibase | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Java Design Patterns | Builder & Factory Patterns in Java | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Java Design Patterns | Immutable Value Objects & Fluent APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Java Design Patterns | Observer & Event-Driven Design in Java | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Java Design Patterns | Proxy & Decorator via Spring AOP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Java Design Patterns | Singleton Implementations & Enum Singletons | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Java Design Patterns | Strategy & Template Method in Spring | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Java Memory Model | Atomic Classes, CAS, LongAdder & Contention | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Java Memory Model | Java Memory Model & Happens-Before | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Java Memory Model | Reordering, Safe Publication & Double-Checked Locking | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Java Vulnerabilities | Insecure Deserialization in Java | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Java Vulnerabilities | Log Injection & Log4Shell Lessons | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Java Vulnerabilities | SQL & JPQL Injection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Java Vulnerabilities | SSRF & Path Traversal in Java Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Java Vulnerabilities | XXE & XML Parser Hardening | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Language Basics | Access Modifiers & Visibility Rules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Arrays & Varargs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Language Basics | Operators, Casting & Numeric Overflow | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Pass-by-Value in Java | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Primitive Types, Wrappers & Autoboxing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Static vs Instance Members & Initialisation Order | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | String, StringBuilder & the String Pool | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Memory | JVM Memory Areas: Heap, Stack & Metaspace | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Object Layout, Headers & Compressed Oops | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Off-Heap Memory & Direct Buffers | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | OutOfMemoryError Types & Causes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | References: Strong, Soft, Weak & Phantom | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Young & Old Generations | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Modern Concurrency | Pinning & Virtual Thread Pitfalls (Java 21 vs 24+) | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Modern Concurrency | Scoped Values (Final in Java 25) vs ThreadLocal | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Modern Concurrency | Structured Concurrency (Preview) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Concurrency | ThreadLocal & Memory Leaks | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Modern Concurrency | Virtual Threads (Java 21) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Java Features | Enums, EnumMap & EnumSet | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Java Features | Java 25 LTS: Compact Source Files, Module Imports & Flexible Constructors | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modern Java Features | Optional: Correct Use & Misuse | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Java Features | Pattern Matching for instanceof & switch | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Modern Java Features | Records & Record Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Modern Java Features | Sealed Classes & Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modern Java Features | Stable, Preview & Deprecated Features Across Java 8–25 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Java Features | Switch Expressions, Text Blocks & var | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Networking & Core APIs | Annotations & Annotation Processing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | BigDecimal & Money | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | Blocking vs Non-Blocking Servers in Java | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Networking & Core APIs | Date & Time API (java.time) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | Reflection API & Dynamic Proxies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | Regular Expressions: Pattern & Matcher | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | Sockets & ServerSockets | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core APIs | java.net.http HttpClient | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Object-Oriented Java | Classes, Objects & Constructors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | Default, Static & Private Interface Methods | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object-Oriented Java | Immutability & Defensive Copying | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | Inheritance, Abstract Classes & Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object-Oriented Java | Inner, Nested, Local & Anonymous Classes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | Polymorphism: Overloading & Overriding Rules | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | The Object Class & Its Methods | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | equals(), hashCode() & the Contract | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Java | final, finally & Deprecated Finalization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Observability | Logging with SLF4J, Logback & Structured Logs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics with Micrometer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry & Distributed Tracing in Java | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Spring Boot Actuator & Health Checks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Benchmarking with JMH | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | CPU Profiling: async-profiler & Flame Graphs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Performance | Connection Pool & Thread Pool Sizing | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | JVM Warm-Up & JIT Effects on Benchmarks | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Java Flight Recorder & Mission Control | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Object Allocation & GC Pressure | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Startup Optimisation: CDS, AOT Cache & Native Images | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | String & Collection Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Throughput & Latency Tuning for Spring Apps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Persistence Foundations | Dirty Checking & Flushing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence Foundations | Entity Lifecycle & Persistence Context | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Persistence Foundations | Entity Relationships, Mappings & Cascading | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence Foundations | JDBC Batching & Hibernate Batch Operations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence Foundations | JDBC, DataSource & HikariCP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence Foundations | JPA & Hibernate Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform & Ecosystem | Bytecode & the Class File Format | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | How Java Runs: JDK, JRE & JVM | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | Java Use Cases, Limitations & Other JVM Languages | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | Java Versions, LTS Releases (8–25) & OpenJDK Distributions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Graceful Shutdown in Spring Boot | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Incident Debugging for JVM Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing Java Services | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Timeouts, Retries & Circuit Breakers with Resilience4j | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Service Architecture & Messaging | Event-Driven Services with Kafka & Spring | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture & Messaging | Idempotent Message Consumers in Java | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture & Messaging | Inter-Service Communication in Java | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture & Messaging | Microservices with Spring Boot | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture & Messaging | Multi-Module Builds & Java Monorepos | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture & Messaging | Reactive vs Thread-per-Request Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture & Messaging | Saga Implementation with Spring | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Service Architecture & Messaging | Transactional Outbox Implementation in Java | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Spring & API Challenges | Build a Custom Spring Boot Starter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | CRUD REST API with Spring Boot | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | File Upload & Download Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | Fix N+1 in a JPA Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | Global Exception Handling with @ControllerAdvice | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring & API Challenges | JWT Auth with Spring Security | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Spring & API Challenges | Kafka Producer & Consumer with Retries | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Spring & API Challenges | Pagination & Filtering with Spring Data | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring Boot | Building Custom Starters | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Spring Boot | Externalised Configuration & @ConfigurationProperties | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Spring Boot | How Spring Boot Auto-Configuration Works | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Spring Boot | Spring Boot 2 vs 3 vs 4 & Migration (javax → jakarta) | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Spring Boot | Spring Boot Startup & Application Events | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Spring Boot | Starters & Dependency Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Spring Core | Bean Resolution: @Primary, @Qualifier & Conditional Beans | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Core | Bean Scopes & Lifecycle | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Spring Core | BeanPostProcessors & Lifecycle Hooks | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Spring Core | Dependency Injection: Constructor, Setter & Field | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Core | IoC Container & ApplicationContext | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Core | Profiles, Properties & Configuration | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Spring Core | Self-Invocation & Proxy Pitfalls | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring Core | Spring AOP & Proxies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Ecosystem | Application Events & @TransactionalEventListener | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Spring Ecosystem | Local Scheduling & @Async | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Ecosystem | Spring Batch | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Spring Ecosystem | Spring Cache Abstraction | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Spring Ecosystem | Spring Cloud: Config, Discovery & Gateway | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Architecture Rules with ArchUnit | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Contract Testing with Spring Cloud Contract | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Coverage & Mutation Testing: JaCoCo & PIT | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Integration Tests with Testcontainers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | JUnit 5 Fundamentals & Test Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Testing | Mockito: Mocks, Spies & Argument Captors | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Parameterized & Dynamic Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Spring Boot Test Slices | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing APIs with MockMvc & WebTestClient | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testing Concurrent Code | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Spring Security Applications | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Thread Basics | Thread Interruption & Cancellation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Thread Basics | Thread Lifecycle & States | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Thread Basics | Threads, Runnable & Callable | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Thread Basics | synchronized, Monitors & Intrinsic Locks | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Thread Basics | volatile & Visibility | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Thread Basics | wait, notify & notifyAll | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Web & APIs | Controllers, Validation & Exception Handling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | Filters vs Interceptors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | GraphQL & gRPC with Spring | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Web & APIs | Jakarta EE & the Servlet API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | Project Reactor: Mono, Flux & Backpressure | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | Servlet Containers: Tomcat, Jetty & Undertow | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | Spring MVC Request Lifecycle & DispatcherServlet | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Web & APIs | Spring WebFlux & Reactive Programming | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & APIs | WebClient & RestClient | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| java.util.concurrent | BlockingQueue & Producer-Consumer | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| java.util.concurrent | CompletableFuture Composition & Exception Handling | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| java.util.concurrent | ConcurrentHashMap Internals | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| java.util.concurrent | CountDownLatch, CyclicBarrier, Semaphore & Phaser | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| java.util.concurrent | ExecutorService & Thread Pools | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| java.util.concurrent | ForkJoinPool & Work Stealing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| java.util.concurrent | Future & CompletableFuture Basics | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| java.util.concurrent | ReentrantLock, ReadWriteLock & StampedLock | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| java.util.concurrent | ScheduledExecutorService & Periodic Tasks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| java.util.concurrent | ThreadPoolExecutor Tuning & Rejection Policies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |

## JavaScript (302)

Board 132 · PrepSim 94 · PrepFlow 64 · Try It 12

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Architecture | Dependency Injection in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Micro-Frontends | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Plugin Architectures in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | State Management Without a Framework | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Structuring Large JavaScript Codebases | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Writing Framework-Agnostic Libraries | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async, Node & Data Challenges | Build a REST API with Express | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async, Node & Data Challenges | Cancel Stale Requests with AbortController | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async, Node & Data Challenges | Implement a Task Scheduler | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Async, Node & Data Challenges | LRU Cache in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async, Node & Data Challenges | Paginated Fetch with Async Iterators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Async, Node & Data Challenges | Promise Pool with Concurrency Limit | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async, Node & Data Challenges | Rate Limiter in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async, Node & Data Challenges | Retry with Exponential Backoff | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Async, Node & Data Challenges | Stream a Large File with Node.js Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Browser APIs | Clipboard, File & Blob APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser APIs | Cookies from JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser APIs | Geolocation, Notifications & Permissions APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser APIs | History API & Client-Side Routing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser APIs | IndexedDB | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Browser APIs | Streams API in the Browser | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Browser APIs | Web Storage: localStorage & sessionStorage | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser APIs | fetch API & Request/Response | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Browser Security | CSRF & SameSite Cookies | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Browser Security | Clickjacking & Frame Protection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Content Security Policy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | DOM-Based XSS & Dangerous Sinks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Same-Origin Policy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Browser Security | Trusted Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Browser Security | XSS: Types & Prevention | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Built-ins | Dates & the Temporal API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Built-ins | Generators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-ins | Intl: Formatting Numbers, Dates & Plurals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-ins | Iterators & the Iteration Protocol | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-ins | JSON: parse, stringify & Edge Cases | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Built-ins | Math, Random & Crypto.getRandomValues | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-ins | Regular Expressions in JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-ins | Set Methods: union, intersection & difference | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Bundlers | Code Splitting & Lazy Loading | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Bundlers | Rollup & Library Builds | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Bundlers | Source Maps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Bundlers | Tree Shaking & Side Effects | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Bundlers | Vite & esbuild | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Bundlers | Webpack Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Bundlers | Why Bundlers Exist | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Clean JavaScript: Naming, Functions & Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Code Review for JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | ESLint Rules & Custom Configs | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Error Monitoring with Sentry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Code Quality | Refactoring Legacy JavaScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Collections | Arrays & Array Methods | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Destructuring Arrays & Objects | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | Grouping with Object.groupBy & Map.groupBy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Immutable Array Methods: toSorted, toSpliced & with | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Collections | Iterating: for…of, for…in & forEach | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Collections | Map & Set vs Objects | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Collections | Typed Arrays & ArrayBuffer | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Collections | WeakMap, WeakSet & WeakRef | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Components & Platform | Accessibility in JavaScript-Driven UIs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components & Platform | Browser Compatibility & Feature Detection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components & Platform | Focus Management & Keyboard Interaction | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Components & Platform | HTML Templates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components & Platform | Progressive Web Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components & Platform | Shadow DOM & Slots | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components & Platform | Web Components: Custom Elements | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency | Concurrency Limits & Task Queues in JavaScript | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Concurrency | Debounce & Throttle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency | Race Conditions in Async UI Code | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency | Service Workers Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Concurrency | SharedArrayBuffer & Atomics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Concurrency | Web Workers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Deep Clone an Object | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Deep Equality Check | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Flatten a Nested Array | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Core JS Implementations | Implement Curry | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Implement Debounce & Throttle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Implement Function.prototype.bind | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Core JS Implementations | Implement Promise.all & Promise.allSettled | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core JS Implementations | Implement a Memoize Function | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core JS Implementations | Implement an Event Emitter | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | Creating, Updating & Removing Elements | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | Custom Events & EventTarget | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | Events: Bubbling, Capturing & Delegation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | Forms & Input Events | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | IntersectionObserver & ResizeObserver | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DOM | MutationObserver | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DOM | Selecting & Traversing the DOM | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM | The DOM Tree & Node Types | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| DOM & Browser Challenges | Build a Modal with Focus Trap | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM & Browser Challenges | Build an Autocomplete with Debounced Search | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DOM & Browser Challenges | Client-Side Router with History API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DOM & Browser Challenges | Drag & Drop Sortable List | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| DOM & Browser Challenges | Event Delegation for a Dynamic List | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM & Browser Challenges | Form Validation without a Framework | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| DOM & Browser Challenges | Infinite Scroll with IntersectionObserver | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| DOM & Browser Challenges | Offline-Ready Notes with IndexedDB | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| DOM & Browser Challenges | Real-Time Chat with WebSockets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Debugging | Chrome DevTools Sources & Breakpoints | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Debugging Async Stack Traces | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Debugging Event Listener Issues | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Debugging Production Errors with Source Maps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Memory Panel & Heap Snapshots | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Network Panel Debugging | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging | Performance Panel & Flame Charts | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Delivery | Building & Deploying Static Assets | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery | CDN Caching & Cache Busting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery | CI Pipelines for JavaScript Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Delivery | Feature Flags in Frontend Code | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Delivery | Progressive Rollouts & Canary Releases for Frontends | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Ecosystem | Dependency Management & Bundle Size Budgets | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Ecosystem | Environment Variables in Frontend Builds | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Ecosystem | JSDoc Types & Type Checking JavaScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Ecosystem | Migrating JavaScript to TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Ecosystem | Module Resolution & Import Maps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Ecosystem | Monorepos with Workspaces & Turborepo | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Ecosystem | Publishing an npm Package: ESM, CJS & Exports | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Engine | Execution Context & the Call Stack | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Engine | Hidden Classes & Inline Caches | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Engine | How Closures Are Stored | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Engine | JIT Optimisation & Deoptimisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Engine | Lexical Environments in the Engine | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Engine | Other Engines: SpiderMonkey & JavaScriptCore | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Engine | V8 Pipeline: Ignition, Sparkplug, Maglev & TurboFan | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Errors & Modules | CommonJS vs ES Modules | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Errors & Modules | Dynamic import() & Top-Level await | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Errors & Modules | ES Modules: import, export & Live Bindings | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Errors & Modules | Error.cause & AggregateError | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Errors & Modules | Errors, try/catch & Custom Errors | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Errors & Modules | Strict Mode | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Event Loop | Call Stack, Task Queue & Microtask Queue | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Event Loop | Macrotasks vs Microtasks: Ordering Rules | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Event Loop | The Event Loop Explained | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Event Loop | queueMicrotask & Scheduling APIs | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Event Loop | requestAnimationFrame & requestIdleCallback | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Event Loop | setTimeout, setInterval & Timer Accuracy | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Execution Model | Engine Performance Tips for Hot Code | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Execution Model | Realms & Global Objects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution Model | Single-Threaded Execution Model | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Framework Concepts | Client-Side State Management Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Framework Concepts | Component Model & Props | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Framework Concepts | Forms & Validation Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Framework Concepts | One-Way Data Flow & Lifting State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Framework Concepts | Routing in Single-Page Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Framework Concepts | Signals & Reactivity Models | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Framework Concepts | Virtual DOM vs Fine-Grained Reactivity | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Framework Concepts | Why UI Frameworks Exist | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functional Programming | Functional Programming in JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functional Programming | Immutability Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Functional Programming | Memoization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functional Programming | Reactive Programming & Observables | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functions & Scope | Closures | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | Currying & Function Composition | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | Default, Rest & Spread Parameters | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | Function Declarations, Expressions & Arrow Functions | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | Higher-Order Functions & Callbacks | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functions & Scope | Pure Functions & Side Effects | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | Scope, Hoisting & the Temporal Dead Zone | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | The this Keyword | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Scope | call, apply & bind | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| JavaScript Patterns | Decorator & Proxy Patterns in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| JavaScript Patterns | Factory & Constructor Patterns in JavaScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Patterns | Mediator & Event Bus | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Patterns | Mixins & Composition over Inheritance | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Patterns | Module Pattern & IIFE | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Patterns | Observer & Pub/Sub | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| JavaScript Patterns | Singleton in JavaScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Patterns | Strategy & Command Patterns in JavaScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| JavaScript Vulnerabilities | Prototype Pollution | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| JavaScript Vulnerabilities | ReDoS: Regex Denial of Service | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript Vulnerabilities | Storing Tokens in the Browser | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript Vulnerabilities | eval, Function & Code Injection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript Vulnerabilities | postMessage Security | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Language Basics | Numbers, BigInt & Floating-Point Pitfalls | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Operators: Optional Chaining, Nullish Coalescing & Logical Assignment | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Primitive Types vs Objects | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | Strings, Template Literals & Unicode | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Truthy, Falsy & Nullish Values | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Type Coercion & Equality (== vs ===) | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | var, let & const | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Memory | Detached DOM Nodes & Listener Leaks | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | FinalizationRegistry & Weak References | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Garbage Collection: Mark-and-Sweep & Generational GC | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Heap Snapshots & Memory Profiling | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Leaks in JavaScript | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Management in JavaScript | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Networking & Real-Time | Beacon API & Sending Analytics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Real-Time | CORS from the Browser Side | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Networking & Real-Time | Long Polling vs WebSockets vs SSE | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Real-Time | Offline Support & Background Sync | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Real-Time | Server-Sent Events | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Real-Time | WebSockets | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Node.js Runtime | Buffers & Binary Data | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js Runtime | Node.js Architecture: V8 & libuv | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Node.js Runtime | Node.js Event Loop Phases | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Node.js Runtime | Node.js Modules & Package Resolution | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Node.js Runtime | Streams & Backpressure | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Node.js Runtime | process.nextTick, setImmediate & Microtasks | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Objects & Prototypes | Classes, Inheritance & super | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Getters, Setters & Proxy | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Object.freeze, seal & Immutability | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Objects, Properties & Descriptors | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Private Fields, Static Blocks & Accessors | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Prototypes & the Prototype Chain | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Reflect & Metaprogramming | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Shallow vs Deep Copy & structuredClone | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Objects & Prototypes | Symbols & Well-Known Symbols | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Observability | Client-Side Error Tracking | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Frontend Logging & Analytics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry in the Browser | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Performance Budgets & Alerts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Real User Monitoring (RUM) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Output & Concept Challenges | Explain a Promise Chain | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Output & Concept Challenges | Fix a Broken async/await Flow | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Output & Concept Challenges | Predict the Output: Closures in Loops | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Output & Concept Challenges | Predict the Output: Event Loop Ordering | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Output & Concept Challenges | Predict the Output: Hoisting & TDZ | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Output & Concept Challenges | Predict the Output: Prototypes & Classes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Output & Concept Challenges | Predict the Output: Type Coercion | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Output & Concept Challenges | Predict the Output: this Binding | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Output & Concept Challenges | Spot the Memory Leak | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Caching Strategies in the Browser | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Core Web Vitals & JavaScript (LCP, INP, CLS) | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Efficient DOM Updates & Batching | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Image & Resource Loading from JavaScript | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Improving INP: Yielding & scheduler.yield | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Performance | Long Tasks & Main-Thread Blocking | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Performance | Measuring with the Performance API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Reducing JavaScript Bundle Cost | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Virtualising Long Lists | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Web Workers for Heavy Computation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Platform | ECMAScript Versions & the TC39 Process | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | How JavaScript Runs: Parsing, Compilation & Execution | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | JavaScript Runtimes: Browsers, Node.js, Deno & Bun | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What JavaScript Is: ECMAScript, Engines & Hosts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Promises & async/await | Async Iterators & for await…of | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Callbacks & Callback Hell | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Cancellation with AbortController | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Error Handling in Async Code | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Promise.all, allSettled, race & any | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Promise.withResolvers & Custom Promise Utilities | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | Promises: States & Chaining | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Promises & async/await | async/await | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reliability | Browser Compatibility Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Graceful Degradation & Progressive Enhancement | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability | Handling Network Failures & Retries in the Browser | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Reliability | Incident Debugging for Frontend Apps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering | Animations: CSS vs JavaScript vs Web Animations API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering | Canvas & OffscreenCanvas Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Rendering | Critical Rendering Path & JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | How the Browser Renders: Parse, Style, Layout, Paint & Composite | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Layout Thrashing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Reflow & Repaint Triggered by JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Script Loading: async, defer & type=module | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Rendering Strategies & Ecosystem | CSR vs SSR vs SSG vs ISR | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Rendering Strategies & Ecosystem | Choosing a Framework | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies & Ecosystem | Data Fetching & Caching Patterns (SWR, TanStack Query) | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Rendering Strategies & Ecosystem | Hydration & Partial Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Strategies & Ecosystem | Islands Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Strategies & Ecosystem | Meta-Frameworks: Next.js, Nuxt & Remix | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies & Ecosystem | React, Angular, Vue & Svelte Compared | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Rendering Strategies & Ecosystem | Streaming SSR | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Scaling Node.js | Cluster Mode & Scaling Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js | Deno & Bun Compared with Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js | Error Handling & Graceful Shutdown in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js | Worker Threads & Child Processes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server-Side JavaScript | CORS Misconfiguration on JavaScript Servers | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Server-Side JavaScript | Input Validation in JavaScript Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Servers & APIs | Authentication with JWT & Sessions in Node.js | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Servers & APIs | Building an HTTP Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Servers & APIs | Express Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Servers & APIs | REST API Design in JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Servers & APIs | The Middleware Pattern | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Servers & APIs | Working with Databases from JavaScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Supply Chain | Secrets in Frontend Bundles | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain | Subresource Integrity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain | Third-Party Script Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Supply Chain | npm Supply Chain Attacks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Testing | API Testing with Supertest | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | DOM Testing with Testing Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | End-to-End Testing with Playwright | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking Network Requests with MSW | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Mocking, Spies & Fake Timers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Test Coverage & What to Measure | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Test Structure, Assertions & Matchers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Async Code | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Unit Testing with Vitest & Jest | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Visual Regression Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Packages | Browser Support & Baseline | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Packages | Linting & Formatting: ESLint & Prettier | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Packages | Transpilation & Polyfills: Babel & core-js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Packages | npm, pnpm & Yarn | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Tooling & Packages | package.json, Lockfiles & Semantic Versioning | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| UI Architecture & Performance Challenges | Build a Mini Virtual DOM Renderer | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| UI Architecture & Performance Challenges | Build a Tiny Reactive State Store | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Fix Layout Thrashing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Implement Signals-Based Reactivity | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| UI Architecture & Performance Challenges | Improve INP on a Slow Interaction | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Move Heavy Work to a Web Worker | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Reduce a Bundle with Code Splitting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Sanitise User HTML to Prevent XSS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| UI Architecture & Performance Challenges | Virtualised List for 100k Rows | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |

## Low-Level Design & Machine Coding (120)

Board 90 · PrepSim 18 · PrepFlow 12

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Architectural Patterns | Clean Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architectural Patterns | Hexagonal Architecture (Ports & Adapters) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architectural Patterns | Layered Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architectural Patterns | Model-View-Controller (MVC) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Architectural Patterns | Model-View-Presenter (MVP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Architectural Patterns | Model-View-ViewModel (MVVM) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Architectural Patterns | Onion Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Behavioral Patterns | Chain of Responsibility Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Command Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Interpreter Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Iterator Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Mediator Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Memento Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Observer Pattern | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Behavioral Patterns | State Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Strategy Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Template Method Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Behavioral Patterns | Visitor Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Clean Code | Clean Code & Code Smells | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Clean Code | DRY, KISS, YAGNI, Coupling & Cohesion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Communication | Callbacks, Futures & Promises | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Component Communication | Command & Event Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Communication | Event-Driven Programming & Event Dispatching | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Component Communication | Synchronous vs Asynchronous Communication | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Concurrency & Thread Safety | Atomic Operations & Memory Visibility | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Concurrency & Thread Safety | Concurrency, Parallelism & Asynchronous Programming | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Thread Safety | Concurrent Collections & Lock-Free Programming | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency & Thread Safety | Deadlocks, Starvation & Livelocks | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Concurrency & Thread Safety | Producer-Consumer & Blocking Queue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Concurrency & Thread Safety | Race Conditions & Thread Safety | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Thread Safety | Synchronization, Mutex & Semaphore | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Thread Safety | Thread Pools, Executors & Task Scheduling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Creational Patterns | Abstract Factory Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Creational Patterns | Builder Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Creational Patterns | Factory Method Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Creational Patterns | Prototype Pattern | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Creational Patterns | Singleton Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Data & Resource Management | In-Memory Data Structures & Caching Strategies | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Data & Resource Management | Object Lifecycle & Resource Management | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Data & Resource Management | Object Pooling & Resource Pooling | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Data & Resource Management | Serialization & Deserialization | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Data & Resource Management | Transaction Management & Data Consistency | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Domain Modelling & Business Logic | Business Rules, Invariants & Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Domain Modelling & Business Logic | Domain Services & Domain Events | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Domain Modelling & Business Logic | Domain-Driven Design (DDD) Fundamentals | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Domain Modelling & Business Logic | Entities, Value Objects & Aggregates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Domain Modelling & Business Logic | State Machines & Workflow Modelling | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Easy | Design Blackjack / Card Game | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design Snake & Ladder | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design Tic-Tac-Toe | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design a Library Management System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design a Logger | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Easy | Design a Meeting Room Scheduler | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Easy | Design a Vending Machine | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Data Access Object (DAO) Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Data Transfer Object (DTO) Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Dependency Injection & Inversion of Control (IoC) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Domain Model Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Repository Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Service Layer Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Specification Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Enterprise Application Patterns | Unit of Work Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Error Handling & Resilience | Exception Handling & Error Modelling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Error Handling & Resilience | Fail-Fast, Graceful Degradation & Fault Isolation | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Error Handling & Resilience | Idempotency & Duplicate Operation Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Error Handling & Resilience | Retry, Backoff & Timeout Handling | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Getting Started | How to Approach LLD & Machine Coding Interviews | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Getting Started | Introduction to Low-Level Design | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Getting Started | Sequence, State & Activity Diagrams | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Getting Started | UML & Class Diagrams | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hard | Design Chess | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Cab Booking System (Uber/Ola) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Digital Wallet (Paytm/PhonePe) | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hard | Design a Food Delivery System (Swiggy/Zomato) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Movie Ticket Booking System (BookMyShow) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Pub-Sub Message Broker | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Hard | Design a Social Feed | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Hard | Design a Stock Brokerage System | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Hard | Design a Task Scheduler | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Interface & Contract Design | API & Method Signature Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Interface & Contract Design | Backward Compatibility & Interface Evolution | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interface & Contract Design | Immutability & Mutable State Management | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interface & Contract Design | Interface Design & Contract-Based Programming | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design Splitwise | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Car Rental System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Hotel Reservation System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Key-Value Store with TTL | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Live Scoreboard | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Notification Service | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Parking Lot | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Q&A Platform (StackOverflow) | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Medium | Design a Rate Limiter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Medium | Design a Restaurant & Kitchen Order Ticket (KOT) System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Shopping Cart & Checkout System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design a Smart Locker | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Medium | Design an ATM | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design an Elevator System | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Medium | Design an LRU / LFU Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| OOP & SOLID | Dependency Inversion Principle (DIP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| OOP & SOLID | Interface Segregation Principle (ISP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| OOP & SOLID | Liskov Substitution Principle (LSP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| OOP & SOLID | OOP Pillars | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| OOP & SOLID | Open/Closed Principle (OCP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| OOP & SOLID | Single Responsibility Principle (SRP) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Object Modelling | Composition vs Inheritance & Delegation | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Object Modelling | Object Relationships — Association, Aggregation, Composition & Dependency | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Object Modelling | Object-Oriented Analysis & Design (OOAD) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Software Design & Quality | Defensive Programming & Secure Coding | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Software Design & Quality | Design Trade-offs & Overengineering | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Software Design & Quality | Extensibility & Maintainability | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Software Design & Quality | Refactoring Techniques | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Software Design & Quality | Testable Design & Test Doubles | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Software Design & Quality | Unit Testing & Integration Testing Strategies | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Adapter Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Bridge Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Composite Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Decorator Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Facade Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Flyweight Pattern | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Structural Patterns | Proxy Pattern | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |

## Mobile Engineering (35)

PrepSim 17 · PrepFlow 13 · Board 5

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Android Jetpack Compose & UI Architecture | Compose Custom Layouts, Animations & Legacy View Interop | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Android Jetpack Compose & UI Architecture | Jetpack Compose Architecture: Recomposition, State & Modifiers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Android Kotlin Coroutines & Reactive Streams | Kotlin Coroutines: Structured Concurrency, Scopes & Dispatchers | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Android Kotlin Coroutines & Reactive Streams | Kotlin Flow & Channels: Cold vs Hot Streams & StateFlow | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Android Process Lifecycle, WorkManager & Room | Android Process Lifecycle, Memory Pressure & Dependency Injection | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Android Process Lifecycle, WorkManager & Room | Android WorkManager, Foreground Services & Room Persistence | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Android Testing & Quality Engineering | Android Testing, JUnit, Espresso & UI Automator | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| App Lifecycle, Navigation & Adaptive UI | Accessibility, Localization & Adaptive UI (Foldables & Tablets) | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| App Lifecycle, Navigation & Adaptive UI | App Lifecycle, Navigation, Deep Links & State Restoration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Client Architecture & State Management | Client-Side Event Bus, Reactive Streams & State Reducers | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Client Architecture & State Management | Mobile Architecture Patterns: MVI, MVVM, Clean Architecture & UDF | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Flutter Architecture & Platform Channels | Flutter & Dart Fundamentals, Widget Architecture & Rendering Pipeline | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Flutter Architecture & Platform Channels | Flutter State Management, Platform Channels & Performance Profiling | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Mobile Quality Strategy & Crash Observability | Mobile Observability, Crash Analytics (ANRs) & Diagnostics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mobile Quality Strategy & Crash Observability | Mobile Testing Strategy & Automation (Test Pyramid, Flaky Tests) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mobile Security, Cryptography & Secure Enclaves | Hardware-Backed Key Storage: Keychain, Android Keystore & Biometrics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Mobile Security, Cryptography & Secure Enclaves | Mobile Threat Defense: Certificate Pinning, Anti-Tamper & Obfuscation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Networking, Image Pipelines & Flaky Connection Resilience | Image Loading Pipelines, Multi-Tier Caching & Downsampling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking, Image Pipelines & Flaky Connection Resilience | Mobile Networking Protocols: HTTP/3 QUIC, gRPC & Connection Pooling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Offline-First Sync & Local Storage | Local Database Storage Engine Design & Schema Migrations | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Offline-First Sync & Local Storage | Offline-First Architecture & Conflict Resolution (LWW, CRDTs) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance: Frame Hitch Rate, Startup & Battery Profiling | App Launch Time Optimization (Cold/Warm/Hot) & Battery Efficiency | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance: Frame Hitch Rate, Startup & Battery Profiling | UI Frame Rendering, 60/120fps Hitch Rate & Main Thread Jank | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| React Native Architecture & Integration | React Native New Architecture: Fabric, TurboModules & JSI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Native Architecture & Integration | React Native Performance, Hermes Engine & Native Bridging | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Native Architecture & Integration | React Native State Management, Navigation & Native Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Release Engineering, App Sizing & Modularization | Mobile CI/CD, Feature Flagging & Staged Rollouts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Release Engineering, App Sizing & Modularization | Multi-Module Mobile Architecture & App Binary Sizing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| iOS Memory (ARC), Backgrounding & Persistence | Automatic Reference Counting (ARC), Retain Cycles & Memory Debugging | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| iOS Memory (ARC), Backgrounding & Persistence | iOS Background Execution, Core Data / SwiftData & Push Notifications | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| iOS Swift Concurrency & Language Internals | Swift Concurrency: async/await, Structured Tasks & Actors | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| iOS Swift Concurrency & Language Internals | Swift Generics, Protocols, Opaque Types & Memory Layout | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| iOS SwiftUI & Modern Rendering Engine | SwiftUI & UIKit Interoperability and Custom Layouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| iOS SwiftUI & Modern Rendering Engine | SwiftUI State Graph, View Lifecycle & Diffing Mechanics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| iOS Testing & Quality Engineering | iOS Testing, XCTest & XCUITest Automation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |

## Next.js (253)

Board 118 · PrepFlow 99 · PrepSim 24 · Try It 12

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| APIs | Backend for Frontend with Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Building APIs with Route Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | CORS in Route Handlers | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| APIs | Request & Response Helpers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | Streaming Responses & SSE | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| APIs | Webhooks in Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs | tRPC & GraphQL in Next.js | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Action Security | Authorising Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Action Security | CSRF Protection & Allowed Origins | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Action Security | Closures & Encrypted Action Arguments | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Action Security | File Uploads with Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Action Security | Rate Limiting Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Action Security | Security of Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Architecting Large Next.js Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Content Sites with a Headless CMS | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Data Access Layer Pattern | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | E-commerce Architecture with Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Folder Structure at Scale | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Internationalisation Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Multi-Tenant Next.js Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Next.js vs Remix vs Astro vs SPA | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Server-First Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | State Management in the App Router | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Assets | Image Optimisation with next/image | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Assets | Scripts with next/script | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Assets | Serving Files & Downloads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Assets | Static Exports | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Add CSP & Security Headers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Login with Auth.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Multi-Tenant Subdomains with Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Prevent Leaking Secrets to the Client | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Auth & Security Challenges | Protect Routes with Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Rate Limit Login Attempts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Auth & Security Challenges | Role-Based Dashboard | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Auth & Security Challenges | Secure a Server Action | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Auth & Security Challenges | Session Handling with Cookies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Auth.js (NextAuth) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Authentication Patterns in Next.js | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Authentication | Clerk, Auth0 & Hosted Auth | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Data Access Layer for Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Protecting Routes & Layouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Role-Based Access in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication | Session Management with Cookies | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Basics | File-Based Routing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Linking & Navigation with next/link | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Pages & Layouts | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Static Assets & the public Folder | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | The Link Prefetching Model | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | useRouter, usePathname & useSearchParams | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Caching | Cache Components & 'use cache' | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Data Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Debugging Caching Issues | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Full Route Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | On-Demand Revalidation: revalidatePath & revalidateTag | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Opting Out of Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Router Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | The Next.js Caching Model | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | Time-Based Revalidation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching | cacheLife & cacheTag | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Code Quality | Code Review for Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Linting & Type Checking Next.js Projects | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Next.js Best Practices | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Upgrading Next.js Versions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Client Components & 'use client' | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Common Server/Client Component Mistakes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Components | Composing Server & Client Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Components | Context Providers in the App Router | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Passing Data Across the Boundary | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Server Components in Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Components | Server-Only & Client-Only Code | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Components | Third-Party Libraries & Client Boundaries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Background Work | Background Jobs & Queues with Next.js | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Data & Background Work | Caching Database Queries | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Background Work | Calling External APIs from Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Background Work | Connection Pooling in Serverless | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Background Work | Databases in Next.js: Prisma & Drizzle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Background Work | Sharing Code Between Server & Client | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Background Work | after() for Post-Response Work | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Caching Challenges | Cache a Slow Database Query | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Combine Static & Dynamic Content | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Fetch & Cache Data with Revalidation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Fix Stale Data After a Mutation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Infinite Scroll with Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | On-Demand Revalidation from a CMS Webhook | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Paginated List with Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Partial Prerendering for a Product Page | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Challenges | Search Page with URL Params | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Debugging | Debugging "Dynamic Server Usage" Errors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging | Debugging Build Failures | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Debugging Caching & Stale Data | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging | Debugging Hydration Errors in Next.js | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Debugging | Debugging Middleware | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Debugging Next.js Server & Client Code | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging | Debugging Slow Pages | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Reading Next.js Server Logs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | CDN, Caching Headers & ISR in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Custom Cache Handlers for Self-Hosting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Deploying to Vercel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Docker Images for Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Edge Functions & Regions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Next.js on AWS, Netlify & Cloudflare | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Preview Deployments & Draft Mode | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Deployment | Self-Hosting Next.js with Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Standalone Output Mode | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Fetching | Data Fetching with ORMs & Databases | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fetching | Fetching Data in Client Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fetching | Fetching Data in Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Fetching | Parallel & Sequential Data Fetching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fetching | Preloading Data & Avoiding Waterfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fetching | Request Memoization | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Fetching | Streaming Data with Suspense Boundaries | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Fetching | fetch in Next.js: Options & Behaviour | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Measurement | Lighthouse & Real User Monitoring | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Measurement | Measuring with useReportWebVitals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Measurement | Performance Budgets for Next.js | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Measurement | Profiling Server Rendering | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Middleware | Auth Checks in Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Middleware | Geolocation & A/B Testing in Middleware | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Middleware | Matchers & Middleware Execution | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Middleware | Middleware Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Middleware | Middleware Limits & the Edge Runtime | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Middleware | Middleware vs Route Handlers vs Server Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Monitoring | Analytics in Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Monitoring | Error Monitoring in Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Monitoring | Incident Debugging for Next.js Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Monitoring | Logging in Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | Background Work with after() | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | File Upload with Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | Form with Validation & Error Messages | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Mutations & API Challenges | Optimistic Comments | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | REST API with Route Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | Rate-Limited API Route | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | Streaming Responses with Route Handlers | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Mutations & API Challenges | Todo App with Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mutations & API Challenges | Webhook Endpoint with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Navigation | Client-Side Navigation & the Router Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Navigation | Internationalised Routing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Navigation | Programmatic Navigation & redirect() | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Navigation | Scroll & Focus on Navigation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Navigation | Search Params as State | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Navigation | Soft vs Hard Navigation | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Operations | CI/CD Pipelines for Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Operations | Environment Variables per Environment | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Operations | Feature Flags in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Operations | Instrumentation & OpenTelemetry in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Operations | Monorepos with Next.js & Turborepo | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Operations | Multi-Zones & Micro-Frontends in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Operations | Skew Protection & Version Rollouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Bundle Analysis in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Code Splitting & Dynamic Imports | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Core Web Vitals in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Edge Rendering Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Optimisation | Optimising Images & Fonts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Partial Prerendering for Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Optimisation | Prefetching Strategy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Reducing Client JavaScript | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Optimisation | Streaming & Time to First Byte | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Optimisation | Turbopack & Build Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Pages Router | API Routes in the Pages Router | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pages Router | Migrating from Pages Router to App Router | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pages Router | getServerSideProps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pages Router | getStaticProps & getStaticPaths | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Performance & Debugging Challenges | Debug a Caching Bug | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Debugging Challenges | Fix a Dynamic Rendering Bailout | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Fix a Hydration Error | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance & Debugging Challenges | Fix a Slow Page with Streaming | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Performance & Debugging Challenges | Improve Core Web Vitals on a Landing Page | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Migrate a Pages Router Page to App Router | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Optimise Images & Fonts for LCP | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Reduce Client JavaScript on a Page | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance & Debugging Challenges | Self-Host Next.js with Docker | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Platform | App Router vs Pages Router | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Platform | How Next.js Builds & Runs: Turbopack, Webpack & the Node Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform | Next.js Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Next.js Versions: 13, 14, 15, 16 & What Changed | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What Next.js Is & Why It Exists | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Choosing a Rendering Strategy per Route | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Dynamic Rendering & Dynamic APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering | Edge vs Node.js Runtime | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Rendering | Hydration in Next.js | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering | Incremental Static Regeneration (ISR) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Partial Prerendering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Rendering Strategies in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Static Rendering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Streaming with Suspense | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Rendering | generateStaticParams | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Routing | Dynamic Routes & Catch-All Segments | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Intercepting Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Nested Layouts & Templates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Parallel Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Redirects, Rewrites & Headers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Groups | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Handlers (route.ts) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Segments & Folder Conventions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | error.js, global-error & not-found | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | loading.js & Streaming UI | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Routing & Rendering Challenges | Build a Blog with Static Generation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Convert a CSR Page to Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Routing & Rendering Challenges | Custom 404 & Error Pages | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Dynamic Product Pages with generateStaticParams | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Routing & Rendering Challenges | Internationalised Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Modal with Intercepting Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Nested Dashboard Layouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Parallel Routes Dashboard | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing & Rendering Challenges | Streaming Page with Loading UI | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| SEO & Metadata | Dynamic Metadata & generateMetadata | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Metadata | Metadata API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| SEO & Metadata | Open Graph Images | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| SEO & Metadata | Sitemaps & robots | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Metadata | Structured Data & SEO Best Practices | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Scale | Caching at the CDN Layer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scale | Cold Starts in Serverless Next.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scale | Reducing Server Costs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scale | Scaling Next.js for High Traffic | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Security | Dependency Security for Next.js Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Environment Variables & Secret Exposure | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Security | Next.js Security Advisories & Patching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Securing Route Handlers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Security Headers & CSP in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Taint APIs & Preventing Data Leaks | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Security | XSS & Data Exposure in Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Error Handling in Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Forms with Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Optimistic Updates with useOptimistic | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Pending States with useFormStatus & useActionState | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Revalidating After Mutations | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Server Actions Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Server Actions vs Route Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server Actions | Validation in Server Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Setup | Creating a Next.js App | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | Environment Variables in Next.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | Project Structure & Special Files | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | TypeScript & ESLint in Next.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup | next.config Essentials | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Styling | CSS Modules & Global CSS | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Styling | CSS-in-JS with the App Router | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Fonts with next/font | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Tailwind CSS in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Theming & Dark Mode in Next.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Testing | End-to-End Testing with Playwright in Next.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking next/navigation & Headers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Middleware | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Server Actions & Route Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testing Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testing Strategy for Next.js Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Unit Testing with Vitest & Jest in Next.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Visual & Accessibility Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| UI Patterns | Dashboard Patterns with Parallel Routes | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Patterns | Error Handling Strategy in Next.js | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Patterns | Layout Patterns & Shared UI | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Patterns | Loading UX Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Patterns | Modal Patterns with Intercepting Routes | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Patterns | Pagination, Filtering & Search with URL State | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |

## Node.js (273)

Board 97 · PrepFlow 86 · PrepSim 83 · Try It 7

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| API & Integration Challenges | CRUD REST API with Validation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | Centralised Error Handling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | File Upload Service Streaming to S3 | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| API & Integration Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | JWT Auth with Refresh Tokens | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| API & Integration Challenges | Pagination & Filtering API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | Rate Limiter Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | WebSocket Chat Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API & Integration Challenges | Webhook Receiver with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Implementation | Building REST APIs in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Implementation | DataLoader & the GraphQL N+1 Problem | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| API Implementation | File Uploads & Multipart in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Implementation | GraphQL Servers: Apollo & Mercurius | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| API Implementation | OpenAPI Generation & API Docs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| API Implementation | gRPC Services in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Clean & Hexagonal Architecture in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Configuration Architecture & Twelve-Factor Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Dependency Injection Without a Framework | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Domain Events & In-Process Event Bus | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Error Architecture: Operational vs Programmer Errors | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Layered Architecture: Controller–Service–Repository | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Modular Monolith in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Plugin Architectures in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Build a Circuit Breaker | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture & Scaling Challenges | Build a Mini Express Framework | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Distributed Cron with Leader Election | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Architecture & Scaling Challenges | Job Queue with Retries Using BullMQ | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Architecture & Scaling Challenges | Multi-Tenant API with Per-Tenant Limits | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Plugin-Based Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Real-Time Notification Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor an Express App into Layers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Scale WebSockets Across Instances | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async Errors & Patterns | Async Stack Traces | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Async Errors & Patterns | AsyncLocalStorage & Request Context | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async Errors & Patterns | Common Async Bugs & Anti-Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Async Errors & Patterns | Error Handling in Promises & Async/Await | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Errors & Patterns | EventEmitter: Patterns, Leaks & Error Events | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Async Errors & Patterns | Unhandled Rejections & Uncaught Exceptions | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Async Errors & Patterns | events.once, events.on & Async Event Handling | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Async Errors & Patterns | util.promisify & Converting Callback APIs | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Foundations | Async Iterators & for await...of | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Foundations | Async/Await Under the Hood | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Foundations | Callbacks & Error-First Convention | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Foundations | Cancellation with AbortController & AbortSignal | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Async Foundations | Limiting Async Concurrency | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Async Foundations | Microtasks vs Macrotasks in Node.js | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Async Foundations | Promises: States, Chaining & Combinators | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async Foundations | Sequential vs Parallel Async Execution | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Authentication & Authorisation | JWT Implementation & Pitfalls | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | OAuth & OIDC with Passport and Auth Libraries | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Password Hashing: bcrypt, scrypt & argon2 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Role & Permission Checks in Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Session Authentication in Node.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | CI Pipelines for Node.js Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Code Quality | Code Review Checklist for Node.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Dependency Updates & Renovate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Documentation & JSDoc | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | ESLint, Prettier & Type Checks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Node.js Project Structure Conventions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Modules | Buffer & Binary Data Handling | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules | File Watching & File Handles | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules | crypto: Hashing, HMAC, Random & Encryption | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules | fs: Sync, Callback & Promise APIs | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Modules | path, url & os Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules | readline & Interactive CLIs | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules | util, timers/promises & Utility Modules | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Modules | zlib & Compression | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules & Runtime Challenges | Backpressure-Aware Data Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core Modules & Runtime Challenges | Build a CLI Tool with Node.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules & Runtime Challenges | Compress Files with Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Modules & Runtime Challenges | Custom Transform Stream for Log Parsing | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Modules & Runtime Challenges | HTTP Server Without a Framework | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core Modules & Runtime Challenges | Move CPU Work to Worker Threads | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules & Runtime Challenges | Read a Large File Line by Line | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core Modules & Runtime Challenges | Stream a Large CSV into a Database | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Modules & Runtime Challenges | Streaming File Download Server | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Database Access | Database Drivers & Connection Pools: pg & mysql2 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Access | Migration Tooling in Node.js Projects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Access | Mongoose & MongoDB Driver Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Database Access | Prisma: Schema, Client & Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Access | Query Builders: Knex & Kysely | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Access | Redis Clients: ioredis & node-redis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Database Access | Transactions in Node.js Code | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Database Access | TypeORM, Sequelize & Drizzle | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Debugging & Production Challenges | Debug Unhandled Rejections Crashing Production | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Diagnose Event Loop Blocking from a Flame Graph | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Debugging & Production Challenges | Find & Fix a Memory Leak | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix a Hanging Process with Open Handles | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix p99 Latency Spikes | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Graceful Shutdown for an HTTP Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Migrate a Callback Codebase to Async/Await | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Debugging & Production Challenges | Reduce Lambda Cold Start | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging & Production Challenges | Zero-Downtime Deploy of a Node.js Service | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Docker Images for Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Edge Runtimes vs Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Node.js Version Upgrades in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Node.js on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Serverless Node.js on Lambda | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment | Zero-Downtime Deploys for Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Environment & Execution | Exit Codes & Process Exit Behaviour | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Environment & Execution | Global Objects & globalThis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Environment & Execution | Node.js CLI, Flags & REPL | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Environment & Execution | Watch Mode, --env-file & Config Loading | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Environment & Execution | process: argv, env & cwd | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Express | Error-Handling Middleware & Async Errors in Express 5 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Express | Express Performance Pitfalls | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Express | Express Request Lifecycle & Middleware Chain | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Express | Request Validation & Sanitisation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Express | Routing & Router Composition | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Express | Structuring Large Express Applications | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fastify | Encapsulation & Decorators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fastify | Express vs Fastify vs NestJS | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Fastify | Fastify Architecture & Plugin System | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Fastify | Fastify Hooks & Request Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Fastify | JSON Schema Validation & Serialization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening & Supply Chain | Install Scripts, Lockfiles & Provenance | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Hardening & Supply Chain | Running Node.js with Least Privilege | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening & Supply Chain | Secrets & Environment Variable Safety | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Hardening & Supply Chain | Security Headers, CORS & Helmet | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Hardening & Supply Chain | npm Supply Chain Risks & Auditing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | AWS SDK v3 Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Integrations | Email & Notification Providers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | File Storage: S3 SDK & Signed URLs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Kafka Clients in Node.js | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | RabbitMQ with amqplib | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Receiving & Verifying Webhooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Scheduled Jobs & Cron in Node.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Introduction & Ecosystem | Node.js Release Cycle, LTS & Version Strategy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Introduction & Ecosystem | Node.js vs Browser JavaScript | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Introduction & Ecosystem | Node.js vs Deno vs Bun | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Introduction & Ecosystem | Use Cases & Limitations of Node.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Introduction & Ecosystem | What Node.js Is & Where It Fits | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript & Async Challenges | Async Queue with Cancellation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| JavaScript & Async Challenges | Build an EventEmitter | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript & Async Challenges | Implement Debounce & Throttle | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JavaScript & Async Challenges | Implement Promise.all & Promise.allSettled | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| JavaScript & Async Challenges | Implement a Promise from Scratch | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| JavaScript & Async Challenges | Predict the Output: Event Loop Order | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| JavaScript & Async Challenges | Promise Pool with Concurrency Limit | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| JavaScript & Async Challenges | Promisify a Callback API | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| JavaScript & Async Challenges | Retry with Exponential Backoff & Jitter | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| JavaScript on the Server | Closures, Scope & Memory Retention in Long-Running Processes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| JavaScript on the Server | Dates, Time Zones & Intl on the Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| JavaScript on the Server | Error Objects, Custom Errors & error.cause | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| JavaScript on the Server | JSON Serialization Limits & Safe Parsing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| JavaScript on the Server | Numbers, BigInt & Precision for Money and IDs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| JavaScript on the Server | Prototypes, Classes & Private Fields in Node.js Code | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| JavaScript on the Server | this, Binding & Callbacks in Server Code | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Memory & Debugging | Clinic.js & 0x Tooling | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Common Memory Leak Causes in Node.js | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Debugging with Inspector & DevTools | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Diagnosing High CPU in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Diagnostic Reports & Core Dumps | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | GC Tracing & Memory Pressure | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Hanging Processes & Open Handles | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory & Debugging | Heap Snapshots & Leak Hunting | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Modules & Packages | CommonJS Module System | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules & Packages | CommonJS–ESM Interoperability | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules & Packages | ECMAScript Modules in Node.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules & Packages | Module Caching & Circular Dependencies | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Modules & Packages | Module Resolution & Loading Order | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules & Packages | Semantic Versioning & Publishing Packages | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules & Packages | npm, pnpm & Yarn: Lockfiles & Workspaces | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Modules & Packages | package.json: main, exports & type | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Multi-Core Node.js | Cluster Module | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Multi-Core Node.js | MessageChannel & Transferable Objects | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Multi-Core Node.js | Offloading CPU-Bound Work | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Multi-Core Node.js | SharedArrayBuffer & Atomics | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Multi-Core Node.js | Worker Pools with Piscina | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Multi-Core Node.js | Worker Threads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Multi-Core Node.js | Worker Threads vs Cluster vs Child Processes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| NestJS | CQRS & Events in NestJS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| NestJS | Guards, Interceptors, Pipes & Exception Filters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| NestJS | NestJS Configuration & Dynamic Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| NestJS | NestJS Dependency Injection & Scopes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| NestJS | NestJS Microservices & Transports | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| NestJS | NestJS Modules, Controllers & Providers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| NestJS | NestJS Request Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Networking | DNS: lookup vs resolve & Thread Pool Cost | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | HTTP Agents, Keep-Alive & Connection Pooling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | HTTP/2 & HTTPS in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | Server-Sent Events in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | TCP & UDP with net and dgram | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | WebSockets in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | fetch & Undici | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking | http Module & Request Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Node.js Design Patterns | Async Control-Flow Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Node.js Design Patterns | Factory & Builder Patterns in Node.js | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Node.js Design Patterns | Middleware & Chain of Responsibility | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Node.js Design Patterns | Module Pattern & Singletons via Module Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Node.js Design Patterns | Observer Pattern with EventEmitter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Node.js Design Patterns | Proxy & Decorator Patterns in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Node.js Design Patterns | Strategy & Adapter Patterns for Integrations | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Node.js Vulnerabilities | Injection in Node.js: SQL, NoSQL & Command | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js Vulnerabilities | Path Traversal & Unsafe File Handling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js Vulnerabilities | Prototype Pollution | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Node.js Vulnerabilities | ReDoS & Event-Loop DoS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js Vulnerabilities | SSRF from Node.js Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js Vulnerabilities | Unsafe Deserialization & eval | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Observability | Distributed Tracing with OpenTelemetry | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Error Tracking & Alerting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Health, Liveness & Readiness Endpoints | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics with prom-client | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Structured Logging with Pino | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Benchmarking Node.js Code | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | CPU Profiling & Flame Graphs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Performance | Caching Inside a Node.js Process | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | HTTP Throughput & Latency Tuning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | JSON & Serialization Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Measuring Event Loop Lag & Utilisation | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Performance | Startup Time & Cold Starts | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance | perf_hooks & Timing APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Process & Native Layer | Child Processes: spawn, exec, execFile & fork | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Process & Native Layer | Native Addons & Node-API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Process & Native Layer | Node.js Permission Model | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Process & Native Layer | Process Lifecycle & Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Process & Native Layer | WebAssembly in Node.js | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Process & Native Layer | diagnostics_channel & Runtime Hooks | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reliability | Config & Feature Flags | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Crash Handling & Restart Policies | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Reliability | Incident Debugging for Node.js Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing Node.js Services | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Timeouts, Retries & Circuit Breakers in Node.js | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Runtime Architecture | Event Loop Blocking & Starvation | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Runtime Architecture | Event Loop Phases in libuv | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Runtime Architecture | Node.js Architecture: V8, libuv & Bindings | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Runtime Architecture | Startup to Exit: How Node.js Runs a Script | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Architecture | Thread Pool vs Kernel Async Operations | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Architecture | libuv Thread Pool & UV_THREADPOOL_SIZE | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Runtime Architecture | process.nextTick, setImmediate & Timer Ordering | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Scaling Node.js Services | Background Jobs with BullMQ | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js Services | Graceful Shutdown & Connection Draining | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js Services | In-Process vs Distributed Rate Limiting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js Services | Memory & CPU Sizing for Node.js Containers | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Scaling Node.js Services | Process Managers: PM2, systemd & Containers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js Services | Scaling WebSockets with Redis Adapters | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Node.js Services | Stateless Node.js Services & Horizontal Scaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | BFF & API Gateway Services in Node.js | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Event-Driven Node.js Services | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Microservices in Node.js: When & How | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Monorepos with Nx & Turborepo | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Refactoring & Migrating Legacy Node.js Codebases | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Streams | Async Iteration over Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Backpressure in Node.js Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Building Custom Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Flowing vs Paused Mode | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Object Mode & highWaterMark | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Stream Types: Readable, Writable, Duplex & Transform | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | Web Streams vs Node.js Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Streams | pipeline(), finished() & Stream Cleanup | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Testing | API & Integration Testing with Supertest | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Contract Testing with Pact | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Coverage & Flaky Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Jest & Vitest for Node.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking Modules, Timers & Network | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testcontainers & Database Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Async Code, Streams & Events | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Testing | node:test Runner | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript for Node.js | Running TypeScript: tsc, tsx & Type Stripping | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript for Node.js | Runtime Validation vs Static Types (Zod) | Board | Comparison table (guided) | Differences read best side by side, row by row |
| TypeScript for Node.js | Setting Up TypeScript for Node.js Projects | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript for Node.js | Shared Types & Declaration Files in Monorepos | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript for Node.js | Typing Environment Config & Errors | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| TypeScript for Node.js | Typing Requests, Middleware & Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| TypeScript for Node.js | tsconfig for Node.js: module, target & moduleResolution | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| V8 Engine | Deoptimization & Writing Optimisable Code | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| V8 Engine | Garbage Collection: Scavenger & Mark-Compact | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| V8 Engine | Heap Limits & --max-old-space-size | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| V8 Engine | Hidden Classes & Inline Caches | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| V8 Engine | Off-Heap Memory: Buffers & External Memory | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| V8 Engine | V8 Compilation Pipeline: Ignition, Sparkplug & TurboFan | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| V8 Engine | V8 Heap Layout: New Space, Old Space & Large Objects | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |

## PHP (260)

Board 111 · PrepFlow 77 · PrepSim 60 · Try It 12

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Application Architecture | Domain-Driven Design in PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Hexagonal & Clean Architecture in PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Modular Monolith in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Repository Pattern in Laravel: When It Helps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Service Layer & Actions Pattern | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Structuring Large Laravel Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Caching Layer with Redis | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Circuit Breaker for External APIs | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture & Scaling Challenges | Event-Driven Order Workflow | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture & Scaling Challenges | Modularise a Legacy Laravel App | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Move Sessions to Redis for Scaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Multi-Tenant Laravel Application | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Plugin System with Service Providers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor a Fat Controller into Actions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Repository & Service Layer in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Arrays & Iteration | Array Functions: map, filter, reduce & sort | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Arrays & Iteration | Array Internals: The HashTable Implementation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Iteration | ArrayAccess & Countable | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Iteration | Iterators & IteratorAggregate | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Iteration | Laravel Collections vs Plain Arrays | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Arrays & Iteration | SPL Data Structures | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Batch Processing with Job Batches | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Import a Million Rows Without Running Out of Memory | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Async & Queue Challenges | Long-Running Worker with Graceful Shutdown | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Parallel API Calls with Guzzle Promises | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Async & Queue Challenges | Prevent Duplicate Job Processing | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Real-Time Notifications with Broadcasting | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Retry Failed Jobs with Backoff | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Scheduled Report Generation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async & Queue Challenges | Send Emails with Queued Jobs | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Async PHP | Concurrency Models in PHP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Async PHP | Fibers in Practice | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Async PHP | Parallel HTTP Requests with Guzzle & curl_multi | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Async PHP | Process Control: pcntl & Forking | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Async PHP | ReactPHP & Amp Event Loops | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Async PHP | Swoole Coroutines | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Authentication & Authorisation | Authentication in Laravel & Symfony | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Authorisation: Gates, Policies & Voters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | JWT & OAuth2 in PHP | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Password Hashing with password_hash | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Coding Standards: PSR-12, PHP-CS-Fixer & Pint | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | PHP Best Practices & Code Review | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | PHPDoc & Generics Annotations | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Rector & Automated Refactoring | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Code Quality | Static Analysis: PHPStan & Psalm | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Composer & Packages | Composer: require, Lockfile & Autoloading | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Composer & Packages | PHP Extensions & PECL | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Composer & Packages | PSR-4 Autoloading & Namespaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Composer & Packages | Private Packages & Packagist | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Composer & Packages | Semantic Versioning & Dependency Constraints | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Composer & Packages | php.ini Configuration Essentials | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Core PHP Challenges | Array Transformations with Functions & Collections | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Core PHP Challenges | Build a Simple Dependency Injection Container | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core PHP Challenges | Custom Exception Hierarchy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core PHP Challenges | Enum-Based State Machine | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Core PHP Challenges | Immutable Value Object with Readonly | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core PHP Challenges | Implement a PSR-15 Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core PHP Challenges | Iterator & Generator Pipeline | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core PHP Challenges | Parse a Large CSV with Generators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core PHP Challenges | Predict the Output: Type Juggling & Comparisons | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Debugging | Debugging Queue Workers | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Debugging | Debugging Slow Requests & Timeouts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Diagnosing PHP-FPM 502 & 504 Errors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Laravel Telescope & Debugbar | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Reading PHP Error Logs & Stack Traces | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Xdebug Step Debugging | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Debug Stuck Horizon Queues | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Debugging & Production Challenges | Diagnose a Slow Endpoint with Blackfire | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Find a Memory Leak in a Queue Worker | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix 502 Errors from PHP-FPM | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix Database Connection Exhaustion | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix Session Loss Behind a Load Balancer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Tune OPcache & FPM for Traffic Spikes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Debugging & Production Challenges | Upgrade from PHP 7.4 to 8.4 | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Zero-Downtime Laravel Deploy | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | CI Pipelines for PHP Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Docker Images for PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Nginx & PHP-FPM Setup | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | PHP & Framework Upgrades in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | PHP on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Serverless PHP with Bref | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Zero-Downtime Deploys for Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Eloquent ORM | Casts, Accessors & Mutators | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Eloquent ORM | Chunking, Lazy Collections & Large Datasets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Eloquent ORM | Eager Loading & N+1 in Eloquent | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Eloquent ORM | Eloquent Basics & Active Record | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Eloquent ORM | Eloquent Relationships | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Eloquent ORM | Migrations & Seeders | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Eloquent ORM | Query Builder vs Eloquent | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Eloquent ORM | Scopes & Model Events | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Eloquent ORM | Transactions & Locking in Laravel | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Errors & Modern Features | Attributes (8.0) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Modern Features | Custom Exception Design & finally | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Errors & Modern Features | Errors vs Exceptions & Error Handlers | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Errors & Modern Features | Exceptions & the Throwable Hierarchy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Modern Features | Generators & yield | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Errors & Modern Features | match Expression | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | Copy-on-Write Internals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | JIT Compiler (8.0+): When It Helps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | OPcache & Opcode Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Execution | OPcache Preloading | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Execution | Zend Engine: Compilation to Opcodes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | zval & Value Representation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions & Types | Closures, Arrow Functions & use | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions & Types | First-Class Callable Syntax | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions & Types | Functions, Default & Named Arguments | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions & Types | Union, Intersection & Nullable Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions & Types | Variadics & Argument Unpacking | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions & Types | never, mixed & Return Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| HTTP & APIs | API Resources & Transformers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Blade & Server-Rendered Views | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Controllers & Form Requests | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Exception Handling & Reporting in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Laravel Sanctum & Passport | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Rate Limiting in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| HTTP & APIs | Validation in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hardening | Composer Supply Chain Security: composer audit | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | Hardening PHP Configuration | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Hardening | Secrets & .env Safety | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | Security Headers & CORS in PHP | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Hardening | Session Security & Cookie Flags | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | AWS SDK for PHP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Integrations | File Storage with Flysystem & S3 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Generating PDFs & Exports | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Integrations | Kafka & RabbitMQ with PHP | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Integrations | Payment Gateway Integration | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Integrations | Receiving & Verifying Webhooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Integrations | Sending Email at Scale | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Language Basics | Arrays: Indexed, Associative & Copy-on-Write | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Language Basics | Comparisons: == vs === & Null Coalescing | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | References in PHP | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Strict Types & Scalar Type Declarations | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Language Basics | Strings, Heredoc & Multibyte (mbstring) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Variables, Types & Type Juggling | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Laravel & API Challenges | API Auth with Sanctum | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | CRUD REST API with Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | File Upload to S3 with Flysystem | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Fix N+1 in an Eloquent Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Form Request Validation & Error Responses | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Pagination & Filtering API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Per-User API Rate Limiting | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel & API Challenges | Webhook Receiver with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel Core | Configuration, Environment & Config Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel Core | Facades: How They Work & Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Laravel Core | Laravel Request Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Laravel Core | Laravel Versions & Upgrades | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Core | Middleware in Laravel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Core | Routing & Route Model Binding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Core | Service Container & Dependency Injection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Core | Service Providers & Bootstrapping | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Ecosystem | Broadcasting & Laravel Reverb | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Laravel Ecosystem | Caching in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel Ecosystem | Events, Listeners & Observers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Laravel Ecosystem | Notifications & Mail | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Memory | Garbage Collection of Cycles | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Leaks in Long-Running PHP | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Reference Counting in PHP | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | WeakMap & Weak References | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | memory_limit & Memory Management | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Object-Oriented PHP | Classes, Objects & Constructors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Constructor Property Promotion & Readonly Properties | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Enums (8.1) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Inheritance, Abstract Classes & Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object-Oriented PHP | Magic Methods | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Object Cloning & Comparison | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Object-Oriented PHP | Property Hooks & Asymmetric Visibility (8.4) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Readonly Classes (8.2) & Immutability | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Traits | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented PHP | Visibility, Static & Late Static Binding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Observability | Health & Readiness Checks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Logging with Monolog | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics & APM for PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry in PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| PHP Patterns | Decorators & Middleware Pipelines | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| PHP Patterns | Dependency Injection & IoC in PHP | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| PHP Patterns | Factory & Builder Patterns in PHP | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| PHP Patterns | Observer & Event-Driven Design in PHP | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| PHP Patterns | Strategy & Pipeline Patterns | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| PHP Patterns | Value Objects & DTOs in PHP | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| PHP Vulnerabilities | CSRF Protection in PHP Frameworks | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| PHP Vulnerabilities | File Upload Vulnerabilities | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| PHP Vulnerabilities | Insecure Deserialization & Object Injection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| PHP Vulnerabilities | Mass Assignment in Eloquent | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| PHP Vulnerabilities | Remote Code Execution: eval, include & Type Juggling Bugs | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| PHP Vulnerabilities | SQL Injection & Prepared Statements in PHP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| PHP Vulnerabilities | XSS & Output Escaping | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Caching Strategies in PHP Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Composer Autoloader Optimisation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Laravel Config, Route & View Caching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | OPcache Tuning in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Octane & Long-Running Performance Gains | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | PHP-FPM Pool Tuning | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Profiling with Xdebug & Blackfire | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Query Performance in Eloquent & Doctrine | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Response Time & Memory Optimisation | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Persistence | Database Connections in PHP-FPM | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Database Migrations in PHP Projects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | MongoDB with PHP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | PDO: Connections, Prepared Statements & Errors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Redis with PHP: phpredis & Predis | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Search: Laravel Scout, Meilisearch & Elasticsearch | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Persistence | Session Storage & Scaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Persistence | Transactions in PHP | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Platform | How PHP Runs: Request Lifecycle & the Zend Engine | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Platform | PHP Runtimes: PHP-FPM, CLI & Long-Running Servers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Platform | PHP Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | PHP Versions 7.4–8.5, Release Cycle & End of Life | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Queues & Background Work | Job Retries, Failures & Idempotency | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Queues & Background Work | Laravel Horizon | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Queues & Background Work | Laravel Queues: Drivers, Jobs & Workers | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Queues & Background Work | Laravel Scheduler & Cron | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Queues & Background Work | Race Conditions & Atomic Locks in PHP Apps | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Queues & Background Work | Symfony Messenger | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Reliability | Graceful Worker Restarts & Deploys | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability | Incident Debugging for PHP Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing PHP Applications | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Timeouts, Retries & Circuit Breakers in PHP | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Runtime Models | Fibers (8.1) | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Runtime Models | Laravel Octane | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Runtime Models | Long-Running PHP: Swoole, RoadRunner & FrankenPHP | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Runtime Models | PHP-FPM Process Manager: static, dynamic & ondemand | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Runtime Models | Shared-Nothing Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Event-Driven PHP Services | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Idempotent Message Consumers in PHP | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Microservices in PHP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Modernising Legacy PHP Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Multi-Tenancy in Laravel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Transactional Outbox Implementation in PHP | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Standard Library | BCMath & Money | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standard Library | Date & Time: DateTimeImmutable & Time Zones | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standard Library | Environment & Configuration Handling | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Standard Library | File System Functions & Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Standard Library | HTTP Clients: cURL & Guzzle | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Standard Library | JSON Encoding, Decoding & Errors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standard Library | Regular Expressions with PCRE | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standard Library | Serialization & unserialize Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standards & Other Frameworks | API Platform for Symfony | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Standards & Other Frameworks | Choosing Laravel vs Symfony vs Slim | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Standards & Other Frameworks | PSR Standards: PSR-7, PSR-15 & PSR-11 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Standards & Other Frameworks | WordPress Architecture for Engineers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Symfony | Doctrine ORM: Entities & Unit of Work | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Doctrine Relations, Lazy Loading & N+1 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Event Dispatcher & Kernel Events | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Symfony Architecture & HttpKernel | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Symfony | Symfony DI Container & Autowiring | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Symfony Forms, Validation & Serializer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Symfony Routing & Controllers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Symfony | Symfony Security Component | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Testing | Data Providers & Test Organisation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Database Testing: Factories & RefreshDatabase | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Laravel Feature & HTTP Tests | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Mocking with Mockery & PHPUnit | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mutation Testing with Infection | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | PHPUnit Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Pest Testing Framework | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Symfony Functional Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Queues, Events & Mail with Fakes | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |

## Python (294)

Board 133 · PrepFlow 71 · PrepSim 71 · Try It 19

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Application Architecture | Dependency Injection in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Domain-Driven Design in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Hexagonal & Clean Architecture in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Repository & Unit of Work Patterns | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Service-Layer Architecture in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Settings Management with pydantic-settings | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Application Architecture | Structuring Large Python Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Caching Layer with Redis | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Circuit Breaker for External APIs | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Architecture & Scaling Challenges | Distributed Task Pipeline with Celery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Event-Driven Order Service with Kafka | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture & Scaling Challenges | Multi-Tenant Django Application | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Plugin System with Entry Points | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Rate Limiter Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Refactor a Django App into a Service Layer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Scaling Challenges | Repository & Unit of Work with SQLAlchemy | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Authentication & Authorisation | Authentication in Django | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | OAuth2 & JWT in FastAPI | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Authentication & Authorisation | Password Hashing in Python: bcrypt & argon2 | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Permissions & Object-Level Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Authentication & Authorisation | Service-to-Service Authentication & mTLS in Python | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Built-in Collections | Dicts: Hash Table Internals & Ordering | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Built-in Collections | Lists: Internals & Complexity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-in Collections | Sets & Frozensets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-in Collections | Shallow vs Deep Copy | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Built-in Collections | Sorting: sorted, Key Functions & Stability | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Built-in Collections | Tuples & Named Tuples | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-in Collections | collections: deque, Counter, defaultdict & OrderedDict | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Built-in Collections | heapq & bisect | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Code Quality | Docstrings & Documentation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Linting & Formatting: Ruff & Black | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Python Best Practices, PEP 8 & Code Review | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Type Checking in CI | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Concurrency & Async Challenges | Async Retry with Backoff & Timeout | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Concurrency & Async Challenges | Bridge Sync & Async Code Safely | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Async Challenges | Cancel Slow Tasks with TaskGroup | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Concurrency & Async Challenges | Concurrent Web Fetcher with asyncio | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Concurrency & Async Challenges | Fix a Race Condition in Threaded Code | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Async Challenges | Parallel CPU Work with multiprocessing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Async Challenges | Producer-Consumer with asyncio.Queue | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Concurrency & Async Challenges | Rate-Limited Async Client with Semaphores | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Concurrency & Async Challenges | Thread Pool vs Process Pool Benchmark | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Core Python Challenges | Build a Context Manager | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Core Python Challenges | Build a Validated Field with Descriptors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Python Challenges | Flatten Nested Structures with Generators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Python Challenges | Generator Pipeline for Streaming Data | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Python Challenges | Implement a Decorator with Arguments | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Python Challenges | Implement a Singleton Three Ways | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Python Challenges | LRU Cache from Scratch | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Core Python Challenges | Parse & Aggregate a Large Log File | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Python Challenges | Predict the Output: Mutable Defaults & Late Binding | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Debugging | Debugging Celery Workers | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Debugging Hanging Processes & Deadlocks | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging | Debugging asyncio: Debug Mode & Event Loop Stalls | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Debugging | Diagnosing High CPU in Python Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Diagnosing Memory Leaks in Production | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging | Production Debugging with py-spy dump | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Tracebacks & faulthandler | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | pdb & Debugger Basics | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Diagnose High CPU with py-spy | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Find a Memory Leak with tracemalloc | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Debugging & Production Challenges | Fix Database Connection Exhaustion | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix Stuck or Duplicated Celery Tasks | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Fix a Blocking Call in an Async Service | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging & Production Challenges | Fix a Deadlocked Worker Process | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Debugging & Production Challenges | Reduce Cold Start of a Python Lambda | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging & Production Challenges | Tune Gunicorn Workers Under Load | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Production Challenges | Upgrade a Service to Python 3.13 | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Deployment & Delivery | CI Pipelines for Python Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Docker Images for Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Gunicorn & Uvicorn Worker Tuning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Python Version Upgrades in Production | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Python on Kubernetes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Serverless Python & Cold Starts | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Deployment & Delivery | Zero-Downtime Deploys for Python Services | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Django | Async Django | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | DRF Authentication, Permissions & Throttling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | Django Admin & Management Commands | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Django | Django Architecture & Request/Response Cycle | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Django | Django Forms & Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | Django REST Framework: Serializers & ViewSets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | Django Settings & Project Structure | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | Django Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Django | Middleware in Django | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Django | URL Routing & Views | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | Compilation to Bytecode & the dis Module | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Execution | Import System Internals: Finders, Loaders & sys.modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Execution | Object Model: PyObject, Types & Identity | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Execution | Specialising Adaptive Interpreter (3.11+) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | The Evaluation Loop & Frames | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Execution | The JIT Compiler (Experimental, 3.13+) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| FastAPI | Background Tasks in FastAPI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | Dependency Injection in FastAPI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | FastAPI Architecture & Starlette | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | FastAPI Middleware & Exception Handlers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | OpenAPI & Docs in FastAPI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | Path Operations, Responses & Status Codes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | Pydantic Models & Request Validation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| FastAPI | Sync vs Async Endpoints in FastAPI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Flask & Other APIs | File Uploads & Streaming Responses | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Flask & Other APIs | Flask Application & Request Context | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Flask & Other APIs | Flask Blueprints & Extensions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Flask & Other APIs | GraphQL in Python: Strawberry & Graphene | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Flask & Other APIs | WebSockets in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Flask & Other APIs | gRPC in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Functions | Closures & Late Binding | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions | Decorators: Function & Class Decorators | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions | Functions, *args & **kwargs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions | Keyword-Only & Positional-Only Parameters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions | Lambdas, map, filter & Comprehensions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions | functools: partial, wraps, lru_cache & cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GIL & Free-Threading | C Extensions & the C API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| GIL & Free-Threading | Free-Threaded Python (PEP 703): Status & Trade-offs | Board | Comparison table (guided) | Differences read best side by side, row by row |
| GIL & Free-Threading | GIL Impact on CPU-Bound vs I/O-Bound Work | Board | Comparison table (guided) | Differences read best side by side, row by row |
| GIL & Free-Threading | Subinterpreters (3.14) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| GIL & Free-Threading | The GIL: What It Protects & Why | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | CSRF, CORS & Security Headers in Django & FastAPI | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Hardening | Django Security Settings & Deployment Checklist | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hardening | Secrets Management in Python Apps | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Hardening | Supply Chain Security: pip-audit & Typosquatting | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hardening | The cryptography Library & secrets Module | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| I/O & Processes | CSV & Large File Processing | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Processes | File I/O, Modes & Encodings | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Processes | Serialization: json, pickle & Their Risks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Processes | logging Module Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| I/O & Processes | pathlib & os | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| I/O & Processes | subprocess & Running External Commands | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Iteration | Comprehensions vs Loops: Readability & Performance | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Iteration | Generator Expressions & Laziness | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Iteration | Generators & yield | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Iteration | Iterators & the Iterator Protocol | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Iteration | itertools Essentials | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Iteration | yield from & Generator Delegation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Language Basics | Dynamic Typing: Names vs Objects | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | Mutable vs Immutable Types | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Language Basics | Numbers: int, float, Decimal & Fraction | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Pass-by-Object-Reference & Mutable Default Arguments | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Scope: LEGB, global & nonlocal | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Language Basics | Strings, Bytes & Unicode | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Language Basics | Truthiness, Equality & Identity (== vs is) | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Memory | Cyclic Garbage Collector & Generations | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Interning & Small Integer Caching | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Allocation: pymalloc & Arenas | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Memory Leak Causes in Python | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Reference Counting | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | The gc Module & Tuning | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Memory | Weak References | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Modern Python & Errors | Context Managers & contextlib | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Modern Python & Errors | Exception Groups & except* | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Python & Errors | Exceptions: Hierarchy, Custom Exceptions & Chaining | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Modern Python & Errors | Python 3.13 & 3.14: Free-Threading, JIT, Deferred Annotations & Template Strings | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modern Python & Errors | Structural Pattern Matching (match) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Modern Python & Errors | Walrus Operator & Other 3.8–3.12 Features | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Multiprocessing | Choosing Threads vs Processes vs Async | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Multiprocessing | Offloading CPU-Bound Work | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Multiprocessing | ProcessPoolExecutor & Pickling Costs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Multiprocessing | Shared Memory & Inter-Process Communication | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Multiprocessing | multiprocessing: Processes, Pools & Start Methods | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Networking & Core Library | Building CLIs with click & Typer | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | Configuration: argparse, Environment & .env | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | Decimal & Money | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | HTTP Clients: requests & httpx | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | Introspection: inspect & Reflection | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | Regular Expressions with re | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | datetime, zoneinfo & Time Zones | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Core Library | socket Module & Low-Level Networking | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Object-Oriented Python | Abstract Base Classes & Protocols | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Classes, Instances & Attributes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Dataclasses | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Dunder Methods & the Data Model | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Enums | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Inheritance, MRO & super() | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Metaclasses & __init_subclass__ | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | Properties & Descriptors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Object-Oriented Python | __slots__ & Memory | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Object-Oriented Python | classmethod, staticmethod & Alternative Constructors | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Observability | Health & Readiness Checks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Metrics with the Prometheus Client | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | OpenTelemetry in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Observability | Structured Logging in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Packaging & Environments | Building & Publishing Packages: Wheels & sdists | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packaging & Environments | Lockfiles & Reproducible Builds | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Packaging & Environments | Modules, Packages & Import Basics | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packaging & Environments | Poetry, uv & pip-tools | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Packaging & Environments | Virtual Environments & venv | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Packaging & Environments | pip, Requirements & Dependency Resolution | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Packaging & Environments | pyproject.toml & Modern Packaging | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Performance | CPU Profiling: cProfile & py-spy | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Caching: lru_cache & Application Caches | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance | Choosing Data Structures for Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Measuring with timeit & Benchmarks | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Memory Profiling: tracemalloc & memray | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance | Optimising Pure Python Code | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Speeding Up with Cython, C Extensions & Rust (PyO3) | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance | Startup Time & Import Costs | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Performance | Vectorisation with NumPy for Backend Work | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Persistence | Async SQLAlchemy | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Connection Pooling in Python | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | DB-API & Drivers: psycopg & asyncpg | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Persistence | Django ORM: QuerySets, Laziness & Evaluation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Django ORM: select_related & prefetch_related | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Migrations with Alembic & Django | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | N+1 Queries in SQLAlchemy & Django ORM | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Redis Clients in Python | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | SQLAlchemy Core vs ORM | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Persistence | SQLAlchemy Relationships & Loading Strategies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | SQLAlchemy Sessions, Unit of Work & Identity Map | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Persistence | Transactions in Django & SQLAlchemy | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Platform & Ecosystem | How Python Runs: CPython, Bytecode & the Interpreter | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | Python Implementations: CPython, PyPy & Others | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | Python Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform & Ecosystem | Python Versions 3.8–3.14, Release Cycle & End of Life | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | Code Injection: eval, exec & Template Injection | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | Command Injection via subprocess | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | Path Traversal & Unsafe File Handling in Python | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | Pickle & Unsafe Deserialization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | SQL Injection & Raw ORM Queries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Python Vulnerabilities | SSRF from Python Services | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pythonic Patterns | Decorator Pattern vs Python Decorators | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Pythonic Patterns | Factory & Registry Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Pythonic Patterns | Observer Pattern & Signals | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Pythonic Patterns | Plugin Systems & Entry Points | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Pythonic Patterns | Pythonic Design: Duck Typing & EAFP | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Pythonic Patterns | Singletons & Module-Level State | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Pythonic Patterns | Strategy with First-Class Functions | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Reliability | Graceful Shutdown of Servers & Workers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability | Incident Debugging for Python Services | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability | Load Testing with Locust | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Reliability | Timeouts, Retries & Circuit Breakers in Python | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Service Architecture | Async vs Sync Service Architecture in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Event-Driven Python Services | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Idempotent Message Consumers in Python | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Service Architecture | Microservices in Python | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Monorepos & Multi-Package Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Service Architecture | Transactional Outbox Implementation in Python | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Task Queues & Integrations | Alternatives to Celery: RQ, Dramatiq & Arq | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Calling External APIs: Timeouts, Retries & Pooling | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Celery Architecture: Brokers, Workers & Results | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Celery Beat & Periodic Tasks | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Celery Retries, Idempotency & Task Design | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Cloud SDKs: boto3 Patterns | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Kafka Clients in Python | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | MongoDB with PyMongo & Motor | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | RabbitMQ with pika & aio-pika | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Task Queues & Integrations | Receiving & Verifying Webhooks | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Testing | Coverage & Test Suite Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Testing | Integration Tests with Testcontainers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking with unittest.mock & monkeypatch | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Parametrisation & Markers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Property-Based Testing with Hypothesis | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Async Code with pytest-asyncio | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Testing | Testing Django Applications | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing FastAPI Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | pytest Fixtures & Scopes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Testing | pytest Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Threads | Deadlocks & Starvation in Python | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Threads | Locks, RLock, Semaphore & Condition | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Threads | Race Conditions in Python Despite the GIL | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Threads | Thread-Local Data & contextvars | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Threads | Thread-Safe Queues & Producer-Consumer | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Threads | ThreadPoolExecutor & concurrent.futures | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Threads | threading Module & Thread Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Type Hints | Annotations at Runtime & Deferred Evaluation (3.14) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | Generics, TypeVar & ParamSpec | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | New Generic & type Alias Syntax (3.12+) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | Protocols & Structural Typing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | Runtime Validation with Pydantic | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | Type Checkers: mypy & pyright | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | Type Hints Basics & Gradual Typing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Hints | TypedDict, Literal & Final | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| WSGI, ASGI & Servers | Application Servers: Gunicorn, Uvicorn & Workers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| WSGI, ASGI & Servers | Choosing Django vs FastAPI vs Flask | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| WSGI, ASGI & Servers | Request Lifecycle in Python Web Servers | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| WSGI, ASGI & Servers | WSGI vs ASGI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | Background Email Sending with Celery | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | CRUD API with Django REST Framework | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | CRUD API with FastAPI | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | File Upload & Streaming Download | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Web & API Challenges | Fix N+1 in a Django Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | Idempotent Payment Endpoint | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | JWT Auth in FastAPI | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Web & API Challenges | Pagination & Filtering API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Web & API Challenges | Webhook Receiver with Signature Check | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| asyncio | Async Clients: aiohttp, httpx & asyncpg | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Async Context Managers & Async Generators | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Blocking Calls in Async Code & run_in_executor | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Cancellation & Timeouts in asyncio | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Coroutines, async & await | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Exception Handling in asyncio | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Structured Concurrency in asyncio | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | Tasks, gather & TaskGroup | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | The asyncio Event Loop | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| asyncio | asyncio Synchronisation: Locks, Semaphores & Queues | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| asyncio | uvloop & Event Loop Performance | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |

## React (261)

Board 152 · PrepFlow 43 · PrepSim 40 · Try It 26

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| App Security | CSRF in React Apps | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| App Security | Role-Based UI & Authorisation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Security | Secrets in React Bundles | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Security | Third-Party Components & Supply Chain Risk | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Structure | Environment Config in React Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| App Structure | Feature-Based Folder Structure | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| App Structure | Managing API Clients in React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| App Structure | Monorepos & Shared React Packages | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| App Structure | Project Structure for React Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Architecture | Architecting Large React Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Design Systems at Scale | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Error Handling Strategy in React Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Feature Flags in React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Micro-Frontends with React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Migrating Class Components to Hooks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Module Federation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Offline-First React Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | State Architecture at Scale | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Upgrading to React 19 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Add an Error Boundary with Fallbacks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Build a Compound Component | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Design a Reusable Component API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Fix a Stale Closure in useEffect | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Architecture & Debugging Challenges | Fix an Infinite Render Loop | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Migrate a Class Component to Hooks | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Predict the Output: Render Order & Effects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Predict the Output: State Snapshots & Batching | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Debugging Challenges | Refactor Prop Drilling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Basics | Class Components & Lifecycle (Legacy) | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Basics | Fragments & Strict Mode | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Handling Events in React | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Styling Basics: className, Inline Styles & CSS Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basics | Thinking in React: Breaking a UI into Components | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Client Security | Authentication Flows in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Content Security Policy for React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Safe URL Handling & javascript: Links | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Sanitising HTML in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | Storing Tokens in React Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Client Security | XSS in React & dangerouslySetInnerHTML | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Code Review for React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | ESLint Rules for React & Hooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | TypeScript in React Projects | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Visual Regression for React Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | Error Boundaries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | Event System: Synthetic Events & Delegation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | Portals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | React Compiler: Automatic Memoization | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | Refs & Escape Hatches | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler & Escape Hatches | Rules of React & Purity | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Data Table with Sorting & Pagination | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Component Building | Build a Modal with Portal & Focus Trap | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Star Rating Component | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Component Building | Build a Tabs Component | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Toast Notification System | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Todo App with Filters | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build an Accordion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build an Autocomplete | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build an Image Carousel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Design | Avoiding Prop Drilling | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Component Design | Component API Design | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Design | Container & Presentational Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Component Design | Headless Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Component Design | forwardRef & ref as a Prop (React 19) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Component Design | useImperativeHandle | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Composition vs Inheritance | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Composition Patterns | Compound Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Controlled & Uncontrolled Component APIs | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition Patterns | Higher-Order Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Polymorphic Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Prop Getters & State Reducers | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Render Props | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Composition Patterns | Slots & Children Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Core Hooks | Effect Dependencies & Cleanup | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | You Might Not Need an Effect | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | useContext | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | useEffect: Synchronising with External Systems | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | useId & useSyncExternalStore | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | useLayoutEffect vs useEffect | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Core Hooks | useMemo & useCallback | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Core Hooks | useReducer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Core Hooks | useRef: DOM Refs & Mutable Values | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Custom Hooks | Common Custom Hooks: useDebounce, useFetch & useLocalStorage | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Custom Hooks | Reusing Logic: Hooks vs HOCs vs Render Props | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Custom Hooks | Rules of Hooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Custom Hooks | Writing Custom Hooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Dependent Queries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | File Upload with Progress | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Infinite Scroll Feed | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Optimistic Like Button | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Paginated List with TanStack Query | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Data & Async Challenges | Polling Dashboard | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Real-Time Chat UI | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Async Challenges | Search with Debounce & Race Condition Handling | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Data & Async Challenges | Server Component with Client Interactivity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching | Fetching Data in Effects & Its Pitfalls | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | GraphQL with Apollo & urql | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Data Fetching | Loading & Error States | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Race Conditions & Cleanup in Data Fetching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Real-Time Data with WebSockets in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Suspense for Data Fetching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Waterfalls & Parallel Fetching | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Fiber & Concurrency | Automatic Batching | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | Concurrent Rendering | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | How Hooks Are Stored on Fibers | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | React Fiber Architecture | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | Suspense Internals | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | Time Slicing & Interruptible Rendering | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Fiber & Concurrency | Work Loop, Lanes & Priorities | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Forms | Accessible Forms & Error Messages | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Forms | Debounced Inputs & Search | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Forms | File Uploads in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Form Actions (React 19) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Form Validation with Zod | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Formik & Alternatives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Forms in React: Controlled Inputs | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Multi-Step Forms | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | React Hook Form | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Build a Shopping Cart with useReducer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Form with React Hook Form & Zod | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Global Store with Zustand | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Multi-Step Form Wizard | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Theme Switcher with Context | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Undo/Redo with useReducer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Write useDebounce | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Write useFetch with Cancellation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Hooks & State Challenges | Write useLocalStorage | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JSX & Components | Children & Composition | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JSX & Components | Conditional Rendering | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JSX & Components | Function Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| JSX & Components | JSX: Syntax, Expressions & How It Compiles | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| JSX & Components | Props & Prop Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| JSX & Components | Rendering Lists & Keys | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Loading Performance | Avoiding Layout Shift in React | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Bundle Size Analysis for React Apps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Code Splitting with React.lazy & Suspense | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Core Web Vitals in React Apps | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Improving INP in React | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Lazy Loading Images & Components | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Memory Leaks in React Apps | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Loading Performance | Performance Budgets for React | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Loading Performance | Web Workers with React | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Local & Shared State | Choosing Where State Lives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Local & Shared State | Combining useReducer & Context | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Local & Shared State | Context Performance Pitfalls | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Local & Shared State | Context for Shared State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Local & Shared State | URL as State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Performance Challenges | Fix Unnecessary Re-renders | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance Challenges | Fix a Hydration Mismatch | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance Challenges | Fix a Memory Leak in useEffect | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance Challenges | Fix a Slow Context Provider | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Challenges | Improve INP on a Heavy Component | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Challenges | Memoize an Expensive Computation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Challenges | Profile & Fix a Slow Page | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Challenges | Split a Large Bundle with React.lazy | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Performance Challenges | Virtualise a 10,000-Row List | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Platform | Creating a React App: Vite, Frameworks & Starters | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Platform | React Compiler Overview | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | React Ecosystem Overview: Libraries, Frameworks & Tooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | React Versions: React 18, 19 & What Changed | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What React Is & Why It Exists | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Production & Debugging | Building & Deploying React Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | Debugging Hydration Mismatches | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Production & Debugging | Debugging Production React Errors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Debugging Re-render Problems | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Production & Debugging | Debugging with React DevTools | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Environment Variables & Runtime Config | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Error Monitoring with Sentry in React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | Logging & Analytics in React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | React Native Overview for Web Developers | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Real User Monitoring for React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React 19 Hooks | use() Hook | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React 19 Hooks | useActionState & useFormStatus | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React 19 Hooks | useOptimistic | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React 19 Hooks | useTransition & useDeferredValue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React Server Components | Caching in Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Composing Server & Client Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Data Fetching in Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | RSC Payload & How It Streams | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| React Server Components | React Server Components Explained | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Security of Server Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Serialisation Boundaries & Props | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Server Functions & 'use server' | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | Server vs Client Components ('use client') | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| React Server Components | When Not to Use Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Render Cycle | How React Renders: Trigger, Render & Commit | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | Keys & Component Identity | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | Preserving & Resetting State | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | Reconciliation & the Diffing Algorithm | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | StrictMode Double Rendering | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | Virtual DOM Explained | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Render Cycle | When Components Re-render | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Performance | Avoiding Unnecessary Re-renders | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Performance | Context Splitting & Selectors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | Keys & List Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | Measuring with React DevTools Profiler | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | React Compiler & Performance | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | React.memo | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | Transitions for Responsive UI | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | Virtualising Long Lists in React | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Rendering Performance | useMemo & useCallback: When They Help | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Rendering Strategies | CSR vs SSR vs SSG vs ISR in React | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Rendering Strategies | Choosing a React Framework: Next.js, Remix & Others | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering Strategies | Hydration & Hydration Errors | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Strategies | Selective & Progressive Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering Strategies | Server-Side Rendering with React | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Rendering Strategies | Streaming SSR with Suspense | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Reusable UI | Accessible Components with Radix & React Aria | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reusable UI | Building a Design System in React | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Reusable UI | Component Documentation with Storybook | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reusable UI | Theming & Design Tokens | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Routing | Client-Side Routing Concepts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Code Splitting by Route | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Nested Routes & Layouts | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Protected Routes & Auth | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | React Router Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | Route Loaders & Actions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing | TanStack Router | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Server State | Caching, Stale Time & Invalidation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Infinite Queries & Pagination | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Mutations & Optimistic Updates | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Prefetching & Dehydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Server State | SWR | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Server State vs Client State | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | TanStack Query Fundamentals | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| State | Batching & Functional Updates | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State | Controlled vs Uncontrolled Components | Board | Comparison table (guided) | Differences read best side by side, row by row |
| State | Derived State & Avoiding Redundant State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State | Lifting State Up | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State | State as a Snapshot | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State | Updating Objects & Arrays Immutably | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| State | useState Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | Choosing a State Management Library | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| State Libraries | Jotai & Atomic State | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | RTK Query | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | Recoil & MobX Overview | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | Redux Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | Redux Toolkit | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| State Libraries | XState & State Machines | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| State Libraries | Zustand | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Animations with Framer Motion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | CSS Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Styling | CSS-in-JS: styled-components & Emotion | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Component Libraries: MUI, Chakra & shadcn/ui | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Responsive Design in React | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Styling | Tailwind CSS with React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling | Zero-Runtime CSS-in-JS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Testing | Component Testing with Storybook & Vitest | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | End-to-End Testing React Apps with Playwright | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking APIs with MSW in React Tests | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Queries & User-Centric Testing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | React Testing Library Fundamentals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Async UI & Suspense | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Context & Redux | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Hooks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Strategy for React Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | user-event & Interactions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| UX & Accessibility | Accessibility in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| UX & Accessibility | Dark Mode & Theming | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| UX & Accessibility | Focus Management in React | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| UX & Accessibility | Images & Icons in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| UX & Accessibility | Internationalisation with react-intl & i18next | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |

## System Design & Distributed Systems (88)

PrepFlow 31 · Board 30 · PrepSim 25 · Try It 2

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| APIs & Communication | API Gateway & Reverse Proxy Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs & Communication | Data Serialization, Binary Formats & Schema Evolution | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| APIs & Communication | REST, GraphQL, gRPC, WebSockets & API Protocols | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Advanced Challenges · Hard | Design Massive-Scale Live Event & Fan-Out Chat (1M+ in 1 Room) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Challenges · Hard | Design Real-Time Collaborative Editor (Google Docs / Figma) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Challenges · Hard | Design Real-Time Fraud & Risk Detection Engine (Stripe Radar) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Challenges · Hard | Design Ride-Sharing & Dispatch (Uber / Lyft) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Challenges · Hard | Design Video Conferencing & Live Streaming (Zoom/Twitch) | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Advanced Challenges · Hard | Design a Distributed Cache | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Challenges · Hard | Design a Distributed Job Scheduler & Durable Workflow Engine (Temporal) | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Advanced Challenges · Hard | Design a Distributed Key-Value Store (Dynamo/Cassandra) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Challenges · Hard | Design a Distributed Message Queue | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Advanced Challenges · Hard | Design a Distributed Rate Limiter | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Challenges · Hard | Design a Payment Gateway & Accounting Ledger | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Advanced Challenges · Hard | Design a Webhook Delivery Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Advanced Challenges · Hard | Design an OTA Firmware Update Platform for Connected Devices | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Architecture Styles | Architecture Styles: Monolith to Microservices | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture Styles | Event-Driven Architecture & Pub/Sub Brokers | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Architecture Styles | Message Queues & Asynchronous Processing | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Architecture Styles | Service Discovery & Health Checking | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Caching & Distribution | Distributed Caching: Redis, Strategies, Eviction & Invalidation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Coordination & Consensus | Byzantine Fault Tolerance & Adversarial Systems | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Coordination & Consensus | Distributed Locks & Fencing Tokens | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Coordination & Consensus | Distributed Time, Ordering & Failure Models | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Coordination & Consensus | Gossip Protocols, Cluster Membership & Failure Detection | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Coordination & Consensus | Leader Election & Consensus (Raft / Paxos) | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Data & Caching Basics | CDN & Edge Caching Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Basics | Caching Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Caching Basics | Relational vs NoSQL & Access Patterns | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Storage | ACID Properties, Isolation & Transactions | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Data & Storage | Database Indexing, Query Optimization & Connection Pooling | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Data & Storage | Storage Systems: Block, File & Object Storage Architecture | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Distributed Data | CAP & PACELC Theorems in Practice | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Data | Consistency Models: Linearizability to Eventual | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Data | Consistent Hashing & Virtual Nodes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Data | Database Replication, Sharding & Partitioning | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed Data | Distributed ID Generation: UUID & Snowflake | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Data | Distributed SQL & NewSQL Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Distributed Data | Quorum-Based Reads & Writes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Distributed Data | Storage Engines: B-Trees vs LSM-Trees | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Getting Started | Back-of-the-Envelope Estimation | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Getting Started | Client–Server & the Request Lifecycle | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Getting Started | Functional & Non-Functional Requirements | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Global Scale & Recovery | Disaster Recovery, RPO, RTO & Business Continuity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Global Scale & Recovery | Multi-Region & Geo-Distributed Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Hidden topics | Intro to System Design & Architectural Thinking | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Infrastructure at Scale | OS & Execution Primitives: Processes, Threads, Concurrency & Memory | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Interview Practice · Medium | Design Cloud File Storage & Sync (Google Drive / Dropbox) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Interview Practice · Medium | Design Metrics, Telemetry & Observability (Prometheus/Datadog) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Interview Practice · Medium | Design Real-Time Chat (WhatsApp / Slack) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interview Practice · Medium | Design Ticket Booking (Ticketmaster) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interview Practice · Medium | Design Video Streaming & VOD Distribution (YouTube / Netflix) | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Interview Practice · Medium | Design a Search Engine & Web Crawler | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Interview Practice · Medium | Design a Social Media News Feed (Twitter/X) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interview Practice · Medium | Design an E-Commerce Platform (Amazon) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Interview Practice · Medium | Design an Email Delivery & Campaign Engine | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Messaging & Data Pipelines | Delivery Semantics: Outbox, CDC, Idempotency & DLQ | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Messaging & Data Pipelines | Distributed Transactions, Saga & CQRS Patterns | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Messaging & Data Pipelines | Message Queues & Event Streaming: Kafka | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Networking & Communication | DNS & Domain Resolution | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | HTTP, HTTPS & TLS | PrepSim | Sequence diagram | Correctness depends on message order between parties |
| Networking & Communication | Synchronous vs Asynchronous Communication | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Networking & Communication | TCP vs UDP | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Reliability | Availability, Reliability & Durability | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Reliability | Latency vs Throughput | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Performance & Reliability | Single Point of Failure & Redundancy | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Reliability & Operations | Auto Scaling & Elasticity | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability & Operations | Backpressure, Load Shedding & Graceful Degradation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reliability & Operations | Fault Tolerance, High Availability & Failover | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability & Operations | Observability: Logging, Metrics & Distributed Tracing | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Reliability & Operations | SLA, SLO, SLI, Tail Latency & Error Budgets | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Scaling Basics | Horizontal vs Vertical Scaling | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Basics | Load Balancers & Traffic Distribution | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Scaling Basics | Stateful vs Stateless Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Security Basics | Authentication, Authorization & Identity | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Security Deep Dive | Data Security: Encryption, Key Management & Secure Protocols | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Security Deep Dive | System Threat Modeling & Defense Strategies | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Special Data Structures | Bloom Filters, HyperLogLog & Probabilistic Data Structures | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Trade-offs | System Design Trade-offs & Technology Selection Framework | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Traffic & Resilience | Circuit Breakers, Retries, Jitter & Bulkheads | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Traffic & Resilience | Rate Limiter, Throttling & Admission Control | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Warm-up · Easy | Design Search Autocomplete / Typeahead (Google) | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Warm-up · Easy | Design a File Upload & Storage Service (S3-like) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Warm-up · Easy | Design a Multi-Channel Notification Platform | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Warm-up · Easy | Design a Pastebin / Text Sharing Platform | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Warm-up · Easy | Design a Real-Time Gaming Leaderboard | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Warm-up · Easy | Design a URL Shortener (TinyURL) | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Warm-up · Easy | How to Approach a Design Interview | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |

## TypeScript (269)

Board 196 · PrepFlow 35 · PrepSim 22 · Try It 16

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Advanced Generics | Covariance, Contravariance & strictFunctionTypes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Advanced Generics | Generic Pitfalls: Over-Generalising & any Leaks | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Advanced Generics | Higher-Order Generic Functions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Advanced Generics | NoInfer Utility (TS 5.4) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Advanced Generics | Variance & in/out Annotations | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Advanced Generics | const Type Parameters | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Architecture | API Contracts & Versioning with Types | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Designing Public Types for Libraries | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Domain-Driven Design in TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Effect-TS & Typed Effects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Hexagonal & Clean Architecture in TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Migrating a Large Codebase to TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Modular Monoliths & Boundaries in TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Shared Types Packages in Monorepos | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Structuring Large TypeScript Codebases | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Type-Driven Development | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Build a Typed Dependency Injection Container | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Design Public Types for a Library | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Design a Type-Safe API Contract | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Migrate a JavaScript Project to TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Model a Domain with Types | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Publish a Dual ESM/CJS Package | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Replace any with Proper Types | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture & Refactoring Challenges | Split a Monorepo with Project References | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Architecture & Refactoring Challenges | Turn On strict in a Legacy Codebase | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Backend Typing Patterns | Domain Modelling with Types | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Backend Typing Patterns | Make Illegal States Unrepresentable | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Backend Typing Patterns | Typing Configuration & Dependency Injection | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Backend Typing Patterns | Typing Database Models & Repositories | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Backend Typing Patterns | Typing Errors Across Layers | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Backend Typing Patterns | Typing Message Payloads & Events | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Basic Types | Arrays & Tuples | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Basic Types | Basic Types: string, number, boolean, bigint & symbol | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basic Types | Literal Types & Literal Inference | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Basic Types | Type Aliases vs Interfaces | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Basic Types | Type Annotations vs Type Inference | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Basic Types | any, unknown, never & void | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Classes | Abstract Classes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Classes | Access Modifiers: public, private & protected vs #private | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Classes | Classes in TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Classes | Classes vs Interfaces vs Types | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Classes | Implementing Interfaces | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Classes | Mixins in TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Classes | Parameter Properties | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Classes | Static Members & Static Blocks | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Classes | override & noImplicitOverride | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Avoiding Type Gymnastics in App Code | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Code Review for TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Documentation with TSDoc | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | Naming & Organising Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | Refactoring with the Compiler | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Code Quality | Strictness Levels & Gradual Adoption | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Code Quality | TypeScript Best Practices | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Code Quality | typescript-eslint & Type-Aware Linting | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Compiler Internals | Compiler API Basics | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Compiler Internals | How the Type Checker Works | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Compiler Internals | Incremental Builds & tsbuildinfo | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler Internals | Language Service & Editor Tooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Compiler Internals | The Native TypeScript Compiler (Go Port) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Compiler Internals | Writing a TypeScript Transformer or Plugin | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Debugging | Debugging Inferred Types | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Fixing Module Resolution Errors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Reading TypeScript Error Messages | PrepFlow | Flow diagram + live counters | Producers, brokers and consumers are a moving system; live throughput adds intuition |
| Debugging | Source Maps & Debugging Compiled Code | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging | Upgrading TypeScript Versions Safely | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Debug Inference Gone Wrong | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Fix "Type Instantiation Is Excessively Deep" | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Fix Declaration Merging Conflicts | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Debugging & Performance Challenges | Fix Module Resolution Errors | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Fix Types Lost at Runtime Boundaries | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Fix a Confusing Type Error | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Reduce TypeScript Build Time in CI | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Speed Up a Slow Type Check | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Debugging & Performance Challenges | Upgrade to the Latest TypeScript | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Declaration Files | .d.ts Declaration Files | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Declaration Files | DefinitelyTyped & @types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Declaration Files | Generating Declarations: declaration & declarationMap | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Declaration Files | Triple-Slash Directives | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Declaration Files | Writing Types for an Untyped Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Declaration Files | declare module & Ambient Declarations | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Declaration Files | isolatedDeclarations (TS 5.5) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Decorators | Decorators (Stage 3, TS 5.0) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Decorators | Decorators in Frameworks: Angular & NestJS | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Decorators | Legacy experimentalDecorators & Metadata | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| End-to-End Types | GraphQL Code Generation | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| End-to-End Types | OpenAPI to TypeScript Code Generation | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| End-to-End Types | Sharing Types Between Frontend & Backend | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| End-to-End Types | Type-Safe APIs with tRPC | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| End-to-End Types | Type-Safe Database Access: Prisma, Drizzle & Kysely | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| End-to-End Types | Type-Safe Forms | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| End-to-End Types | Type-Safe Routing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions | Callback Types & void Return Compatibility | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Functions | Function Overloads | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Functions | Function Types & Signatures | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions | Optional, Default & Rest Parameters in TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions | Type Assertions: as, Non-Null ! & satisfies | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Functions | Typing this in Functions | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Functions | const Assertions (as const) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Generic Basics | Default Type Parameters | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generic Basics | Generic Classes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generic Basics | Generic Constraints with extends | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generic Basics | Generic Functions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generic Basics | Generic Interfaces & Type Aliases | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Generic Basics | Generic Type Inference | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Mapped & Template Literal Types | Intrinsic String Types: Uppercase, Capitalize & More | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Mapped & Template Literal Types | Key Remapping with as | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Mapped & Template Literal Types | Mapped Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Mapped & Template Literal Types | Mapping Modifiers: +/- readonly & ? | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Mapped & Template Literal Types | Template Literal Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Mapped & Template Literal Types | Typing Event Names & Paths with Template Literals | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | ES Modules in TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | Global Declarations & declare global | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | Module Augmentation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | Namespaces & When to Avoid Them | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | Path Aliases & baseUrl | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Modules | import type & verbatimModuleSyntax | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Node.js & Frameworks | Deno & Bun with TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Node.js & Frameworks | NestJS Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js & Frameworks | TypeScript with Node.js | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Node.js & Frameworks | Typing Async Code & Promises | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Node.js & Frameworks | Typing Express Handlers & Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Node.js & Frameworks | Typing Streams & EventEmitters | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Object Types | Enums vs Union of Literals | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Object Types | Excess Property Checks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object Types | Index Signatures & Record | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Object Types | Interface Extension & Declaration Merging | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object Types | Intersection Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object Types | Object Types & Optional Properties | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object Types | Structural Typing & Type Compatibility | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Object Types | readonly Properties & Readonly Arrays | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Other Frameworks & State | TypeScript in Angular | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Other Frameworks & State | TypeScript in Next.js: Server Components & Routes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Other Frameworks & State | TypeScript in Vue with defineProps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Other Frameworks & State | Typing Data Fetching: TanStack Query | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Other Frameworks & State | Typing State Management: Redux Toolkit & Zustand | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Other Frameworks & State | Typing the DOM: lib.dom & Event Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | API Extractor & Public API Review | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Packages & Libraries | Building Libraries with tsup & Rollup | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | Dual ESM/CJS Packages | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | Monorepos with TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | Publishing a TypeScript Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | package.json exports & types Conditions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Packages & Libraries | typesVersions & Supporting Older TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Platform | How TypeScript Compiles: tsc, Type Erasure & Emit | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Platform | TypeScript Native Compiler (tsgo, TS 7) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Platform | TypeScript Use Cases & Limitations | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Platform | TypeScript Versions & Release Cadence | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Platform | What TypeScript Is & Why It Exists | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| React | Generic Components in React | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| React | Polymorphic Components & the as Prop | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | Typing Context & Custom Hooks | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | Typing Events & Forms in React | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | Typing Higher-Order Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | Typing Hooks: useState, useReducer & useRef | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | Typing React Components & Props | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| React | children, ReactNode & JSX.Element | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Runtime Safety Challenges | Branded IDs to Prevent Mix-Ups | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Runtime Safety Challenges | Exhaustive State Machine | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Runtime Safety Challenges | Parse Untrusted JSON Safely | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Runtime Safety Challenges | Result Type for Error Handling | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Runtime Safety Challenges | Share Types Between Client & Server | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Safety Challenges | Type-Safe Database Queries | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Runtime Safety Challenges | Type-Safe Environment Config | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Runtime Safety Challenges | Type-Safe Feature Flags | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Runtime Safety Challenges | Validate an API Response with Zod | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Security | Dependency & Supply Chain Risks in TypeScript Projects | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Security | Input Validation at Trust Boundaries | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Preventing Prototype Pollution with Types | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Security | Security Linting with typescript-eslint | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Security | Typing Auth & Permissions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Security | Typing Secrets & Configuration | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Serverless, Edge & Tooling | Infrastructure as Code with TypeScript (CDK, Pulumi) | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Serverless, Edge & Tooling | Scripts & CLIs in TypeScript | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Serverless, Edge & Tooling | TypeScript at the Edge: Workers | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Serverless, Edge & Tooling | TypeScript for Serverless Functions | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Setup & Configuration | Project References & Composite Builds | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Setup & Configuration | Running TypeScript: ts-node, tsx & Node's Type Stripping | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup & Configuration | Strict Mode & strict Flags | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup & Configuration | Type-Checking vs Transpiling: esbuild, SWC & Babel | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Setup & Configuration | moduleResolution: node16, nodenext & bundler | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup & Configuration | target, lib & module Settings | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Setup & Configuration | tsconfig.json Essentials | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Contract Testing with Shared Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | End-to-End Tests in TypeScript with Playwright | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Fixtures & Factories with Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Test Configuration for TypeScript Projects | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Type Guards & Validators | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing TypeScript with Vitest & Jest | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Type-Level Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Typing Mocks & Test Doubles | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Inferring Types from Schemas | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Parsing JSON Safely | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Trust Boundaries | Type-Safe Environment Variables | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Type-Safe Error Handling: Result Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Types Disappear at Runtime | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Valibot, ArkType & Alternatives | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Trust Boundaries | Validating Input with Zod | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Type Challenges | Implement Awaited | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Type Challenges | Implement Exclude & Extract | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Implement IsEqual & Type Tests | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Implement Pick & Omit | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Implement Readonly & DeepReadonly | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Implement a Type-Safe EventEmitter | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | String Manipulation with Template Literal Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Tuple to Union & Union to Intersection | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Challenges | Typed Get for Nested Paths | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Operators | Conditional Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Operators | Distributive Conditional Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Operators | Indexed Access Types | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Type Operators | infer in Conditional Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Operators | keyof Operator | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Operators | typeof Type Queries | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Safety Gaps | Index Access & noUncheckedIndexedAccess | PrepSim | Index / storage structure | Storage internals are state machines; animation shows lookups and writes |
| Type Safety Gaps | Trusting External Data | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Safety Gaps | Unsafe Type Assertions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Safety Gaps | Unsound Spots in TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type Safety Gaps | any Leaks & How to Contain Them | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Type Safety Gaps | exactOptionalPropertyTypes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Check Performance | Diagnosing Slow Type Checking | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Type-Check Performance | Editor Performance in Big Projects | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Type-Check Performance | Expensive Types: Unions, Intersections & Recursion | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Type-Check Performance | Speeding Up Builds in Large Repos | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Type-Check Performance | extendedDiagnostics & generateTrace | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Type-Level Programming | Branded & Nominal Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Builder Pattern Types | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Type-Level Programming | Opaque Types for IDs & Units | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Recursive Conditional Types & Depth Limits | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Recursive Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Type Testing: expectTypeOf & tsd | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Type-Level Arithmetic & Tricks | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Type-Safe Deep Paths (Get & Set) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | Variadic Tuple Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Type-Level Programming | When Type-Level Code Goes Too Far | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typed Patterns | Adapter & Facade Patterns in TypeScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Dependency Injection in TypeScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Design Patterns in TypeScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Factory & Builder with Types | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Functional Patterns: Option, Either & pipe | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Observer & Typed Event Emitters | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Typed Patterns | Repository & Service Layers in TypeScript | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Typed Patterns | Strategy & State Machines with Discriminated Unions | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Typing Real Code | Add Types to an Untyped JavaScript Module | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Type Express Middleware that Extends Request | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Typing Real Code | Type a Builder with Chained Methods | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Type a Form Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Type a Generic API Client | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Typing Real Code | Type a Plugin System | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Type a Polymorphic React Component | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Type a Redux-Style Reducer with Discriminated Unions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Typing Real Code | Write a .d.ts for a Library | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| UI Systems | Strongly Typed Design System Components | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| UI Systems | Type-Safe i18n Keys | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| UI Systems | Typing CSS-in-JS & Theme Objects | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| UI Systems | Typing Web Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Unions & Narrowing | Assertion Functions (asserts) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Control Flow Analysis | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Discriminated Unions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Exhaustiveness Checking with never | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Inferred Type Predicates (TS 5.5) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Truthiness & Equality Narrowing | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Type Narrowing: typeof, instanceof & in | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | Union Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Unions & Narrowing | User-Defined Type Guards (is) | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Utility Types | Awaited & Promise Types | PrepSim | Timeline / queue sim | Concurrency order is invisible in code; a timeline shows what runs when |
| Utility Types | Built-in Utility Types: Partial, Required, Readonly & Pick | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Utility Types | Omit, Exclude, Extract & NonNullable | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Utility Types | Record & Mapped Utility Patterns | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Utility Types | ReturnType, Parameters & InstanceType | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Utility Types | Writing Your Own Utility Types | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |

## Vue (251)

Board 126 · PrepSim 57 · PrepFlow 53 · Try It 15

| Category | Topic | Engine | Visual | Why |
|---|---|---|---|---|
| Advanced Routing | Data Fetching Around Navigation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | Named Views | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Advanced Routing | Route Transitions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Architecture | Architecting Large Vue Applications | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Design Systems in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Error Handling Strategy in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Feature-Based Structure in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Micro-Frontends with Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Monorepos with Vue & Nuxt | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Nuxt Layers for Shared Code | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Plugin & Module Architecture | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Architecture | Vue vs React vs Angular | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Build & Compiler | Custom Renderers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Build & Compiler | Runtime-Only vs Full Build | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Build & Compiler | SFC Compilation: script setup & Style Scoping | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Build & Compiler | Scoped CSS & CSS Modules in Vue | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Build & Compiler | Vite & Vue Plugin Internals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | Component Communication Patterns in Vue | Board | Classify / pick | Recognising when to apply a pattern is a decision, not a motion |
| Communication | Emits & Custom Events | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | Fallthrough Attributes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | Props & Prop Validation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | Provide & Inject | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | Template Refs & defineExpose | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | defineProps, defineEmits & defineModel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Communication | v-model on Components | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Custom Input with defineModel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Data Table with Sorting & Pagination | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Component Building | Build a Dynamic Form from a Schema | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Modal with Teleport | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Tabs Component with Slots | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Toast Notification Plugin | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build a Todo App with the Composition API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Component Building | Build an Autocomplete Component | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Component Building | Build an Infinite Scroll List | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | Component Registration: Global vs Local | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Components | Options API vs Composition API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Components | Single-File Components (.vue) | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Components | script setup Syntax | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Composition API | Async Composables & Data Loading | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Composable Patterns: Arguments, Refs & Cleanup | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Composables vs Mixins | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Composition API Fundamentals | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Organising Logic by Feature | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Sharing State with Composables | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | VueUse Library | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Composition API | Writing Composables | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Rendering | Caching & ISR in Nuxt | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Rendering | Hydration in Nuxt | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Data & Rendering | Nuxt Islands & Server Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data & Rendering | Payload & State Transfer | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Rendering | Rendering Modes: SSR, SSG, SPA & Hybrid | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Rendering | Route Rules | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Rendering | useFetch & useAsyncData | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data & Rendering | useState in Nuxt | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | API Layer Architecture in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Data Fetching | Axios & Fetch Wrappers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Fetching Data in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | GraphQL with Vue Apollo | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Data Fetching | Loading & Error States in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | Race Conditions & Cancellation in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Data Fetching | WebSockets in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Accessible Forms in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Custom Input Components with defineModel | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | File Uploads in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Form Validation with VeeValidate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Forms with v-model | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Multi-Step Forms in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Forms | Schema Validation with Zod & Yup | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Lifecycle & Extensions | Building Reusable Component Libraries | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Custom Directives | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Functional Components | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Lifecycle Hooks | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Plugins | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Render Functions & JSX in Vue | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Lifecycle & Extensions | Transitions & TransitionGroup | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Load Performance | Bundle Size Optimisation | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Code Splitting & Lazy Loading in Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Core Web Vitals in Vue & Nuxt | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Image Optimisation with Nuxt Image | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Lazy Hydration | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Load Performance | Performance Budgets for Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Load Performance | Tree Shaking in Vue 3 | PrepSim | Data-structure simulator | Insert/delete/traverse is easiest to grasp by watching the structure change |
| Nuxt Basics | Auto-Imports | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | File-Based Routing in Nuxt | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | Layouts & Pages in Nuxt | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | Nuxt Configuration & Runtime Config | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | Nuxt Directory Structure & Conventions | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | Nuxt Modules | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | Nuxt Versions: 3 & 4 | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Basics | What Nuxt Is & Why Use It | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Nuxt Challenges | API Endpoint with Nitro Server Routes | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Challenges | Auth with Nuxt Route Middleware | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Challenges | Blog with Nuxt Content & SSG | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Challenges | Deploy Nuxt to the Edge | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Challenges | Fix a Nuxt Hydration Mismatch | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Nuxt Challenges | Hybrid Rendering with Route Rules | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Challenges | Product Pages with useFetch & SSR | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Challenges | SEO Meta for Dynamic Pages | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Challenges | Share Code with Nuxt Layers | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Nuxt Server | Authentication in Nuxt | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Server | Deploying Nuxt: Node, Serverless & Edge | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Server | Nitro Server Engine | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Server | Route Middleware in Nuxt | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Server | Server Middleware | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Nuxt Server | Server Routes & API Endpoints | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | Migrating Options API to Composition API | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | Migrating Vue 2 to Vue 3 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | Mixins & Their Problems | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | Options API Deep Dive: data, methods & computed | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | The Vue 3 Compatibility Build | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Options API & Migration | Vue 2 End of Life & Upgrade Strategy | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Design a Reusable Component Library | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Fix Unnecessary Re-renders | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Performance & Architecture Challenges | Fix a Memory Leak in a Component | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Performance & Architecture Challenges | Migrate Vuex to Pinia | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Migrate a Vue 2 Component to Vue 3 | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Optimise a Large Reactive Object | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Reduce Bundle Size with Lazy Components | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Refactor Mixins into Composables | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Performance & Architecture Challenges | Virtualise a 10,000-Row List | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Pinia & Stores | Getters & Actions in Pinia | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pinia & Stores | Pinia Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pinia & Stores | Pinia Plugins & Persistence | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Pinia & Stores | Pinia with TypeScript | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Pinia & Stores | Setup Stores vs Option Stores | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Pinia & Stores | State Management Options in Vue | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Pinia & Stores | Testing Pinia Stores | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Pinia & Stores | Vuex (Legacy) & Migrating to Pinia | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Creating a Vue App with Vite & create-vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Vue 2 vs Vue 3 & What Changed | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Platform | Vue Ecosystem Overview: Router, Pinia, Nuxt & Tooling | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | Vue Use Cases & Limitations | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Platform | What Vue Is & Why It Exists | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Production & Debugging | Building & Deploying Vue Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | CI/CD for Vue Projects | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | Debugging Hydration Mismatches in Nuxt | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Production & Debugging | Debugging Reactivity Issues | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Production & Debugging | Debugging with Vue DevTools | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Docker & Nginx for Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Environment Variables in Vue & Nuxt | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Production & Debugging | Error Monitoring with Sentry in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Production & Debugging | PWAs with Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Quality & Security | Authentication & Token Storage in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Quality & Security | Code Review for Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Quality & Security | Content Security Policy for Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Quality & Security | ESLint & the Vue Style Guide | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Quality & Security | Sanitising User Content in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Quality & Security | TypeScript with Vue & vue-tsc | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Quality & Security | XSS in Vue & v-html | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Reactivity & Composables Challenges | Fix a Lost Reactivity Bug | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Predict the Output: ref vs reactive | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Replace an Event Bus with provide/inject | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Shopping Cart with Pinia | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Undo/Redo with Reactive State | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Watcher with Cleanup | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Write useDebounce | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Write useFetch with Cancellation | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity & Composables Challenges | Write useLocalStorage | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | Deep vs Shallow Watching | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | Reactivity Caveats & Destructuring | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | Watcher Cleanup & Flush Timing | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | Watchers: watch & watchEffect | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | computed Properties | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | readonly & toRaw | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | ref vs reactive | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | shallowRef & shallowReactive | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Core | toRef & toRefs | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Batching Updates | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Custom Refs with customRef | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Dependency Tracking & Triggering | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Effect Scopes | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Reactivity Internals | How Vue Reactivity Works: Proxies & Effects | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Reactivity Debugging Hooks | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | The Scheduler & nextTick | PrepSim | Timeline / queue sim | Order of execution changes step by step; candidates must see queues fill and drain |
| Reactivity Internals | Vapor Mode (Vue 3.6) | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Reactivity Internals | Vue 2 Reactivity with Object.defineProperty | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering | Block Tree & Static Hoisting | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Rendering | Compiler-Informed Virtual DOM: Patch Flags & Hoisting | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Rendering | Hydration in Vue | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering | Reconciliation & Keyed Diffing in Vue | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Rendering | Template Compilation to Render Functions | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Update Scheduling & Rendering Order | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Rendering | Virtual DOM in Vue | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Routing, Forms & Data Challenges | Breadcrumbs from Route Meta | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | File Upload with Progress | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Lazy-Loaded Feature Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Multi-Step Form with VeeValidate | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Optimistic Like Button | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Paginated List with TanStack Query | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Routing, Forms & Data Challenges | Protected Routes with Navigation Guards | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Real-Time Chat with WebSockets | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Routing, Forms & Data Challenges | Search with Debounce & Cancellation | PrepSim | Algorithm step trace | Each step changes pointers/array state; tracing it is how candidates learn it |
| Runtime Performance | Avoiding Unnecessary Re-renders in Vue | PrepSim | State machine / lifecycle | Phases and transitions over time are the core idea |
| Runtime Performance | Computed Caching vs Methods | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Runtime Performance | Keys & List Performance in Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Memory Leaks in Vue Apps | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Runtime Performance | Profiling with Vue DevTools | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Virtual Scrolling in Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | Web Workers with Vue | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | shallowRef for Large Data | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| Runtime Performance | v-once & v-memo | Try It | What-if failure sim | Breaking one part and seeing the effect teaches diagnosis |
| SEO & Accessibility | Accessibility in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Accessibility | Images & Assets in Vue & Nuxt | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Accessibility | SEO in Nuxt | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Accessibility | SEO in Vue Apps | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| SEO & Accessibility | useHead & Meta Management | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Server State | Caching & Invalidation in Vue Apps | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Choosing a State Approach in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Optimistic Updates in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Pinia Colada | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | Server State vs Client State in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Server State | TanStack Query for Vue | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Slots & Composition | Async Components & defineAsyncComponent | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slots & Composition | Dynamic Components with component :is | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slots & Composition | KeepAlive | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slots & Composition | Scoped Slots | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Slots & Composition | Slots: Default & Named | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slots & Composition | Suspense in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Slots & Composition | Teleport | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Animations in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | CSS Modules & v-bind in CSS | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Styling & UI | Internationalisation with vue-i18n | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Scoped Styles & :deep | PrepSim | Memory / scope view | Where values live and who holds them is state that changes over time |
| Styling & UI | Tailwind CSS with Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | Theming & Dark Mode in Vue | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Styling & UI | UI Libraries: Vuetify, PrimeVue, Element Plus & Nuxt UI | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Template Basics | Class & Style Bindings | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Template Basics | Conditional Rendering: v-if vs v-show | Board | Comparison table (guided) | Differences read best side by side, row by row |
| Template Basics | Directives: v-bind, v-on & v-model | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Template Basics | Event Handling & Modifiers | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Template Basics | Form Input Bindings | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Template Basics | List Rendering with v-for & Keys | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Template Basics | Template Syntax & Interpolation | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | End-to-End Testing with Playwright & Cypress for Vue | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Mocking APIs with MSW in Vue | PrepFlow | Architecture / request flow | Boxes and arrows show how parts connect and how a request travels |
| Testing | Testing Composables | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Nuxt Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Router & Pinia | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Testing Strategy for Vue Apps | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Vitest for Vue | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Vue Test Utils | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Testing | Vue Testing Library | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Vue Router | Dynamic Routes & Params | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Lazy Loading Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Navigation Guards | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Nested Routes | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Programmatic Navigation | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Route Meta & Auth | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
| Vue Router | Scroll Behaviour | Board | Scenario pick + flashcards | Judgement questions: candidates choose and compare answers |
| Vue Router | Typed Routes | Board | Flashcards / output prediction | Mostly recall and small code facts; heavy animation adds little |
| Vue Router | Vue Router Fundamentals | Board | Flashcards / output prediction | Recall-style topic; text + Board is enough |
