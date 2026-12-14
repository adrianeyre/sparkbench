# Accessibility audit

The audit for #106: screen-reader flows, colour vision, touch target size and reduced motion, checked against WCAG 2.2 Level AA and PRD §7. Findings are filed as issues with a `severity:` label (`critical`, `serious`, `moderate` or `minor`).

- **Date:** 2026-12-12
- **Build:** branch `feat/missions-6-9-templates-a11y-audit`, on `main` at `22d1b0f`, with Missions 6–9 (#87) and Templates (#97)
- **Audited by:** Claude Code (an AI agent), with automated tools only. The screen-reader passes with real screen readers still need a person (#147).

## Summary

| Area                                | Result                                                                                                     |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Critical findings                   | **None**                                                                                                   |
| Screen-reader flows (tree and axe)  | 2 moderate findings, both fixed in this PR (#143, #144). Real VoiceOver and NVDA passes still to do (#147) |
| Wire palette under colour blindness | **Pass**: minimum ΔE00 ≥ 21 under each simulation, and every Wire colour also has its own pattern          |
| Fault indicators                    | **Pass**: never colour alone (text, icon, solid or dashed border, marker)                                  |
| Touch targets on mobile             | 1 serious and 1 minor finding, both fixed in this PR (#142, #145). Now every target is at least 24 × 24 px |
| Reduced motion                      | **Pass**: no sparks, no smoke, no camera easing                                                            |
| Other colour cues                   | 1 minor finding, since fixed (#146): Board focus now has corner brackets and a pointer                     |

## Tools

- **Playwright 1.65.2**: Chromium and WebKit desktop, and Pixel 7 emulation (`mobile-chrome`). Also a 360 × 740 CSS px viewport with touch. Firefox runs in CI; locally it runs in the Playwright Docker image.
- **axe-core 4.14.1** (`@axe-core/playwright`): every WCAG 2.0, 2.1 and 2.2 A and AA rule. It runs on every section, every footer dialog and the Templates picker, in all three themes (`tests/e2e/accessibility.spec.ts`).
- **Playwright accessibility-tree snapshots** (`locator.ariaSnapshot()`), the active element and every live region, taken at each step of the five flows below. This shows what a screen reader is given: roles, names, states, focus and announcements.
- **Colour-vision simulation**: Machado, Oliveira and Fernandes (2009) at severity 1.0 for protanopia, deuteranopia and tritanopia. Colours are compared with CIEDE2000 (`src/model/testing/colour.ts`). ΔE00 ≥ 20 is the bar for "clearly different".
- **Target size**: a script measures every visible interactive element. A checkbox or radio counts the label it sits in, because pressing the label works too. The script then applies WCAG 2.5.8's spacing exception and its exception for links inside a sentence. It is now a regression test: "touch targets on a phone (#106)" in `tests/e2e/accessibility.spec.ts`.
- **Reduced motion**: Playwright's `reducedMotion: 'reduce'` and the Settings toggle, with the scene's test hooks (`particleSystemCount`, camera frames).

## 1. Screen-reader flows

Each flow was walked with the accessibility tree, live regions and focus recorded at each step (desktop Chromium, 1280 × 860).

| Flow                       | What a screen reader gets                                                                                                                                                                                                                                                                                                                                                                                                   | Result                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| First-run tour             | A `dialog` named by each stop's heading ("Welcome to Sparkbench", "Add a battery", …), with "Step n of 7", takes focus at each stop. Next, Show me, Skip tour and Finish are named buttons. The Run state ("● Running") is a polite status.                                                                                                                                                                                  | Pass                                                         |
| Build and run an LED       | Parts are named buttons with descriptions. Placing is possible with the keyboard alone (`keyboard-build.spec.ts`). The Bench's focus and status are polite live regions. The Components list names each part with Select and Remove buttons. Faults is a labelled region ("No faults." while it runs). **Finding:** whether the LED is lit was not in words; only an RGB LED said which channels were lit (#144).           | Fixed: the Properties panel now says "Lit" or "Not lit"      |
| A Mission (Light an LED)   | The Step text is a polite live region ("Step 1 of 2 …"). Hint, Back a step and Leave Mission are named buttons. Completion is a status. **Finding:** pressing Start removed the Start button, so focus fell to `<body>` and the next Tab started from the top of the page (#143).                                                                                                                                            | Fixed: focus moves to the Mission title, as Lessons and Quizzes do |
| A Quiz (Find the part)     | Focus moves to the "Find the part" heading. The score is text. The 3D board is an `application` with instructions, and its parts are also a group of buttons ("Part 1" to "Part 9"), so the Quiz works without the canvas. Feedback is a status.                                                                                                                                                                             | Pass                                                         |
| A Lesson (Ohm's law)       | Focus moves to the "Ohm's law" heading. The tabs are a `tablist` with arrow-key support and `aria-controls`. The maths is MathML. Go deeper sections are `<details>` disclosures.                                                                                                                                                                                                                                            | Pass                                                         |

axe-core reports no violations on any section or dialog in any theme.

**Still to do by a person (#147):** VoiceOver on macOS and iOS, and NVDA on Windows, through the same five flows. An agent can't listen to speech output, and the project never plays audio in automated runs. Real screen readers differ from the accessibility tree in what they announce from live regions, and in how they handle the canvas `application` role.

## 2. Colour vision

### Wire palette

Minimum pairwise CIEDE2000 difference between the eight Wire colours (`WIRE_PALETTE`, `src/model/wires.ts`):

| Vision        | Minimum ΔE00 | Closest pair   |
| ------------- | ------------ | -------------- |
| Normal        | 24.3         | black / purple |
| Protanopia    | 21.8         | black / purple |
| Deuteranopia  | 21.1         | red / grey     |
| Tritanopia    | 23.0         | black / purple |

Every pair stays above 20 under all three simulations, and `src/model/wires.test.ts` keeps it that way. Colour is not the only cue either. Each Wire colour has its own pattern along the Wire (solid, dash, dot, long dash, double, spiral, dash-dot, band), and the Properties panel names the colour in words.

### Fault indicators

The status colours alone are not distinguishable under every simulation. In the Workshop bench theme, `--color-danger` and `--color-warning` are only ΔE00 1.0 apart under deuteranopia. None of the Fault indicators relies on them alone:

- **Faults panel:** each Fault starts with its severity in words ("Damaged:", "Warning:") and its title.
- **Labels on the Bench:** an icon and words: ✕ "Damaged", ⚠ "Getting hot", ⚡ "Short circuit". A serious Fault has a solid border and a warning a dashed one.
- **3D outline round a faulty Component:** dashed, with a marker cone above it. The selection outline is solid.
- **Explain card:** the rating bar's colour is backed by the rating in words.

The other status colours (success, danger and warning in the Mission, Quiz, Assembly and code panels) always sit next to words ("Complete", "Problems", the time left), so they pass as well.

### Other Bench overlays

The selection outline (blue `#2f81f7`) and the keyboard focus outline (magenta `#d63cf0`) are ΔE00 6.1 apart under protanopia and 6.0 under deuteranopia, so focus can't rely on colour. Focus on a Hole or Pin has a ring and a pointer, which is a shape cue. Focus on a whole Board was a solid frame like the selection (#146, minor: the focused Board is also announced in the Bench's live region). Fixed: focus on a Board is now drawn as corner brackets with the focus pointer above the Board's middle, while the selection stays a whole solid frame. "Board focus has a shape cue" in `tests/e2e/keyboard-build.spec.ts` and `src/scene/overlays.test.ts` check it.

## 3. Touch targets on mobile

The minimum is WCAG 2.2 SC 2.5.8 (Level AA): 24 × 24 CSS px, or spaced so that a 24 px circle centred on the target doesn't overlap another target or its circle. The app's own target size, `--size-target`, is larger: 32 px with a mouse and 44 px on touch screens (#107). Measured at 360 × 740 with touch, and on Pixel 7 emulation, in Chromium and WebKit:

| Screen                                                       | Before                                                                                                 | After |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----- |
| Bench, Missions, Lessons, Quiz, Library                      | Pass                                                                                                   | Pass  |
| Settings                                                     | Pass: the 17 px checkboxes and radios sit inside 44 px labels                                          | Pass  |
| Header language selector (WebKit)                            | **80 × 20 px**: WebKit ignores `min-height` on a native drop-down (#142, serious)                      | Pass  |
| Time scale drop-down (WebKit)                                | 119 × 18 px, but spaced enough to pass                                                                 | Pass  |
| An open Lesson                                               | Go deeper toggles 20 px tall (spaced), tabs 39 px tall: below the app's 44 px touch size (#145, minor) | Pass  |
| An open Mission                                              | Go deeper toggles 20 px tall (#145)                                                                    | Pass  |
| An open Quiz, the Templates picker, the first-run tour       | Pass                                                                                                   | Pass  |

The fixes: single-line drop-downs get a `height` as well as a `min-height` (WebKit honours that), and the Lesson tabs and Go deeper toggles get `min-height: var(--size-target)`. "touch targets on a phone (#106)" in `tests/e2e/accessibility.spec.ts` checks every section, an open Mission, Lesson and Quiz, and the Templates picker, in every Playwright project.

A layout problem was found along the way. On a 1280 px wide window with the Code panel and a Mission open, the toolbars and the Mission panel could squeeze the 3D Bench down to nothing. The Bench now keeps a minimum height (12rem, or 35% of the window height), and the Mission panel scrolls instead.

## 4. Reduced motion

| Check                                    | How                                                                                                                                          | Result |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| No sparks or smoke                       | A short circuit with reduced motion on creates no particle systems (sparks and smoke are both particle effects), but does show "Short circuit" | Pass   |
| No camera easing                         | View presets jump in one frame instead of gliding                                                                                            | Pass   |
| The operating system's setting is the default | `prefers-reduced-motion: reduce` turns the Settings toggle on; the user can still override it                                            | Pass   |
| Other motion                             | A refused rotation is a static highlight, Assembly parts move to the tray at once, and motors turn slowly but still show their direction     | Pass   |
| CSS animations and transitions           | Cut to near zero under `data-motion="reduced"`                                                                                               | Pass   |

The tests behind these are `preferences.spec.ts` ("when on, there are no sparks and the camera jumps instead of easing"), `camera.spec.ts`, `fault-visuals.spec.ts`, `editing.spec.ts`, `assembly.spec.ts`, `actuators.spec.ts` and `settings-page.spec.ts`. All of them passed in this audit.

## Findings

| Issue | Severity | Finding                                                                                   | Status          |
| ----- | -------- | ----------------------------------------------------------------------------------------- | --------------- |
| #142  | serious  | Native drop-downs are 18–20 px tall in Safari, under the 24 px target minimum             | Fixed in this PR |
| #143  | moderate | Starting a Mission leaves keyboard focus on the page body                                 | Fixed in this PR |
| #144  | moderate | A single LED's lit or unlit state is only shown visually                                  | Fixed in this PR |
| #145  | minor    | Lesson tabs and Go deeper toggles are smaller than the touch target size                  | Fixed in this PR |
| #146  | minor    | Keyboard focus on a Board looks like a selection outline with red-green colour blindness | Fixed           |
| #147  | —        | Screen-reader walkthrough with VoiceOver (macOS, iOS) and NVDA                            | Open, needs a person |

There are no critical findings.
