# Test results

## Fresh local verification

The checks were run against the application source at commit `9e61a74` in the local working tree on **10 December 2026**, using Windows, Node.js **24.7.0**, npm **11.19.1** and the installed Next.js **16.5.1**. A pre-existing local `.gitignore` edit was present. The browser suite used Microsoft Edge and a fresh production server built for these checks.

| Command | Result | Observed details |
| --- | --- | --- |
| `npm test` | Passed, exit 0 | 10 tests in two files. Vite emitted a non-blocking warning about CommonJS loading of the ESM-style Vitest config. |
| `npm run lint` | Passed, exit 0 | ESLint reported no diagnostics in the fresh run. |
| `npm run typecheck` | Passed, exit 0 | `tsc --noEmit` completed. |
| `npm run build` | Passed, exit 0 | Optimized production build completed, including TypeScript checks and static route generation. |
| `npm run e2e` | Passed, exit 0 | Eight tests passed in 7.9 seconds. Includes refund workflow, six viewport widths and uploaded-text capture. |

The initial development session also recorded a successful screenshot capture run and an npm audit that returned zero known vulnerabilities at that point. These are historical observations. No fresh audit or new screenshot capture was part of the table.

## Coverage

- [Domain and text route](../tests/domain.test.ts) cover approval versus receipt, event-prefix reconstruction, multiple transfers, duplicate payment references, numeric comparison, state derivation, business-day arithmetic, decimal checks, PDF parsing and bounded UTF-8 input.
- [Assisted extraction](../tests/assisted.test.ts) checks that consent is required before calling the mocked provider and that output unsupported by the input is discarded.
- [Browser workflows](../e2e/demo.spec.ts) exercise comparison, replay, payment verification, PDF download, reset, capture from a text file and viewport widths of 360, 390, 768, 1024, 1440 and 1920 pixels.
- [GitHub Actions](../.github/workflows/ci.yml) defines a CI workflow. No remote CI outcome was used as evidence in this pack.

## Coverage gaps

There is no fresh end-to-end evidence for sign-up, password recovery, authenticated account isolation, concurrent persistence, live Groq requests, deployment smoke checks or formal WCAG conformance. The [synthetic dataset](../docs/benchmark.md) has expected outcomes and is too small to establish production extraction accuracy or discrepancy precision.
