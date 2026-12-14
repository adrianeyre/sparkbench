import { frameLit, type ScreenFormat } from '../../model';
import type { DecodedBusByte } from '../../model/checks/types';
import { decodeTrace } from '../instruments/bus-decode';
import type { DigitalMessage } from '../../sim/digital';
import type { SdCardFile } from '../../sim/sd-card';
import type { RadioLinkKind, RadioLoss } from '../../sim/radio';

/**
 * What a Run's boards produced besides serial lines (ADR-0063, ADR-0064):
 * the latest frame of each OLED screen (#173), the requests to the pretend
 * server for the Network monitor (#179), each board's serial text for
 * Step checks (#184), and the files on each microSD card (#248). Framework-free, so it is tested in Node;
 * `run-output.svelte.ts` adapts it. Like serial output it belongs to the Run
 * (ADR-0016): starting a Run and Reset clear it.
 */

/** A screen as last sent (#173, #229–#232): its pixels in `format`'s layout. */
export interface ScreenState {
  readonly component: string;
  readonly time: number;
  /** Base64 of the frame bytes (see `model/screen-frame.ts`). */
  readonly frame: string;
  readonly width: number;
  readonly height: number;
  /** SSD1306 page layout ('mono', the default), one palette index a pixel, or RGB565. */
  readonly format?: ScreenFormat;
  readonly palette?: readonly number[];
  readonly on: boolean;
  readonly inverted: boolean;
  /** The text printed into this frame. */
  readonly text: string;
  /** Whether anything shows: switched on with a pixel lit (or inverted). */
  readonly lit: boolean;
}

/** One request a board made to the pretend server. */
export interface NetworkRequest {
  /** Unique and increasing, for keyed lists. */
  readonly id: number;
  readonly time: number;
  readonly component: string;
  readonly method: 'GET' | 'POST';
  readonly path: string;
  readonly body: string;
  readonly status: number;
}

/** One RS-485 or CAN frame for the Network monitor (#270). */
export interface BusFrameEntry {
  /** Unique and increasing, for keyed lists. */
  readonly id: number;
  readonly time: number;
  /** The sending Component. */
  readonly component: string;
  readonly bus: 'rs485' | 'can';
  /** A CAN frame's identifier, and whether it is extended or a remote request. */
  readonly canId?: number;
  readonly extended?: boolean;
  readonly remote?: boolean;
  readonly bytes: readonly number[];
  readonly receivers: number;
  /** Why it was lost, or null. */
  readonly lost: string | null;
}

/** A microSD card module's card as last sent (#248): its files and folders. */
export interface SdCardState {
  readonly component: string;
  readonly time: number;
  readonly inserted: boolean;
  readonly files: readonly SdCardFile[];
  readonly folders: readonly string[];
}

/** One message over the Radio link (#223, ADR-0084), for the Network monitor's radio list. */
export interface RadioRecord {
  /** Unique and increasing, for keyed lists. */
  readonly id: number;
  readonly time: number;
  readonly link: RadioLinkKind;
  /** The sending module's Component id, or `phone` for the pretend phone. */
  readonly from: string;
  /** The receiving modules (or `phone`); none when it was lost. */
  readonly to: readonly string[];
  readonly bytes: readonly number[];
  /** Why it was lost, when it was. */
  readonly lost?: RadioLoss;
}

