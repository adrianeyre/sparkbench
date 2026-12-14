# Product Requirements Document: Sparkbench

*A 3D electronics simulator*

**Product name:** Sparkbench
**Status:** Draft v0.5
**Date:** 12 December 2026
**Repository:** https://github.com/adrianeyre/sparkbench
**Hosting:** GitHub Pages (static site, no backend)
**Domain:** https://sparkbench.adrianeyre.co.uk (custom domain on GitHub Pages)
**Related:** [Glossary](../../GLOSSARY.md) (canonical vocabulary) and [Architectural Decision Records](../architectural-decision-record/)

---

## 1. Overview

Sparkbench is an interactive, browser-based 3D electronics simulator. Users orbit a virtual workbench, place boards and components, wire them pin to pin, and press Run to see the circuit behave using a real circuit solver. It combines a free-form sandbox with guided missions, quizzes and challenges so it works both as a learning tool and as a playground.

All 3D models are generated procedurally in code (no imported model files or photos). This keeps the repository small, the site fast, and everything easy to theme.

## 2. Goals and Non-Goals

### Goals
1. Let anyone build and run realistic circuits in 3D without installing anything.
2. Teach electronics fundamentals through missions, quizzes, debugging and target challenges.
3. Provide a trustworthy simulation (correct voltages, currents, timing) with clear explanations when things go wrong.
4. Run entirely client-side on GitHub Pages, with saving and sharing handled via local storage and URL encoding.
5. Work on desktop and touch devices, and be accessible.

### Non-Goals (v1)
- Accurate RF, high-frequency or EMI simulation.
- Full SPICE compatibility or arbitrary SPICE model import.
- User accounts, cloud sync, or server-side storage.
- Real-time multiplayer collaboration.
- Manufacturing-grade PCB output (PCB view is a stretch goal and illustrative only).

## 3. Target Users

| Persona | Needs |
|---|---|
| **Curious beginner / child** | Visual feedback, guided steps, forgiving errors, fun |
| **Hobbyist / maker** | Sandbox, realistic parts, microcontroller code, sharing builds |
| **Student** | Missions mapped to curriculum, quizzes, measurement tools |
| **Teacher / parent** | Shareable missions, printable sheets, progress visibility (local) |

## 4. Product Principles

- **See it, then understand it.** Every behaviour is visible in 3D and explainable on click.
- **Safe to fail.** Mistakes produce clear, friendly explanations rather than silent failures.
- **Progressive depth.** Simple by default; instruments, code and schematics are there when wanted.
- **Static and portable.** No server dependency; everything works from GitHub Pages and offline once installed.

## 5. Scope Summary

Features are grouped into phases (see Section 11). MoSCoW priority: **M** = Must, **S** = Should, **C** = Could.

## 6. Functional Requirements

### 6.1 3D Workbench

| ID | Requirement | Priority |
|---|---|---|
| WB-1 | Orbit, pan and zoom camera around a 3D bench; preset views (3/4, top, front, bottom) | M |
| WB-2 | Multiple boards placeable on the bench: solderless breadboard, perfboard, Arduino-style microcontroller board | M |
| WB-3 | Drag components from a parts drawer onto boards with snap-to-hole/pad behaviour | M |
| WB-4 | Click-pin-then-click-pin wiring with jumper wires; wires show bend points and can be recoloured | M |
| WB-5 | Pre-power connection check that flags unconnected pins, floating nets, shorts, and missing ground before Run | M |
| WB-6 | Run / Pause / Reset controls; time scale (real-time, slow-motion, step) | M |
| WB-7 | Undo / redo for all placement and wiring actions | M |
| WB-8 | Component rotate, move, delete, duplicate; multi-select | S |
| WB-9 | Auto-wire assist: snap to nearby pins and suggest next likely connection | S |
| WB-10 | Hide wires / ghost board toggles to inspect underlying layout | S |
| WB-11 | Full-screen workbench mode | S |
| WB-12 | Selectable themes: workshop bench, dark lab, blueprint | C |
| WB-13 | Screenshot and GIF export of the current build | C |
| WB-14 | Keyboard camera controls: WASD to pan, Q/E to rotate, scroll or pinch to zoom, alongside mouse/touch orbit | S |
| WB-15 | One-click Schematic / Bench toggle in the toolbar (see 6.6) | S |
| WB-16 | Structural edits (place, move, wire, delete) end the current Run; Settings and Stimuli apply live ([ADR-0022](../architectural-decision-record/0022-settings-versus-stimuli.md)) | M |

