# Sparkbench

[![CI](https://github.com/adrianeyre/sparkbench/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adrianeyre/sparkbench/actions/workflows/ci.yml?query=branch%3Amain)
[![End-to-end](https://github.com/adrianeyre/sparkbench/actions/workflows/e2e.yml/badge.svg?branch=main)](https://github.com/adrianeyre/sparkbench/actions/workflows/e2e.yml?query=branch%3Amain)
[![Release](https://github.com/adrianeyre/sparkbench/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/adrianeyre/sparkbench/actions/workflows/release.yml)
[![Deploy](https://github.com/adrianeyre/sparkbench/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/adrianeyre/sparkbench/actions/workflows/deploy.yml)
[![Latest release](https://img.shields.io/github/v/release/adrianeyre/sparkbench?sort=semver)](https://github.com/adrianeyre/sparkbench/releases/latest)
[![Node](https://img.shields.io/badge/node-26.14.0-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-12.26.0-F69220?logo=pnpm&logoColor=white)](package.json)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
[![semantic-release](https://img.shields.io/badge/semantic--release-conventionalcommits-e10079?logo=semantic-release)](https://github.com/semantic-release/semantic-release)

A free 3D electronics simulator in your browser: place Components on a breadboard, wire them up, press **Run** and watch the Circuit behave. Guided Missions, Lessons and Quizzes teach electronics as you go.

- **Live site:** https://sparkbench.adrianeyre.co.uk
- **Repository:** https://github.com/adrianeyre/sparkbench

![The Bench: a traffic light Circuit running on a 3D breadboard](docs/images/bench.png)

## What you can do

|                                                                   |                                                                           |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------- |
| ![Missions](docs/images/missions.png)                             | ![Lessons](docs/images/lessons.png)                                       |
| **Missions:** step-by-step builds, each checked as you go         | **Lessons:** short topics with a live Circuit and live maths              |
| ![Quiz](docs/images/quiz.png)                                     | ![Library](docs/images/library.png)                                       |
| **Quiz:** colour bands, find the part, spot the fault, predict it | **Library:** a datasheet for every one of the 354 Components              |
| ![The Bench in dark mode](docs/images/bench-dark.png)             | <img src="docs/images/phone.png" alt="Sparkbench on a phone" width="260"> |
| **Six themes**, light or dark, and **14 languages**               | **Phones and tablets:** touch-friendly, and works offline                 |

Read more in **[About Sparkbench](docs/about.md)**, or the **[user guide](docs/user-guide.md)** for how to use each part.

## Run it yourself

Nothing to install to _use_ it. To run your own copy (Node from `.nvmrc`, pnpm through corepack):

```sh
git clone https://github.com/adrianeyre/sparkbench.git
cd sparkbench
nvm install && nvm use
npm install --global corepack && corepack enable
pnpm install
pnpm dev               # serves the app at http://localhost:5221/
```

Step-by-step guides, with the differences for each system and fixes for common problems:

- [Windows](docs/setup/windows.md)
- [macOS](docs/setup/macos.md)
- [Linux](docs/setup/linux.md)

## Documentation

| Read                                                                     | For                                                                          |
| ------------------------------------------------------------------------ | ---------------------------------------------------------------------------- |
| [About Sparkbench](docs/about.md)                                        | What it is, who it's for, every section, browsers, privacy and accessibility |
| [User guide](docs/user-guide.md)                                         | Building your first Circuit, the Bench, Missions, Lessons, Quiz and Library  |
| [Component catalogue](docs/parts/README.md)                              | Every part's 3D model and full description, by drawer group                  |
| [Setup](docs/setup/README.md)                                            | Running it locally on Windows, macOS or Linux, and troubleshooting           |
| [Development](docs/development.md)                                       | Scripts, tests, tech stack, where the code lives and how to add things       |
| [Standards and policies](docs/standards.md)                              | Accessibility, releases, dependencies, performance budgets and privacy       |
| [Contributing](CONTRIBUTING.md)                                          | Checks, branches, pull requests and the Definition of Done                   |
| [Glossary](GLOSSARY.md)                                                  | The project's canonical vocabulary                                           |
| [Product requirements](docs/product-requirements-document/sparkbench.md) | What we're building and why                                                  |
| [Architectural decision records](docs/architectural-decision-record/)    | Decisions already made, and why                                              |
| [Source layout](src/README.md)                                           | The modules and which may import which                                       |
| [Custom domain and HTTPS](docs/operations/custom-domain.md)              | The owner's DNS and GitHub Pages steps                                       |
| [Changelog](CHANGELOG.md)                                                | Every release, written by semantic-release                                   |

## Licence

[MIT](LICENSE). The section illustrations use a Svelte port of [Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow), also MIT ([licence](src/ui/stageshow/LICENSE.md)).
