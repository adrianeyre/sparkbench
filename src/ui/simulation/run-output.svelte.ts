import type { DecodedBusByte } from '../../model/checks/types';
import type { SimulationClient } from './client';
import {
  RunOutputLog,
  type BusFrameEntry,
  type NetworkRequest,
  type PointerState,
  type RadioRecord,
  type RunOutputSnapshot,
  type ScreenState,
  type SdCardState,
} from './run-output';

/**
 * The Run's screens, network requests and serial text (see `run-output.ts`)
 * as Svelte state. The scene reads `screens` each frame for the OLED
 * textures; the Network monitor lists `requests`; the SD card panel lists
 * `sdCards` (#248); Step checks read them all.
 */
export class RunOutput implements RunOutputSnapshot {
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  serial: ReadonlyMap<string, string> = $state.raw(new Map());
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  screens: ReadonlyMap<string, ScreenState> = $state.raw(new Map());
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  leds: ReadonlyMap<string, readonly number[]> = $state.raw(new Map());
  requests: readonly NetworkRequest[] = $state.raw([]);
  /** RS-485 and CAN frames (#270). */
  frames: readonly BusFrameEntry[] = $state.raw([]);
  // #279: the pretend computer a native-USB board types into.
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  typed: ReadonlyMap<string, string> = $state.raw(new Map());
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  pointers: ReadonlyMap<string, PointerState> = $state.raw(new Map());
  /** Whether the pretend computer panel is open. */
  computerOpen = $state(false);
  /** Bytes decoded from the Run's bus messages, for the decoded-byte Step check (#249). */
  decoded: readonly DecodedBusByte[] = $state.raw([]);
  // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
  sdCards: ReadonlyMap<string, SdCardState> = $state.raw(new Map());
  /** The Radio link's messages (#223), for the Network monitor's radio list. */
  radio: readonly RadioRecord[] = $state.raw([]);
  /** Whether the Network monitor panel is open. */
  networkOpen = $state(false);
  /** Whether the SD card panel is open (#248). */
  sdCardOpen = $state(false);
  readonly #log = new RunOutputLog();

  constructor(client: SimulationClient) {
    client.onMessages((event) => {
      if (event.type === 'clear') {
        this.#log.clear();
        this.#publish();
      } else if (this.#log.append(event.messages)) {
        this.#publish();
      }
    });
  }

  /** Clears the Network monitor's list (the Clear button). */
  clearRequests(): void {
    this.#log.clearRequests();
    this.requests = [];
    this.frames = [];
    this.radio = [];
  }

  #publish(): void {
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.serial = new Map(this.#log.serial);
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.screens = new Map(this.#log.screens);
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.leds = new Map(this.#log.leds);
    this.requests = [...this.#log.requests];
    this.frames = [...this.#log.frames];
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.typed = new Map(this.#log.typed);
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.pointers = new Map(this.#log.pointers);
    this.decoded = [...this.#log.decoded];
    // eslint-disable-next-line svelte/prefer-svelte-reactivity -- replaced immutably in $state.raw
    this.sdCards = new Map(this.#log.sdCards);
    this.radio = [...this.#log.radio];
  }
}