### 6.2 Components Library

**Core (Must)**
- Power: battery (configurable voltage), DC supply, ground
- Passives: resistor (colour bands, configurable value), capacitor, potentiometer
- Indicators: LED (multiple colours, brightness from current), buzzer
- Switches: push button, toggle switch
- Semiconductors: diode, NPN and PNP transistor

**Extended (Should)**
- ICs: 555 timer, op-amp, comparator, logic gates (AND, OR, NOT, NAND, NOR, XOR), flip-flops, counters (including a 74HC393 binary counter)
- Additional semiconductors: zener diode, bridge rectifier, RGB LED (three independently driven channels)
- Display: 7-segment display
- Sensors: LDR, thermistor, ultrasonic, reed switch, Hall-effect sensor, with 3D interaction (e.g. shine light, change temperature, bring a magnet close)
- Actuators: DC motor, servo (arm moves to PWM angle), H-bridge driver
- Relay (with audible click)

**Behaviour requirements**
- Components have realistic ratings; exceeding them triggers fault visualisation (see 6.4). Damage lasts only for the current Run; Reset clears it ([ADR-0016](../architectural-decision-record/0016-damage-belongs-to-the-run.md)).
- Each component is defined as data built from a closed set of solver primitives ([ADR-0005](../architectural-decision-record/0005-components-from-closed-primitive-set.md)).
- Optional component tolerances (e.g. resistors ±5%) toggleable per mission or globally. (S)
- Each component has a datasheet card: pinout, ratings, typical use, resistor colour decoder. (S)
- Searchable parts drawer with favourites. (S)

### 6.3 Circuit Simulation Engine

| ID | Requirement | Priority |
|---|---|---|
| SIM-1 | Custom Modified Nodal Analysis (MNA) solver for DC operating point ([ADR-0002](../architectural-decision-record/0002-custom-mna-solver.md)) | M |
| SIM-2 | Transient (time-domain) simulation for capacitors, inductors if included, 555 oscillation, PWM | M |
| SIM-3 | Non-linear devices (diodes, LEDs, BJTs) solved via Newton-Raphson iteration with convergence safeguards | M |
| SIM-4 | Event-driven digital logic coupled to the analog solver at defined voltage thresholds ([ADR-0014](../architectural-decision-record/0014-event-driven-mixed-signal.md)) | S |
| SIM-5 | Deterministic results for identical circuits and seeds within a browser engine; all verification uses tolerance bands ([ADR-0003](../architectural-decision-record/0003-determinism-and-tolerance-bands.md)) | M |
| SIM-6 | Solver runs in a Web Worker so the 3D UI stays responsive | M |
| SIM-7 | Detects and reports: short circuits, floating nodes, singular matrices, over-current, over-voltage | M |
| SIM-8 | Adaptive time stepping with a user-visible time-scale control; simulated time is never skipped, and the UI shows when it is running slower than requested ([ADR-0013](../architectural-decision-record/0013-variable-timestep-transient-solver.md), [ADR-0015](../architectural-decision-record/0015-simulation-decoupled-from-rendering.md)) | S |
| SIM-9 | Microcontroller emulation: an interpreter for a subset of Arduino-style C that drives pins (digitalWrite, analogWrite, digitalRead, analogRead, delay) ([ADR-0008](../architectural-decision-record/0008-microcontroller-c-subset-interpreter.md)) | S |

**Accuracy target:** within 1% of reference SPICE results for the supported component set on the included test circuits. Reference results come from ngspice and are committed as fixtures ([ADR-0019](../architectural-decision-record/0019-committed-spice-reference-fixtures.md)).

### 6.4 Fault Visualisation and Explanations

- LED with no current-limiting resistor: visible flash/burn-out effect and message explaining why.
- Short circuit: spark/smoke effect and a message identifying the shorted path.
- Over-voltage on a component: warning highlight before failure.
- Each fault has a plain-English explanation and a suggested fix. (M)
- A "Why isn't it working?" button runs diagnostics and highlights probable causes. (S)

### 6.5 Virtual Instruments

