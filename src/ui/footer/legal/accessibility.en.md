# Accessibility Statement

_Last reviewed: December 2026_

## Conformance status

Sparkbench is built to meet the **Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA**.

## What we have done

- **Keyboard access**: every control, menu and dialog works with a keyboard alone, with a clear focus outline that is never hidden behind other content. A "Skip to the Bench" link starts each page.
- **The 3D Bench**: you can place, select, move and wire components from the keyboard, and the circuit's parts are listed beside the Bench, so nothing depends on a mouse or on dragging. A schematic view shows the same circuit in 2D.
- **Screen readers**: every page has its own title, one main heading and labelled landmarks; every control has a name, and changes such as simulation results, errors and saved work are announced as they happen.
- **Colour and contrast**: text has at least 4.5:1 contrast with its background, and controls, icons and focus outlines at least 3:1, in light and dark themes alike. Nothing is shown by colour alone.
- **Themes**: Sparkbench follows your device's light or dark setting, and respects Windows Contrast Themes.
- **Motion**: animations are short, and switched off when your device asks for reduced motion.
- **Zoom and reflow**: pages reflow on narrow screens and when zoomed to 400%, and text spacing can be changed without losing content.
- **Target sizes**: every control is at least 24 by 24 pixels, and at least 44 by 44 on touch screens.
- **Languages**: the page's language is set for screen readers, and follows your choice of English, Welsh, Danish, German, Spanish, French, Indonesian, Italian, Norwegian (Bokmål), Dutch, Polish, Portuguese (Brazil), Swedish or Turkish.
- **Checked automatically**: every section and dialog is checked with the axe-core accessibility engine, against WCAG 2.2 A and AA, in light and dark, by the end-to-end tests, and keyboard use is checked in a real browser.

## Known limitations

- The 3D Bench needs a browser with WebGPU or WebGL 2. Without it, the Bench says so, and the lessons, quizzes and library still work.
- The 3D scene itself is a picture to screen readers: what is in it is read from the component list, the properties panel and the schematic instead.

## Feedback

If something is hard to use, please [open an issue on GitHub](https://github.com/adrianeyre/sparkbench/issues) saying what you were trying to do, and with which browser and assistive technology. We aim to reply within 5 working days.
