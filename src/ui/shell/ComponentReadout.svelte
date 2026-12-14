<!--
  Below a selected Component's Settings: its nominal and actual value (#78)
  and, during a Run, what a 7-segment display shows (#69) or which channels of
  an RGB LED are lit (#77), a motor's speed and direction (#74), a relay's
  contacts and a buzzer's tone (#76), and a household part's temperature,
  contacts or whether an inverter is running (ADR-0069), in words so colour
  or motion is never the only cue.
-->
<script lang="ts">
  import {
    definitions,
    motorSpeed,
    robotMotor,
    rpm,
    type Component,
    type ComponentDefinition,
  } from '../../model';
  import { audio } from '../audio/audio.svelte';
  import { makesSound, soundingVoice } from '../audio/sounding';
  import { formatNumber } from '../number-format';
  import { m } from '../../paraglide/messages.js';
  import { text } from '../componentText';
  import { simulation } from '../session.svelte';
  import { hasRun } from '../simulation/run-machine';
  import type { RunController } from '../simulation/run-controller.svelte';
  import { liveReadout } from './readout';
  import { robotReadout, robotState } from './robot-readout';
  import ToleranceReadout from './ToleranceReadout.svelte';

  interface Props {
    component: Component;
    definition: ComponentDefinition;
    run: RunController;
  }
  let { component, definition, run }: Props = $props();

  const sample = $derived(simulation.view.latest);
  const live = $derived(
    hasRun(run.state) && sample && (definition.lights?.length ?? 0) > 0
      ? liveReadout(component, definition, definitions, sample)
      : undefined,
  );

  /** A servo's arm angle during a Run (#75). */
  const servoAngle = $derived.by(() => {
    if (!hasRun(run.state) || definition.id !== 'servo') return undefined;
    const angle = sample?.digital?.[component.id]?.angle;
    return typeof angle === 'number' ? Math.round(angle) : undefined;
  });

  /** A DC motor's speed and direction (#74). */
  const motor = $derived.by(() => {
    if (!hasRun(run.state) || definition.geometry.kind !== 'dcMotor') return undefined;
    const emf = sample?.elements[`${component.id}/emf`]?.voltage;
    if (emf === undefined) return undefined;
    const revs = rpm(motorSpeed(emf));
    if (Math.abs(revs) < 20) return m['actuator.motor.stopped']();
    return m['actuator.motor.speed']({
      rpm: formatNumber(Math.round(Math.abs(revs))),
      direction: revs > 0 ? m['actuator.motor.clockwise']() : m['actuator.motor.anticlockwise'](),
    });
  });

  /** A Robot chassis' wheels and head (#206). */
  const robot = $derived.by(() => {
    if (!hasRun(run.state) || !definition.robot || !sample) return undefined;
    const state = robotState(component.id, sample, robotMotor(component.settings));
    return state && robotReadout(state);
  });

  /** A relay's contacts (#76). */
  const relayState = $derived.by(() => {
    if (!hasRun(run.state) || definition.geometry.kind !== 'relay') return undefined;
    return sample?.digital?.[component.id]?.energised === true
      ? m['actuator.relay.energised']()
      : m['actuator.relay.released']();
  });

  /** The tone of a buzzer, speaker or sound module (#76, ADR-0058), and whether sound is muted. */
  const buzzer = $derived.by(() => {
    if (!hasRun(run.state) || !makesSound(definition)) return undefined;
    const voice = soundingVoice(sample?.digital?.[component.id]);
    return voice
      ? m['actuator.buzzer.sounding']({ frequency: formatNumber(Math.round(voice.frequency)) })
      : m['actuator.buzzer.silent']();
  });

  /** Which step a step sequencer is on (ADR-0058). */
  const sequencerStep = $derived.by(() => {
    if (!hasRun(run.state) || definition.id !== 'step-sequencer') return undefined;
    const step = sample?.digital?.[component.id]?.step;
    return typeof step === 'number' && step > 0
      ? m['actuator.sound.step']({ step: String(step) })
      : undefined;
  });

  /** A Single-board computer's state (#178): booting, then running its Program. */
  const boardStatus = $derived.by(() => {
    if (!hasRun(run.state) || !definition.board?.bootTime) return undefined;
    const state = sample?.digital?.[component.id];
    if (!state) return undefined;
    if (state.booting === true) return m['board.status.booting']();
    return state.running === true ? m['board.status.running']() : m['board.status.stopped']();
  });

  /** A heating element's temperature, a thermostat's or time switch's contacts, an inverter (ADR-0069). */
  const household = $derived.by(() => {
    if (!hasRun(run.state) || definition.geometry.kind !== 'household') return [];
    const state = sample?.digital?.[component.id];
    if (!state) return [];
    const degrees = (value: number) => formatNumber(Math.round(value * 10) / 10);
    const lines: { id: string; text: string }[] = [];
    if (typeof state.temperature === 'number' && definition.id === 'heating-element')
      lines.push({
        id: 'temperature',
        text: m['household.readout.temperature']({ temperature: degrees(state.temperature) }),
      });
    if (typeof state.closed === 'boolean')
      lines.push({
        id: 'contacts',
        text: state.closed ? m['household.readout.closed']() : m['household.readout.open'](),
      });
    if (typeof state.sensed === 'number')
      lines.push({
        id: 'sensed',
        text: m['household.readout.sensed']({ temperature: degrees(state.sensed) }),
      });
    if (typeof state.running === 'boolean' && definition.id === 'inverter')
      lines.push({
        id: 'inverter',
        text: state.running ? m['household.readout.running']() : m['household.readout.stopped'](),
      });
    return lines;
  });

  const channelLabel = (primitive: string) => {
    const channel = definition.ratings?.ratedChannels?.find((c) => c.primitive === primitive);
    return channel ? text(channel.nameKey) : primitive;
  };
</script>

<ToleranceReadout {component} {definition} />

{#if servoAngle !== undefined}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    <p data-testid="servo-angle">{m['actuator.servo.angle']({ angle: String(servoAngle) })}</p>
  </section>
{/if}

{#if robot !== undefined}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    <p data-testid="robot-left-wheel">{robot.left}</p>
    <p data-testid="robot-right-wheel">{robot.right}</p>
    {#if robot.head !== undefined}
      <p data-testid="robot-head">{robot.head}</p>
    {/if}
  </section>
{/if}

{#if boardStatus !== undefined}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    <p data-testid="board-status" role="status">{boardStatus}</p>
  </section>
{/if}

{#if motor !== undefined || relayState !== undefined || buzzer !== undefined}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    {#if motor !== undefined}
      <p data-testid="motor-speed">{motor}</p>
    {/if}
    {#if relayState !== undefined}
      <p data-testid="relay-state">{relayState}</p>
    {/if}
    {#if buzzer !== undefined}
      <p data-testid="buzzer-state">{buzzer}</p>
      {#if sequencerStep !== undefined}
        <p data-testid="sequencer-step">{sequencerStep}</p>
      {/if}
      {#if audio.muted}
        <p class="muted">{m['actuator.buzzer.muted']()}</p>
      {/if}
    {/if}
  </section>
{/if}

{#if household.length > 0}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    {#each household as line (line.id)}
      <p data-testid="household-{line.id}">{line.text}</p>
    {/each}
  </section>
{/if}

{#if live && (live.display || live.lit)}
  <section class="readout" data-testid="live-readout">
    <h4>{m['panel.live.heading']()}</h4>
    {#if live.display}
      <p data-testid="display-shows" data-character={live.display.character ?? ''}>
        {#if live.display.character === ''}
          {m['panel.display.blank']()}
        {:else if live.display.character === null}
          {m['panel.display.unknown']({ segments: live.display.segments.join(' ') })}
        {:else}
          {m['panel.display.shows']({ character: live.display.character })}
        {/if}
        {#if live.display.point}
          {m['panel.display.point']()}
        {/if}
      </p>
    {/if}
    {#if live.lit}
      <p data-testid="lights-lit">
        {#if (definition.lights?.length ?? 0) === 1}
          <!-- One light (an LED or a lamp): lit or not, in words, so a screen reader can tell (#106). -->
          {live.lit.length > 0 ? m['panel.light.on']() : m['panel.light.off']()}
        {:else}
          {live.lit.length > 0
            ? m['panel.light.lit']({ channels: live.lit.map(channelLabel).join(', ') })
            : m['panel.light.none']()}
        {/if}
      </p>
    {/if}
  </section>
{/if}

<style>
  .readout {
    margin-top: var(--space-3);
  }

  h4 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-sm);
  }

  p {
    margin: 0 0 var(--space-1);
  }

  .muted {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
</style>
