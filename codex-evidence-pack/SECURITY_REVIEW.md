# Security review

This is a source review and limited verification record. It does not establish production security or certification.

## Implemented protections

| Area | Control | Source or verification |
| --- | --- | --- |
| Authentication and ownership | Protected writes check the Supabase user. Workspace reads are owner-filtered and PostgreSQL policies scope rows to their owner. | [Case API](../app/api/cases/route.ts), [workspace](../app/workspace/[[...view]]/page.tsx), [migration](../supabase/migrations/202612100001_core.sql) |
| Write integrity | The SQL write function locks the case row and rejects updates that modify existing case fields or its persisted event prefix. The app route additionally validates event shape and references. | [Migration](../supabase/migrations/202612100001_core.sql), [schema](../lib/schema.ts) |
| Browser requests | Cookie-authenticated mutation routes compare request origin. The application sets MIME-sniffing, frame, referrer and permissions headers, with a limited CSP. | [Case API](../app/api/cases/route.ts), [assisted route](../app/api/extract/assisted/route.ts), [headers](../next.config.ts) |
| Uploaded evidence | The plain-text route enforces a body limit, strict UTF-8 decoding and rejection of invalid control characters. SHA-256 is calculated from submitted bytes. | [Upload route](../app/api/extract/route.ts), [tests](../tests/domain.test.ts) |
| External processing | The signed-in route requires consent, consumes a database-backed quota, limits request size, times out provider calls and accepts only schema-valid suggestions with literal source spans. | [Assisted route](../app/api/extract/assisted/route.ts), [mocked test](../tests/assisted.test.ts) |
| Secrets | Local configuration is ignored by Git and excluded from the CLI upload rules. The example configuration was cleared before the first commit. | [Git ignore](../.gitignore), [deployment ignore](../.vercelignore), [blank template](../.env.example) |

A historical read-only check against the configured Supabase service returned HTTP 401 with PostgreSQL permission code `42501` for an unsigned query against commitments. That observation establishes one denied anonymous path. It does not establish signed-in account isolation.

## Findings and remaining work

- **Database validation parity.** The authenticated role can call the SQL append function directly. That function enforces ownership, field constraints and history-prefix integrity, but its event payload checks are less comprehensive than the app route’s Zod validation. Move critical event invariants into SQL or redesign access before relying on route validation for data integrity.
- **Evidence and export privacy.** The implementation keeps evidence text in case events and computes a hash of uploaded bytes. Private binary storage, file access policies, account deletion and complete data export are not implemented. PDF redaction removes selected text and preserves some dates and totals.
- **Abuse controls and headers.** The external processing route has an account quota. The unauthenticated plain-text route enforces a body size limit without a general request-rate policy. The CSP restricts embedding and object usage but does not define a strict script policy.
- **Verification boundaries.** Two-account policy testing, concurrent write testing, live-provider adversarial evaluation and deployed authentication checks remain unverified. Literal span validation constrains model output without proving extraction correctness or resistance to every document instruction.

## Submission redaction

The exported conversation omits credentials, device authorization links, personal identifiers and internal tool data. The evidence pack contains no local environment values. No credential-bearing source file was published in the initial Git commit.
