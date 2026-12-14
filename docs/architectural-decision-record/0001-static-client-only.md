# Static, client-only app with no backend

Sparkbench is served as a static site from GitHub Pages at `sparkbench.adrianeyre.co.uk` and has no server of any kind in v1. This is a design constraint, not just a hosting choice: anything that would need a server (accounts, cloud saves, leaderboards, server-side compilation, analytics endpoints we run) is out of scope rather than "to be added later". Several other decisions follow from it: share links carry the whole circuit in the URL ([ADR-0009](0009-share-and-save-format.md)), the daily challenge is seeded from the date, progress lives only on the device, and microcontroller code is interpreted in the browser ([ADR-0008](0008-microcontroller-c-subset-interpreter.md)).

## Consequences

- Source lives at `github.com/adrianeyre/sparkbench`. A GitHub Actions workflow on `main` checks, tests and builds, then deploys to Pages with a `CNAME` for `sparkbench.adrianeyre.co.uk`, served from the domain root (Vite `base: '/'`).
- There are no PR preview deployments in v1, because Pages can't host them and adding a second host goes against this decision.
- Offline use is via a service worker that caches the app shell. New versions are applied only when the user accepts an "update available" prompt, never silently mid-session.