/** What Step checks read (#184). */
export interface RunOutputSnapshot {
  /** Each board's serial text (the latest part, at most `SERIAL_TEXT_KEPT` characters). */
  readonly serial: ReadonlyMap<string, string>;
  readonly screens: ReadonlyMap<string, ScreenState>;
  /** Each addressable-LED chain's colours (#233), 0xRRGGBB. */
  readonly leds: ReadonlyMap<string, readonly number[]>;
  readonly requests: readonly NetworkRequest[];
  /** Bytes the logic analyser's decoders find in the Run's bus messages (#249), oldest first. */
  readonly decoded: readonly DecodedBusByte[];
  /** Each microSD card module's files (#248). */
  readonly sdCards: ReadonlyMap<string, SdCardState>;
  /** The Radio link's messages (#223), newest last. */
  readonly radio: readonly RadioRecord[];
  /** #279: what each native-USB board typed into the pretend computer's text box. */
  readonly typed?: ReadonlyMap<string, string>;
  /** #279: where each native-USB board moved the pretend computer's pointer. */
  readonly pointers?: ReadonlyMap<string, PointerState>;
}

/** #279: the pretend computer's pointer, moved by a board's `Mouse` (0,0 is the middle). */
export interface PointerState {
  readonly x: number;
  readonly y: number;
  readonly clicks: number;
  readonly wheel: number;
}

/** The text box after typing `keys` into `text`: a backspace ('\b') deletes the last character. */
export function typeInto(text: string, keys: string): string {
  let out = text;
  for (const key of keys) out = key === '\b' ? out.slice(0, -1) : out + key;
  return out.slice(-SERIAL_TEXT_KEPT);
}

export const NETWORK_MAX_REQUESTS = 200;
/** RS-485 and CAN frames the Network monitor keeps (#270). */
export const NETWORK_MAX_FRAMES = 200;
export const SERIAL_TEXT_KEPT = 4000;
/** Decoded bus bytes kept for Step checks (#249); the oldest go first. */
export const DECODED_BYTES_KEPT = 4000;

/** Whether a screen shows anything: switched on and at least one pixel lit (or inverted). */
export function screenLit(
  screen: Pick<ScreenState, 'on' | 'inverted' | 'frame'> &
    Partial<Pick<ScreenState, 'width' | 'height' | 'format' | 'palette'>>,
): boolean {
  return frameLit({ ...screen, width: screen.width ?? 128, height: screen.height ?? 64 });
}

export class RunOutputLog implements RunOutputSnapshot {
  readonly #serial = new Map<string, string>();
  readonly #screens = new Map<string, ScreenState>();
  readonly #leds = new Map<string, readonly number[]>();
  readonly #sdCards = new Map<string, SdCardState>();
  #requests: NetworkRequest[] = [];
  #decoded: DecodedBusByte[] = [];
  #radio: RadioRecord[] = [];
  readonly #typed = new Map<string, string>();
  readonly #pointers = new Map<string, PointerState>();
  #frames: BusFrameEntry[] = [];
  #next = 1;
  readonly maxRequests: number;

  constructor(maxRequests = NETWORK_MAX_REQUESTS) {
    this.maxRequests = maxRequests;
  }

  get serial(): ReadonlyMap<string, string> {
    return this.#serial;
  }

  get screens(): ReadonlyMap<string, ScreenState> {
    return this.#screens;
  }

  get leds(): ReadonlyMap<string, readonly number[]> {
    return this.#leds;
  }

  get requests(): readonly NetworkRequest[] {
    return this.#requests;
  }

  /** RS-485 and CAN frames, oldest first (#270). */
  get frames(): readonly BusFrameEntry[] {
    return this.#frames;
  }

  get typed(): ReadonlyMap<string, string> {
    return this.#typed;
  }

  get pointers(): ReadonlyMap<string, PointerState> {
    return this.#pointers;
  }

  get decoded(): readonly DecodedBusByte[] {
    return this.#decoded;
  }

  get sdCards(): ReadonlyMap<string, SdCardState> {
    return this.#sdCards;
  }

  get radio(): readonly RadioRecord[] {
    return this.#radio;
  }

