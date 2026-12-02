# Architecture

Diagrams are Mermaid, so GitHub renders them directly.

## Context

```mermaid
flowchart LR
  User([Investor]) --> App[SignalBrief web app]
  App -->|nightly batch, API key| TR[(TipRanks MCP server)]
  Cron[Scheduler] -->|POST /api/refresh + secret| App
  App -.->|optional, planned| LLM[Claude API]
```

## Containers

```mermaid
flowchart TB
  subgraph NextApp[Next.js app]
    Pages[Server-rendered pages]
    Service[Service layer]
    Logic[Pure logic: signals, diff, brief]
    Adapter[TipRanks adapter + normalizer]
    Client[MCP client with call budget]
    Refresh[/api/refresh/]
  end
  Store[(SnapshotStore: file now, Postgres planned)]
  TR[(TipRanks MCP)]

  Pages --> Service
  Service --> Logic
  Service --> Store
  Refresh --> Client --> TR
  Client --> Adapter --> Store
```

## Sequence: nightly refresh

```mermaid
sequenceDiagram
  participant C as Scheduler
  participant R as /api/refresh
  participant M as TipRanksClient
  participant T as TipRanks MCP
  participant N as Normalizer
  participant S as SnapshotStore
  C->>R: POST (bearer secret)
  R->>R: check secret and DATA_SOURCE=live
  R->>M: get_assets_data(all tickers)
  M->>M: enforce call budget
  M->>T: tool call
  T-->>M: raw payload
  M-->>N: raw payload
  N->>S: save dated snapshots
  R-->>C: { saved, callsMade }
```

## Sequence: viewing the watchlist

```mermaid
sequenceDiagram
  participant U as Investor
  participant P as Page
  participant V as Service
  participant S as SnapshotStore
  U->>P: GET /
  P->>V: getWatchlistView()
  V->>S: latest() and previous()
  V->>V: summarize, diff, brief
  V-->>P: views
  P-->>U: HTML (no TipRanks call)
```
