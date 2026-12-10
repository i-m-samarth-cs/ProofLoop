# ProofLoop

**Because promises shouldn’t disappear.** ProofLoop connects promises, evidence and verified outcomes in a single case.

## Run locally

Use Node.js 24.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. The interactive workspace at /demo uses fictional data and works without credentials. Demo edits live in memory and survive in-app navigation. Reloading or resetting returns to the original sample cases. Use synthetic data for file uploads.

## Three-minute judge walkthrough

1. Open /demo/case/refund. The case shows INR 4,999 expected, INR 3,999 verified and INR 1,000 outstanding.
2. Select **Compare**. Read the original full refund confirmation and the reduced approval email side by side. The bank excerpt is separate evidence.
3. Open **Promise Replay**. Scrub to the original promise, the approval email and the bank record. The received amount changes only when the verified payment event enters the replay.
4. Open **Resolution** and prepare or save a follow-up draft. Try adding INR 1,000 as a verified payment with a new reference and source document.
5. Download the case report. Use the redaction checkbox to remove case titles, party names, original text, evidence titles, hashes and event labels.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run e2e
```

## Project documentation

- [Architecture, data and APIs](docs/architecture.md)
- [Deployment and security](docs/deployment.md)
- [Progress, limitations and roadmap](PROGRESS.md)
- [Synthetic benchmark](docs/benchmark.md)
- [Landing page screenshot](docs/screenshots/landing.png)
- [Promise Replay screenshot](docs/screenshots/promise-replay.png)
- [Mobile overview screenshot](docs/screenshots/mobile-overview.png)
- [Coding instructions](AGENTS.md)
