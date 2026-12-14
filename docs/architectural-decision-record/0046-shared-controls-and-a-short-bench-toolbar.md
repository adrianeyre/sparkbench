# One shared controls layer; a short, clustered Bench toolbar

Until now every component styled its own buttons. More than forty Svelte components each declared padding, border, radius, background and hover rules for `button`, with small differences between them, so the same kind of control looked different from panel to panel. `src/ui/theme/controls.css` now holds the base look of buttons (plain, pressed with `aria-pressed`, `.primary`, `.danger`, disabled), fields, dialogs, and the page shell shared by Missions, Lessons, Quiz, Library and Settings (`.page`, `.page-header`, `.card`, `.eyebrow`). It is loaded straight after `tokens.css` and uses only its tokens (ADR-0039).

Every selector in `controls.css` is wrapped whole in `:where()`, so it has zero specificity. A component's scoped style always wins, and a component writes CSS only where it means to look different. A pseudo-class outside `:where()` (such as `:hover` or `:not(:disabled)`) would add specificity and quietly beat component styles, so none is allowed there. `tokens.css` sets `font` and `color` on buttons with `:where(button)` for the same reason. A pressed toggle is tinted, edged and underlined with a bar, so its state never relies on colour alone.

The Bench toolbar used to wrap into six rows above the 3D view on a laptop screen. It is now two bars plus a dock:

- **The Run bar:** Run, Step, Reset, time scale, capture and full screen, with the Bench, Schematic and PCB views on the right.
- **The tools bar:** build (Add wire, Rotate …), file (Undo, Saves, Share …) and measure (Explain, the Instruments, diagnostics). These are quiet buttons split by hairlines into clusters.
- **The status bar:** the Run's state and simulated time (`RunReadout`), next to the Bench's own status. A Lesson's Bench still shows them inside its Run toolbar.
- **The camera dock:** on screens 768 px and wider, the camera presets, camera moves, keyboard help, Hide wires and Ghost board float over the bottom-right corner of the Bench, like a map's controls, and their pop-ups open upwards. On phones they stay in the single toolbar row that scrolls sideways (#107). The dock is rendered in one place at a time, so every control keeps one accessible name and one test id.

The 3D view must not change size in the middle of a gesture, or the board moves under the pointer between pressing and releasing. So:

- On screens 768 px and wider the status bar always has room for two lines. The Bench's message wraps inside it, a warning ("That spot isn't free") comes before the message so it is never the part cut off, and the live region still announces every word.
- The camera dock comes before the canvas in the page, so Tab goes from the camera controls to the canvas, as it did when they were in the toolbar.
- When the Bench is shorter than 22rem (a Run check or a Mission open above it, a small laptop), a floating dock would cover a large part of the board. A container query on the Bench area turns the dock into an ordinary row under the 3D view, and its pop-ups still open upwards over the Bench.

No control was removed or hidden behind a menu, and every label, accessible name and test id is unchanged.
