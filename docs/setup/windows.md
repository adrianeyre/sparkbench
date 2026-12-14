# Running Sparkbench on Windows

Tested on Windows 11 with PowerShell. Windows 10 works the same way. You can also use [WSL 2](https://learn.microsoft.com/windows/wsl/install) and follow the [Linux guide](linux.md) inside it.

[Back to the setup overview](README.md)

## 1. Install Git

Install [Git for Windows](https://git-scm.com/download/win), or from PowerShell:

```powershell
winget install --id Git.Git -e
```

### Line endings

Sparkbench's files use LF line endings, and `pnpm format:check` fails if Git converts them to Windows' CRLF. Clone with conversion off (step 3 does), or set it for every repository:

```powershell
git config --global core.autocrlf false
```

## 2. Install Node with a version manager

Use **one** of these.

**nvm-windows.** Install it from its [releases page](https://github.com/coreybutler/nvm-windows/releases) (`nvm-setup.exe`), or with `winget install --id CoreyButler.NVMforWindows -e`. Then open a **new** PowerShell window **as administrator**:

```powershell
nvm install 26.14.0
nvm use 26.14.0
```

nvm-windows doesn't read `.nvmrc`, so use the version written in that file. When it changes, install and use the new one.

**fnm.** Install it with `winget install --id Schniz.fnm -e`, add `fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression` to your PowerShell profile (`notepad $PROFILE`), and open a new window. fnm reads `.nvmrc` itself: `fnm use --install-if-missing` in the project folder.

Check it:

```powershell
node --version   # v26.14.0
```

## 3. Get the code

```powershell
git clone --config core.autocrlf=false https://github.com/adrianeyre/sparkbench.git
cd sparkbench
```

## 4. Install pnpm through corepack

In an administrator PowerShell (corepack writes its `pnpm` shim into Node's folder):

```powershell
npm install --global corepack
corepack enable
```

Then, in a normal PowerShell window in the `sparkbench` folder:

```powershell
pnpm --version   # the version in package.json's packageManager field
pnpm install
```

## 5. Run it

```powershell
pnpm dev
```

Open http://localhost:5221/. Press Ctrl+C to stop.

## 6. Optional: end-to-end tests

```powershell
pnpm exec playwright install chromium firefox webkit
pnpm build
pnpm test:e2e
```

To use another port: `$env:PORT=4180; pnpm test:e2e`. More in [Development](../development.md).

## Windows notes

- **Execution policy.** If PowerShell refuses to run `pnpm` or `fnm` ("running scripts is disabled"), allow local scripts for your account: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.
- **Long paths.** If an install fails with a path that is too long, turn long paths on (as administrator): `git config --system core.longpaths true`, and enable _Win32 long paths_ in Group Policy or the registry.
- **Antivirus.** Real-time scanning of `node_modules` can make installs and builds slow. Excluding the project folder from scanning helps, if your organisation allows it.
- **GPU.** The Bench uses WebGPU or WebGL 2. In Chrome or Edge, keep _Use graphics acceleration when available_ on.
