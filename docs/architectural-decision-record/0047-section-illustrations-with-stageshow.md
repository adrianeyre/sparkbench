# Section illustrations built with a Svelte port of Stageshow

The Missions, Lessons, Quiz and Library pages opened with a heading, a line of text and a list. Nothing on them showed what happens inside, so a first-time visitor had to start a Mission to find out what one was. Each of those pages now opens with a hero: the heading and intro beside an illustration of the section doing its job.

- **Missions:** the last step of _Light an LED_. The cursor presses Run, the LED glows, its 15 mA reading appears beside it, and the Mission panel opens its "Mission complete!" note.
- **Lessons:** the Maths tab of _Ohm's law_. The cursor picks a different resistor in its Properties panel and the current rolls from 15.3 mA to 21.8 mA, then back on the next loop.
- **Quiz:** a resistor colour bands question. The cursor types "4k7", presses Check and it is marked right, with each band read out beside it. Next brings a fresh resistor.
- **Library:** a still of the LED's datasheet, with its pinout named in words, two ratings and Place on Bench.

Every number shown comes from the product: the Mission's 470 Ω, the Lesson's 7.2 V across the resistor, the real colour-band encoder and swatches, and the LED's defined maximum current.

## How they are built

The illustrations follow the [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow) skill (Benji Taylor, MIT) for faux product UI: one hero object and at most one satellite, real words only on what the story is about and placeholder bars elsewhere, a crop that bleeds the window off the stage, three to five beats with a payoff that holds, and a poster frame that tells the story on its own.

Stageshow's kit is React. Adding React and react-dom to a Svelte app for four pictures would bring a second component model into `src/ui` and a second runtime into the download (ADR-0006). Instead, `src/ui/stageshow/` ports the parts these illustrations use to Svelte: the `Stage` (a fixed design size scaled to its slot, with a `compact` second design for phone widths), its script API (`Act`: `set`, `snap`, `wait`, `move`, `click`, `rect`, `stagger`, `mark`), the arrow cursor, placeholder `Bar`s and rolling digits (`Roll`). Its licence is kept beside it in `LICENSE.md`. The class names and `data-target` attributes are Stageshow's own, so its film and rehearsal tools (`film.mjs --gate`) measure these stages unchanged. Every illustration passed that gate at desktop width and at 390 px before merging.

The scenes are in `src/ui/illustrations/`. They use Sparkbench's tokens, so they follow Workshop bench, Dark lab and Blueprint; the only new colours are the physical ones of what they draw (`--color-illo-*`: the breadboard, wires, LED and resistor body), which are the same in every theme, like the Bench's. The shared `.page-header.has-illustration` layout in `controls.css` puts copy and illustration side by side from 60rem and stacks them below.

## Accessibility and motion

- Each stage is one `role="img"` with a translated text alternative that tells its story. Nothing inside it can take focus, and a faux title is a `div`, never a heading.
- A stage plays only while at least a quarter of it is on screen and the page is visible. It stops and restarts from its first frame when its layout changes.
- With reduced motion (the Settings choice or the device's) it shows its poster frame instead, with no cursor and no transitions. The accessibility spec scans with motion reduced, so axe measures colours at rest rather than a label mid-fade.

## Consequences

- The illustrations are imported by the lazily loaded section components, so they add nothing to the initial download.
- A new illustration copies the closest existing one, keeps to the same rules, and is filmed with Stageshow's rehearsal gate at both widths before review. Every visible string comes from `messages/`, in English and German.
- If more of Stageshow's kit is needed (popovers, toasts, devices), port the part rather than adding React.
