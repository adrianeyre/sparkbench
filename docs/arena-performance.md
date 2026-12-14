# Arena frame rate

#208 asks for at least 30 fps in the Arena on a mid-range phone at medium Quality ([ADR-0044](architectural-decision-record/0044-quality-levels-batching-and-level-of-detail.md)). We have no phone in the test rig, so `tests/e2e/arena-performance.spec.ts` comes as close as it can in Chromium:

- a phone-sized view: 412 × 915 CSS px at 2.625 device pixels per CSS pixel (a Pixel 7), drawn at medium's 1.5, so about 620 × 1370 pixels;
- medium Quality: 1024² shadow map, effects on;
- the robot Template driving under the chase camera, and the scene told to draw every frame (`alwaysRender`), so a robot that stops can't flatter the result;
- 3 s with the CPU at full speed, then 3 s slowed 4× through the DevTools protocol (`Emulation.setCPUThrottlingRate`), Chrome's "mid-tier mobile" setting.

It reports the median `requestAnimationFrame` interval and the frames the Arena actually drew per second. With `SPARKBENCH_REAL_GPU=1` it asserts at least 30 fps with the CPU slowed. Otherwise it only checks a 150 ms median frame, which catches a large regression on a shared CI runner.

```sh
pnpm build
SPARKBENCH_REAL_GPU=1 PORT=4315 pnpm exec playwright test tests/e2e/arena-performance.spec.ts --project=chromium
SPARKBENCH_SOFTWARE_GPU=1 PORT=4315 pnpm exec playwright test tests/e2e/arena-performance.spec.ts --project=chromium
```

## Results

Measured on 12 December 2026 on an Apple-silicon Mac (macOS), headless Chromium from Playwright.

| Run | Backend | CPU | Median frame | Frames drawn per second |
| --- | --- | --- | --- | --- |
| Real GPU (`--use-angle=metal`) | WebGPU | full speed | 16.7 ms | 60 |
| Real GPU (`--use-angle=metal`) | WebGPU | slowed 4× | 16.7 ms | 59 |
| Default Playwright flags | WebGPU | full speed | 16.7 ms | 60 |
| Default Playwright flags | WebGPU | slowed 4× | 16.6 ms | 59 |
| Software (SwiftShader, `--disable-gpu`) | WebGL 2 | full speed | 15.2 ms | 23 |
| Software (SwiftShader, `--disable-gpu`) | WebGL 2 | slowed 4× | 18.4 ms | 53 |

With a GPU the Arena holds the display's 60 fps cap, even with the CPU slowed 4×. The scene is small: a floor, a grid, a few obstacles and one robot. Software rendering is the worst case, since no phone draws without a GPU. Even there the Arena draws 23 to 53 frames a second. The two software rows differ because the GPU process shares the CPU with the page, so the numbers jump around.

A real mid-range phone's GPU is slower than this Mac's, so these numbers are an upper bound. The margin, 60 fps against a 30 fps target, is the evidence that the target holds. The Arena also draws nothing while nothing moves, so a paused or idle Arena costs no GPU time.

## Floor markings and line sensors (#236)

Floor markings are drawn as one merged flat mesh per tape colour, rebuilt only when the markings change ([ADR-0089](architectural-decision-record/0089-floor-markings-saved-with-the-arena.md)). With them in place, the spec above still measured 60 fps at full speed and 57 to 59 fps with the CPU slowed 4× (12 December 2026, real GPU).

Line sensors ([ADR-0090](architectural-decision-record/0090-line-sensors-read-the-arena-floor.md)) add one downward ray per channel per 1 ms physics step, and a Stimulus change only when a reading moves. The 5-channel array's sensors are linear resistors, not transistors, so that the solver stays fast. In Node, a line follower on the oval costs about 1.5 times as much per simulated second as the same robot without the array. Most of that is the array's comparators and indicator LEDs, not the ray casts.
