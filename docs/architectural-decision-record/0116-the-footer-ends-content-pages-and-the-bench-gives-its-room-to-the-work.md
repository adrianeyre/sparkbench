---
status: accepted
---

# The footer ends content pages, and the Bench gives its room to the work

Amends [ADR-0039](0039-brand-seo-footer-and-wcag-22-aa.md). ADR-0039 pinned the site footer to the bottom of the screen on every page. On a laptop that costs about 36 px on every page. On a phone the footer wraps to two lines and costs about 95 px, which is more than a tenth of an 844 px screen. The footer is pinned there all the time, though people want its links rarely. On the phone's Bench it also shortened the Parts and Properties sheets, which stop above it (WCAG 2.4.11).

**Content pages end with the footer.** On Missions, Lessons, Quiz, Library and Settings, the footer is the last thing on the page and scrolls with it. The page is at least the height of the screen, so a short page still has the footer at its foot. The footer's links, dialogs and target sizes are unchanged.

The footer stays outside `<main>`. A `<footer>` inside `<main>` is not a `contentinfo` landmark, so screen readers would lose it. Instead, the Shell scrolls the page body and the footer together in one container (`.scroller` in `Shell.svelte`). On the Bench that container doesn't scroll, so the Bench still fills the screen.

**The Bench keeps a pinned footer only on wide screens.** From 768 px wide (where the drawer and panel stop being sheets) the footer stays pinned under the Bench, as before. Below that, the Bench has no footer. The Help menu holds its links instead, under "About Sparkbench": the design credit, the version (which opens the changelog) and the four policies, each in the same modal dialog. With no footer, the phone sheets reach the bottom of the screen.

**The Help menu also opens the keyboard controls.** It now has a "Keyboard controls" item next to "Take the tour". This opens the same list the camera toolbar's pop-up shows (`src/ui/bench/keyboard-keys.ts`), in a modal dialog. A pop-up that closes on blur is hard to read at length.

**On a phone, Parts and Properties float over the Bench.** They are a pill at the foot of the Bench, within reach of a thumb, and no longer a row of their own between the toolbars. They come before the Bench in the page, so the tab order is unchanged.

**An empty Bench says what to do first.** When the Circuit has no Components, the tour is not showing, and no Mission or Assembly is under way, a start card sits at the top of the Bench. It says how to place a Component: drag it on a wide screen, tap it on a phone. It also offers "Try a Mission" and "Open a Template". It disappears when the first Component is placed, or as soon as the Bench is in use (placing, wiring, probing, the keyboard cursor). Only its buttons take clicks, so it never blocks the Bench below, and it comes after the Bench in the Tab order. On a short Bench it shows only the hint, so its buttons stay clear of the middle. "Hide this tip" hides it until the page is next opened. Nothing is stored, so the cookie policy is unchanged.

## Considered options

- **Keep the pinned footer everywhere.** Rejected: it spends space on every screen for links that are rarely used, most of all on phones.
- **Hide the section illustrations on phones to save space.** Rejected: ADR-0047 gives each one a compact design for phone widths, and that design was checked at 390 px.
- **A collapsible footer on the phone's Bench.** Rejected: it still takes a row, and adds a control people have to learn. The Help menu is where people already look for "about" and policy links.
