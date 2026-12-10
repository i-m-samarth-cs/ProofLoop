# Architecture, data and APIs

The Next.js App Router renders the landing page and loads authenticated workspace records. A shared React workspace displays both sample and authenticated cases. The demo uses in-memory state while navigation stays within the demo layout.

## Data model

The SQL migration creates commitments keyed by owner and case UUID, plus ordered event rows scoped by the same composite key. Case data includes the original promise, deadline and currency. Events record original or subsequent evidence, payments, outcome confirmations, disputes, revisions, reopening and follow-up drafts. The database function locks the parent row and rejects changes to the original case and previously written event prefix. Row Level Security limits reads to owners. Authentication is provided by Supabase Auth.

Case state uses a deterministic projection over events. An amount received requires a supporting evidence event plus an explicit payment event. Payment references are deduplicated within the case. Monetary inputs are parsed into integer minor units, with display formatting isolated from reconciliation. The replay projects the event prefix at the selected event date.

## APIs

- POST /api/extract accepts raw UTF-8 text as application/octet-stream. Maximum body size is 256 KiB. Returns source text, candidate amount and ISO date spans, and SHA-256 of the uploaded bytes. Ambiguous values remain blank. Text stays in the request and response.
- POST /api/cases requires an authenticated Supabase user and matching browser origin. The request includes original fields and ordered history. Strict validation runs before the database append. A conflicting version returns 409.
- GET /auth/callback exchanges the Supabase PKCE code and redirects to the workspace or password screen.

## Codex workflow

Codex inspected the workspace, initialized the codebase, implemented the domain projection, UI, Supabase migration, file reader, PDF export and automated checks. The synthetic fixture in lib/demo.ts covers partial refund, rental deposit, warranty disagreement, multi-payment invoice, certificate and repair.
