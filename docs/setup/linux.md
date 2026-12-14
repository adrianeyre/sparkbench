# Running Sparkbench on Linux

The commands use `apt` (Debian, Ubuntu and their relatives). Other distributions work the same way: install the same packages with your own package manager. This guide also works inside WSL 2 on Windows.

[Back to the setup overview](README.md)

## 1. Install Git and curl

```sh
sudo apt update
sudo apt install -y git curl ca-certificates
```

Fedora: `sudo dnf install -y git curl`. Arch: `sudo pacman -S git curl`.

## 2. Install Node with nvm

Install [nvm](https://github.com/nvm-sh/nvm) with the install command in [its README](https://github.com/nvm-sh/nvm#installing-and-updating). It adds itself to `~/.bashrc` (or `~/.zshrc`); open a new terminal, then:

```sh
nvm --version
```

Use nvm rather than your distribution's `nodejs` package: the project needs an exact Node version, and nvm installs it in your home folder with no `sudo`.

## 3. Get the code

```sh
git clone https://github.com/adrianeyre/sparkbench.git
cd sparkbench
```

## 4. Install the project's Node and pnpm

```sh
nvm install            # reads .nvmrc and installs that Node
nvm use
npm install --global corepack
corepack enable        # pnpm at the version in package.json's packageManager field
pnpm install
```

## 5. Run it

```sh
pnpm dev
```

Open http://localhost:5221/. Press Ctrl+C to stop. To reach it from another device on your network (a phone, say), run `pnpm dev --host` and open the address it prints.

## 6. Optional: end-to-end tests

Playwright can install the browsers' system libraries too (this step uses `sudo` and `apt`):

```sh
pnpm exec playwright install --with-deps chromium firefox webkit
pnpm build
pnpm test:e2e
```

On a distribution without `apt`, run `pnpm exec playwright install chromium firefox webkit` and install the libraries it reports missing. To use another port: `PORT=4180 pnpm test:e2e`. More in [Development](../development.md).

## Linux notes

- **File watchers.** If `pnpm dev` stops noticing changes ("ENOSPC: System limit for number of file watchers reached"), raise the limit: `echo fs.inotify.max_user_watches=524288 | sudo tee /etc/sysctl.d/40-max-user-watches.conf && sudo sysctl --system`.
- **GPU.** The Bench uses WebGPU or WebGL 2. If Chrome falls back to software drawing, check `chrome://gpu` and that your graphics drivers are installed. WebGPU on Linux may need `chrome://flags/#enable-unsafe-webgpu`; WebGL 2 works without it.
- **SPICE reference fixtures.** Only `pnpm ref:generate` needs [ngspice](https://ngspice.sourceforge.io/) (`sudo apt install -y ngspice`); see [reference/README.md](../../reference/README.md).
