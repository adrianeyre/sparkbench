/**
 * Waits for the browser to draw the page, so a loading step shown just before some long
 * synchronous work (building a 3D scene) is on screen while that work runs. Gives up after
 * a short wait, as animation frames stop in a background tab.
 */
export function afterPaint(maxWaitMs = 100): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, maxWaitMs);
    requestAnimationFrame(() =>
      setTimeout(() => {
        clearTimeout(timer);
        resolve();
      }, 0),
    );
  });
}
