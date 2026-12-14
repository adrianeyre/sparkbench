import { AUDIO_SPI_DEVICE, type ComponentDefinition } from '../../model';
import type { DigitalMessage, DigitalState } from '../../sim/digital';
import { VOICE_WAVES, type Voice } from './audio.svelte';

/**
 * Which Components make sounds, and what one is sounding during a Run, from
 * its digital state: buzzers and transducers (#76) and sound modules
 * (ADR-0058). Pure, so the Bench sounds and the readout agree.
 */

/** True for a Component whose solver block reports a tone. */
export function makesSound(definition: ComponentDefinition): boolean {
  return definition.electrical.some(
    (p) =>
      p.kind === 'digitalBlock' &&
      // An ESC beeps through its motor (#288, ADR-0100).
      (p.logic === 'buzzer' ||
        p.logic === 'soundModule' ||
        p.logic === 'esc' ||
        // #287 audio modules: the ISD1820 recorder and the VS1053 decoder report a tone too.
        p.logic === 'isd1820' ||
        (p.logic === 'spiDevice' && p.params?.device === AUDIO_SPI_DEVICE.vs1053)),
  );
}

/**
 * The voice a Component is sounding, or null when silent. A sound module or
 * active buzzer sounds while powered; a driven transducer while the drive
 * keeps coming (it is only powered for half of each cycle).
 */
export function soundingVoice(state: DigitalState | undefined): Voice | null {
  const frequency = Number(state?.tone ?? 0);
  if (!(frequency > 0) || (state?.powered !== true && state?.driven !== true)) return null;
  const wave = VOICE_WAVES[Number(state?.wave ?? 0)] ?? 'square';
  const volume = typeof state?.volume === 'number' ? state.volume : 1;
  return { frequency, wave, volume };
}

/** Samples I2S amplifiers played (#270), from a batch of Run messages, oldest first. */
export function busAudio(
  messages: readonly DigitalMessage[],
): { component: string; rate: number; samples: readonly number[] }[] {
  return messages.flatMap((m) =>
    m.type === 'audio' ? [{ component: m.component, rate: m.rate, samples: m.samples }] : [],
  );
}