  /** Adds a snapshot's messages; true when anything here changed. */
  append(messages: readonly DigitalMessage[]): boolean {
    let changed = false;
    for (const message of messages) {
      switch (message.type) {
        case 'serial': {
          const text = (this.#serial.get(message.component) ?? '') + message.text;
          this.#serial.set(message.component, text.slice(-SERIAL_TEXT_KEPT));
          changed = true;
          break;
        }
        case 'screen':
          this.#screens.set(message.component, {
            lit: screenLit(message),
            component: message.component,
            time: message.time,
            frame: message.frame,
            width: message.width,
            height: message.height,
            ...(message.format !== undefined && { format: message.format }),
            ...(message.palette !== undefined && { palette: message.palette }),
            on: message.on,
            inverted: message.inverted,
            text: message.text,
          });
          changed = true;
          break;
        case 'leds':
          this.#leds.set(message.component, message.colours);
          changed = true;
          break;
        case 'sdCard':
          this.#sdCards.set(message.component, {
            component: message.component,
            time: message.time,
            inserted: message.inserted,
            files: message.files,
            folders: message.folders,
          });
          changed = true;
          break;
        case 'network':
          this.#requests.push({
            id: this.#next++,
            time: message.time,
            component: message.component,
            method: message.method,
            path: message.path,
            body: message.body,
            status: message.status,
          });
          if (this.#requests.length > this.maxRequests)
            this.#requests = this.#requests.slice(-this.maxRequests);
          changed = true;
          break;
        case 'busFrame': {
          const f = message.frame;
          this.#frames.push({
            id: this.#next++,
            time: f.time,
            component: f.component,
            bus: f.bus,
            ...(f.id !== undefined && { canId: f.id }),
            ...(f.extended !== undefined && { extended: f.extended }),
            ...(f.remote !== undefined && { remote: f.remote }),
            bytes: f.bytes,
            receivers: f.receivers,
            lost: f.lost,
          });
          if (this.#frames.length > NETWORK_MAX_FRAMES)
            this.#frames = this.#frames.slice(-NETWORK_MAX_FRAMES);
          changed = true;
          break;
        }
        // #279: a native-USB board's keyboard and mouse.
        case 'keyboard':
          this.#typed.set(
            message.component,
            typeInto(this.#typed.get(message.component) ?? '', message.text),
          );
          changed = true;
          break;
        case 'mouse': {
          const p = this.#pointers.get(message.component) ?? { x: 0, y: 0, clicks: 0, wheel: 0 };
          this.#pointers.set(message.component, {
            x: p.x + message.dx,
            y: p.y + message.dy,
            clicks: p.clicks + message.clicks,
            wheel: p.wheel + message.wheel,
          });
          changed = true;
          break;
        }
        case 'busTrace': {
          const before = this.#decoded.length;
          for (const trace of message.traces)
            for (const d of decodeTrace(trace))
              if (d.value !== null)
                this.#decoded.push({ protocol: d.protocol, value: d.value, nets: d.nets });
          if (this.#decoded.length === before) break;
          if (this.#decoded.length > DECODED_BYTES_KEPT)
            this.#decoded = this.#decoded.slice(-DECODED_BYTES_KEPT);
          changed = true;
          break;
        }
        case 'radio':
          this.#radio.push({
            id: this.#next++,
            time: message.time ?? 0,
            link: message.link,
            from: message.from,
            to: message.to,
            bytes: message.bytes,
            ...(message.lost !== undefined && { lost: message.lost }),
          });
          if (this.#radio.length > this.maxRequests)
            this.#radio = this.#radio.slice(-this.maxRequests);
          changed = true;
          break;
        default:
          break;
      }
    }
    return changed;
  }

  /** Empties the Network monitor's list; the server keeps what it stored. */
  clearRequests(): void {
    this.#requests = [];
    this.#frames = [];
    this.#radio = [];
  }

  clear(): void {
    this.#serial.clear();
    this.#screens.clear();
    this.#leds.clear();
    this.#sdCards.clear();
    this.#requests = [];
    this.#decoded = [];
    this.#radio = [];
    this.#typed.clear();
    this.#pointers.clear();
    this.#frames = [];
  }
}
