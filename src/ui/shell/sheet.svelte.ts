/**
 * Which sheet is open on narrow screens (the drawer or the panel slide up over
 * the Bench). Shared so the Bench can close the drawer when a tap placement
 * starts, and open it when the keyboard asks for the Parts list (#105, #107).
 */
export type SheetName = 'drawer' | 'panel';

export const sheet = $state<{ open: SheetName | null }>({ open: null });

/** Moves keyboard focus to the Parts list: the last-used entry, or the first (#105). */
export function focusPartsList(): boolean {
  sheet.open = 'drawer';
  const drawer = document.querySelector<HTMLElement>('[data-testid="parts-drawer"]');
  const list = drawer?.querySelector<HTMLElement>('#parts-list');
  if (!drawer) return false;
  if (list?.hidden) {
    drawer.querySelector<HTMLButtonElement>('button.collapse')?.focus();
    return true;
  }
  const target =
    drawer.querySelector<HTMLButtonElement>('button.part[data-last-used]') ??
    drawer.querySelector<HTMLButtonElement>('button.part');
  target?.focus();
  return target !== null;
}
