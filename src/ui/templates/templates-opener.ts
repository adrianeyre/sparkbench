/**
 * Lets something other than the toolbar's Templates button open the Templates
 * dialog, such as the empty Bench's start card (ADR-0116). The Circuit toolbar
 * owns the dialog and registers itself here while it is on screen.
 */
type Opener = (returnTo?: HTMLElement) => void;

let opener: Opener | null = null;

/** Registers the dialog's opener; returns the function that unregisters it. */
export function registerTemplatesOpener(fn: Opener): () => void {
  opener = fn;
  return () => {
    if (opener === fn) opener = null;
  };
}

/**
 * Opens the Templates dialog, returning focus to `returnTo` when it closes (if
 * it is still on the page). False when no toolbar is on screen to open it.
 */
export function openTemplatesDialog(returnTo?: HTMLElement): boolean {
  if (!opener) return false;
  opener(returnTo);
  return true;
}
