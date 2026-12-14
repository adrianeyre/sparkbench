# Development

How the code is put together and the commands you'll use while working on it. Set up first with the guide for your system ([Windows](setup/windows.md), [macOS](setup/macos.md), [Linux](setup/linux.md)); [CONTRIBUTING.md](../CONTRIBUTING.md) has the branch, pull request and Definition of Done rules.

## Scripts

| Script                | What it does                                                                                           |
| --------------------- | ------------------------------------------------------------------------------------------------------ |
| `pnpm dev`            | Serves the app with live reload at http://localhost:5221/                                              |
| `pnpm build`          | Builds the production site into `dist/`                                                                |
| `pnpm preview`        | Serves the built site at http://localhost:4173/                                                        |
| `pnpm typecheck`      | Type-checks the Svelte and TypeScript sources (`svelte-check` and `tsc --noEmit`)                      |
| `pnpm lint`           | ESLint, including the module-boundary rules                                                            |
| `pnpm format:check`   | Checks Prettier formatting (`pnpm format` fixes it)                                                    |
| `pnpm content:check`  | Validates every Mission, Lesson, Quiz, Challenge and Badge in `content/`                     |
| `pnpm test`           | Unit tests (Vitest, in Node)                                                                           |
| `pnpm test:watch`     | Unit tests in watch mode                                                                               |
| `pnpm test:e2e`       | End-to-end and accessibility tests (Playwright and axe) against the built site; run `pnpm build` first |
| `pnpm size`           | Bundle-size budgets, after `pnpm build` ([`.size-limit.js`](../.size-limit.js))                        |
| `pnpm lighthouse`     | Lighthouse CI, after `pnpm build` ([`lighthouserc.cjs`](../lighthouserc.cjs))                          |
| `pnpm i18n`           | Recompiles the translation messages after you edit `messages/*.json`                                   |
| `pnpm readability`    | The reading grade of each Lesson and Mission                                                           |
| `pnpm check:licences` | Checks every shipped dependency has a permissive licence                                               |
| `pnpm ref:generate`   | Regenerates the SPICE reference fixtures (needs ngspice; see [reference/README.md](../reference/README.md)) |
| `pnpm models:sheet`   | The model audit contact sheet: every Catalogue entry close up and as a thumbnail, with its costs ([part-model-audit.md](part-model-audit.md)) |
| `pnpm docs:parts`     | Regenerates the [Component catalogue](parts/README.md): each part's 3D model and full description, one page per drawer group                  |

