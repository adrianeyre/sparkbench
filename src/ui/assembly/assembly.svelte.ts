import {
  AssemblyTarget,
  assemblyProgress,
  definitions,
  disassemble,
  randomId,
  solderKey,
  stackedShields,
  trayComponents,
  type AssemblyProgress,
  type Component,
  type Placement,
} from '../../model';
import type { PlacementMode } from '../../scene';
import { bench } from '../bench/benchState.svelte';
import { editor } from '../editor.svelte';
import { run } from '../session.svelte';

/** What the last Assembly action did, for the live region. */
export type AssemblyFeedback =
  | { readonly kind: 'placed'; readonly componentId: string }
  | { readonly kind: 'reversed'; readonly componentId: string }
  | { readonly kind: 'wrongPlace'; readonly componentId: string }
  | { readonly kind: 'soldered'; readonly componentId: string; readonly pinId: string }
  | { readonly kind: 'needsPlacing'; readonly componentId: string }
  /** A Shield stacked back on its board (#267). */
  | { readonly kind: 'stacked'; readonly componentId: string };

export interface AssemblyItem {
  /** The Component as it was before Assembly started. */
  readonly original: Component;
  /** Back on its Board with the right connections. */
  readonly placed: boolean;
  readonly pins: readonly { readonly id: string; readonly soldered: boolean }[];
}

/**
 * Assembly mode (#83, PRD §6.8): the Bench's Circuit is taken apart into a
 * tray, the learner puts each Component back (checked by topology, ADR-0017)
 * and solders each Pin. Taking apart and putting back are commands (undoable);
 * soldering is Assembly state, not part of the Circuit.
 */
class AssemblyState {
  target = $state.raw<AssemblyTarget | null>(null);
  soldered = $state.raw<ReadonlySet<string>>(new Set());
  feedback = $state.raw<AssemblyFeedback | null>(null);
  /** The tray Component being placed. */
  placing = $state<string | null>(null);

  get active(): boolean {
    return this.target !== null;
  }

  get items(): AssemblyItem[] {
    const target = this.target;
    if (!target) return [];
    return trayComponents(target.circuit).map((original) => {
      const now = editor.circuit.components.find((c) => c.id === original.id);
      const placed = now?.placement.type === 'board' && target.check(original.id, now.placement).ok;
      const pins = definitions.component(original.definitionId)?.pins ?? [];
      return {
        original,
        placed,
        pins: pins.map((p) => ({
          id: p.id,
          soldered: placed && this.soldered.has(solderKey(original.id, p.id)),
        })),
      };
    });
  }

  get progress(): AssemblyProgress | null {
    const target = this.target;
    return target ? assemblyProgress(target, editor.circuit, definitions, this.soldered) : null;
  }

  /**
   * Shields Assembly took off their boards that aren't back on yet (#267):
   * the Shield and the board it goes back on.
   */
  get liftedShields(): { boardId: string; kind: string; onto: string }[] {
    const target = this.target;
    if (!target) return [];
    return stackedShields(target.circuit)
      .filter(
        (s) => !editor.circuit.boards.some((b) => b.id === s.id && b.stackedOn === s.stackedOn),
      )
      .map((s) => ({ boardId: s.id, kind: s.kind, onto: s.stackedOn! }));
  }

  /** Stacks a Shield back on the board it came off (#267), as an undoable command. */
  restack(boardId: string): void {
    const shield = this.liftedShields.find((s) => s.boardId === boardId);
    if (!shield) return;
    editor.apply({ type: 'stackShield', boardId, onto: shield.onto });
    this.feedback = { kind: 'stacked', componentId: shield.onto };
  }

  /** Pins to draw a solder blob on. */
  get solderedPins(): { componentId: string; pinId: string }[] {
    return this.items.flatMap((item) =>
      item.pins
        .filter((p) => p.soldered)
        .map((p) => ({ componentId: item.original.id, pinId: p.id })),
    );
  }

  /** Takes the Bench's Circuit apart into the tray (one undoable step; ends any Run). */
  start(): boolean {
    const circuit = editor.circuit;
    if (trayComponents(circuit).length === 0) return false;
    run.reset();
    this.target = new AssemblyTarget(circuit, definitions);
    this.soldered = new Set();
    this.feedback = null;
    bench.controller?.cancelPlacement();
    bench.controller?.clearSelection();
    // The parts glide to the tray, unless reduced motion is on.
    bench.controller?.animateNextChange();
    editor.apply({ type: 'replaceCircuit', circuit: disassemble(circuit) });
    return true;
  }

  /** Picks a tray Component up to place it: arrow keys and Enter, or follow the pointer. */
  place(
    componentId: string,
    mode: PlacementMode,
    pointerType = 'mouse',
    start?: { x: number; y: number; source?: Element | null },
  ): void {
    const target = this.target;
    const original = target?.original(componentId);
    const controller = bench.controller;
    if (!target || !original || !controller) return;
    this.placing = componentId;
    const options = {
      settings: original.settings,
      onCommit: (placement: Placement, rotation: number) =>
        this.#put(componentId, placement, rotation),
    };
    if (mode === 'pointer')
      controller.beginPointerPlacement(original.definitionId, pointerType, start, options);
    else controller.beginPlacement(original.definitionId, 'keyboard', options);
  }

  #put(componentId: string, placement: Placement, rotation: number): boolean {
    const target = this.target;
    if (!target) return false;
    this.placing = null;
    const verdict = target.check(componentId, placement);
    if (!verdict.ok) {
      this.feedback = { kind: verdict.reason, componentId };
      return false;
    }
    try {
      editor.apply({ type: 'moveComponent', componentId, placement, rotation });
    } catch {
      this.feedback = { kind: 'wrongPlace', componentId };
      return false;
    }
    this.feedback = { kind: 'placed', componentId };
    return true;
  }

  solder(componentId: string, pinId: string): void {
    const item = this.items.find((i) => i.original.id === componentId);
    if (!item) return;
    if (!item.placed) {
      this.feedback = { kind: 'needsPlacing', componentId };
      return;
    }
    // On a perfboard a Pin joins its Pad only once soldered (#104): make a real Solder joint,
    // as an undoable command. A breadboard needs none, so there it is Assembly state only.
    const now = editor.circuit.components.find((c) => c.id === componentId);
    const seat = now?.placement.type === 'board' ? now.placement.pins[pinId] : undefined;
    const joined = editor.circuit.joints?.some(
      (j) => j.componentId === componentId && j.pinId === pinId,
    );
    if (seat?.type === 'pad' && !joined)
      editor.apply({ type: 'solder', joints: [{ id: randomId(), componentId, pinId }] });
    this.soldered = new Set([...this.soldered, solderKey(componentId, pinId)]);
    this.feedback = { kind: 'soldered', componentId, pinId };
  }

  /** Leaves Assembly; the Circuit stays as it is on the Bench. */
  leave(): void {
    bench.controller?.cancelPlacement();
    this.target = null;
    this.soldered = new Set();
    this.feedback = null;
    this.placing = null;
  }
}

export const assembly = new AssemblyState();
