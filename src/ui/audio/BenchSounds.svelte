<!--
  Bench sounds (#76, ADR-0058): buzzers, speakers and sound modules sound
  through the audio system during a Run, with their own waveform and volume,
  and a relay clicks each time its contacts change over. Samples a board sends
  an I2S amplifier play too (#270). Nothing sounds while the Run is paused or
  reset, or for a damaged Component. No markup.
-->
<script lang="ts">
  import { definitions } from '../../model';
  import { editor } from '../editor.svelte';
  import { run, simulation } from '../session.svelte';
  import { audio, type Voice } from './audio.svelte';
  import { busAudio, makesSound, soundingVoice } from './sounding';

  /** Component id → the voice that should be sounding now. */
  const tones = $derived.by(() => {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- built fresh each time, never mutated after
    const out = new Map<string, Voice>();
    if (run.state !== 'running') return out;
    const digital = simulation.view.latest?.digital;
    if (!digital) return out;
    const damaged = new Set(
      simulation.view.faults.filter((f) => f.severity === 'damage').flatMap((f) => f.components),
    );
    for (const component of editor.circuit.components) {
      if (damaged.has(component.id)) continue;
      const definition = definitions.component(component.definitionId);
      if (!definition || !makesSound(definition)) continue;
      const voice = soundingVoice(digital[component.id]);
      if (voice) out.set(component.id, voice);
    }
    return out;
  });

  $effect(() => audio.setTones(tones));

  // I2S audio (#270): every block an amplifier played, through the one shared context.
  $effect(() =>
    simulation.client.onMessages((event) => {
      if (event.type !== 'messages' || run.state !== 'running') return;
      for (const a of busAudio(event.messages)) audio.playSamples(a.component, a.samples, a.rate);
    }),
  );
  $effect(() => () => audio.setTones(new Map()));

  /** Relay id → energised, as last heard, to click on each change. */
  let relays = new Map<string, boolean>();
  $effect(() => {
    const digital = run.state === 'idle' ? undefined : simulation.view.latest?.digital;
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- bookkeeping, never rendered
    const next = new Map<string, boolean>();
    for (const component of editor.circuit.components) {
      if (definitions.component(component.definitionId)?.geometry.kind !== 'relay') continue;
      next.set(component.id, digital?.[component.id]?.energised === true);
    }
    let changed = false;
    for (const [id, energised] of next) if ((relays.get(id) ?? false) !== energised) changed = true;
    relays = next;
    if (changed) audio.click();
  });
</script>
