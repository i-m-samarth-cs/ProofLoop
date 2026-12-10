# ProofLoop · Codex Evidence Pack

Prepared for the **GeeksforGeeks × OpenAI Build with Codex** competition. ProofLoop turns a promise, its evidence and its verified outcome into one traceable case.

## Start here

1. Open `/demo/case/refund` in a running instance. The sample shows ₹4,999 promised, ₹3,999 verified and ₹1,000 outstanding.
2. Open **Compare** to inspect the full refund confirmation and the later reduced approval. Open **Evidence** to see the bank record.
3. Scrub **Promise Replay** to see when each record became available and when the verified balance changed.
4. Add a fictional payment for the final ₹1,000 with a new reference. Confirm the outcome and download the PDF report.

The demo uses fictional records and runs without credentials. The [project README](../README.md) has the local startup commands.

## Evidence index

| File | What it supports |
| --- | --- |
| [Codex usage](CODEX_USAGE.md) | How the user directed the build and what Codex worked on |
| [Actual prompts](PROMPTS.md) | Direct excerpts from the development conversation |
| [Development journey](DEVELOPMENT_JOURNEY.md) | Implementation sequence, tradeoffs and scope remaining |
| [Architecture](ARCHITECTURE.md) | Runtime, persistence, replay and export paths |
| [Feature implementation](FEATURE_IMPLEMENTATION.md) | Feature-to-source mapping and verification status |
| [Test results](TEST_RESULTS.md) | Commands, results, coverage and gaps |
| [Bug fixes](BUG_FIXES.md) | Observed failures and their resolutions |
| [Security review](SECURITY_REVIEW.md) | Implemented controls, verified observations and open risks |
| [Git history](GIT_HISTORY.md) | Commit-level evidence and its limits |
| [Redacted conversation export](CONVERSATION_EXCERPTS.md) | User-facing entries from the local Codex session snapshot, with omissions identified |

## Evidence boundary

The review uses the repository based on commit `9e61a74`, the available development conversation and a fresh local verification run. Git history groups several early phases into one initial commit. Test and hosting claims are qualified by environment. Project source and application behavior were outside the scope of the evidence-pack edits.
