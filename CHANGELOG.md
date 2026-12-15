# Changelog

Each release adds its notes to the top of this file. semantic-release writes them from the commit messages, so nothing here is edited by hand.

## [1.1.0](https://github.com/adrianeyre/sparkbench/compare/v1.0.0...v1.1.0) (2026-12-15)

### Features

* show a spinner, progress bar and status for everything that loads ([b0d73b1](https://github.com/adrianeyre/sparkbench/commit/b0d73b14c61bbd94ab1f52a2274f1c947567da7c))

## 1.0.0 (2026-12-15)

### Features

* import the Sparkbench codebase ([e6b13fe](https://github.com/adrianeyre/sparkbench/commit/e6b13fec645237e6e840a2c71a2155738c965d53))

### Bug Fixes

* cap the serial TX backlog; move end-to-end tests to their own workflow ([d9ec8a4](https://github.com/adrianeyre/sparkbench/commit/d9ec8a4217989eb5e6e4cc49ca2aca3a050e70bc))
* don't destroy a WebGPU buffer that was never made ([831dcf5](https://github.com/adrianeyre/sparkbench/commit/831dcf501fc6aa6c0a389f8ce9c5b331e7c4a091))
* keep drawing when a GPU can't map a new buffer; retry slow apt installs ([de9b8a2](https://github.com/adrianeyre/sparkbench/commit/de9b8a253b747ef501b5fc41091c1ededfac1b29))
* name no board "Arduino" in the Library; give the changelog a heading ([48b7992](https://github.com/adrianeyre/sparkbench/commit/48b799256c17cd4a80193e41735ad1afe08c3a1e))
* **release:** point both spellings of the repository address at the clone ([b298f9b](https://github.com/adrianeyre/sparkbench/commit/b298f9b3457b018100232d5888920f91be56a499)), references [#1](https://github.com/adrianeyre/sparkbench/issues/1)
* show the no-3D notice cleanly when neither WebGPU nor WebGL 2 works ([af92fb9](https://github.com/adrianeyre/sparkbench/commit/af92fb9532f2b00ef72d266d4de84fedca7df6a3))
* stop three.js throwing when a geometry is disposed before upload ([908f04c](https://github.com/adrianeyre/sparkbench/commit/908f04c8870168bd0fb6afb650cc306b7599311b))
