# How Codex contributed

## Product direction

The user supplied the product name, competition context, target users, visual constraints, requested stack, six demo scenarios and the requirement that Promise Replay reconstruct recorded events. The user later directed provider selection, GitHub publishing, favicon replacement and README improvements.

## Development contributions supported by the record

| Work | Codex contribution | Evidence |
| --- | --- | --- |
| Foundation | Inspected the Windows workspace, created the Next.js repository and documented the initial implementation plan. | [Initial commit and milestones](GIT_HISTORY.md), [progress log](../PROGRESS.md) |
| Domain model | Implemented an ordered event model, integer-minor-unit reconciliation and shared projections for current case state and replay. | [Case engine](../lib/case.ts), [domain tests](../tests/domain.test.ts) |
| Product UI | Implemented the landing page, demo navigation, case workflows, evidence map, review and report export. | [Workspace](../app/workspace.tsx), [case workflows](../app/workflows.tsx) |
| Account and data model | Added Supabase account routes, an authenticated workspace and an owner-scoped append function backed by Row Level Security. | [Migration](../supabase/migrations/202612100001_core.sql), [case route](../app/api/cases/route.ts) |
| Provider integration | Replaced the initial optional OpenAI extraction integration with optional Groq text extraction after user direction. Kept explicit consent, quota checks, schema validation and source matching. | [Assisted route](../app/api/extract/assisted/route.ts), [mocked provider test](../tests/assisted.test.ts) |
| Verification | Added Vitest and Playwright checks, separated test discovery, diagnosed a stale test server and captured product screenshots. | [Test results](TEST_RESULTS.md), [bug fixes](BUG_FIXES.md) |
| Publishing | Scanned staged files, cleared the populated environment template before the initial push, and shipped the icon and README through separate commits. | [Security review](SECURITY_REVIEW.md), [Git history](GIT_HISTORY.md) |

## Role of AI in the submitted app

Codex was used during development. The application’s optional Groq integration suggests source-backed text fields in the signed-in workflow. The local demo and deterministic case calculations work independently of the provider. The record contains no reliable measure of engineering time saved, extraction accuracy on production data or live user impact.