| Instrument | Behaviour | Priority |
|---|---|---|
| **Multimeter** | Probe any two points; voltage, current (in-series), resistance, continuity beep | M |
| **Oscilloscope** | Multi-channel time-domain display, trigger, time/div and volts/div | M |
| **Function generator** | Sine, square, triangle, adjustable frequency/amplitude/offset | S |
| **Live graph panel** | V/I/P over time for any selected component | S |
| **Explain mode** | Click a component to see live current, voltage and power with a short description | M |

### 6.6 Schematic View

- Toggle between the 3D Bench and an automatically drawn Schematic of the Circuit. (S)
- Selecting a part in either view highlights it in the other. (S)
- Schematic export as SVG/PNG. (C)

### 6.7 Microcontroller Coding

- In-browser code editor (CodeMirror 6) with Arduino-style API subset. (S)
- Serial monitor panel for `Serial.print` output. (S)
- Example sketches: blink, button input, PWM fade, potentiometer read, servo sweep. (S)
- Clear errors for unsupported language features. (S)

### 6.8 Learning Layer

#### Lesson Library
A structured course of short lessons, organised by topic, each tied to a live circuit on the workbench.

- **Topics (initial set):** Basics; Resistors; LEDs and diodes; Capacitors; Switches and buttons; Transistors; Sensors; Op-amps and comparators; The 555 timer; Logic and digital. (S)
- **Lesson tabs:** every lesson has Overview, Components, Circuit and Maths tabs, moving from concept to parts to a live circuit to the equations. (S)
- **Live circuit per lesson:** switch it on, swap component values or parts, and watch current flow animate. (S)
- **Maths tab:** worked equations that update with the circuit's actual values, including Ohm's law, power, RC time constants and voltage dividers. (S)
- **Foundational theory lessons:** Kirchhoff's current and voltage laws, and the Wheatstone bridge, each with an interactive circuit. (S)
- **Components index:** browse every part with its lesson links, datasheet card and a "place on bench" button. (S)
- Lessons link to missions and quizzes on the same topic. (C)

#### Missions
- Step-by-step guided builds with ghost hints showing where parts go. (M)
- Progressive unlocks: LED -> resistors -> capacitors -> transistors -> 555 timer -> logic -> microcontroller. (M)
- Each step checked automatically on topology and, optionally, measurements taken during a Run, never on exact holes ([ADR-0017](../architectural-decision-record/0017-mission-validation-by-topology-and-measurement.md)). (M)
- Written for ages 11+ (reading age about 12), with optional deeper sections for adults and hobbyists.
- Example missions: blink an LED, voltage divider, night light (LDR + transistor), traffic light, simple alarm, motor control.

#### Quiz
- **Find the part:** name a part, user clicks it on the 3D model (rotate, zoom, flip). First-try, no-hint answers count towards score. (M)
- **Resistor colour bands:** read and enter the value. (S)
- **Spot the fault:** find the short circuit or wrong connection in a displayed circuit. (S)
- **Predict the output:** estimate a voltage/current before running. (S)

#### Challenges
- **Target challenges:** e.g. "make the LED 50% brightness" or "blink at 2 Hz", verified automatically. (M)
- **Debug this:** a broken circuit to repair. (M)
- **Daily challenge:** seeded puzzle generated client-side from the date, no server required. (C)
- **Assemble / disassemble mode:** board separates into a tray of parts; user places each part back on its footprint and "solders" it. (S)

#### Progress
- Badges and progress tracking stored locally, with a per-topic completion counter (e.g. 3/9 Resistor lessons). (S)
- Sandbox vs exam mode (hints on/off). (S)
- Templates: traffic light, night light, heat alarm, flasher, tone generator, PWM dimmer, etc. Each opens ready to switch on, with parts swappable and current flow shown. (S)
- Teacher/parent mode: printable mission sheet and shareable mission link. (C)

### 6.9 Saving, Sharing and Persistence

| ID | Requirement | Priority |
|---|---|---|
| SAVE-1 | Auto-save current circuit to local storage; restore on reload | M |
| SAVE-2 | Export / import circuit as JSON file | M |
| SAVE-3 | Share circuit via URL fragment (deflate-raw + base64url) ([ADR-0009](../architectural-decision-record/0009-share-and-save-format.md)) | M |
| SAVE-4 | Versioned circuit format with migration for future changes | M |
| SAVE-5 | Multiple named local saves | S |
| SAVE-6 | Installable PWA with offline support; updates apply only when the user accepts an "update available" prompt | S |

