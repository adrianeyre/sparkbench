# One shared tooltip for icon-only buttons

Many toolbar and list buttons show only an icon (ADR-0046). They named themselves with `aria-label` and showed the name with the `title` attribute. A `title` tooltip appears only after a long hover, never on keyboard focus or touch, often not on a disabled button, and not above an open dialog, so many people never saw what the icons meant.

Each icon-only button now carries its tooltip text in `data-tooltip` (and keeps its `aria-label`). One `Tooltip` component, mounted once in the app, listens on the document and shows that text:

- after a short hover (350 ms) with a mouse or pen, disabled buttons included;
- at once when the button gets keyboard focus (`:focus-visible`);
- after a long press with a finger, staying for a moment after it lifts.

It hides on Escape (WCAG 1.4.13), on scrolling, on pressing, and when the pointer or focus leaves. It sits in the top layer as a manual popover, so it shows above an open dialog. It is placed below the button, or above it when there is no room, and kept inside the viewport. When the tooltip says more than the `aria-label` (a drawer star says "Add LED to favourites"), it is linked with `aria-describedby` while shown; otherwise screen readers already hear the same words.

A unit test checks every `.svelte` file: a button whose visible content is only an icon or a symbol must have both `aria-label` and `data-tooltip`. `data-tooltip` is checked for hard-coded text like any other user-facing attribute.
