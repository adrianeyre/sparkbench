# Hovering the Bench names what is under the mouse

On the 3D Bench, a Component, Wire or Board could only be identified by selecting it and reading the Properties panel. With 93 kinds of Component, many look alike from above.

Moving the mouse over the Bench now shows a small tooltip next to the pointer with the name of the thing under it:

- **Components:** their label, or their kind ("Resistor"). This is the same name the Components list uses.
- **Wires:** their number and ends ("Wire 3: a12 to LED"), as in the Components list.
- **Boards:** their kind ("Breadboard").

The scene controller reports what is under the mouse through a new `onHover` option, using the same picking as clicks, plus a raycast against Boards. Hovering stops while placing, wiring, duplicating, placing a probe or dragging, so the tooltip never covers what you are aiming at. The names come from `src/ui/bench/hover-label.ts`, shared with the Components list.

The tooltip is for the mouse only. It is `aria-hidden` because keyboard and screen-reader users already hear the focused item from the focus announcer. It ignores the pointer and follows the mouse, so it never blocks a click, and Escape hides it (WCAG 1.4.13). It matches the look of the app's other tooltips (ADR-0049).
