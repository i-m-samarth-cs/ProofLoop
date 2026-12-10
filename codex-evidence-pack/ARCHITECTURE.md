# Technical architecture

## Runtime boundaries

```mermaid
flowchart LR
    Browser["Browser"]
    UI["Next.js App Router and shared React workspace"]
    Demo["Demo provider · in-memory synthetic state"]
    Auth["Supabase Auth · cookie session"]
    API["Case write route · origin, user and schema checks"]
    DB["PostgreSQL · commitments and ordered events"]
    Plain["Bounded UTF-8 extraction · SHA-256"]
    Assisted["Optional assisted route · consent and quota"]
    Groq["Groq · text suggestions"]
    Domain["Deterministic case projection"]
    Export["Client-side PDF report"]

    Browser --> UI
    UI --> Demo
    UI --> Auth
    UI --> API --> DB
    UI -->|Owner-filtered workspace read| DB
    UI --> Plain
    UI --> Assisted
    Assisted --> Auth
    Assisted -->|Consume account quota| DB
    Assisted --> Groq
    Demo --> Domain
    DB --> Domain
    Domain --> UI
    Domain --> Export
```

Browser interactions share [workspace and case views](../app/workspace.tsx). The [authenticated page](../app/workspace/[[...view]]/page.tsx) reads case rows and ordered events. The [demo provider](../app/demo-state.tsx) initializes fictional cases and keeps edits in memory. The [case route](../app/api/cases/route.ts) validates writes before invoking the append function.

## Persistence model

```mermaid
erDiagram
    AUTH_USERS ||--o{ COMMITMENTS : owns
    AUTH_USERS ||--o| PROCESSING_USAGE : has
    COMMITMENTS ||--o{ COMMITMENT_EVENTS : contains
    COMMITMENTS {
        uuid owner_id PK
        uuid id PK
        bigint expected
        date due
        text currency
    }
    COMMITMENT_EVENTS {
        uuid owner_id PK
        uuid case_id PK
        integer sequence PK
        jsonb event
    }
    PROCESSING_USAGE {
        uuid owner_id PK
        timestamptz window_start
        integer calls
    }
```

The [migration](../supabase/migrations/202612100001_core.sql) uses composite owner and case keys. Events hold typed payloads such as evidence excerpts, verified payments and follow-up drafts. Evidence is currently embedded in event data. There is no binary object store in this implementation.

## Promise Replay and export

```mermaid
sequenceDiagram
    participant User
    participant Case as Case view
    participant Engine as Case projection
    participant PDF as Report generator
    User->>Case: Select a timeline moment
    Case->>Engine: Project ordered prefix at selected event date
    Engine-->>Case: Status, evidence, deadline and verified total
    User->>Case: Request report
    Case->>PDF: Current case history and redaction choice
    PDF->>Engine: Project current case
    PDF-->>User: Download PDF
```

The [projection](../lib/case.ts) folds a case’s ordered event prefix, calculates the verified payment total using integer minor units, and computes status from payment, verification, dispute and deadline data. The [report generator](../lib/report.ts) embeds the case summary and event timeline in a PDF.
