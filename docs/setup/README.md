# Running Sparkbench on your own computer

You don't need to install anything to _use_ Sparkbench: it runs at https://sparkbench.adrianeyre.co.uk. These guides are for running your own copy, to work on the code, try a change, or use it with no internet at all.

Pick your system:

- [Windows](windows.md)
- [macOS](macos.md)
- [Linux](linux.md)

Each guide installs the same three things, then runs the same commands.

## What you need

| Tool                                             | Version                                                          | Why                                                                                                   |
| ------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Git](https://git-scm.com/)                      | Any recent                                                       | To get the code                                                                                       |
| [Node.js](https://nodejs.org/)                   | Exactly the version in [`.nvmrc`](../../.nvmrc) (26.14.0 today)  | Runs the build and the tests. `pnpm install` refuses any other version (`engine-strict`, ADR-0011)    |
| [pnpm](https://pnpm.io/), through [corepack](https://github.com/nodejs/corepack) | Exactly the one in `package.json`'s `packageManager` field | The package manager. Corepack picks the right version for you                                         |

A Node version manager ([nvm](https://github.com/nvm-sh/nvm) on macOS and Linux, [nvm-windows](https://github.com/coreybutler/nvm-windows) or [fnm](https://github.com/Schniz/fnm) on Windows) keeps the right Node for this project without disturbing others. Node 25 and later no longer include corepack, so each guide installs it once with `npm install --global corepack`.

To run the end-to-end tests you also need the Playwright browsers (each guide shows how). They are about 1 GB, and you can skip them if you only want to run the app.

## The commands, on every system

From the folder you cloned into:

```sh
pnpm install     # installs dependencies and compiles the translation messages
pnpm dev         # serves the app with live reload at http://localhost:5221/
```

Open http://localhost:5221/ in your browser. Press Ctrl+C in the terminal to stop it.

To try the production build, the same files the live site serves:

```sh
pnpm build       # builds the site into dist/
pnpm preview     # serves dist/ at http://localhost:4173/
```

Everything else (type-checking, linting, unit and end-to-end tests, bundle size, Lighthouse) is in [Development](../development.md).

## If something goes wrong

| You see                                                           | Do this                                                                                                                                                                                      |
| ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Unsupported engine` or `ERR_PNPM_UNSUPPORTED_ENGINE`             | Your Node isn't the one in `.nvmrc`. Run `nvm use` (or `nvm use 26.14.0` on nvm-windows), then `node --version` to check                                                                     |
| `pnpm: command not found` / `'pnpm' is not recognized`             | Run `npm install --global corepack`, then `corepack enable`, then open a new terminal                                                                                                        |
| `corepack enable` fails with a permission error                   | On Windows, run it once in a terminal opened **as administrator**. On macOS or Linux, use a Node from nvm rather than a system-wide one, so no `sudo` is needed                                |
| `Port 5221 is in use`                                              | Another dev server is running. Stop it, or run `pnpm dev --port 5222`                                                                                                                        |
| `Port 4173 is in use` when running the end-to-end tests            | Run them on another port: `PORT=4180 pnpm test:e2e` (PowerShell: `$env:PORT=4180; pnpm test:e2e`)                                                                                             |
| The Bench says your browser can't draw it                          | Sparkbench needs WebGPU or WebGL 2. Update the browser and turn hardware acceleration on in its settings                                                                                     |
| `pnpm format:check` reports every file on Windows                  | Git turned the line endings into CRLF. See [Windows → Line endings](windows.md#line-endings)                                                                                                 |
| An old version keeps loading after you rebuild                     | The offline service worker kept the last build. Reload twice, or clear the site's data in the browser's developer tools                                                                       |
