# Latest toolchain, pinned exactly, kept current by Renovate

We track the latest versions of Node, pnpm, TypeScript, npm packages and GitHub Actions, and pin all of them exactly so builds are reproducible:

- **Node:** the newest LTS line (not the short-lived odd-numbered Current line), fixed in `.nvmrc` and `engines`.
- **pnpm:** fixed via the `packageManager` field.
- **Dependencies:** exact versions with no `^`/`~`, plus a committed lockfile.
- **GitHub Actions:** pinned to commit SHAs.

Renovate keeps all of these current. It auto-merges minor and patch updates when CI passes, and opens major upgrades as PRs for review. Don't loosen version ranges to "stay up to date": that's Renovate's job, and loose ranges make builds non-reproducible.
