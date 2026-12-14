import {
  definitions,
  randomId,
  suggestNextWire,
  suggestWireColour,
  type ConnectionPointRef,
  type WireSuggestion,
} from '../../model';
import type { SceneGhost } from '../../scene';
import { editor } from '../editor.svelte';
import { autoWire } from '../settings/auto-wire.svelte';

/**
 * The auto-wire suggestion on the Bench (#115): the next likely Wire, drawn
 * as a Ghost Wire with Add and Dismiss. Adding goes through a command, so it
 * can be undone; dismissing changes nothing but this list.
 */
class WireAssist {
  #dismissed = $state.raw<ReadonlySet<string>>(new Set());

  /** The current suggestion, or null (assist off, exam mode, or nothing to suggest). */
  get suggestion(): WireSuggestion | null {
    if (!autoWire.active) return null;
    return suggestNextWire(editor.circuit, definitions, this.#dismissed);
  }

  /** The suggestion as a Ghost Wire for the Bench. */
  get ghosts(): readonly SceneGhost[] {
    const s = this.suggestion;
    if (!s) return [];
    if (s.toPin) {
      const c = editor.circuit.components.find((x) => x.id === s.toPin!.componentId);
      return c
        ? [
            {
              type: 'headerWire',
              boardId: s.boardId,
              from: s.from,
              definitionId: c.definitionId,
              pin: s.toPin.pinId,
              componentId: c.id,
            },
          ]
        : [];
    }
    return [{ type: 'wire', boardId: s.boardId, from: s.from, to: s.to }];
  }

  accept(): boolean {
    const s = this.suggestion;
    if (!s) return false;
    const hole = (holeId: string): ConnectionPointRef => ({
      type: 'hole',
      boardId: s.boardId,
      holeId,
    });
    const from = hole(s.from);
    const to: ConnectionPointRef = s.toPin ? { type: 'pin', ...s.toPin } : hole(s.to);
    editor.apply({
      type: 'addWire',
      wire: {
        id: randomId(),
        from,
        to,
        bendPoints: [],
        colour: suggestWireColour(editor.circuit, from, to),
      },
    });
    return true;
  }

  dismiss(): void {
    const s = this.suggestion;
    if (s) this.#dismissed = new Set([...this.#dismissed, s.key]);
  }
}

export const wireAssist = new WireAssist();