### 6.10 PCB View (Stretch)

- Convert a finished breadboard circuit into a simple PCB layout with auto-routing. (C)
- Preview board with traces, pads and silkscreen. (C)
- Export as image; Gerber-style export explicitly out of scope for v1. (C)

### 6.11 Settings and Localisation

- Settings page: theme, audio mute, reduced motion, quality level (effects/shadows), tolerances on/off, keyboard shortcuts reference, and reset progress. (S)
- Language selector in the main navigation; all UI text, lessons, missions and quiz content come from translation files rather than being hard-coded. (S)
- English at launch; the translation structure ([ADR-0018](../architectural-decision-record/0018-paraglide-and-content-format.md)) is in place from Phase 0 so other languages can be added without code changes. Further languages come from contributor PRs, each reviewed by a second fluent speaker. (S)
- Number, unit and decimal formatting follows the chosen language. (C)

## 7. Non-Functional Requirements

### Performance
- 60 fps target on a mid-range laptop with up to 50 components and 100 wires; graceful degradation (reduced effects) on weaker devices.
- Initial load under 3 seconds on broadband (excluding optional assets); code-split heavy modules (solver, editor, quiz).
- Solver must handle circuits up to ~200 nodes within a single frame budget at default time step, or degrade the time scale gracefully.

### Compatibility
- Latest two versions of Chrome, Edge, Firefox and Safari; iOS Safari and Android Chrome.
- WebGPU used where available, WebGL 2 as the minimum; clear fallback message if neither is supported ([ADR-0012](../architectural-decision-record/0012-webgpu-renderer-with-webgl2-fallback.md)).

### Accessibility
- Full keyboard wiring and navigation. (S)
- Colour-blind-safe wire palette and non-colour cues. (M)
- Screen-reader labels for parts, missions and instruments. (S)
- Reduced-motion setting disables sparks/camera easing. (M)
- Minimum touch target sizes and gesture alternatives on mobile. (M)

### Audio
- Buzzer tones, relay clicks, UI sounds; global mute toggle, off by default for autoplay compliance. (S)

### Privacy and Security
- No tracking, analytics or personal data collection in v1 ([ADR-0020](../architectural-decision-record/0020-no-analytics-in-v1.md)).
- Shared circuit links are inert data; imported JSON is validated and sanitised before use.

### Maintainability
- TypeScript throughout; solver and component models unit-tested independently of rendering.
- Component definitions are data-driven so new parts can be added without touching the core engine.

## 8. Technical Approach

| Area | Choice |
|---|---|
| Architecture | Static, client-only; no backend ([ADR-0001](../architectural-decision-record/0001-static-client-only.md)) |
| Rendering | three.js `WebGPURenderer` with WebGL 2 fallback, TSL materials, procedural geometry for boards, parts, traces, silkscreen ([ADR-0012](../architectural-decision-record/0012-webgpu-renderer-with-webgl2-fallback.md)) |
| Language / build | TypeScript, Vite, pnpm; single package with lint-enforced module boundaries (`model/`, `sim/`, `scene/`, `ui/`, `learning/`) |
| Toolchain versions | Latest Node LTS, pnpm, TypeScript, packages and Actions, pinned exactly and kept current by Renovate ([ADR-0011](../architectural-decision-record/0011-latest-versions-pinned-and-automated.md)) |
| UI framework | Svelte 5 for the 2D interface; the 3D scene is driven imperatively ([ADR-0006](../architectural-decision-record/0006-svelte-chrome-imperative-threejs.md)) |
| Solver | Custom MNA engine in a Web Worker ([ADR-0002](../architectural-decision-record/0002-custom-mna-solver.md)); typed `postMessage` protocol, full derived netlist sent on structural change |
| State | Layout-first, framework-free circuit model as the single source of truth; nets derived ([ADR-0004](../architectural-decision-record/0004-layout-first-circuit-model.md)); all edits via commands ([ADR-0007](../architectural-decision-record/0007-command-based-model-mutation.md)); undo history in memory only |
| Persistence | IndexedDB for saves and progress, localStorage for settings; versioned format with migrations; URL-fragment share links ([ADR-0009](../architectural-decision-record/0009-share-and-save-format.md)) |
| Localisation | Paraglide JS; learning content as per-language Markdown plus language-neutral JSON ([ADR-0018](../architectural-decision-record/0018-paraglide-and-content-format.md)) |
| Code editor | CodeMirror 6 (lazy-loaded) |
| Testing | Vitest for solver/model; Playwright for end-to-end flows; committed ngspice reference fixtures ([ADR-0019](../architectural-decision-record/0019-committed-spice-reference-fixtures.md)) |
| Repository | `github.com/adrianeyre/sparkbench`, MIT licence, permissive runtime dependencies only ([ADR-0010](../architectural-decision-record/0010-mit-licence-permissive-dependencies.md)) |
| Hosting / CI | GitHub Pages via GitHub Actions, deploying from `main`; no PR preview deployments in v1 |
| Domain | Custom domain `sparkbench.adrianeyre.co.uk`: a `CNAME` file in the deployed output, a DNS `CNAME` record for `sparkbench` pointing to `adrianeyre.github.io`, and HTTPS enforced in the repo's Pages settings |
| Base path | Site served from the domain root, so Vite `base` is `/` (not a repo sub-path) |
| Embedding | `/embed#c=…` read-only Bench for iframes (Phase 5); every UI region can be switched off by a layout flag from Phase 0 ([ADR-0021](../architectural-decision-record/0021-embed-view-designed-in-early.md)) |

