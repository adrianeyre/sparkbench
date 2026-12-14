# Source layout and module boundaries

The app is split into five folders. The boundaries keep the Circuit model and the solver free of any UI framework, so they can be tested in Node and run inside a Web Worker ([ADR-0006](../docs/architectural-decision-record/0006-svelte-chrome-imperative-threejs.md), [ADR-0004](../docs/architectural-decision-record/0004-layout-first-circuit-model.md)).

| Folder          | What lives there                                                                     |
| --------------- | ------------------------------------------------------------------------------------ |
| `src/model`     | The Circuit, commands and undo history, Component definitions, the save/share format |
| `src/sim`       | The solver, transient and mixed-signal stepping, the solver worker                   |
| `src/scene`     | The three.js Bench: rendering, procedural geometry, camera, scene controller         |
| `src/learning`  | Lessons, Missions, Quizzes, Challenges, progress                                     |
| `src/ui`        | The Svelte interface around the Bench                                                |
| `src/paraglide` | Generated translation code (`pnpm i18n`); not committed. Treated as part of the UI   |
| `src/site.ts`   | The site's address and each page's title and description (ADR-0039); plain data      |

## Allowed import directions

| From ↓ may import → | `model` | `sim`      | `scene` | `learning` | `ui` | `svelte` / `three` |
| ------------------- | ------- | ---------- | ------- | ---------- | ---- | ------------------ |
| `src/model`         | ✅      | ❌         | ❌      | ❌         | ❌   | ❌                 |
| `src/sim`           | ✅      | ✅         | ❌      | ❌         | ❌   | ❌                 |
| `src/scene`         | ✅      | ❌         | ✅      | ❌         | ❌   | ✅                 |
| `src/learning`      | ✅      | types only | ❌      | ✅         | ❌   | ✅                 |
| `src/ui`            | ✅      | ✅         | ✅      | ✅         | ✅   | ✅                 |

In words:

- `src/model` imports nothing from the other app folders, and never `svelte`, `svelte/*` or `three`.
- `src/sim` imports only `src/model`, and never `svelte` or `three`.
- `src/scene` imports only `src/model`.
- `src/learning` imports `src/model`, and only **types** from `src/sim` (`import type`).
- `src/ui` may import anything.

ESLint enforces this with `no-restricted-imports` rules in [`eslint.config.js`](../eslint.config.js), and [`tests/unit/module-boundaries.test.ts`](../tests/unit/module-boundaries.test.ts) proves the rules fire. A violation fails `pnpm lint` with a message starting "Module boundary:".

## Lazy loading

The initial load has a 250 kB budget (gzip, see [`.size-limit.js`](../.size-limit.js)). Heavy modules must be loaded on first use with a dynamic `import()` so they land in their own chunk instead of the entry bundle:

- the solver and its worker (`src/sim`)
- the microcontroller code editor (`src/ui/code/CodeEditor.svelte`, CodeMirror 6) and its C-subset compiler (`src/sim/mcu`), loaded when a microcontroller Board is selected or a Run checks its program
- the Code panel's Flow chart (`src/ui/code/flowchart/FlowChartView.svelte`, ADR-0070), loaded when its tab is first opened, and the Program file generator (`src/ui/code/export/program-file.ts`), loaded on the first Copy or Download
- the Python-subset interpreter (`src/sim/python`) and Python highlighting (`src/ui/code/highlight-python.ts`), loaded only for a Program in Python (#177)
- the code and Serial panels (`src/ui/code/CodePanel.svelte`, `SerialPanel.svelte`), loaded when first shown
- Quizzes and other learning content
- the save format and its validation library: `import('../model/persistence/persistence')`, as `src/ui/Workspace.svelte` already does

- the Arena view (`src/ui/arena/ArenaView.svelte` and its scene, `src/scene/arena/arena-scene.ts`, ADR-0074), loaded the first time the Arena is chosen in the view toggle

- each translated locale's messages (`messages/<locale>.json`, ADR-0085), loaded by `src/ui/locale-messages.ts` when that language is chosen or remembered, with the learning content's titles and summaries in it (`virtual:sparkbench-content-locale/<lang>`); only English is compiled into the entry

- the physics engine (Rapier, about 1.6 MB gzipped), which the solver worker imports only for an Arena Run (`src/sim/arena/loader.ts`); the service worker caches it once fetched instead of precaching it

The size check also has budgets for the lazy `persistence`, `CodeEditor`, `mcu`, `python` and `highlight-python` chunks, the solver worker without the physics engine, and the physics engine chunk.

Index Paraglide's `m` only with literal keys (`m['a.b']`, or `cond ? m['a']() : m['b']()`), never a computed one (`m[cond ? 'a' : 'b']`): a computed key makes the bundler keep every message in the entry.
