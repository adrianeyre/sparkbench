import type { CircuitStore } from '../model/store';

/**
 * Which Component is selected: by clicking it on the Bench, cycling with
 * `[` / `]` on the Bench, or its Select button in the Circuit summary. The
 * Settings panel and the Explain card show the selected Component. Cleared
 * when the Component is removed.
 */
export class Selection {
  componentId: string | null = $state(null);
  /** Bumped on every select, so a panel can react to re-selecting the same Component. */
  serial = $state(0);

  constructor(store: CircuitStore) {
    store.subscribe((circuit) => {
      if (this.componentId && !circuit.components.some((c) => c.id === this.componentId))
        this.componentId = null;
    });
  }

  select(componentId: string | null): void {
    this.componentId = componentId;
    this.serial += 1;
  }
}
