# AGENTS.md

Elonulator is a Cloudflare Worker that visualizes wealth inequality through relative-worth
calculations. The Worker (`src/index.js`) serves a static frontend (`public/`) and a small JSON
API at `/api/billionaires`.

## Development commands

- `npm run dev` — run the Worker locally with `wrangler dev`
- `npm test` — run the test suite with coverage (`vitest run --coverage`)
- `npm run lint` — lint with ESLint
- `npm run format` — format with Prettier (`format:check` to check only; CI runs both checks)
- `npm run build` — no-op build step; static assets are served as-is
- `npm run deploy` — deploy the Worker with `wrangler deploy`
- `pre-commit run --all-files` — the hooks in `.pre-commit-config.yaml`, which run the same tools

## Layout

The frontend is split three ways, and the split is enforced by convention rather than tooling —
each file says so in its own header:

- `public/utils.js` — **formatting only** (`formatCurrency`, `formatNumberWithCommas`,
  `parseFormattedNumber`, …). No calculation.
- `public/calc.js` — **calculation only**. Both directions share one function, so validation lives
  in one place; add to it rather than beside it.
- `public/script.js` — all DOM wiring and module-level state. Put a formatter in `utils.js`, not here.

## Tests

Tests for `public/*.js` live in `src/__tests__/`, not beside the code. The default environment is
`node`; a file that needs a DOM opts in with a `// @vitest-environment happy-dom` comment on line 1
(see `script.test.js`).

`script.js` wires itself up on import, so a test needing different startup conditions — the
API-failure path, for instance — needs its own file with the stubs in place before the import.
`script-error.test.js` is that pattern.

**Coverage thresholds are 80% on all four metrics and are measured over everything in `src/` and
`public/`.** Don't add an exclusion to make a number look better: excluding `script.js` would leave
most of the app unmeasured.

## Formatting

`.github/` is Prettier-ignored, which is why the workflow YAML uses 2-space indent while
everything else uses 4.

## Before committing

CI's steps live in the shared `jluszcz/github-utils` Node workflow, not in this repo. Its triggers are scoped to `main`: pushes to a **feature branch do not run CI**, only pushes
to `main` and pull requests targeting `main`. Since work happens on feature branches, run these
checks locally and confirm they pass **before** committing any change — do not rely on CI to catch
formatting or lint issues after the fact.

## Source data

Net worths are hardcoded in `src/index.js`, in billions; source order doesn't matter.

**When you update any of this source data, also update the `DATA_AS_OF` constant in
`src/index.js`** — it is returned as `lastUpdated` by the `/api/billionaires` handler. The worked
example in `README.md` quotes both figures too, so it needs the same update.