**Key architectural principle:** the circuit model (parts, pins, nets) is independent of the 3D scene. The 3D view, schematic view and solver are all views/consumers of that one model.

## 9. Information Architecture and UX

Single-page site with these sections:

1. **Bench:** the single 3D space, used in Sandbox, Mission, Quiz and Assembly modes: preset camera buttons, labels toggle, parts drawer, boards, wiring, instruments, Run controls, mission panel, find-the-part and assemble controls.
2. **Lesson:** topic-based lesson library with Overview, Components, Circuit and Maths tabs, plus per-component/board explanations and datasheets.
3. **Quiz and assembly:** exercises described in 6.8.
4. **Compare / library:** searchable table of components with key specs; click a row to place it on the bench.

Onboarding: a short first-run tour (build and run an LED circuit), skippable and re-openable.

## 10. Success Metrics

Since there is no backend and no analytics ([ADR-0020](../architectural-decision-record/0020-no-analytics-in-v1.md)), metrics are measured through user testing and qualitative feedback.

- Time to first successful circuit run under 2 minutes for a new user.
- Mission completion rate for the first five missions above 70%.
- Solver accuracy: all reference circuits within 1% of SPICE.
- Zero critical accessibility failures in automated and manual audits.
- Lighthouse performance score above 85 on desktop.

## 11. Phased Roadmap

### Phase 0: Foundations
- Repository, build, CI, GitHub Pages deployment with custom domain `sparkbench.adrianeyre.co.uk` (DNS, CNAME file, HTTPS)
- Circuit data model and serialisation format
- Procedural board and part generation framework
- Camera (mouse, touch and keyboard controls), bench scene, theming scaffold
- Localisation framework (translation files, English first)
- Lighthouse CI and bundle-size budget; automated accessibility (axe) checks in the end-to-end suite
- `CONTRIBUTING.md` with the shared Definition of Done

### Phase 1: Core Sandbox (MVP)
- Breadboard, battery, DC supply, ground, resistor, potentiometer, LED, toggle switch, push button, capacitor
- Placement, snapping, wiring, undo/redo, connection check
- DC + transient MNA solver in Web Worker
- Fault visualisation for LED/short circuit
- Multimeter and explain mode
- Auto-save, JSON export/import, URL share

### Phase 2: Learning
- Mission engine with ghost hints and validation
- Missions 1–5 (see §15) with progressive unlocks
- Find-the-part quiz, resistor colour quiz
- Target and debug challenges
- Progress and badges (including per-topic counters), onboarding tour
- Sandbox vs exam mode (hints on/off)
- Lesson library framework with Overview/Components/Circuit/Maths tabs and the first topics (Basics, Resistors, LEDs and diodes)

