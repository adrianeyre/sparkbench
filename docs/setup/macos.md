# Running Sparkbench on macOS

Works on Apple silicon and Intel Macs, on any macOS that runs the Node version in [`.nvmrc`](../../.nvmrc).

[Back to the setup overview](README.md)

## 1. Install Git

macOS asks to install the Command Line Tools (which include Git) the first time you run `git`. To install them up front:

```sh
xcode-select --install
```

If you use [Homebrew](https://brew.sh/), `brew install git` works too.

## 2. Install Node with nvm

Install [nvm](https://github.com/nvm-sh/nvm) with the install command in [its README](https://github.com/nvm-sh/nvm#installing-and-updating), or with Homebrew (`brew install nvm`, then follow the lines it prints to add nvm to `~/.zshrc`). Open a new Terminal window, then:

```sh
nvm --version
```

## 3. Get the code

```sh
git clone https://github.com/adrianeyre/sparkbench.git
cd sparkbench
```

## 4. Install the project's Node and pnpm

```sh
nvm install            # reads .nvmrc and installs that Node
nvm use                # switches this terminal to it
npm install --global corepack
corepack enable        # pnpm at the version in package.json's packageManager field
pnpm install
```

With a Node from nvm none of this needs `sudo`. If `corepack enable` asks for it, you're using a system-wide Node: run `nvm use` first.

## 5. Run it

```sh
pnpm dev
```

Open http://localhost:5221/. Press Ctrl+C to stop.

## 6. Optional: end-to-end tests

```sh
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm test:e2e
```

To use another port: `PORT=4180 pnpm test:e2e`. More in [Development](../development.md).

## macOS notes

- **Switching Node automatically.** Add nvm's [`cdnvm`](https://github.com/nvm-sh/nvm#zsh) hook to `~/.zshrc` and the project's Node is picked whenever you `cd` into it.
- **Safari.** The Bench uses WebGPU where Safari has it, and WebGL 2 otherwise. Both work.