CI runs typecheck, lint, content check, format check, unit tests, build, end-to-end tests, size and Lighthouse on every pull request ([CONTRIBUTING.md → Checks](../CONTRIBUTING.md#checks)).

### End-to-end tests

The Playwright specs in `tests/e2e/` run against `pnpm preview`. Specs that drive the 3D Bench run in Chromium only; the shell, save/share, smoke and accessibility specs also run in Firefox and WebKit.

```sh
pnpm build
pnpm test:e2e                                   # everything
pnpm exec playwright test --project=chromium missions   # one engine, matching specs
PORT=4180 pnpm test:e2e                         # when 4173 is taken
```

Canvas snapshots live next to their specs in `*-snapshots/` folders; update them on purpose with `--update-snapshots`.

## Tech stack

| Area          | Choice                                                                                                                            |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Architecture  | Static and client-only: no server, hosted on GitHub Pages ([ADR-0001](architectural-decision-record/0001-static-client-only.md)) |
| Language      | TypeScript throughout, built with Vite and pnpm                                                                                  |
| Interface     | Svelte 5 for the 2D interface; the 3D scene is driven imperatively ([ADR-0006](architectural-decision-record/0006-svelte-chrome-imperative-threejs.md)) |
| 3D            | three.js with WebGPU and a WebGL 2 fallback; every model is generated in code, with no model or image files ([ADR-0012](architectural-decision-record/0012-webgpu-renderer-with-webgl2-fallback.md)) |
| Solver        | A custom modified-nodal-analysis engine in a Web Worker ([ADR-0002](architectural-decision-record/0002-custom-mna-solver.md))    |
| Storage       | IndexedDB for saves and progress, localStorage for settings, the URL fragment for share links ([ADR-0009](architectural-decision-record/0009-share-and-save-format.md)) |
| Translations  | Paraglide JS for interface text; learning content as Markdown per language ([ADR-0018](architectural-decision-record/0018-paraglide-and-content-format.md)) |
| Illustrations | The section heroes are built with a Svelte port of the Stageshow kit ([ADR-0047](architectural-decision-record/0047-section-illustrations-with-stageshow.md)) |
| Code editor   | CodeMirror 6, loaded only when a microcontroller Board is selected                                                               |
| Tests         | Vitest for the model and solver, Playwright and axe for the app, ngspice reference fixtures for the solver ([ADR-0019](architectural-decision-record/0019-committed-spice-reference-fixtures.md)) |

## Where things are

| Folder           | What lives there                                                                                     |
| ---------------- | ---------------------------------------------------------------------------------------------------- |
| `src/model`      | The Circuit, commands and undo history, Component definitions, the save and share format             |
| `src/sim`        | The solver, transient and mixed-signal stepping, the solver worker, the microcontroller interpreter |
| `src/scene`      | The three.js Bench: rendering, procedural geometry, camera, scene controller                         |
| `src/learning`   | Lessons, Missions, Quizzes, Challenges, progress                                                     |
| `src/ui`         | The Svelte interface; `src/ui/stageshow` is the illustration kit, `src/ui/illustrations` the scenes  |
| `content/`       | Missions, Lessons, Quizzes, Challenges, Templates and Badges, as JSON plus Markdown per language     |
| `messages/`      | Interface text, one JSON file per language ([messages/README.md](../messages/README.md))             |
| `scripts/`       | Build plugins and checks (content index, SEO pages, brand icons, readability, licences)              |
| `tests/`         | Unit tests (`tests/unit`) and Playwright specs (`tests/e2e`)                                         |
| `reference/`     | ngspice reference fixtures for the solver                                                            |
| `docs/`          | These guides, the product requirements, ADRs and the accessibility audit                             |

The folders under `src/` may only import in certain directions, so the model and solver stay free of any interface framework. [src/README.md](../src/README.md) has the table, and `pnpm lint` enforces it.

## Adding things

- **A Component:** a definition in `src/model/definitions/` (data-driven; the solver needs no change for most parts), its geometry in `src/scene/geometry/` built from the parts kit (`parts.ts`) to the bar of ADR-0101 (check it with `pnpm models:sheet --only <id>`), and its name, description and typical use (`datasheet.use.*`) in `messages/`. The Library builds its datasheet from the definition. Then run `pnpm docs:parts` to add it to the [Component catalogue](parts/README.md).
- **A Mission, Lesson, Quiz or Template:** a folder in `content/` with a JSON file and an `en.md` (and `de.md`). `pnpm content:check` validates it.
- **Interface text:** never in markup. Add a key to `messages/en.json`, `messages/de.json` and `messages/fr.json` (a test fails if any language misses a key, ADR-0051) and use `m['area.screen.element']()`.
- **A colour:** only in `src/ui/theme/tokens.css`, with its contrast checked in `tests/unit/contrast.test.ts`.
- **A section illustration:** follow [ADR-0047](architectural-decision-record/0047-section-illustrations-with-stageshow.md); film it with Stageshow's rehearsal gate before you open a pull request.

## Step checks

Each Step of a Mission or Challenge holds one Check in its JSON (ADR-0017). Every leaf Check has a `reason`, a code that the Markdown maps to a hint. Combine leaves with `all`, `any` and `not`.

| Check           | Passes when                                                                                                  | Needs a Run |
| --------------- | ------------------------------------------------------------------------------------------------------------ | ----------- |
| `exists`        | At least `count` (default 1) Components match `part`                                                         | No          |
| `sameNet`       | Two connection points, `a` and `b`, share a Net                                                              | No          |
| `series`        | The `parts` form one unbranched chain from `from` to `to` (default the supply's + to −)                       | No          |
| `parallel`      | The `parts` all sit across the same pair of Nets                                                             | No          |
| `noShort`       | The supply's + and − are on different Nets                                                                   | No          |
| `measure`       | A current or voltage stays in `band`, after `settle` and for `window` seconds                                | Yes         |
| `damaged`       | A matching part was damaged during this Run (ADR-0026)                                                       | Yes         |
| `timeToReach`   | A part's voltage or current first reaches `threshold` at a time inside `band`                                | Yes         |
| `serialContains`| A board's serial output contains `text`. With `part`, only matching boards count; without it, anything the Serial monitor showed | Yes |
| `screenShows`   | A screen shows `text`; with no `text`, it is switched on with at least one pixel lit. `part` picks the screen. The text is what the Program printed to it, over I2C or SPI (an LCD gives its rows) | Yes |
| `ledsLit`       | A chain of addressable LEDs has at least `count` (default 1) LEDs lit. `part` picks the chain                  | Yes         |
| `networkPosted` | A board has POSTed to `path` on the Pretend network; with `body`, the request body contains that text        | Yes         |
| `decodedByte`   | A bus message during the Run decoded to the byte `value` (an address, command or data byte), as the logic analyser reads it; with `protocol` (`uart`, `i2c`, `spi`, `led`, `nec`, `onewire`), only on that bus (ADR-0102) | Yes |

The last five read what boards send out during a Run: the Serial monitor's text, each screen's last frame, each LED chain's colours, the Network monitor's requests and the bytes the logic analyser's decoders read from every bus message. Before a Run they report "needs a Run", like `measure`. Reset clears them. For example, a Step that waits for a weather board to post its reading:

```json
{ "type": "networkPosted", "path": "/weather", "body": "t=", "reason": "noPost" }
```

In `scripts/missions`, the `serialContains`, `screenShows`, `ledsLit`, `networkPosted` and `decodedByte` helpers build these.

### Family Steps

A part selector names one kind (`{ "kind": "bc548-transistor" }`) or a **Family** (`{ "family": "small-signal-npn" }`, ADR-0099). A Family is a named group of Catalogue entries that do the same job, defined once in `src/model/families.ts`; a Family selector matches any member and can still constrain Settings. Use one when any of several close variants will do:

```json
{ "type": "exists", "reason": "needs-transistor", "part": { "family": "small-signal-npn" } }
```

- Every member of a Family a Step names counts as covered by that Mission in `tests/unit/learning-coverage.test.ts`, so one Family Step covers a whole row of look-alike parts.
- The Ghost hint still places one real member (its `definitionId`); the Step's words should say that any of the Family will do, and name a few.
- Members can differ in pinout (a CD4081 and a 74HC08), so check what the part does (an LED's current, a net's voltage) rather than which numbered Pin joins what, unless every member shares the Pins you check (transistors' `base`, `collector` and `emitter`, regulators' `input`, `ground` and `output`).
- In `scripts/missions`, `fam('small-signal-npn')` builds the selector, and the other helpers (`exists`, `current`, `pin`…) take it wherever they take a kind.

A Mission on a board that takes C and Python can give a starting Program in each (#253): `programs` maps the board's Component id to `{ "c": …, "python": … }`. The Mission opens with the board's own Program; choosing the other language for the board during the Mission starts from this one, not the board's default. `scripts/generate-missions.ts` plays each such Program through the Mission's Steps and refuses one that fails the last Step.