### Phase 3: Depth
- Oscilloscope, function generator, live graphs
- Transistors, diodes, 555, op-amp, logic gates, 7-segment
- Sensors, motors, servo, relay, buzzer and audio
- Component tolerances, datasheet cards
- Remaining lesson topics (Capacitors through Logic and digital), Kirchhoff and Wheatstone bridge lessons, Maths tab with live values
- Extra components: zener diode, bridge rectifier, RGB LED, comparator, reed and Hall-effect sensors, 74HC393 counter
- Templates: heat alarm, flasher, tone generator, PWM dimmer
- Schematic view with the Schematic / Bench toggle (WB-15), Assembly mode
- Missions 6–9
- Spot-the-fault and predict-the-output quizzes; "Why isn't it working?" diagnostics
- Searchable parts drawer with favourites; hide wires / ghost board (WB-10)
- Templates: traffic light and night light

### Phase 4: Microcontroller and Polish
- Arduino-style board, code editor, serial monitor, sample sketches, Mission 10
- Perfboard
- Full keyboard wiring, manual accessibility audit, mobile/touch pass, PWA/offline
- Themes, screenshot/GIF export, full-screen mode, quality levels
- Settings page, multiple named saves (SAVE-5), auto-wire assist (WB-9)
- Process for additional languages

### Phase 5: Stretch
- PCB view
- Daily challenge, teacher/parent mode
- Exam mode refinements
- Embed view ([ADR-0021](../architectural-decision-record/0021-embed-view-designed-in-early.md))
- Schematic export; number formatting by language

## 12. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Solver non-convergence on non-linear circuits | Broken or flickering results | Damped Newton-Raphson, source stepping, clear "could not solve" messaging |
| Performance with many parts on low-end devices | Poor experience | Level-of-detail, instancing, quality settings, worker-based solver |
| Scope creep (huge feature list) | Never ships | Strict phase gates; MVP is Phase 1 only |
| Wiring UX on touch devices | Frustration | Larger snap radius, tap-tap wiring, zoom-to-pin assist |
| Microcontroller emulation complexity | Delays | Interpret a constrained subset of Arduino-style C, not a real AVR emulator ([ADR-0008](../architectural-decision-record/0008-microcontroller-c-subset-interpreter.md)) |
| URL share length limits | Large circuits can't be shared by link | Compression plus fallback to JSON file export |
| Educational inaccuracies | Loss of trust | Review missions and explanations; reference test suite |

## 13. Resolved Questions

| # | Question | Decision |
|---|---|---|
| 1 | Branding | Deferred to a separate design session; Phase 0 ships a placeholder token-based theme |
| 2 | UI framework | Svelte 5 for the 2D interface, imperative three.js ([ADR-0006](../architectural-decision-record/0006-svelte-chrome-imperative-threejs.md)) |
| 3 | Real AVR code vs simplified runtime | Our own interpreter for a C subset; no AVR emulation in v1 ([ADR-0008](../architectural-decision-record/0008-microcontroller-c-subset-interpreter.md)) |
| 4 | Target age and reading level | Ages 11+, reading age about 12, with optional deeper sections |
| 5 | Licensing | MIT; permissive runtime dependencies only ([ADR-0010](../architectural-decision-record/0010-mit-licence-permissive-dependencies.md)) |
| 6 | Opt-in analytics | None in v1 ([ADR-0020](../architectural-decision-record/0020-no-analytics-in-v1.md)) |
| 7 | Embeddable circuits | Yes, `/embed` in Phase 5, designed in from Phase 0 ([ADR-0021](../architectural-decision-record/0021-embed-view-designed-in-early.md)) |
| 8 | Languages at launch | English only; others via contributor PRs reviewed by a second fluent speaker |
| 9 | Lessons in v1 | 3 topics in Phase 2, all 10 plus Kirchhoff and Wheatstone by end of Phase 3, about 3–5 lessons per topic |

## 14. Out of Scope for v1

- Accounts, cloud saves, leaderboards
- Real-time multiplayer
- Full SPICE netlist import/export
- RF/EMI simulation
- Manufacturing-ready PCB files
- Native mobile apps

## 15. Appendix: Example Mission List

1. Light an LED (battery, resistor, LED)
2. Add a switch
3. Why resistors matter (burn-out demo, then fix)
4. Voltage divider and potentiometer dimmer
5. Capacitor charge and discharge
6. Night light (LDR + transistor)
7. 555 blinker
8. Traffic light (logic/counter)
9. Motor with transistor and flyback diode
10. Microcontroller blink and button
