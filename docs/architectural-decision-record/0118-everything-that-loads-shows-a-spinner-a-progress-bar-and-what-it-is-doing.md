---
status: accepted
---

# Everything that loads shows a spinner, a progress bar and what it is doing

Much of Sparkbench loads on first use: the 3D engine, learning content, panels and dialogs. Each of these showed a line of text, often only "Loading…", and some showed nothing. A learner on a slow connection couldn't tell whether anything was happening or how far it had got.

**One component, `src/ui/loading/LoadingIndicator.svelte`, shows every load.** It has three parts:

- a spinner next to what is loading, such as "Loading the Bench…" or "Loading Serial monitor…"
- a progress bar
- a line saying what it is doing now

It is a `role="status"` region with a `role="progressbar"` inside, so screen readers hear the same things. Its styles are global, in `src/ui/theme/loading.css`, so the start-up screen can use them before any Svelte code has run.

**A load with known steps has one bar segment per step.** Finished steps are solid, the current one is striped and the rest are empty. The line under the bar says "Step 2 of 3: Starting the graphics". The steps are real stages of the work (`src/ui/loading/steps.ts`), never a timer:

| Load                                                                                           | Steps                                                                  |
| ---------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| A 3D view: the Bench, a Board close-up, a Lesson's Bench, the Arena                            | Downloading the 3D engine → Starting the graphics → Building the scene |
| The 3D PCB preview                                                                             | Downloading the 3D engine → Starting the graphics                      |
| A Lesson, Quiz, Mission sheet or Challenge                                                     | Downloading the learning content → Getting it ready                    |
| The start-up screen in `index.html` (`src/ui/loading/boot.ts`), until the app mounts           | Downloading Sparkbench → Starting up                                   |

Before the scene is built, which blocks the page for a moment, the view waits for one paint (`afterPaint`) so the last step is on screen.

**A load with no known steps has a sliding bar.** A browser can't report how far a dynamic `import()` has got, so these bars slide instead of showing a made-up percentage. They name what is loading.

**Images just spin.** `LoadingImage.svelte` shows a spinner over the image's grey box while its address is still being made (a part picture the Bench hasn't drawn yet) and while the browser loads it. When there is nothing left to wait for (the picture failed, or the device has no 3D) the box stays plain grey, so nothing spins forever. A button that is waiting for a dialog's code or a Template shows `Spinner.svelte` and sets `aria-busy`.

**Accessibility:**

- English titles start with "Loading", which the end-to-end tests use to wait for a load to finish.
- Colour and motion are never the only cue: the words say the same thing.
- With reduced motion, the spinner is a still ring with a gap, the current step keeps its stripes, and the sliding bar holds still in the middle.
- In a Windows Contrast Theme, the bar is drawn in the system's Highlight colour.

## Considered options

- **Leave the text-only messages.** Rejected: they didn't show that anything was happening or how far it had got.
- **A percentage from download progress.** Rejected: dynamic imports give no progress events. Fetching chunks by hand to count bytes would work against the bundler and the service worker cache.
- **A bar that fills on a timer.** Rejected: it would say something false on a slow connection and hang at the end on a fast one.
- **A native `<progress>` element.** Rejected: it can't be styled the same way in every engine, and it can't show steps.
