import type { Runtime } from './interpreter';
import { arg, defineClass, module, object, osError, type PythonHost } from './modules';
import { arity, asInt, iterate } from './operations';
import { ENOENT, i2cAddress, piI2c, PI_I2C_BUS } from './pi-bus';
import {
  raise,
  truthy,
  type Args,
  type Gen,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * `RPLCD.i2c.CharLCD` on the Pi-style board (#227): an HD44780 character LCD
 * behind a PCF8574 I2C backpack, as `CharLCD('PCF8574', 0x27, cols=16, rows=2)`.
 * Every nibble goes over I2C as the real library sends it: the PCF8574's eight
 * outputs are RS, RW, E, the backlight and the LCD's D4–D7, and E is pulsed
 * high then low around each nibble. With nothing at the address the first
 * write raises `OSError: [Errno 121]`, as smbus2 does on a Pi. The character
 * LCD Component arrives with #229; until then nothing shows the text.
 */

// The PCF8574's pins, as RPLCD wires the backpack.
const RS = 0x01;
const E = 0x04;
const BACKLIGHT = 0x08;

// HD44780 commands.
const CLEAR = 0x01;
const HOME = 0x02;
const ENTRY_LEFT = 0x06;
const DISPLAY = 0x08;
const DISPLAY_ON = 0x04;
const CURSOR_ON = 0x02;
const BLINK_ON = 0x01;
const FUNCTION_4BIT_2LINE = 0x28;
const FUNCTION_4BIT_1LINE = 0x20;
const SET_CGRAM = 0x40;
const SET_DDRAM = 0x80;

const CURSOR_MODES: Readonly<Record<string, number>> = {
  hide: 0,
  line: CURSOR_ON,
  blink: BLINK_ON,
};

export function rplcdModule(host: PythonHost, rt: Runtime): PyModule {
  const i2c = piI2c(host, rt);

  const write = (self: PyObject, byte: number) => i2c.write(self.state.address as number, [byte]);
  const light = (self: PyObject) => (self.state.backlight ? BACKLIGHT : 0);
  /** One nibble (in the top four bits), latched by a pulse on E. */
  const nibble = (self: PyObject, value: number, mode: number) => {
    const out = (value & 0xf0) | mode | light(self);
    write(self, out | E);
    write(self, out & ~E);
  };
  const send = (self: PyObject, value: number, mode: number) => {
    nibble(self, value & 0xf0, mode);
    nibble(self, (value << 4) & 0xf0, mode);
  };
  const command = (self: PyObject, value: number) => send(self, value, 0);
  const displayControl = (self: PyObject) =>
    command(
      self,
      DISPLAY | (self.state.displayOn ? DISPLAY_ON : 0) | (self.state.cursorMode as number),
    );
  /** The display RAM address of a row and column (RPLCD's row offsets). */
  const moveTo = (self: PyObject, row: number, col: number) => {
    const cols = self.state.cols as number;
    const offsets = [0x00, 0x40, cols, 0x40 + cols];
    self.state.row = row;
    self.state.col = col;
    command(self, SET_DDRAM | ((offsets[row] ?? 0) + col));
  };
  function* clear(self: PyObject): Gen<Value> {
    command(self, CLEAR);
    self.state.row = 0;
    self.state.col = 0;
    // A clear takes the controller about 2 ms.
    yield* rt.sleep(0.002);
    return null;
  }
  const writeString = (self: PyObject, text: string) => {
    const rows = self.state.rows as number;
    const cols = self.state.cols as number;
    for (const ch of text) {
      if (ch === '\r') {
        moveTo(self, self.state.row as number, 0);
        continue;
      }
      if (ch === '\n') {
        moveTo(self, ((self.state.row as number) + 1) % rows, self.state.col as number);
        continue;
      }
      const code = ch.charCodeAt(0);
      send(self, code < 256 ? code : 0x3f, RS);
      const col = (self.state.col as number) + 1;
      if (col >= cols && self.state.autoLinebreaks)
        moveTo(self, ((self.state.row as number) + 1) % rows, 0);
      else self.state.col = col;
    }
  };
  const int = (v: Value, name: string) => Number(asInt(v, name));

  const CharLCD = defineClass(
    'CharLCD',
    function* (a: Args, cls): Gen<Value> {
      const expander = arg(a, 0, 'i2c_expander');
      if (expander !== 'PCF8574')
        raise('ValueError', 'only the PCF8574 expander is supported', 'pyValue', {
          name: 'i2c_expander',
        });
      const address = i2cAddress(arg(a, 1, 'address'), 'CharLCD');
      // Positional: expander_params, port, cols, rows (as RPLCD's signature).
      if (int(arg(a, 3, 'port') ?? BigInt(PI_I2C_BUS), 'CharLCD') !== PI_I2C_BUS)
        osError(ENOENT, 'ENOENT');
      const cols = int(arg(a, 4, 'cols') ?? 20n, 'CharLCD');
      const rows = int(arg(a, 5, 'rows') ?? 4n, 'CharLCD');
      if (!(cols >= 1 && cols <= 40 && rows >= 1 && rows <= 4))
        raise('ValueError', 'cols must be 1–40 and rows 1–4', 'pyValue', { name: 'CharLCD' });
      const backlight = a.keywords.get('backlight_enabled');
      const linebreaks = a.keywords.get('auto_linebreaks');
      const self = object(cls, {
        address,
        cols,
        rows,
        row: 0,
        col: 0,
        backlight: backlight === undefined ? true : truthy(backlight),
        autoLinebreaks: linebreaks === undefined ? true : truthy(linebreaks),
        displayOn: true,
        cursorMode: 0,
      });
      // The HD44780's wake-up into 4-bit mode: 0x3 three times, then 0x2.
      write(self, light(self));
      yield* rt.sleep(0.05);
      for (let i = 0; i < 3; i++) {
        nibble(self, 0x30, 0);
        yield* rt.sleep(0.0045);
      }
      nibble(self, 0x20, 0);
      command(self, rows > 1 ? FUNCTION_4BIT_2LINE : FUNCTION_4BIT_1LINE);
      displayControl(self);
      yield* clear(self);
      command(self, ENTRY_LEFT);
      return self;
    },
    {
      write_string: (self, a) => {
        const text = arity('write_string', a, 1)[0];
        if (typeof text !== 'string')
          return raise('TypeError', 'write_string needs a str', 'pyType', {
            operation: 'write_string',
          });
        writeString(self, text);
        return null;
      },
      clear: (self) => clear(self),
      *home(self): Gen<Value> {
        command(self, HOME);
        self.state.row = 0;
        self.state.col = 0;
        yield* rt.sleep(0.002);
        return null;
      },
      crlf: (self) => (writeString(self, '\r\n'), null),
      create_char: (self, a) => {
        const [location, bitmap] = arity('create_char', a, 2);
        const at = int(location!, 'create_char');
        if (at < 0 || at > 7)
          raise('ValueError', 'location must be 0–7', 'pyValue', { name: 'create_char' });
        const rows = [...iterate(bitmap!)].map((v) => int(v, 'create_char') & 0x1f);
        if (rows.length !== 8)
          raise('ValueError', 'bitmap must have 8 rows', 'pyValue', { name: 'create_char' });
        command(self, SET_CGRAM | (at << 3));
        for (const row of rows) send(self, row, RS);
        moveTo(self, self.state.row as number, self.state.col as number);
        return null;
      },
      close: (self, a) => {
        const wipe = arg(a, 0, 'clear');
        if (wipe !== undefined && truthy(wipe)) return clear(self);
        return null;
      },
    },
    {
      properties: {
        cursor_pos: {
          get: (self) => ({
            kind: 'tuple',
            items: [BigInt(self.state.row as number), BigInt(self.state.col as number)],
          }),
          set: (self, v) => {
            const [row, col] = [...iterate(v)].map((n) => int(n, 'cursor_pos'));
            if (
              row === undefined ||
              col === undefined ||
              row < 0 ||
              row >= (self.state.rows as number) ||
              col < 0 ||
              col >= (self.state.cols as number)
            )
              raise('ValueError', 'cursor position is outside the display', 'pyValue', {
                name: 'cursor_pos',
              });
            moveTo(self, row, col);
            return null;
          },
        },
        backlight_enabled: {
          get: (self) => self.state.backlight as boolean,
          set: (self, v) => {
            self.state.backlight = truthy(v);
            write(self, light(self));
            return null;
          },
        },
        display_enabled: {
          get: (self) => self.state.displayOn as boolean,
          set: (self, v) => {
            self.state.displayOn = truthy(v);
            displayControl(self);
            return null;
          },
        },
        cursor_mode: {
          get: (self) =>
            Object.entries(CURSOR_MODES).find(([, m]) => m === self.state.cursorMode)?.[0] ??
            'hide',
          set: (self, v) => {
            const mode = typeof v === 'string' ? CURSOR_MODES[v] : undefined;
            if (mode === undefined)
              raise('ValueError', 'cursor_mode must be hide, line or blink', 'pyValue', {
                name: 'cursor_mode',
              });
            self.state.cursorMode = mode;
            displayControl(self);
            return null;
          },
        },
      },
    },
  );
  return module('RPLCD.i2c', { CharLCD });
}
