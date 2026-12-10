# Deployment and security

## Configure a private test environment

1. Create a Supabase project and apply supabase/migrations/202612100001_core.sql.
2. Copy .env.example to .env.local and fill in the project URL and publishable key. Keep access tokens and service keys out of the repository.
3. Configure the Supabase Site URL and exact allowed redirects for /auth/callback, including the recovery callback query. Configure outbound confirmation and recovery email.
4. Import the repository as a Next.js project in Vercel once deployment is approved. Add the same two variables for the appropriate environment and run the checks in README.md.
5. Verify sign-up, recovery, authentication, concurrent saves, and isolation with two test accounts before enabling public access.

## Current controls and boundaries

The demo operates on synthetic material. The plain-text extraction endpoint has a bounded request body, strict UTF-8 decoding and no external processor. Raw source text is rendered as text. Owner access is checked by the server and database policies. The database locks writes and protects existing event history against client changes. Original upload bytes are discarded after text extraction. A hash is a reference to the original byte sequence and carries no claim of authenticity or admissibility.

The migration and account flows require verification with a configured Supabase instance. Application-level rate limits, private object storage, a full script CSP, account export and deletion, and collaboration controls are outstanding. Treat this build as a development preview.

Optional external text review uses Groq and requires `GROQ_API_KEY` on the server. `GROQ_EXTRACTION_MODEL` defaults to `openai/gpt-oss-20b`. The route requires explicit consent and an authenticated account, enforces a per-account quota, validates strict structured output, and checks that returned source spans appear literally in the input. Local text review is available without these credentials.
