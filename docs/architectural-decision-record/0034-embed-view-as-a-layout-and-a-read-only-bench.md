# The Embed view is the same app with a cut-down layout and a read-only Bench

`/embed#c=…` (#119) mounts the normal app with the embed layout flags (ADR-0021): no navigation, parts drawer, side panel or Mission panel. The toolbar keeps the Run controls, the camera views, capture and full screen, and adds "Remix in Sparkbench". Remix is a link to `/` with the same `#c=` fragment, opened in a new tab. The Bench is created with `selectable: false`, so it can be looked at and Run but not selected, moved, wired or deleted. Undo, Import and Edit aren't shown at all. An embed opens only its link: it never reads or writes the auto-save, because an iframe on another site shares the visitor's storage with their own Sparkbench. It doesn't start the tour either.

The build writes `embed.html`, a copy of `index.html`. GitHub Pages serves `/embed` from it directly, where its 404 page would redirect to `/` and lose the path. The share dialog shows the link and an `<iframe>` embed code with a Copy embed code button. There is no oEmbed endpoint, because there is no server.

Full-screen mode (#112) uses the same layout flags: it hides navigation, drawer, panel and Mission panel, keeps the toolbars, and also asks for the Fullscreen API when the browser has it. Where it doesn't (iPhone Safari), hiding the regions is the whole effect. Escape or the button leaves.
