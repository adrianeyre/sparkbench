// Bundle-size budgets, checked in CI by `pnpm size` after `pnpm build`.
//
// To change a budget, edit the number here in a pull request and say why in
// the PR description (what grew, and why it can't be lazy-loaded instead).
// Heavy modules (solver, code editor, quizzes) must be lazy-loaded with
// `import()` so they stay out of the initial load; see src/README.md.
//
// Sizes are gzip, as served.

import { existsSync, readFileSync } from 'node:fs';

/**
 * Every script, module preload and stylesheet `dist/index.html` loads before the app can
 * start (#214). Read from the built page so a change that splits the entry into more
 * chunks (a top-level await does) can't move code out of the measurement.
 */
function initialLoad() {
  const page = 'dist/index.html';
  if (!existsSync(page)) return ['dist/assets/index-*.js', 'dist/assets/index-*.css'];
  const html = readFileSync(page, 'utf8');
  const files = [...html.matchAll(/(?:src|href)="\/(assets\/[^"]+\.(?:js|css))"/g)].map(
    (match) => `dist/${match[1]}`,
  );
  return [...new Set(files)];
}

/** @type {import('size-limit').SizeLimitConfig} */
export default [
  {
    // Everything index.html loads before the app can start: the entry script and its CSS.
    name: 'Initial load (entry JS + CSS)',
    path: initialLoad(),
    // 250 → 275 kB (ADR-0058): 113 Component definitions, their 3D builders and their
    // drawer names in three languages are all needed to list and draw the parts at start-up.
    // 275 → 780 kB (ADR-0059): main had already reached 563 kB once every message was in
    // 14 languages (ADR-0057); the 200 library parts add 804 messages in each of them.
    // Every locale's messages are compiled into the entry. Loading only the active
    // locale's messages is the way to bring this back down.
    // On main:
    // 780 → 880 kB (ADR-0067): the level shifter, the L298N module and 20 household
    // wiring Components add about 260 messages (names, descriptions, terminals, Settings,
    // datasheets, Faults, Diagnoses, search aliases and the mains safety note) in each
    // of the 14 languages: about 89 kB.
    // 880 → 940 kB: the board family (#165–#169, #180–#183, #185) adds about 150 messages
    // in each of the 14 languages (about 46 kB) and seven board definitions with their 3D
    // builders. #214 loads only the active locale's messages.
    // On the Arena branch:
    // 780 → 815 kB (#189, #190, ADR-0072): the Flow chart, the Program file and the Robot
    // chassis added about 100 messages in each language, all compiled into the entry.
    // 815 → 600 kB (#177): src/ui/labels.ts indexed `m` with a computed key, which kept
    // every message in the entry; with literal keys only, Paraglide tree-shakes per chunk
    // (about 567 kB). The later lanes' entry code and words (Do this Step, Flow chart tab,
    // Program file, Robot chassis readout and focus words, the Pi-, Pico- and Mega-style
    // boards' names and the language choice) bring it to about 589 kB.
    // 600 → 602 kB (#208, #210): the Arena adds its messages to the entry (about 592 kB); its code stays lazy.
    // Then:
    // 940 / 602 → 698 kB (merging main, with #214, into the Arena branch): main's household
    // wiring and board family words on top of this branch's Arena, Robot chassis and Python
    // words, with only the active locale's messages loaded, measure about 688 kB.
    // 698 → 753 kB (merging main's #216): buses, the OLED and DHT parts, Wi-Fi, Strings and
    // household heat and solar add their words and definitions: about 743 kB.
    // 753 → 335 kB (#214, ADR-0085): only English is compiled into the entry; each other
    // locale's messages are a lazy chunk (messages-<locale>-*.js) loaded when it is chosen.
    // The initial load (now everything index.html loads, module preloads included) measures
    // about 326 kB: 417 kB less, the 13 other locales' share of the entry's messages.
    // 335 → 345 kB (merging main's #220): the part info dialog, the movable view controls
    // and wheel zoom add their code and English words to the entry: about 337 kB.
    // 345 → 320 kB (#214): the learning content index's titles and summaries in the other
    // 13 languages load with that language's messages too. About 307 kB. Main measures
    // 752.3 kB with every language in its entry, so 753 → 320 kB takes off more than the
    // 415.7 kB those 13 languages' messages were.
    // 320 → 610 kB (importing the whole codebase, PR #1): the content index (1,624 Lessons,
    // Missions, Quizzes and Templates, about 115 kB) and English messages (about 80 kB) for
    // every part since; the entry measures 582 kB. Lazy-loading the part definitions and the
    // content index is the way to bring this back down.
    limit: '610 kB',
    gzip: true,
  },
  {
    // The save format (validation, migrations, share-link codec), loaded on first use.
    // #19 caps what the validation library adds to this chunk at 15 kB.
    name: 'Persistence chunk (lazy)',
    path: 'dist/assets/persistence-*.js',
    limit: '15 kB',
    gzip: true,
  },
  {
    // The microcontroller code editor (#100): CodeMirror 6 and C highlighting, loaded
    // only when a microcontroller Board is selected.
    name: 'Code editor chunk (lazy)',
    path: 'dist/assets/CodeEditor-*.js',
    limit: '165 kB',
    gzip: true,
  },
  {
    // The C-subset compiler and interpreter (#98), shared by the editor and the solver worker.
    name: 'Microcontroller interpreter chunk (lazy)',
    path: 'dist/assets/mcu-*.js',
    // 20 → 25 kB (merging main's #216): Strings (ADR-0068) and the bus libraries' names,
    // with this branch's running line for the Flow chart: about 20.5 kB.
    // 25 → 50 kB (importing the whole codebase, PR #1): the board libraries added since
    // measure 47 kB.
    limit: '50 kB',
    gzip: true,
  },
  {
    // The solver worker on its own (#207): the physics engine must stay out of it, a
    // separate chunk it imports only for an Arena Run. 1.6 MB here would mean Rapier
    // had been bundled in. 75 → 95 kB (#177): it runs Python Programs too, so the
    // Python-subset interpreter (about 14 kB) is part of it. 95 → 105 kB (merging main):
    // the household mains models (ADR-0067), the board family and the C UART bring it to
    // about 99 kB. 105 → 125 kB (merging main's #216): the bus hub, I2C and DHT devices,
    // board libraries, heat and converters bring it to about 115 kB.
    // 125 → 495 kB (importing the whole codebase, PR #1): about 650 part definitions, the
    // Python modules for their libraries and the C board libraries measure 469 kB. Still
    // without the physics engine, which would add 1.6 MB.
    name: 'Solver worker, without the physics engine',
    path: 'dist/assets/solver.worker-*.js',
    limit: '495 kB',
    gzip: true,
  },
  {
    // Rapier (#207, ADR-0066): WebAssembly inlined as base64, loaded by the solver worker
    // only for an Arena Run and cached by the service worker once fetched, never precached.
    name: 'Physics engine chunk (lazy, Arena only)',
    path: 'dist/assets/rapier-*.js',
    limit: '1700 kB',
    gzip: true,
  },
  {
    // The Python-subset parser and interpreter (#177, ADR-0061), loaded by the code editor
    // only for a Program in Python. Its own chunk, so C Programs never load it: a second
    // interpreter can't share the C one's parser, and the mcu chunk stays within 20 kB.
    name: 'Python interpreter chunk (lazy)',
    path: 'dist/assets/python-*.js',
    // 24 → 118 kB (importing the whole codebase, PR #1): a Python module for each part's
    // library (sensors, displays, comms, motors) measures 112 kB.
    limit: '118 kB',
    gzip: true,
  },
  {
    // Python highlighting for the code editor (#177): @codemirror/lang-python and its Lezer
    // grammar, loaded only when a Python Program is open.
    name: 'Python highlighting chunk (lazy)',
    path: 'dist/assets/highlight-python-*.js',
    limit: '22 kB',
    gzip: true,
  },
];
