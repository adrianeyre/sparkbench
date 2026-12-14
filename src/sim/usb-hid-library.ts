import type { BoardProfile } from '../model';
import type { LogicContext } from './logic';
import type { HostArg } from './mcu';
import { DIGI_KEYS, KEYBOARD_KEYS } from './mcu/usb-hid-classes';

/**
 * The board's side of the native-USB keyboard and mouse libraries (#279):
 * `Keyboard`, `Mouse` (the Arduino core's, on the Pro Micro- and Due-style
 * boards) and `DigiKeyboard` (the Digispark-style board's). What a board
 * types goes to the page as `keyboard` messages, which the pretend
 * computer's text box shows; pointer moves and clicks as `mouse` messages.
 * As on a real computer, a key typed while Ctrl, Alt or the GUI key is held
 * is a shortcut, not text, so it adds nothing to the text box.
 */

/** What the board lends the library. */
export interface UsbHidHost {
  readonly profile: BoardProfile;
  ctx(): LogicContext;
}

const num = (a: HostArg | undefined, fallback = 0): number =>
  typeof a === 'number' ? a : fallback;
const str = (a: HostArg | undefined): string =>
  typeof a === 'string' ? a : typeof a === 'number' ? String(a) : '';

/** Modifier keys (Keyboard.h numbering): Ctrl, Shift, Alt and GUI on each side. */
const isModifier = (key: number) => key >= 0x80 && key <= 0x87;
const SHIFTS = new Set([KEYBOARD_KEYS.KEY_LEFT_SHIFT!, KEYBOARD_KEYS.KEY_RIGHT_SHIFT!]);

/** The text a Keyboard.h key adds, given whether Shift is held: '' for one that types nothing. */
export function keyboardText(key: number, shift: boolean): string {
  if (key === KEYBOARD_KEYS.KEY_RETURN || key === 10) return '\n';
  if (key === KEYBOARD_KEYS.KEY_BACKSPACE || key === 8) return '\b';
  if (key === KEYBOARD_KEYS.KEY_TAB || key === 9) return '\t';
  if (key < 0x20 || key > 0x7e) return '';
  const c = String.fromCharCode(key);
  return shift ? c.toUpperCase() : c;
}

/** The text a DigiKeyboard usage code adds with its modifier bits: '' for one that types nothing. */
export function digiKeyText(key: number, modifiers: number): string {
  // Ctrl, Alt or GUI held: a shortcut.
  if (modifiers & 0b1101_1101) return '';
  const shift = (modifiers & (DIGI_KEYS.MOD_SHIFT_LEFT! | DIGI_KEYS.MOD_SHIFT_RIGHT!)) !== 0;
  if (key >= 4 && key <= 29) {
    const c = String.fromCharCode(97 + key - 4);
    return shift ? c.toUpperCase() : c;
  }
  if (key >= 30 && key <= 38) return String(key - 29);
  if (key === 39) return '0';
  if (key === 40) return '\n';
  if (key === 42) return '\b';
  if (key === 43) return '\t';
  if (key === 44) return ' ';
  return '';
}

export function usbHidLibrary(host: UsbHidHost) {
  /** Keys held down (Keyboard.press). */
  const held = new Set<number>();
  /** Mouse buttons held down (Mouse.press). */
  let buttons = 0;
  /** A DigiKeyboard.delay in progress: when it ends (s). */
  let delayUntil: number | null = null;

  const type = (text: string, time: number) => {
    if (text !== '') host.ctx().message({ type: 'keyboard', text, time });
  };
  const shortcut = () => [...held].some((k) => isModifier(k) && !SHIFTS.has(k));
  const shift = () => [...held].some((k) => SHIFTS.has(k));
  const mouse = (dx: number, dy: number, wheel: number, clicks: number, time: number) =>
    host.ctx().message({ type: 'mouse', dx, dy, wheel, clicks, time });

  const keyboard = (m: string, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'begin':
      case 'end':
        held.clear();
        return 0;
      case 'press': {
        const key = num(args[0]);
        if (!isModifier(key) && !shortcut()) type(keyboardText(key, shift()), time);
        held.add(key);
        return 1;
      }
      case 'release':
        held.delete(num(args[0]));
        return 1;
      case 'releaseAll':
        held.clear();
        return 0;
      case 'write': {
        const key = num(args[0]);
        if (!shortcut()) type(keyboardText(key, shift()), time);
        return 1;
      }
      case 'print':
      case 'println': {
        const text = str(args[0]) + (m === 'println' ? '\n' : '');
        if (!shortcut()) type(text.replace(/\r/g, ''), time);
        return text.length;
      }
    }
    return undefined;
  };

  const mouseCall = (m: string, args: readonly HostArg[], time: number) => {
    const button = num(args[0], 1);
    switch (m) {
      case 'begin':
      case 'end':
        buttons = 0;
        return 0;
      case 'move':
        mouse(num(args[0]), num(args[1]), num(args[2]), 0, time);
        return 0;
      case 'click':
        mouse(0, 0, 0, button & 1 ? 1 : 0, time);
        return 0;
      case 'press':
        buttons |= button;
        return 0;
      case 'release':
        // Letting go of the left button finishes a click.
        if (buttons & button & 1) mouse(0, 0, 0, 1, time);
        buttons &= ~button;
        return 0;
      case 'isPressed':
        return buttons & button ? 1 : 0;
    }
    return undefined;
  };

  const digiKeyboard = (m: string, args: readonly HostArg[], time: number) => {
    switch (m) {
      case 'sendKeyStroke':
      case 'sendKeyPress':
        type(digiKeyText(num(args[0]), num(args[1])), time);
        return 0;
      case 'print':
      case 'println': {
        const text = str(args[0]) + (m === 'println' ? '\n' : '');
        type(text.replace(/\r/g, ''), time);
        return text.length;
      }
      case 'write':
        type(keyboardText(num(args[0]), false), time);
        return 1;
      case 'update':
        return 0;
      case 'delay': {
        // Keeps USB alive while it waits: the Program carries on when the time is up.
        if (delayUntil === null) delayUntil = time + Math.max(0, num(args[0])) / 1000;
        if (time + 1e-9 < delayUntil) return { wait: delayUntil };
        delayUntil = null;
        return 0;
      }
    }
    return undefined;
  };

  return {
    /** A call to one of these libraries, or undefined if it isn't one. */
    call(cls: string, m: string, args: readonly HostArg[], time: number) {
      if (!host.profile.usbHid) return undefined;
      if (cls === 'Keyboard_') return keyboard(m, args, time);
      if (cls === 'Mouse_') return mouseCall(m, args, time);
      if (cls === 'DigiKeyboardDevice') return digiKeyboard(m, args, time);
      return undefined;
    },
    reset() {
      held.clear();
      buttons = 0;
      delayUntil = null;
    },
  };
}
