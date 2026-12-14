# Standards and policies

The rules the project holds itself to, and where each is decided.

## Accessibility

Sparkbench is built to meet [WCAG 2.2](https://www.w3.org/TR/WCAG22/) at Level AA ([ADR-0039](architectural-decision-record/0039-brand-seo-footer-and-wcag-22-aa.md)). `tests/e2e/accessibility.spec.ts` runs axe on every section in every theme, and colours come only from tokens whose contrast is unit-tested. The [accessibility audit](accessibility-audit.md) records the manual checks.

## Releases

Every merge to `main` that has a `feat`, `fix` or `perf` commit makes a release: semantic-release sets the version, updates [CHANGELOG.md](../CHANGELOG.md) and tags it, and the site is deployed from that release ([ADR-0040](architectural-decision-record/0040-releases-by-semantic-release.md)). Commit messages and pull request titles use [Conventional Commits](https://www.conventionalcommits.org/). Never edit `CHANGELOG.md` or `package.json`'s `version` by hand.

## Dependencies and versions

Every dependency is pinned to an exact version and kept current by Renovate ([ADR-0011](architectural-decision-record/0011-latest-versions-pinned-and-automated.md)); never loosen a range. Anything shipped to the browser must have a permissive licence: MIT, BSD, Apache-2.0 or ISC ([ADR-0010](architectural-decision-record/0010-mit-licence-permissive-dependencies.md)). Code ported from another project keeps its licence beside it, as `src/ui/stageshow/LICENSE.md` does.

## Performance

The first download (entry JavaScript and CSS, gzipped) has a 250 kB budget, and Lighthouse must score at least 0.85 for performance, 0.95 for accessibility and 0.9 for best practices. Heavy modules (the solver, the code editor, the learning sections and their illustrations) load on first use.

## Privacy

No accounts, analytics or tracking ([ADR-0020](architectural-decision-record/0020-no-analytics-in-v1.md)). Shared links are inert data, and imported files are validated before use.

## Hosting

The site is served from GitHub Pages at its own domain; [custom domain and HTTPS](operations/custom-domain.md) has the owner's DNS and Pages steps.

## More

- [Product requirements](product-requirements-document/sparkbench.md): what we're building and why
- [Architectural decision records](architectural-decision-record/): decisions already made, and why
- [Glossary](../GLOSSARY.md): the project's canonical vocabulary
- [Contributing](../CONTRIBUTING.md): setup, checks, branches, pull requests and the Definition of Done
