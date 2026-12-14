/**
 * Bench view toggles (#81): hide every Wire, or draw Boards see-through to
 * show their internal strips. View state only: never part of the Circuit, its
 * save or share format, or its undo history, and changing it never ends a Run.
 */
class BenchView {
  wiresHidden = $state(false);
  ghostBoard = $state(false);

  toggleWires(): void {
    this.wiresHidden = !this.wiresHidden;
  }

  toggleGhostBoard(): void {
    this.ghostBoard = !this.ghostBoard;
  }
}

export const benchView = new BenchView();
