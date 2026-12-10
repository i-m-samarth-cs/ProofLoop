<img width="635" height="1030" alt="image" src="https://github.com/user-attachments/assets/b944f885-a3c7-452c-bdae-f5234a77e03b" /># ProofLoop

**Because promises shouldn’t disappear.**

ProofLoop is a personal workspace for tracking refunds, payments, warranties, repairs and everyday commitments. It keeps the original promise, supporting records, verified outcomes and follow-up attempts together in one case.

Built for the **GeeksforGeeks × OpenAI Build with Codex** competition.

[Try the demo](#try-the-demo) · [Screenshots](#screenshots) · [Run locally](#run-locally) · [Deploy to Vercel](#deploy-to-vercel)

## From promised to proven

A merchant promises a **₹4,999** refund. A later email approves **₹3,999**, and a bank statement confirms that payment. ProofLoop keeps those three records separate, shows the **₹1,000** still outstanding, and preserves the history behind the total. The same workflow applies to commitments without a payment, such as a university certificate or a household repair.

| Workflow | What you can do |
| --- | --- |
| **Capture** | Paste source text or upload a UTF-8 text file. Review suggested INR amounts and ISO dates before saving the original promise. |
| **Track** | Browse commitments, filter evidence, review recorded deadlines and export an event to your calendar. |
| **Compare** | Inspect related records side by side and trace flagged discrepancies to their supporting excerpts. |
| **Verify** | Record a payment against supporting evidence and a transaction reference, or confirm that a non-financial outcome was completed. |
| **Replay** | Scrub through a case as its evidence, deadlines, verified payments and resolution attempts entered the record. |
| **Resolve** | Edit a follow-up draft, save it to the timeline and download a case report with optional redaction. |

## Screenshots

| Landing Page | Case Comparison |
| :---: | :---: |
| <img src="https://github.com/user-attachments/assets/e65d8eb0-f50a-448d-9c37-4cad87cbe3df" width="100%" alt="Landing Page" /> | <img src="https://github.com/user-attachments/assets/c052e9c4-267b-488b-8788-55b9d9c0d589" width="100%" alt="Case Comparison" /> |
| **Promise Replay** | **Mobile Overview** |
| <img src="https://github.com/user-attachments/assets/9e478cb1-caa0-4b5d-b4e5-0ca59170cb40" width="100%" alt="Promise Replay" /> | <img src="https://github.com/user-attachments/assets/b20cf0fb-4669-4fe0-9a51-e8101590559a" width="55%" alt="Mobile Overview" /> |

<!-- Replace the placeholders with Markdown images stored in docs/screenshots/. Include descriptive alt text for each image. -->

## Try the demo

Open `/demo` on a running instance. It includes six fictional cases covering a partial refund, delayed rental deposit, warranty dispute, freelance invoice, university certificate and household repair. The demo works without an account or API key. Edits live in memory and reset on reload or when you select **Reset demo**.

### Three-minute judge walkthrough

1. Open `/demo/case/refund`. Check the **₹4,999 expected**, **₹3,999 verified received** and **₹1,000 outstanding**.
2. Select **Compare**. Find the amount difference between the original confirmation and the later approval. Open **Evidence** to see the separate bank record.
3. Open **Promise Replay** and scrub from the original promise to the verified transfer. Watch the received amount change at the payment event.
4. Open **Resolution** and save a follow-up draft. Then add a sample bank record for **₹1,000** with a new transaction reference and confirm the case moves to **Fulfilled**.
5. Download the PDF report. Try **Redact report** to see how the export removes identifying text while preserving the financial summary and event sequence.

## Run locally

Use **Node.js 24** and npm.

```sh
git clone https://github.com/i-m-samarth-cs/ProofLoop.git
cd ProofLoop
npm ci
npm run dev
```

Open [ProofLoop](http://localhost:3000) or go straight to the [sample refund case](http://localhost:3000/demo/case/refund).

### Enable accounts and optional extraction

Copy [`.env.example`](.env.example) to `.env.local` in the project root. Git ignores `.env.local`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL. Required for accounts and saved cases. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable key. Required for accounts and saved cases. |
| `GROQ_API_KEY` | Optional server-only credential for consent-based text extraction. |
| `GROQ_EXTRACTION_MODEL` | Optional model override. Defaults to `openai/gpt-oss-20b`. |

1. In Supabase **SQL Editor**, run the [core migration](supabase/migrations/202612100001_core.sql) once to create the case tables and ownership policies.
2. In **Authentication → URL Configuration**, set the Site URL and allow the exact sign-up and recovery callbacks. For local development, use `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?recovery=1`.
3. Restart the development server and open `/sign-up`.

## Architecture

| Layer | Implementation |
| --- | --- |
| Application | Next.js App Router, React, strict TypeScript and Tailwind CSS |
| Interaction | Motion, Radix Dialog and React Flow |
| Accounts and persistence | Supabase Auth, PostgreSQL and Row Level Security |
| Case engine | Deterministic history projection, integer minor units and per-case transaction reference deduplication |
| Evidence | Bounded UTF-8 ingestion, SHA-256 hashing and optional Groq extraction with strict structured output |
| Reports and verification | pdf-lib, Vitest, Playwright and GitHub Actions |

An approval email can support a claim or flag a discrepancy. A payment affects the verified balance once a user records it with supporting evidence and a transaction reference. Promise Replay projects the recorded events up to the selected point, including the balance and evidence available then.

Signed-in case reads are scoped to the owner. The database rejects changes to the original case and previously saved event history. Optional external extraction requires explicit consent, runs through a server endpoint and validates suggestions against the source text. A SHA-256 hash helps check whether bytes match a recorded version. It cannot establish who created the original file.


## Current scope

The demo and text-based case workflow are implemented. Private binary file storage, OCR, collaboration, scheduled reminders and localization remain on the roadmap.

## Project documentation

- [Architecture, data and API reference](docs/architecture.md)
- [Deployment and security](docs/deployment.md)
- [Synthetic benchmark](docs/benchmark.md)
- [Repository instructions for Codex and contributors](AGENTS.md)
