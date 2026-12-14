# Contributing to Sparkbench

Thanks for helping. This guide is for people and coding agents alike. Before you start, read:

- [Product requirements](docs/product-requirements-document/sparkbench.md): what we're building and why
- [Glossary](GLOSSARY.md): the words we use for things (Bench, Board, Component, Pin, Wire, Circuit, Run …), in code, UI text and docs
- [Architectural decision records](docs/architectural-decision-record/): decisions already made, and why
- [`src/README.md`](src/README.md): how the code is split into modules and which may import which

## Setup

Step-by-step guides for [Windows](docs/setup/windows.md), [macOS](docs/setup/macos.md) and [Linux](docs/setup/linux.md) cover installing these tools and fixing common problems. In short:

You need [nvm](https://github.com/nvm-sh/nvm) and [corepack](https://github.com/nodejs/corepack). Node 25 and later no longer ship corepack, so install it once with `npm install --global corepack`.

```sh
nvm use                # the Node LTS version in .nvmrc
corepack enable        # pnpm at the version in package.json's packageManager field
pnpm install           # also compiles the translation messages (pnpm i18n)
pnpm exec playwright install --with-deps chromium firefox webkit   # browsers for end-to-end tests
pnpm dev               # http://localhost:5221/
```

## Checks

These are the same checks CI runs on every pull request ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

| Command              | What it does                                                                                               |
| -------------------- | ---------------------------------------------------------------------------------------------------------- |
| `pnpm typecheck`     | Type-checks Svelte and TypeScript (`svelte-check` and `tsc`)                                               |
| `pnpm lint`          | ESLint, including the module-boundary rules                                                                |
| `pnpm content:check` | Validates every Mission, Lesson, Quiz, Challenge and Badge in `content/` (schemas, sections, translations) |
| `pnpm format:check`  | Checks Prettier formatting (`pnpm format` fixes it)                                                        |
| `pnpm test`          | Unit tests (Vitest, in Node with no DOM)                                                                   |
| `pnpm build`         | Production build into `dist/`                                                                              |
| `pnpm test:e2e`      | End-to-end and accessibility tests (Playwright + axe) against the built site; run `pnpm build` first       |
| `pnpm size`          | Bundle-size budget (after `pnpm build`); budgets live in [`.size-limit.js`](.size-limit.js)                |
| `pnpm lighthouse`    | Lighthouse CI (after `pnpm build`); thresholds live in [`lighthouserc.cjs`](lighthouserc.cjs)              |

`pnpm readability` prints the Flesch-Kincaid grade of each Lesson and Mission's main text, for the reading-level check in pull requests. `pnpm ref:generate` regenerates the SPICE reference fixtures (needs ngspice; see [reference/README.md](reference/README.md)) and `pnpm check:licences` checks every shipped dependency has a permissive licence. `pnpm models:sheet [--only id,id]` renders the part model audit contact sheet into `test-results/model-sheet/` (ADR-0101): a pull request that adds or changes a model shows its close-up and drawer thumbnail from it beside a reference photo of the real part. `pnpm test:watch` runs unit tests in watch mode, and `pnpm i18n` recompiles messages after you edit `messages/*.json`. If port 4173 is taken, run end-to-end tests on another with `PORT=4180 pnpm test:e2e`.

## Branches and pull requests

- Branch from `main` with a short prefixed name, e.g. `feat/share-links`, `fix/wire-snap`, `docs/glossary`, `chore/renovate`.
- Use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages and PR titles (`feat: …`, `fix: …`, `docs: …`, `chore: …`, `test: …`). They drive releases ([ADR-0040](docs/architectural-decision-record/0040-releases-by-semantic-release.md)): on merge, `feat` makes a minor release, `fix` and `perf` a patch, and `feat!:` or a `BREAKING CHANGE:` footer a major one. Never edit `CHANGELOG.md` or `package.json`'s `version` by hand.
- One issue per PR where practical; say `Closes #N` in the description for each issue it completes.
- In the PR description, map each acceptance criterion to the test that covers it, and list any `[manual]` checks you did.
- CI must be green before merging. Each merge to `main` releases (when its commits call for one) and then deploys to the live site.

## Definition of Done

Every issue says "Definition of Done applies". A change is done when **all** of these hold:

- [ ] **Checks pass:** type-check, lint, format and all tests (unit and end-to-end) pass.
- [ ] **Acceptance criteria are covered:** each acceptance criterion is covered by the test type it is tagged with (`[unit]`, `[e2e]`), or checked by hand and noted in the PR if tagged `[manual]`.
- [ ] **No hard-coded user-facing strings:** all UI text comes from Paraglide messages in `messages/` (`m.*()`), never literals in markup or code.
- [ ] **WCAG 2.2 AA:** the change meets the [Web Content Accessibility Guidelines 2.2](https://www.w3.org/TR/WCAG22/) at Level AA ([ADR-0039](docs/architectural-decision-record/0039-brand-seo-footer-and-wcag-22-aa.md)); `tests/e2e/accessibility.spec.ts` passes with no axe violations, and colours come from the tokens, whose contrast is tested.
- [ ] **Keyboard accessible:** every interactive control can be reached and used with the keyboard, shows a visible focus ring, and has an accessible name.
- [ ] **Reduced motion respected:** animations follow the reduced-motion setting (and `prefers-reduced-motion`).
- [ ] **Colour is never the only cue:** state and meaning are also shown with text, shape, pattern or position.
- [ ] **Glossary terms used:** code, UI text and docs use the terms in [`GLOSSARY.md`](GLOSSARY.md) (Component, not "part"; Wire, not "lead").
- [ ] **Decisions recorded:** a new or changed architectural decision is written up as an ADR in [`docs/architectural-decision-record/`](docs/architectural-decision-record/).
- [ ] **Dependencies vetted:** no new runtime dependency unless it has a permissive licence (MIT, BSD, Apache-2.0, ISC; [ADR-0010](docs/architectural-decision-record/0010-mit-licence-permissive-dependencies.md)) and is pinned to an exact version.

## Labels and milestones

Issues are triaged with labels:

| Label              | Meaning                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `area:*`           | Which part of the app it touches: `area:model`, `area:sim`, `area:scene`, `area:ui`, `area:learning`, `area:content`, `area:infra` |
| `priority:*`       | MoSCoW priority from the PRD: `priority:must`, `priority:should`, `priority:could`                                                 |
| `ready-for-agent`  | Fully specified: a coding agent can pick it up without further questions                                                           |
| `needs-human`      | Needs a person: an owner action, a judgement call, or access an agent doesn't have                                                 |
| `needs-refinement` | Not ready yet: scope or acceptance criteria need more work                                                                         |
| `dependencies`     | A dependency update (Renovate adds it to major upgrades; created on first use)                                                     |

There is one milestone per PRD phase (Phase 0: Foundations, Phase 1: Core Sandbox, Phase 2: Learning, Phase 3: Depth, Phase 4: Microcontroller and Polish, Phase 5: Stretch; see [PRD §11](docs/product-requirements-document/sparkbench.md)). Every issue belongs to the milestone of the phase it delivers.

## Versions and dependencies

We use the latest versions of Node (newest LTS line), pnpm, TypeScript, npm packages and GitHub Actions, all **pinned exactly** ([ADR-0011](docs/architectural-decision-record/0011-latest-versions-pinned-and-automated.md)):

- Node in `.nvmrc` and `engines`; pnpm in `packageManager`; exact versions in `package.json` (`.npmrc` and `pnpm-workspace.yaml` make `pnpm add` save exact versions); a committed lockfile; GitHub Actions pinned to full commit SHAs with a `# vX.Y.Z` comment.
- **Never loosen a version range** (`^`, `~`, `latest`) to stay up to date. That is Renovate's job, and loose ranges make builds non-reproducible.

[Renovate](https://docs.renovatebot.com/) keeps everything current ([`renovate.json`](renovate.json)). Minor, patch, pin and digest updates merge themselves once CI passes; major updates open a PR labelled `dependencies` for review. Node is held to even-numbered (LTS) majors, and the lockfile is refreshed weekly.

The Renovate GitHub App must be installed on the repository for this to work. That is an owner action (GitHub → Settings → GitHub Apps → Renovate → give it access to this repository). Once installed, Renovate opens a "Dependency Dashboard" issue listing every tracked dependency.

## Bundle size and performance

The initial load (entry JS + CSS, gzip) has a budget of 250 kB, and Lighthouse must score at least 0.85 for performance, 0.95 for accessibility and 0.9 for best practices. Both run in CI. Load heavy modules (the solver, code editor, quizzes, the save format) lazily with `import()`. To change a budget, edit its config file in a PR and give the reason.
