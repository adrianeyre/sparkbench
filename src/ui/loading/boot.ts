/**
 * The start-up screen in index.html: a spinner, a two-step progress bar and what is
 * happening, shown from the first paint until the app mounts. Step 1 (downloading) is
 * written into the HTML; the app's script moves it to step 2 as soon as it runs, then
 * takes the screen away just before mounting. Styles are in `src/ui/theme/loading.css`.
 */
export const BOOT_ID = 'boot-loading';
export const BOOT_STEPS = 2;

/** Shows `step` of the start-up screen's steps, with what it is doing. */
export function showBootStep(doc: Document, step: number, detail: string, text: string): void {
  const root = doc.getElementById(BOOT_ID);
  if (!root) return;
  const bar = root.querySelector('[role="progressbar"]');
  bar?.setAttribute('aria-valuenow', String(step - 1));
  bar?.setAttribute('aria-valuetext', text);
  bar?.querySelectorAll('span').forEach((segment, index) => {
    segment.dataset.state = index < step - 1 ? 'done' : index === step - 1 ? 'active' : 'todo';
  });
  const line = root.querySelector('.loading-detail');
  if (line) line.textContent = text;
  root.dataset.step = String(step);
  root.dataset.detail = detail;
}

/** Takes the start-up screen away, just before the app mounts in its place. */
export function removeBoot(doc: Document): void {
  doc.getElementById(BOOT_ID)?.remove();
}
