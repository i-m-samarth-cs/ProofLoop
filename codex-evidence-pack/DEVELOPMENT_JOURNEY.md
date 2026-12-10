# Development journey

The sequence below comes from the conversation and repository artifacts. The phases overlap, and the initial commit aggregates several of them.

| Stage | Work performed | Engineering decision |
| --- | --- | --- |
| Foundation | Created a Next.js App Router project after inspecting the existing workspace, with strict TypeScript and a warm forest-green and ivory design. | Build a local runnable application and preserve the requested Vercel and Supabase path. |
| Case engine | Created the commitment and evidence event model, sample dataset and reconciliation logic. | Keep original terms separate from revisions and count payments only after an evidence-backed payment event. |
| Case workspace | Added capture, case summaries, relationship map, comparison, follow-up drafts and evidence reporting. | Limit upload processing to bounded UTF-8 in this iteration and expose suggestions for review. |
| Account persistence | Added Supabase Auth, cookie handling, RLS policies and an append-oriented write function. | Keep original case fields and persisted event prefixes immutable through the write function. |
| Replay and demo | Connected six synthetic cases to the same case projection, verification actions and report export used by the workspace. | Hold demo state in memory and derive replay from actual fixture events plus user actions. |
| Verification | Added domain/API checks, browser workflows and responsive viewport checks. Fixed test discovery and validated against a fresh local server. | Assert outcomes such as the ₹1,000 balance, successful verification, PDF download and reset. |
| Provider and release work | Swapped optional extraction to Groq, verified local sign-in rendering with configured variables, pushed scanned source, and added icons and judge-facing README. | Keep external extraction opt-in and publish only a blank configuration template. |

## Scope at review

The working local demo covers the core capture-to-resolution flow. Accounts and signed-in storage require configured Supabase. Live Groq extraction, end-to-end authenticated account isolation and a deployed production URL are unverified in the available record. The user reported connecting Vercel. Binary storage, OCR, collaboration, scheduled reminders, localization and full lifecycle coverage remain outside the submitted implementation. See the [project progress log](../PROGRESS.md).
