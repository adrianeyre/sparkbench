<!--
  An off-screen description of what has keyboard focus on the Bench (#105): the
  Hole or Pin under the cursor ("Hole E12", "Hole B14: LED, Anode"), a Board,
  where a Component being placed would go, or where the selected one sits.
  Screen readers read it out as it changes; the 3D ring shows the same thing.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { editor } from '../editor.svelte';
  import { bench } from './benchState.svelte';
  import { componentText, focusText, holeText, placementText } from './focusText';

  const description = $derived.by(() => {
    const status = bench.status;
    if (!status) return '';
    const circuit = editor.circuit;
    if (status.placement?.mode === 'keyboard') return placementText(circuit, status.placement);
    if (status.focus) {
      const here = focusText(circuit, status.focus);
      const from = status.wiring?.from;
      return from
        ? m['bench.focus.wireFrom']({
            from: holeText(circuit, from.boardId, from.holeId),
            to: here,
          })
        : here;
    }
    if (status.selected) return componentText(circuit, status.selected) ?? '';
    return '';
  });
</script>

<div id="bench-focus" class="visually-hidden" aria-live="polite" data-testid="bench-focus">
  {description}
</div>
