# Git history

The reviewed repository has three commits on `main`. Local `HEAD` and the recorded `origin/main` matched at inspection. The commit dates below are author dates stored by Git. Personal Git identity and repository account identifiers are omitted.

| Commit | Date | Subject | Scope |
| --- | --- | --- | --- |
| `4794558` | 2026-12-10 | Build ProofLoop commitment workspace and demo | Initial 53-file snapshot. Includes app code, tests, documentation, screenshots, migration, CI and a blank environment template. |
| `c08ae8c` | 2026-12-10 | Add ProofLoop browser and home screen icons | Adds three App Router icon assets. |
| `9e61a74` | 2026-12-10 | Improve ProofLoop README and screenshot layout | README-only update with judge walkthrough, setup, verification and screenshot placeholders. |

## Reproduce the inspection

```sh
git log --format='%h %as %s' --stat
git show --stat 4794558
git show --stat c08ae8c
git show --stat 9e61a74
```

The initial commit consolidates several development phases. The Git log cannot give a separate timestamp or diff for every early decision. The [development journey](DEVELOPMENT_JOURNEY.md) uses the available session record for that sequence. Historical pushes to GitHub were observed; a verified Vercel deployment was not available in the reviewed record.
