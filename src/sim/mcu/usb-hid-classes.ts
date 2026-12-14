import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The native-USB keyboard and mouse libraries (#279): `Keyboard.h` and
 * `Mouse.h` as the Arduino core has them for boards with native USB (the
 * Pro Micro- and Due-style boards), and the Digispark's `DigiKeyboard.h`.
 * Each is only on the boards that list it (`boardOnly`). What they type
 * reaches the pretend computer's text box; the board side is
 * `src/sim/usb-hid-library.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => (min === undefined ? { args, returns } : { args, returns, min });

const int = (value: number) => ({ value, type: 'int' as const });

/** `Keyboard.h`'s special keys, as the Arduino core numbers them. */
export const KEYBOARD_KEYS: Readonly<Record<string, number>> = {
  KEY_LEFT_CTRL: 0x80,
  KEY_LEFT_SHIFT: 0x81,
  KEY_LEFT_ALT: 0x82,
  KEY_LEFT_GUI: 0x83,
  KEY_RIGHT_CTRL: 0x84,
  KEY_RIGHT_SHIFT: 0x85,
  KEY_RIGHT_ALT: 0x86,
  KEY_RIGHT_GUI: 0x87,
  KEY_UP_ARROW: 0xda,
  KEY_DOWN_ARROW: 0xd9,
  KEY_LEFT_ARROW: 0xd8,
  KEY_RIGHT_ARROW: 0xd7,
  KEY_BACKSPACE: 0xb2,
  KEY_TAB: 0xb3,
  KEY_RETURN: 0xb0,
  KEY_ESC: 0xb1,
  KEY_INSERT: 0xd1,
  KEY_DELETE: 0xd4,
  KEY_PAGE_UP: 0xd3,
  KEY_PAGE_DOWN: 0xd6,
  KEY_HOME: 0xd2,
  KEY_END: 0xd5,
  KEY_CAPS_LOCK: 0xc1,
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`KEY_F${i + 1}`, 0xc2 + i])),
};

/** `DigiKeyboard.h`'s USB usage codes (the key, not the character) and modifier bits. */
export const DIGI_KEYS: Readonly<Record<string, number>> = {
  ...Object.fromEntries(
    Array.from({ length: 26 }, (_, i) => [`KEY_${String.fromCharCode(65 + i)}`, 4 + i]),
  ),
  ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`KEY_${i + 1}`, 30 + i])),
  KEY_0: 39,
  KEY_ENTER: 40,
  KEY_SPACE: 44,
  KEY_ARROW_RIGHT: 0x4f,
  KEY_ARROW_LEFT: 0x50,
  KEY_ARROW_DOWN: 0x51,
  KEY_ARROW_UP: 0x52,
  ...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`KEY_F${i + 1}`, 58 + i])),
  MOD_CONTROL_LEFT: 1 << 0,
  MOD_SHIFT_LEFT: 1 << 1,
  MOD_ALT_LEFT: 1 << 2,
  MOD_GUI_LEFT: 1 << 3,
  MOD_CONTROL_RIGHT: 1 << 4,
  MOD_SHIFT_RIGHT: 1 << 5,
  MOD_ALT_RIGHT: 1 << 6,
  MOD_GUI_RIGHT: 1 << 7,
};

export const USB_HID_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  Keyboard: {
    boardOnly: true,
    objects: { Keyboard: 'Keyboard_' },
    constants: Object.fromEntries(Object.entries(KEYBOARD_KEYS).map(([k, v]) => [k, int(v)])),
  },
  Mouse: {
    boardOnly: true,
    objects: { Mouse: 'Mouse_' },
    constants: { MOUSE_LEFT: int(1), MOUSE_RIGHT: int(2), MOUSE_MIDDLE: int(4) },
  },
  DigiKeyboard: {
    boardOnly: true,
    objects: { DigiKeyboard: 'DigiKeyboardDevice' },
    constants: Object.fromEntries(Object.entries(DIGI_KEYS).map(([k, v]) => [k, int(v)])),
  },
};

export const USB_HID_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** `Keyboard` (Keyboard.h): types into the computer the board is plugged into. */
  Keyboard_: {
    header: 'Keyboard',
    methods: {
      begin: sig([]),
      end: sig([]),
      press: sig(['int'], 'int'),
      release: sig(['int'], 'int'),
      releaseAll: sig([]),
      write: sig(['int'], 'int'),
      print: sig(['String'], 'int'),
      println: sig(['String'], 'int', 0),
    },
  },
  /** `Mouse` (Mouse.h): moves the computer's pointer and clicks its buttons. */
  Mouse_: {
    header: 'Mouse',
    methods: {
      begin: sig([]),
      end: sig([]),
      click: sig(['int'], 'void', 0),
      move: sig(['int', 'int', 'int'], 'void', 2),
      press: sig(['int'], 'void', 0),
      release: sig(['int'], 'void', 0),
      isPressed: sig(['int'], 'bool', 0),
    },
  },
  /** `DigiKeyboard` (DigiKeyboard.h): the Digispark's software USB keyboard. */
  DigiKeyboardDevice: {
    header: 'DigiKeyboard',
    methods: {
      sendKeyStroke: sig(['int', 'int'], 'void', 1),
      sendKeyPress: sig(['int', 'int'], 'void', 1),
      print: sig(['String'], 'int'),
      println: sig(['String'], 'int', 0),
      write: sig(['int'], 'int'),
      delay: sig(['long']),
      update: sig([]),
    },
  },
};
