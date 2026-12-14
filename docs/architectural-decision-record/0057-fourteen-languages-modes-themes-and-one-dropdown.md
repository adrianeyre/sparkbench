# Fourteen languages, a Mode and six Themes, and one drop-down

This ADR covers three changes to how Sparkbench looks and reads. It builds on ADR-0043 (Settings page and themes) and ADR-0051 (every language complete).

## Eleven more languages

The interface is now in 14 languages. The 11 new ones all use the Latin script, read left to right, and need no font or layout changes:

- Bahasa Indonesia (`id`)
- Cymraeg (`cy`)
- Dansk (`da`)
- Español (`es`)
- Italiano (`it`)
- Nederlands (`nl`)
- Norsk bokmål (`nb`)
- Polski (`pl`)
- Português do Brasil (`pt-BR`)
- Svenska (`sv`)
- Türkçe (`tr`)

They join English, German and French. The rules of ADR-0051 apply to each one:

- Every message is translated, and `tests/unit/i18n.test.ts` checks that every key and `{placeholder}` is present.
- The four footer policies exist in every language.
- Every language is listed in `SITE.languages` and `SITE.alternateLocales`.

Each language addresses the reader informally, as German (du) and French (tu) already do: tú, você, tu, je, ty, sen, kamu, du and ti. Each also uses one term for each Bench concept throughout. Where a language changes a word around a value (Turkish suffixes, Welsh mutations, Polish plurals), the message is phrased so that it reads correctly whatever the value is, for example "Bileşen: {name}".

The language drop-down lists each language by its own name, in alphabetical order. Browsers call `id` "Indonesia", so `localeName` overrides that with "Bahasa Indonesia", the name its speakers use.

Learning content stays English-only (ADR-0051).

These translations were drafted by machine and checked for completeness, but no native speaker has reviewed them yet. Corrections are welcome as ordinary pull requests.

## Mode and Theme are separate choices

ADR-0043 had one Theme setting with four options: Match my device, Workshop bench, Dark lab and Blueprint. It mixed two questions, light or dark and which colours, so a dark Workshop or a light Blueprint was impossible. The Settings page now asks the two questions separately:

- **Mode** offers System, Light and Dark, on one row, each with an icon. System is the default and follows the device's `prefers-color-scheme`.
- **Theme** offers six palettes, each a button showing a colour swatch and the Theme's name: Workshop bench, Blueprint, Circuit board, Copper, Ultraviolet and Graphite.

Each Theme has a light and a dark palette. `<html>` carries both attributes: `data-theme` (the Theme) and `data-mode` (`light` or `dark`, with System already resolved). In `tokens.css`:

- `:root` holds Workshop's light palette.
- `:root[data-mode='dark']` holds Workshop's dark palette, which is the old Dark lab.
- Each other Theme overrides those under `[data-theme='…']:not([data-mode='dark'])` and `[data-theme='…'][data-mode='dark']`.
- A page without `data-mode` (before the app's script runs) follows the operating system.

All 12 palettes meet WCAG 2.2 AA: text at least 4.5:1 on every surface, and focus outlines and field edges at least 3:1. `tests/unit/contrast.test.ts` checks every pair, and `tests/e2e/themes.spec.ts` runs axe's colour-contrast rule in every Theme and Mode.

The swatches show each Theme's background, surface and accent in the current Mode, through `--color-swatch-*` tokens, so `tokens.css` stays the only file with colour literals.

The 3D Bench keeps its three looks:

- Blueprint has its drawing sheet in either Mode.
- Every other Theme has the wooden bench in Light Mode and the black anti-static mat in Dark Mode.

The Mode is stored as `sparkbench.mode`. A browser with an old combined value in `sparkbench.theme` keeps its look:

| Old value | Theme | Mode |
| --- | --- | --- |
| `auto` | Workshop | System |
| `workshop` | Workshop | Light |
| `darkLab` | Workshop | Dark |
| `blueprint` | Blueprint | Dark |

`sparkbench.mode` is listed in the cookie policy in every language.

## One drop-down everywhere

The browser's own `<select>` looked different on every platform and ignored the themes: its open list was white on a dark Theme in some browsers. All 14 drop-downs now use `src/ui/Dropdown.svelte`:

- Settings and Stimuli for a Component
- the language selector
- the Time scale
- the code examples
- the Oscilloscope controls
- Graphs
- the exam timer
- the Lesson part swaps
- the colour-band decoder

It follows the WAI-ARIA select-only combobox pattern. A button with `role="combobox"` shows the chosen option and keeps focus, with `aria-activedescendant` pointing into a `role="listbox"`.

The keyboard works as it does for a native select:

- Enter, Space or an arrow key opens the list.
- Arrow keys, Home, End, Page Up and Page Down move through it.
- Typing jumps to an option by its first letters.
- Enter, Space or Tab chooses.
- Escape closes the list without choosing.

The list opens in the top layer (the Popover API), so a scrolling panel never clips it. It flips above the button when there is no room below.

The drop-down is named like any field: by a wrapping `<label>`, a `<label for>` or `aria-label`. A wrapping label would turn a click in the list into a click on the button, so the list cancels its own clicks. The chosen value is also exposed as `data-value`, and `tests/e2e/helpers.ts` has `choose(field, value)` to pick an option as a user would.

## Reduced motion turns transitions off

Reduced motion used to shorten every transition to 0.01 ms. Because `transition-property` defaults to `all`, that gave every element a transition on every property, including colour. In WebKit, switching Mode then left much of the page in the old colours until a later frame. Reduced motion now sets `transition: none`. Nothing in the app listens for `transitionend`.
