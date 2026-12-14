import { defineConfig, devices } from '@playwright/test';

// Runs against the production build (`pnpm build` first), served by `vite preview`.
// PORT can be overridden when 4173 is taken by another checkout.
const port = Number(process.env.PORT ?? 4173);
const baseURL = `http://localhost:${port}`;

/**
 * Firefox, WebKit and the emulated phone draw the Bench without WebGPU, and every engine
 * draws in software on CI's GPU-less runners, so opening a Template or starting the Bench
 * takes several seconds there: give them longer.
 */
const slowEngine = { timeout: 120_000, expect: { timeout: 30_000 } };

/**
 * Specs that drive the 3D Bench (WebGPU/WebGL, CDP touch, visual snapshots).
 * They run in Chromium only; the other engines run the shell, save/share,
 * smoke and accessibility specs.
 */
const benchSpecs =
  /(renderer|bench-layout|camera|flow-chart|program-export|program-files|do-this-step|components|drawer|placement|touch|editing|wiring|undo|run-check|run-controls|settings|fault-visuals|led-brightness|multimeter|explain|challenges|missions|missions-content|exam|progress|lessons|lessons-content|quiz-find|quiz-bands|tour|semiconductors|logic|counter|timer555|servo|sensors|colour-stimulus|keyboard-build|mobile|fullscreen|embed|capture|pwa|perfboard|assembly|quiz-spot|quiz-predict|diagnostics|auto-wire|view-toggles|pin-callouts|daily-challenge|mission-sheet|exam-refinements|oscilloscope|function-generator|graphs|lesson-maths|schematic|pcb|actuators|quality|themes|preferences|microcontroller|templates|robot|pico-python|pi-board|arena|arena-editor|arena-performance|robot-learning|household|household-content|board-library|board-quiz|board-rebuild|board-family|board-missions|buses|part-info|view-dock|stripboard|start-card|arena-markings|value-chips|shields|screens|screens-performance|serial-plotter|ir-remote|input-parts|bench-summary)\.spec\.ts$/;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // One at a time on CI: every browser there draws in software, and two at once on a
  // 4-core runner starve each other (real-time Runs fall behind).
  // e2e.yml splits the suite over more machines instead.
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  expect: {
    toHaveScreenshot: { maxDiffPixelRatio: 0.02, animations: 'disabled' },
  },
  use: {
    baseURL,
    trace: 'on-first-retry',
    // The first-run tour (#61) would cover the Bench in every other spec; tour.spec.ts clears this.
    storageState: {
      cookies: [],
      origins: [
        { origin: baseURL, localStorage: [{ name: 'sparkbench.tour.seen', value: 'true' }] },
      ],
    },
  },
  projects: [
    {
      name: 'chromium',
      // Fast with a GPU; on CI it draws in software (SwiftShader).
      ...(process.env.CI ? slowEngine : {}),
      use: {
        ...devices['Desktop Chrome'],
        launchOptions: {
          args: [
            // With a GPU, turn WebGPU on so both renderer backends are exercised (ADR-0012).
            // Without `--use-angle=default`, headless Chromium on macOS loses the WebGPU device.
            // CI's runners have no GPU, and WebGPU on SwiftShader there breaks every second
            // renderer and pixel read-back (drawer thumbnails, Save picture, datasheet stages:
            // "Instance dropped in popErrorScope"), so CI uses the WebGL 2 backend, as a
            // browser without WebGPU does.
            ...(process.env.CI
              ? []
              : ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-angle=default']),
            // Buzzers and relay clicks (#76) are tested through the audio system, never heard.
            '--mute-audio',
          ],
        },
      },
    },
    {
      name: 'firefox',
      ...slowEngine,
      // Silent, like Chromium's --mute-audio: the Settings page can turn sound on (#76).
      use: {
        ...devices['Desktop Firefox'],
        launchOptions: {
          firefoxUserPrefs: {
            'media.volume_scale': '0.0',
            // CI has no GPU, and Firefox's software WebGL takes over a minute to draw the
            // Bench's first frames. Its specs don't need the Bench, so on CI it runs without
            // WebGL, as the app does in any browser that lacks it.
            ...(process.env.CI ? { 'webgl.disabled': true } : {}),
          },
        },
      },
      testIgnore: benchSpecs,
    },
    {
      name: 'webkit',
      ...slowEngine,
      use: { ...devices['Desktop Safari'] },
      testIgnore: benchSpecs,
    },
    {
      name: 'mobile-chrome',
      ...slowEngine,
      use: { ...devices['Pixel 7'] },
      testIgnore: benchSpecs,
    },
  ],
  webServer: {
    command: `pnpm preview --port ${port} --strictPort`,
    url: baseURL,
    // Never reuse: another checkout may be serving a different build on the same port.
    reuseExistingServer: false,
  },
});
