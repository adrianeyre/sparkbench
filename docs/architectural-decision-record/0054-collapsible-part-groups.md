# The Parts drawer groups collapse, and remember how you left them

With 93 Components the Parts drawer became a very long scroll. Each group (Favourites, Power, Wires, Passives, Indicators, Switches, Semiconductors, ICs, Logic, Sensors, Actuators and Boards) is now a native `<details>` with its heading and a count as the summary.

- Power, Wires, Passives, Indicators and Favourites start open; the rest start closed.
- The open or closed state is kept per browser under `sparkbench.drawer.sections` (local storage, listed in the cookie policy in every language).
- Searching opens every group with a match, so a search never hides its own results.
- Arrow keys, Home and End move only through the parts in open groups.
- The guided tour opens a closed group before pointing at something inside it.

Native `<details>` gives keyboard and screen-reader behaviour for free (Enter or Space toggles; the state is announced), and the chevron turns without animation under reduced motion.
