# Feature implementation

| Feature | Source | Evidence and scope |
| --- | --- | --- |
| Landing page and brand | [Page](../app/page.tsx), [preview](../app/preview.tsx), [icons and routes](../app/) | Interactive refund illustration. The case workspace uses stored demo events. The preview’s fulfilled stage is illustrative. |
| Demo workspace | [Routes](../app/demo/), [state](../app/demo-state.tsx), [fixtures](../lib/demo.ts) | Six sample cases and an in-memory reset. Browser tests cover the refund workflow and reset. |
| Account setup and workspace | [Account form](../app/account-form.tsx), [callback](../app/auth/callback/route.ts), [workspace route](../app/workspace/[[...view]]/page.tsx), [session proxy](../proxy.ts) | Sign-in, sign-up and recovery code paths exist. A configured local sign-in form rendered. Authenticated flows were not independently exercised in the evidence run. |
| Capture and review | [Capture UI](../app/workflows.tsx), [parser](../lib/extract.ts), [text endpoint](../app/api/extract/route.ts) | Copy or upload UTF-8 text, review suggested INR and ISO date spans, and save. Browser coverage exercises text upload and creation. |
| Optional external extraction | [Assisted endpoint](../app/api/extract/assisted/route.ts), [provider test](../tests/assisted.test.ts) | Signed-in consent, quota and strict output validation. Provider calls were mocked. |
| Evidence and comparison | [Case workspace](../app/workflows.tsx), [relationship map](../app/relationship-map.tsx), [comparison code](../lib/discrepancy.ts) | A visual graph and expandable evidence records; source excerpts shown side by side. Automated comparison checks scoped INR and ISO-date patterns. Warranty conflicts in the demo are recorded fixture relationships. |
| Reconciliation and status | [Case engine](../lib/case.ts), [schema](../lib/schema.ts), [domain tests](../tests/domain.test.ts) | Evidence-backed payment entries, transaction de-duplication, deadlines, selected case statuses, revisions and non-financial verification. |
| Promise Replay | [Replay UI](../app/workflows.tsx), [projection](../lib/case.ts), [browser tests](../e2e/demo.spec.ts) | Scrubber, playback, event jumps and evidence visibility from the selected history prefix. |
| Resolution and PDF | [Draft logic](../lib/case.ts), [resolution UI](../app/workflows.tsx), [PDF generator](../lib/report.ts) | Edit, copy, download and save drafts. Redacted and detailed PDFs are parsed in tests. A browser workflow checks PDF download. |
| Calendar and finances | [Workspace](../app/workspace.tsx), [deadline tool](../app/deadline-tool.tsx), [date logic](../lib/deadlines.ts) | Chronological deadline agenda, business-day calculator with supplied holidays, case-level ICS export and currency-filtered amounts. |
| Persistence | [Case API](../app/api/cases/route.ts), [migration](../supabase/migrations/202612100001_core.sql) | Owner-filtered reads and append-only event history via SQL. Multi-account and concurrency tests remain unverified. |

## Features outside the current implementation

Native binary document previews, OCR, voice capture, private object storage, collaboration, scheduled delivery, recurring reminders and multilingual UI are not evidenced by the reviewed repository. The demo illustrates workflows, so its fixtures provide no evidence of production extraction accuracy or financial recoveries.
