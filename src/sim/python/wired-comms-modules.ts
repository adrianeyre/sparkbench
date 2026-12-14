import type { ClockWire } from '../wired-comms-libraries';
import { hostArray } from '../mcu/machine';
import { MCP } from '../wired-comms';
import {
  MCP_CAN_CLOCKS,
  MCP_CAN_SPEEDS,
  MODBUS,
  MODBUS_TIMEOUT,
  Mcp2515Driver,
  Pn532Driver,
  RDM6300_GONE,
  Tea5767Driver,
  modbusCrc,
  modbusParse,
  modbusRequest,
  pn532I2c,
  pn532Spi,
  rdm6300Parse,
} from '../wired-comms-libraries';
import { pn532Frame, pn532Unframe } from '../wired-comms';
import type { Runtime } from './interpreter';
import {
  arg,
  checkPin,
  defineClass,
  module,
  object,
  pinNumber,
  type Objects,
  type PythonBoard,
  type PythonHost,
  type SpiBus,
} from './modules';
import { asInt, asNumber, toBytes } from './operations';
import {
  PyError,
  raise,
  truthy,
  type Args,
  type Gen,
  type PyModule,
  type PyObject,
  type Value,
} from './values';

/**
 * The wired and network comms drivers for Python boards (#286), with the
 * calls of the drivers people use, on the same drivers as the C libraries
 * (`wired-comms-libraries.ts`):
 *
 * - `mcp2515` (after jxltom's micropython-mcp2515): `CAN(spi, cs)`,
 *   `setBitrate`, `setNormalMode`, `sendMessage(CANFrame(…))`, `readMessage()`;
 * - `umodbus.serial` (brainelectronics' micropython-modbus): `Serial`, a
 *   Modbus RTU master, and `ModbusRTU`, a slave, on a `machine.UART` with an
 *   RS-485 module's DE/RE on `ctrl_pin`;
 * - `wiznet5k`: `WIZNET5K(spi, cs, rst)`, as WIZnet's MicroPython builds
 *   have it as `network.WIZNET5K`, after which `urequests` reaches the
 *   pretend server over the cable;
 * - `pn532` (after Adafruit's PN532 driver): `PN532_I2C`, `PN532_SPI`, `PN532_UART`;
 * - `rdm6300`: `Rdm6300(uart)`, modelled on arduino12's Arduino library
 *   (there is no common MicroPython one);
 * - `TEA5767` (alankrantas' micropython-TEA5767): `Radio(i2c, freq=…)`.
 */

export const WIRED_COMMS_PYTHON_MODULES = [
  'mcp2515',
  'umodbus.serial',
  'wiznet5k',
  'pn532',
  'rdm6300',
  'TEA5767',
] as const;

const int = (n: number): Value => BigInt(Math.trunc(n));
const tuple = (items: readonly Value[]): Value => ({ kind: 'tuple', items: [...items] });
const list = (items: readonly Value[]): Value => ({ kind: 'list', items: [...items] });
const bytesValue = (data: readonly number[]): Value => ({
  kind: 'bytes',
  data: String.fromCharCode(...data.map((b) => b & 0xff)),
});
const ints = (v: Value, name: string): number[] => {
  if (v !== null && typeof v === 'object' && (v.kind === 'list' || v.kind === 'tuple'))
    return v.items.map((x) => Number(asInt(x, name)) & 0xff);
  return [...toBytes(v, name)].map((c) => c.charCodeAt(0));
};
const intOr = (v: Value | undefined, name: string, fallback: number) =>
  v === undefined || v === null ? fallback : Number(asInt(v, name));

/** An OSError with a message, as the drivers raise it. */
const osErrorText = (message: string, errno = 5): never => {
  throw new PyError({
    kind: 'exception',
    type: 'OSError',
    args: [message],
    report: { code: 'pyOS', data: { errno } },
  });
};

/** The SPI bus a `machine.SPI` (or `SoftSPI`) object stands for. */
function spiBusOf(v: Value | undefined, name: string): SpiBus {
  if (v !== null && typeof v === 'object' && v.kind === 'object' && typeof v.state.bus === 'object')
    return v.state.bus as SpiBus;
  return raise('TypeError', `${name} needs an SPI object`, 'pyType', { operation: name });
}

/** The driver's I2C argument: a `machine.I2C` or `SoftI2C`. */
function needsI2c(v: Value | undefined, name: string): void {
  const ok =
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    (v.cls.name === 'I2C' || v.cls.name === 'SoftI2C');
  if (!ok) raise('TypeError', `${name} needs an I2C object`, 'pyType', { operation: name });
}

/** The board's `Wire`, as `machine.I2C` reaches it. */
function wireOf(host: PythonHost, rt: Runtime): ClockWire {
  const lib = (name: string, args: readonly (number | string)[] = []) =>
    host.library?.(name, 0, args, rt.now());
  return {
    begin: () => lib('TwoWire.begin'),
    write(address, bytes) {
      if (!host.library) return 4;
      lib('TwoWire.beginTransmission', [address]);
      for (const b of bytes) lib('TwoWire.write', [b & 0xff]);
      return Number(lib('TwoWire.endTransmission') ?? 4);
    },
    read(address, count) {
      if (!host.library) return [];
      const got = Number(lib('TwoWire.requestFrom', [address, count]) ?? 0);
      const out: number[] = [];
      for (let i = 0; i < got; i++) out.push(Number(lib('TwoWire.read')) & 0xff);
      return out;
    },
  };
}

/** One SPI transaction on `bus` with chip select `cs` LOW. */
function spiIo(host: PythonHost, rt: Runtime, bus: SpiBus, cs: number) {
  host.pinMode(cs, 'output', rt.now());
  host.digitalWrite(cs, true, rt.now());
  return (bytes: number[]) => {
    host.digitalWrite(cs, false, rt.now());
    const back = host.spiTransfer?.(bus, bytes, rt.now()) ?? bytes.map(() => 0xff);
    host.digitalWrite(cs, true, rt.now());
    return back;
  };
}

/** A machine.UART object's port name. */
function uartPort(v: Value | undefined, name: string): string {
  if (
    v !== null &&
    typeof v === 'object' &&
    v.kind === 'object' &&
    typeof v.state.port === 'string'
  )
    return v.state.port;
  return raise('TypeError', `${name} needs a UART object`, 'pyType', { operation: name });
}

/** A library call that may wait (DHCP), as `micropython-network.ts` makes them. */
function* libraryCall(
  host: PythonHost,
  rt: Runtime,
  name: string,
  id: number,
  args: Parameters<NonNullable<PythonHost['library']>>[2] = [],
): Gen<unknown> {
  for (;;) {
    const result = host.library?.(name, id, args, rt.now());
    if (result !== null && typeof result === 'object' && 'wait' in result) {
      yield* rt.waitUntil((result as { wait: number }).wait);
      continue;
    }
    return result;
  }
}

// ---- mcp2515 ---------------------------------------------------------------------------------

const CAN_SPEED_NAMES = [
  'CAN_4K096BPS',
  'CAN_5KBPS',
  'CAN_10KBPS',
  'CAN_20KBPS',
  'CAN_31K25BPS',
  'CAN_33KBPS',
  'CAN_40KBPS',
  'CAN_50KBPS',
  'CAN_80KBPS',
  'CAN_100KBPS',
  'CAN_125KBPS',
  'CAN_200KBPS',
  'CAN_250KBPS',
  'CAN_500KBPS',
  'CAN_1000KBPS',
];

/** jxltom's `ERROR` codes. */
const CAN_ERROR = {
  ERROR_OK: 0,
  ERROR_FAIL: 1,
  ERROR_ALLTXBUSY: 2,
  ERROR_FAILINIT: 3,
  ERROR_FAILTX: 4,
  ERROR_NOMSG: 5,
} as const;

const CAN_EFF_FLAG = 0x80000000;
const CAN_RTR_FLAG = 0x40000000;
const CAN_ERR_FLAG = 0x20000000;
const CAN_SFF_MASK = 0x7ff;
const CAN_EFF_MASK = 0x1fffffff;
/** How long `sendMessage` waits for the frame to go (s), as `mcp_can` does. */
const CAN_SEND_TIMEOUT = 0.05;

/** A class holding only constants, as the driver's enum classes are. */
const constants = (name: string, values: Readonly<Record<string, number>>) =>
  defineClass(
    name,
    () => raise('TypeError', `${name} can't be made`, 'pyType', {}),
    {},
    {
      attrs: Object.fromEntries(Object.entries(values).map(([k, v]) => [k, int(v)])),
    },
  );

function mcp2515Module(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const frameId = (self: PyObject) => self.state.canId as number;
  const CANFrame = defineClass(
    'CANFrame',
    (a, cls) => {
      const id = Number(asInt(arg(a, 0, 'can_id') ?? 0n, 'CANFrame')) >>> 0;
      const data = arg(a, 1, 'data');
      const bytes = data === undefined || data === null ? [] : ints(data, 'CANFrame');
      if (bytes.length > 8) raise('ValueError', 'CAN data is 8 bytes at most', 'pyValue', {});
      return object(cls, { canId: id, data: bytes });
    },
    {},
    {
      properties: {
        can_id: { get: (self) => int(frameId(self)) },
        arbitration_id: {
          get: (self) =>
            int(frameId(self) & (frameId(self) & CAN_EFF_FLAG ? CAN_EFF_MASK : CAN_SFF_MASK)),
        },
        data: { get: (self) => bytesValue(self.state.data as number[]) },
        dlc: { get: (self) => int((self.state.data as number[]).length) },
        is_extended_id: { get: (self) => (frameId(self) & CAN_EFF_FLAG) !== 0 },
        is_remote_frame: { get: (self) => (frameId(self) & CAN_RTR_FLAG) !== 0 },
      },
      repr: (self) => `CANFrame(can_id=0x${frameId(self).toString(16)})`,
    },
  );

  const driver = (self: PyObject) => self.state.driver as Mcp2515Driver;
  const modeCall = (mode: number) => (self: PyObject) =>
    int(driver(self).setMode(mode) ? CAN_ERROR.ERROR_OK : CAN_ERROR.ERROR_FAIL);

  const CAN = defineClass(
    'CAN',
    (a, cls) => {
      const bus = spiBusOf(arg(a, 0, 'spi'), 'CAN');
      const cs = checkPin(pinNumber(arg(a, 1, 'cs'), board, 'CAN'), board, 'CAN');
      return object(cls, { driver: new Mcp2515Driver(spiIo(host, rt, bus, cs)) });
    },
    {
      /** Resets the chip into configuration mode, buffers cleared, every frame let in. */
      reset(self) {
        const d = driver(self);
        d.reset();
        if (!d.setMode(MCP.MODE_CONFIG)) return int(CAN_ERROR.ERROR_FAIL);
        for (const b of [0, 1, 2])
          d.write(MCP.TXB0CTRL + b * 0x10, ...new Array<number>(14).fill(0));
        for (const at of [...MCP.RXF, ...MCP.RXM]) d.write(at, 0, 0, 0, 0);
        d.write(MCP.RXB0CTRL, MCP.RXM_ANY | MCP.BUKT);
        d.write(MCP.RXB1CTRL, MCP.RXM_ANY);
        d.write(MCP.CANINTE, MCP.RX0IF | MCP.RX1IF);
        return int(CAN_ERROR.ERROR_OK);
      },
      setBitrate(self, a) {
        const speed = intOr(arg(a, 0, 'canSpeed'), 'setBitrate', 13);
        const clock = intOr(arg(a, 1, 'canClock'), 'setBitrate', 0);
        const rate = MCP_CAN_SPEEDS[speed];
        const fosc = MCP_CAN_CLOCKS[clock];
        const d = driver(self);
        if (rate === undefined || fosc === undefined || !d.setMode(MCP.MODE_CONFIG))
          return int(CAN_ERROR.ERROR_FAIL);
        return int(d.setBitrate(rate, fosc) ? CAN_ERROR.ERROR_OK : CAN_ERROR.ERROR_FAIL);
      },
      setConfigMode: modeCall(MCP.MODE_CONFIG),
      setNormalMode: modeCall(MCP.MODE_NORMAL),
      setLoopbackMode: modeCall(MCP.MODE_LOOPBACK),
      setListenOnlyMode: modeCall(MCP.MODE_LISTEN),
      setSleepMode: modeCall(MCP.MODE_SLEEP),
      /** Sends a frame and waits for it to go: ERROR_FAILTX when nobody acknowledged it. */
      *sendMessage(self, a): Gen<Value> {
        const frame = arg(a, 0, 'frame');
        if (
          frame === null ||
          typeof frame !== 'object' ||
          frame.kind !== 'object' ||
          frame.cls !== CANFrame
        )
          return raise('TypeError', 'sendMessage needs a CANFrame', 'pyType', {
            operation: 'sendMessage',
          });
        const id = frame.state.canId as number;
        const extended = (id & CAN_EFF_FLAG) !== 0;
        const d = driver(self);
        const buffer = d.send(
          id & (extended ? CAN_EFF_MASK : CAN_SFF_MASK),
          extended,
          (id & CAN_RTR_FLAG) !== 0,
          frame.state.data as number[],
        );
        if (buffer < 0) return int(CAN_ERROR.ERROR_ALLTXBUSY);
        const deadline = rt.now() + CAN_SEND_TIMEOUT;
        for (;;) {
          const state = d.txState(buffer);
          if (state === 'sent') return int(CAN_ERROR.ERROR_OK);
          if (state === 'failed' || rt.now() >= deadline) {
            d.abort(buffer);
            return int(CAN_ERROR.ERROR_FAILTX);
          }
          yield* rt.sleep(0.0005);
        }
      },
      checkReceive: (self) => driver(self).received(),
      /** (error, frame): the oldest frame received, or (ERROR_NOMSG, None). */
      readMessage(self) {
        const f = driver(self).readFrame();
        if (f === null) return tuple([int(CAN_ERROR.ERROR_NOMSG), null]);
        const id = (f.id | (f.extended ? CAN_EFF_FLAG : 0) | (f.remote ? CAN_RTR_FLAG : 0)) >>> 0;
        return tuple([int(CAN_ERROR.ERROR_OK), object(CANFrame, { canId: id, data: [...f.data] })]);
      },
      checkError: (self) => (driver(self).errors().eflg & 0xf8) !== 0,
      getErrorFlags: (self) => int(driver(self).errors().eflg),
      errorCountTX: (self) => int(driver(self).errors().tec),
      errorCountRX: (self) => int(driver(self).errors().rec),
    },
  );

  return module('mcp2515', {
    CAN,
    CANFrame,
    CAN_SPEED: constants('CAN_SPEED', Object.fromEntries(CAN_SPEED_NAMES.map((n, i) => [n, i]))),
    CAN_CLOCK: constants('CAN_CLOCK', { MCP_20MHZ: 0, MCP_16MHZ: 1, MCP_8MHZ: 2 }),
    ERROR: constants('ERROR', CAN_ERROR),
    CAN_EFF_FLAG: int(CAN_EFF_FLAG),
    CAN_RTR_FLAG: int(CAN_RTR_FLAG),
    CAN_ERR_FLAG: int(CAN_ERR_FLAG),
    CAN_SFF_MASK: int(CAN_SFF_MASK),
    CAN_EFF_MASK: int(CAN_EFF_MASK),
  });
}

// ---- umodbus.serial --------------------------------------------------------------------------

/** A UART and an RS-485 module's DE/RE Pin, as both umodbus classes open them. */
function* openLine(host: PythonHost, board: PythonBoard, rt: Runtime, a: Args, name: string) {
  const id = intOr(a.keywords.get('uart_id'), name, 1);
  const baud = intOr(a.keywords.get('baudrate'), name, 9600);
  const pins = a.keywords.get('pins');
  if (pins !== undefined && pins !== null) {
    if (typeof pins !== 'object' || (pins.kind !== 'tuple' && pins.kind !== 'list'))
      raise('TypeError', `${name} pins must be (tx, rx)`, 'pyType', { operation: name });
    else for (const p of pins.items) checkPin(pinNumber(p, board, name), board, name);
  }
  const port = host.uartOpen?.(`UART${id}`, baud) ?? null;
  if (port === null) raise('ValueError', `UART(${id}) doesn't exist`, 'pyValue', { name });
  const ctrlArg = a.keywords.get('ctrl_pin');
  const ctrl =
    ctrlArg === undefined || ctrlArg === null
      ? -1
      : checkPin(pinNumber(ctrlArg, board, name), board, name);
  if (ctrl >= 0) {
    host.pinMode(ctrl, 'output', rt.now());
    host.digitalWrite(ctrl, false, rt.now());
  }
  yield* rt.sleep(0);
  return { port: port!, baud, ctrl, doneAt: 0 };
}

type Line = { port: string; baud: number; ctrl: number; doneAt: number };

/** Sends a frame with DE/RE HIGH, and drops it once the last byte has gone. */
function* transmit(host: PythonHost, rt: Runtime, line: Line, frame: readonly number[]): Gen<void> {
  if (line.ctrl >= 0) host.digitalWrite(line.ctrl, true, rt.now());
  host.uartWrite?.(line.port, String.fromCharCode(...frame), rt.now());
  // The UART's FIFO may start it a moment later: two byte times to spare.
  const start = Math.max(rt.now(), line.doneAt);
  line.doneAt = start + ((frame.length + 2) * 10) / line.baud;
  yield* rt.waitUntil(line.doneAt);
  if (line.ctrl >= 0) host.digitalWrite(line.ctrl, false, rt.now());
}

const takeAll = (host: PythonHost, port: string): number[] => {
  const n = host.uartBuffer?.(port).length ?? 0;
  if (n === 0) return [];
  return Array.from(host.uartTake?.(port, n) ?? '', (c) => c.charCodeAt(0) & 0xff);
};

const signed16 = (w: number) => (w & 0x8000 ? w - 0x10000 : w);

function modbusModule(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const line = (self: PyObject) => self.state.line as Line;

  /** One request and its reply: the reply's words (or coil bits). */
  function* transaction(
    self: PyObject,
    slave: number,
    fn: number,
    address: number,
    qtyOrValue: number,
    values: readonly number[] = [],
  ): Gen<number[]> {
    const l = line(self);
    takeAll(host, l.port);
    yield* transmit(host, rt, l, modbusRequest(slave, fn, address, qtyOrValue, values));
    const deadline = rt.now() + MODBUS_TIMEOUT;
    const got: number[] = [];
    for (;;) {
      got.push(...takeAll(host, l.port));
      const reply = modbusParse(slave, fn, got);
      if (reply !== null) {
        if (reply.code === MODBUS.success) return reply.words;
        if (reply.code === MODBUS.invalidCrc) return osErrorText('invalid response CRC');
        if (reply.code < 0x80) return osErrorText(`slave returned exception code: ${reply.code}`);
        return osErrorText('invalid response');
      }
      if (rt.now() >= deadline) return osErrorText('no data received from slave', 110);
      yield* rt.sleep(0.002);
    }
  }

  const num = (a: Args, i: number, key: string, name: string) =>
    Number(asInt(arg(a, i, key) ?? raise('TypeError', `${name} needs ${key}`, 'pyType', {}), name));
  const isSigned = (a: Args, i: number, fallback: boolean) => {
    const v = arg(a, i, 'signed');
    return v === undefined ? fallback : truthy(v);
  };

  const readRegisters = (fn: number, name: string) =>
    function* (self: PyObject, a: Args): Gen<Value> {
      const slave = num(a, 0, 'slave_addr', name);
      const start = num(a, 1, 'starting_addr', name);
      const qty = intOr(arg(a, 2, 'register_qty'), name, 1);
      const words = yield* transaction(self, slave, fn, start, qty);
      const signed = isSigned(a, 3, true);
      return tuple(words.slice(0, qty).map((w) => int(signed ? signed16(w) : w)));
    };
  const readBits = (fn: number, name: string) =>
    function* (self: PyObject, a: Args): Gen<Value> {
      const slave = num(a, 0, 'slave_addr', name);
      const start = num(a, 1, 'starting_addr', name);
      const qty = intOr(arg(a, 2, name === 'read_coils' ? 'coil_qty' : 'input_qty'), name, 1);
      const bits = yield* transaction(self, slave, fn, start, qty);
      return list(bits.slice(0, qty).map((b) => b === 1));
    };

  const Serial = defineClass(
    'Serial',
    function* (a, cls): Gen<Value> {
      return object(cls, { line: yield* openLine(host, board, rt, a, 'Serial') });
    },
    {
      read_coils: readBits(1, 'read_coils'),
      read_discrete_inputs: readBits(2, 'read_discrete_inputs'),
      read_holding_registers: readRegisters(3, 'read_holding_registers'),
      read_input_registers: readRegisters(4, 'read_input_registers'),
      *write_single_coil(self, a): Gen<Value> {
        const slave = num(a, 0, 'slave_addr', 'write_single_coil');
        const address = num(a, 1, 'output_address', 'write_single_coil');
        const value = arg(a, 2, 'output_value') ?? false;
        const on = typeof value === 'bigint' ? value === 0xff00n || value === 1n : truthy(value);
        yield* transaction(self, slave, 5, address, on ? 0xff00 : 0x0000);
        return true;
      },
      *write_single_register(self, a): Gen<Value> {
        const slave = num(a, 0, 'slave_addr', 'write_single_register');
        const address = num(a, 1, 'register_address', 'write_single_register');
        const value = num(a, 2, 'register_value', 'write_single_register');
        const [echo] = yield* transaction(self, slave, 6, address, value & 0xffff);
        return echo === (value & 0xffff);
      },
      *write_multiple_registers(self, a): Gen<Value> {
        const slave = num(a, 0, 'slave_addr', 'write_multiple_registers');
        const address = num(a, 1, 'register_address', 'write_multiple_registers');
        const values = arg(a, 2, 'register_values');
        const words =
          values !== null &&
          values !== undefined &&
          typeof values === 'object' &&
          (values.kind === 'list' || values.kind === 'tuple')
            ? values.items.map((v) => Number(asInt(v, 'write_multiple_registers')) & 0xffff)
            : raise('TypeError', 'register_values must be a list', 'pyType', {});
        const [qty] = yield* transaction(self, slave, 16, address, words.length, words);
        return qty === words.length;
      },
    },
  );

  /** A slave's tables: address → value. */
  type Tables = {
    HREGS: Map<number, number>;
    IREGS: Map<number, number>;
    COILS: Map<number, number>;
    ISTS: Map<number, number>;
  };
  const tables = (self: PyObject) => self.state.tables as Tables;
  const valuesOf = (v: Value | undefined, name: string): number[] => {
    if (v === undefined || v === null) return [0];
    if (typeof v === 'object' && (v.kind === 'list' || v.kind === 'tuple'))
      return v.items.map((x) => (typeof x === 'boolean' ? (x ? 1 : 0) : Number(asInt(x, name))));
    if (typeof v === 'boolean') return [v ? 1 : 0];
    return [Number(asInt(v, name))];
  };
  const adder = (table: keyof Tables, bits: boolean) => (self: PyObject, a: Args) => {
    const address = Number(asInt(arg(a, 0, 'address')!, `add_${table}`));
    valuesOf(arg(a, 1, 'value'), `add_${table}`).forEach((v, i) =>
      tables(self)[table].set(address + i, bits ? (v ? 1 : 0) : v & 0xffff),
    );
    return null;
  };
  const getter = (table: keyof Tables, bits: boolean) => (self: PyObject, a: Args) => {
    const address = Number(asInt(arg(a, 0, 'address')!, 'get'));
    const v = tables(self)[table].get(address);
    if (v === undefined) return raise('KeyError', String(address), 'pyKey', {});
    return bits ? v === 1 : int(v);
  };

  /** The reply to one request, from the slave's tables. */
  const answer = (t: Tables, id: number, f: readonly number[]): number[] => {
    const fn = f[1]!;
    const address = (f[2]! << 8) | f[3]!;
    const qty = (f[4]! << 8) | f[5]!;
    const withCrc = (b: number[]) => [...b, ...modbusCrc(b)];
    const error = (code: number) => withCrc([id, fn | 0x80, code]);
    const word = (n: number) => [(n >> 8) & 0xff, n & 0xff];
    const range = (m: Map<number, number>, n: number) => {
      const out: number[] = [];
      for (let i = 0; i < n; i++) {
        const v = m.get(address + i);
        if (v === undefined) return null;
        out.push(v);
      }
      return out;
    };
    if (fn === 3 || fn === 4) {
      const words = range(fn === 3 ? t.HREGS : t.IREGS, qty);
      if (words === null) return error(2);
      return withCrc([id, fn, qty * 2, ...words.flatMap(word)]);
    }
    if (fn === 1 || fn === 2) {
      const bits = range(fn === 1 ? t.COILS : t.ISTS, qty);
      if (bits === null) return error(2);
      const bytes = new Array<number>(Math.ceil(qty / 8)).fill(0);
      bits.forEach((b, i) => {
        if (b) bytes[i >> 3]! |= 1 << (i & 7);
      });
      return withCrc([id, fn, bytes.length, ...bytes]);
    }
    if (fn === 5 || fn === 6) {
      const m = fn === 5 ? t.COILS : t.HREGS;
      if (!m.has(address)) return error(2);
      m.set(address, fn === 5 ? (qty === 0xff00 ? 1 : 0) : qty);
      return withCrc(f.slice(0, 6));
    }
    if (fn === 16) {
      if (range(t.HREGS, qty) === null) return error(2);
      for (let i = 0; i < qty; i++) t.HREGS.set(address + i, (f[7 + i * 2]! << 8) | f[8 + i * 2]!);
      return withCrc(f.slice(0, 6));
    }
    return error(1);
  };

  /** A request's length from the start of the buffer: null while unknown, 0 if it isn't one. */
  const requestLength = (b: readonly number[]): number | null => {
    if (b.length < 2) return null;
    const fn = b[1]!;
    if (fn === 15 || fn === 16) return b.length < 7 ? null : 9 + b[6]!;
    return [1, 2, 3, 4, 5, 6].includes(fn) ? 8 : 0;
  };

  const ModbusRTU = defineClass(
    'ModbusRTU',
    function* (a, cls): Gen<Value> {
      const id = intOr(a.keywords.get('addr') ?? a.args[0], 'ModbusRTU', 1);
      const tables: Tables = {
        HREGS: new Map(),
        IREGS: new Map(),
        COILS: new Map(),
        ISTS: new Map(),
      };
      return object(cls, {
        id,
        tables,
        buffer: [] as number[],
        line: yield* openLine(host, board, rt, a, 'ModbusRTU'),
      });
    },
    {
      add_hreg: adder('HREGS', false),
      add_ireg: adder('IREGS', false),
      add_coil: adder('COILS', true),
      add_ist: adder('ISTS', true),
      get_hreg: getter('HREGS', false),
      get_ireg: getter('IREGS', false),
      get_coil: getter('COILS', true),
      get_ist: getter('ISTS', true),
      set_hreg: adder('HREGS', false),
      set_ireg: adder('IREGS', false),
      set_coil: adder('COILS', true),
      set_ist: adder('ISTS', true),
      /** Answers a request that has arrived: True if it answered one. */
      *process(self): Gen<Value> {
        const l = line(self);
        const buffer = self.state.buffer as number[];
        buffer.push(...takeAll(host, l.port));
        let answered = false;
        for (;;) {
          const n = requestLength(buffer);
          if (n === null || buffer.length < (n || 1)) break;
          if (n === 0) {
            buffer.shift();
            continue;
          }
          const frame = buffer.slice(0, n);
          const [lo, hi] = modbusCrc(frame.slice(0, -2));
          if (frame[n - 2] !== lo || frame[n - 1] !== hi) {
            buffer.shift();
            continue;
          }
          buffer.splice(0, n);
          if (frame[0] !== self.state.id) continue;
          yield* transmit(host, rt, l, answer(tables(self), self.state.id as number, frame));
          answered = true;
        }
        return answered;
      },
    },
  );

  return module('umodbus.serial', { Serial, ModbusRTU });
}

// ---- wiznet5k --------------------------------------------------------------------------------

function wiznetModule(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): PyModule {
  const WIZNET5K = defineClass(
    'WIZNET5K',
    (a, cls) => {
      spiBusOf(arg(a, 0, 'spi'), 'WIZNET5K');
      const cs = checkPin(pinNumber(arg(a, 1, 'cs'), board, 'WIZNET5K'), board, 'WIZNET5K');
      const rstArg = arg(a, 2, 'rst');
      const rst =
        rstArg === undefined || rstArg === null
          ? -1
          : checkPin(pinNumber(rstArg, board, 'WIZNET5K'), board, 'WIZNET5K');
      if (rst >= 0) {
        host.pinMode(rst, 'output', rt.now());
        host.digitalWrite(rst, true, rt.now());
      }
      const id = objects.next++;
      host.library?.('EthernetClass.init', id, [cs], rt.now());
      if (Number(host.library?.('EthernetClass.hardwareStatus', id, [], rt.now()) ?? 0) === 0)
        osErrorText('WIZNET5K not found', 19);
      return object(cls, { id, active: false, ip: '0.0.0.0' });
    },
    {
      active(self, a) {
        const v = arg(a, 0, 'is_active');
        if (v === undefined) return Boolean(self.state.active);
        self.state.active = truthy(v);
        return null;
      },
      /** `ifconfig('dhcp')` waits for an address; `ifconfig()` gives (ip, mask, gateway, dns). */
      *ifconfig(self, a): Gen<Value> {
        const v = arg(a, 0, 'config');
        if (v === undefined) {
          const ip = self.state.ip as string;
          const on = ip !== '0.0.0.0';
          return tuple([
            ip,
            on ? '255.255.255.0' : '0.0.0.0',
            on ? '192.168.4.1' : '0.0.0.0',
            on ? '192.168.4.1' : '0.0.0.0',
          ]);
        }
        if (v !== 'dhcp')
          return raise('ValueError', "ifconfig takes 'dhcp' here", 'pyValue', { name: 'ifconfig' });
        if (!self.state.active) return osErrorText('WIZNET5K not active');
        const mac = hostArray([0x02, 0x08, 0xdc, 0x00, 0x00, (self.state.id as number) & 0xff]);
        // DHCP: give up after 10 s, as the driver's own retries do.
        const got = Number(
          yield* libraryCall(host, rt, 'EthernetClass.begin', self.state.id as number, [
            mac,
            10_000,
          ]),
        );
        if (got === 0) return osErrorText('DHCP failed', 110);
        self.state.ip = String(
          host.library?.('EthernetClass.localIP', self.state.id as number, [], rt.now()) ??
            '0.0.0.0',
        );
        return null;
      },
      isconnected(self) {
        if (self.state.ip === '0.0.0.0') return false;
        return (
          Number(
            host.library?.('EthernetClass.linkStatus', self.state.id as number, [], rt.now()) ?? 0,
          ) === 1
        );
      },
      status(self) {
        return int(
          Number(
            host.library?.('EthernetClass.linkStatus', self.state.id as number, [], rt.now()) ?? 0,
          ),
        );
      },
    },
  );
  return module('wiznet5k', { WIZNET5K });
}

// ---- pn532 -----------------------------------------------------------------------------------

/** How the PN532 classes reach the chip. */
type Pn532Link =
  { kind: 'driver'; driver: Pn532Driver } | { kind: 'uart'; port: string; buffer: number[] };

/** How long the PN532 takes to ACK a command (s). */
const PN532_ACK_TIME = 0.05;

function pn532Module(host: PythonHost, board: PythonBoard, rt: Runtime): PyModule {
  const link = (self: PyObject) => self.state.link as Pn532Link;

  /** One command: its response data after the command code, or null if none came in time. */
  function* exchange(
    self: PyObject,
    command: readonly number[],
    timeout: number,
  ): Gen<number[] | null> {
    const l = link(self);
    const frame = pn532Frame([0xd4, ...command]);
    if (l.kind === 'driver') {
      const t = l.driver.transport;
      if (!t.write(frame)) return null;
      let deadline = rt.now() + PN532_ACK_TIME;
      while (!t.ready()) {
        if (rt.now() >= deadline) return null;
        yield* rt.sleep(0.001);
      }
      const ack = t.read(6);
      if (ack[2] !== 0xff || ack[3] !== 0x00 || ack[4] !== 0xff) return null;
      deadline = rt.now() + timeout;
      while (!t.ready()) {
        if (rt.now() >= deadline) return null;
        yield* rt.sleep(0.002);
      }
      const reply = pn532Unframe(t.read(64));
      if (reply === null || reply.data[0] !== 0xd5 || reply.data[1] !== command[0]! + 1)
        return null;
      return reply.data.slice(2);
    }
    // UART (HSU): a wake-up preamble, then the frame; the ACK and the response come back.
    takeAll(host, l.port);
    l.buffer = [];
    host.uartWrite?.(l.port, String.fromCharCode(0x55, 0x55, 0, 0, 0, ...frame), rt.now());
    const deadline = rt.now() + PN532_ACK_TIME + timeout;
    let acked = false;
    for (;;) {
      l.buffer.push(...takeAll(host, l.port));
      if (!acked) {
        // The ACK (00 00 FF 00 FF 00) comes first; the response follows it.
        const at = l.buffer.findIndex(
          (_, i) =>
            l.buffer[i] === 0x00 &&
            l.buffer[i + 1] === 0xff &&
            l.buffer[i + 2] === 0x00 &&
            l.buffer[i + 3] === 0xff,
        );
        if (at >= 0 && l.buffer.length >= at + 5) {
          l.buffer = l.buffer.slice(at + 5);
          acked = true;
        }
      }
      const reply = acked ? pn532Unframe(l.buffer) : null;
      if (reply !== null) {
        l.buffer = l.buffer.slice(reply.end);
        if (reply.data[0] !== 0xd5 || reply.data[1] !== command[0]! + 1) return null;
        return reply.data.slice(2);
      }
      if (rt.now() >= deadline) return null;
      yield* rt.sleep(0.002);
    }
  }

  const methods = {
    *SAM_configuration(self: PyObject): Gen<Value> {
      yield* exchange(self, [0x14, 0x01, 0x14, 0x01], 0.1);
      return null;
    },
    *read_passive_target(self: PyObject, a: Args): Gen<Value> {
      const baud = intOr(arg(a, 0, 'card_baud'), 'read_passive_target', 0);
      const timeout =
        a.keywords.has('timeout') || a.args[1] !== undefined
          ? asNumber(arg(a, 1, 'timeout')!, 'read_passive_target')
          : 1;
      const d = yield* exchange(self, [0x4a, 0x01, baud & 0xff], timeout);
      if (d === null) return null;
      const uid = Pn532Driver.uidOf(d);
      return uid === null ? null : list(uid.map(int));
    },
    *mifare_classic_authenticate_block(self: PyObject, a: Args): Gen<Value> {
      const uid = ints(arg(a, 0, 'uid')!, 'mifare_classic_authenticate_block');
      const block = intOr(arg(a, 1, 'block_number'), 'mifare_classic_authenticate_block', 0);
      const keyNumber = intOr(arg(a, 2, 'key_number'), 'mifare_classic_authenticate_block', 0x60);
      const key = ints(arg(a, 3, 'key')!, 'mifare_classic_authenticate_block');
      const d = yield* exchange(
        self,
        [0x40, 0x01, keyNumber & 0xff, block & 0xff, ...key.slice(0, 6), ...uid.slice(0, 4)],
        0.1,
      );
      return d !== null && d[0] === 0x00;
    },
    *mifare_classic_read_block(self: PyObject, a: Args): Gen<Value> {
      const block = intOr(arg(a, 0, 'block_number'), 'mifare_classic_read_block', 0);
      const d = yield* exchange(self, [0x40, 0x01, 0x30, block & 0xff], 0.1);
      if (d === null || d[0] !== 0x00) return null;
      return list(d.slice(1, 17).map(int));
    },
    *mifare_classic_write_block(self: PyObject, a: Args): Gen<Value> {
      const block = intOr(arg(a, 0, 'block_number'), 'mifare_classic_write_block', 0);
      const data = ints(arg(a, 1, 'data')!, 'mifare_classic_write_block');
      if (data.length !== 16)
        raise('ValueError', 'Data must be an array of 16 bytes!', 'pyValue', {
          operation: 'mifare_classic_write_block',
        });
      const d = yield* exchange(self, [0x40, 0x01, 0xa0, block & 0xff, ...data], 0.1);
      return d !== null && d[0] === 0x00;
    },
  };
  const properties = {
    /** (IC, version, revision, support), or RuntimeError when the chip doesn't answer. */
    firmware_version: {
      *get(self: PyObject): Gen<Value> {
        const d = yield* exchange(self, [0x02], 0.1);
        if (d === null || d.length < 4)
          return raise('RuntimeError', 'Failed to detect the PN532', 'pyRuntime', {});
        return tuple(d.slice(0, 4).map(int));
      },
    },
  };

  const make = (name: string, build: (a: Args) => Pn532Link) =>
    defineClass(name, (a, cls) => object(cls, { link: build(a) }), methods, { properties });

  const PN532_I2C = make('PN532_I2C', (a) => {
    needsI2c(arg(a, 0, 'i2c'), 'PN532_I2C');
    const wire = wireOf(host, rt);
    wire.begin();
    return { kind: 'driver', driver: new Pn532Driver(pn532I2c(wire, () => rt.now())) };
  });
  const PN532_SPI = make('PN532_SPI', (a) => {
    const bus = spiBusOf(arg(a, 0, 'spi'), 'PN532_SPI');
    const cs = checkPin(pinNumber(arg(a, 1, 'cs_pin'), board, 'PN532_SPI'), board, 'PN532_SPI');
    // The PN532 takes each byte least significant bit first.
    const io = spiIo(host, rt, { ...bus, firstbit: 'lsb' }, cs);
    return { kind: 'driver', driver: new Pn532Driver(pn532Spi(io)) };
  });
  const PN532_UART = make('PN532_UART', (a) => ({
    kind: 'uart',
    port: uartPort(arg(a, 0, 'uart'), 'PN532_UART'),
    buffer: [],
  }));
  return module('pn532', {
    PN532_I2C,
    PN532_SPI,
    PN532_UART,
    MIFARE_CMD_AUTH_A: int(0x60),
    MIFARE_CMD_AUTH_B: int(0x61),
  });
}

// ---- rdm6300 ---------------------------------------------------------------------------------

function rdm6300Module(host: PythonHost, rt: Runtime): PyModule {
  /** Reads what has arrived; the tag in the field, and whether it is new. */
  const update = (self: PyObject) => {
    const s = self.state as {
      port: string;
      buffer: number[];
      id: number;
      lastAt: number;
      fresh: boolean;
    };
    const { ids, rest } = rdm6300Parse([...s.buffer, ...takeAll(host, s.port)]);
    s.buffer = rest;
    const now = rt.now();
    for (const id of ids) {
      if (id !== s.id || now - s.lastAt > RDM6300_GONE) s.fresh = true;
      s.id = id;
      s.lastAt = now;
    }
    return { near: now - s.lastAt <= RDM6300_GONE, s };
  };
  const Rdm6300 = defineClass(
    'Rdm6300',
    (a, cls) =>
      object(cls, {
        port: uartPort(arg(a, 0, 'uart'), 'Rdm6300'),
        buffer: [],
        id: 0,
        lastAt: -Infinity,
        fresh: false,
      }),
    {
      /** The ID of the tag in the field (as `get_tag_id`), or None. */
      read_card(self) {
        const { near, s } = update(self);
        return near ? int(s.id) : null;
      },
      /** A tag's ID once, when it comes near (as `get_new_tag_id`), else None. */
      read_new_card(self) {
        const { s } = update(self);
        if (!s.fresh) return null;
        s.fresh = false;
        return int(s.id);
      },
      tag_near: (self) => update(self).near,
    },
  );
  return module('rdm6300', { Rdm6300 });
}

// ---- TEA5767 ---------------------------------------------------------------------------------

function tea5767Module(host: PythonHost, rt: Runtime): PyModule {
  const driver = (self: PyObject) => self.state.driver as Tea5767Driver;
  /** Writes the settings (searching if asked), then reads back where the radio is. */
  function* update(self: PyObject, search = false): Gen<void> {
    if (!driver(self).apply(rt.now(), search)) osErrorText('TEA5767 not found', 19);
    yield* rt.sleep(search ? 0.1 : 0.01);
    read(self);
  }
  const read = (self: PyObject) => {
    const s = driver(self).status(rt.now());
    if (s === null) return osErrorText('TEA5767 not found', 19);
    self.state.status = s;
    driver(self).mhz = s.mhz;
    return null;
  };
  const status = (self: PyObject) =>
    self.state.status as {
      ready: boolean;
      bandLimit: boolean;
      mhz: number;
      stereo: boolean;
      level: number;
    };

  const Radio = defineClass(
    'Radio',
    function* (a, cls): Gen<Value> {
      needsI2c(arg(a, 0, 'i2c'), 'Radio');
      const wire = wireOf(host, rt);
      wire.begin();
      const d = new Tea5767Driver(wire);
      const self = object(cls, { driver: d });
      d.mhz = asNumber(a.keywords.get('freq') ?? a.args[2] ?? 87.5, 'Radio');
      d.japan = a.keywords.get('band') === 'JP';
      const stereo = a.keywords.get('stereo');
      d.mono = stereo !== undefined && !truthy(stereo);
      yield* update(self);
      return self;
    },
    {
      *set_frequency(self, a): Gen<Value> {
        driver(self).mhz = asNumber(arg(a, 0, 'freq')!, 'set_frequency');
        yield* update(self);
        return null;
      },
      *change_freq(self, a): Gen<Value> {
        driver(self).mhz += asNumber(arg(a, 0, 'change') ?? 0.1, 'change_freq');
        yield* update(self);
        return null;
      },
      /** `search(True, dir=1, adc=7)`: on to the next station loud enough (ADC 5, 7 or 10). */
      *search(self, a): Gen<Value> {
        const mode = arg(a, 0, 'mode');
        const dir = intOr(arg(a, 1, 'dir'), 'search', 1);
        const adc = intOr(arg(a, 2, 'adc'), 'search', 7);
        const d = driver(self);
        d.searchUp = dir >= 1;
        d.stopLevel = adc < 7 ? 1 : adc < 10 ? 2 : 3;
        // Searching starts just past the station it is on.
        d.mhz += d.searchUp ? 0.1 : -0.1;
        yield* update(self, mode === undefined || truthy(mode));
        return null;
      },
      *mute(self, a): Gen<Value> {
        driver(self).muted = truthy(arg(a, 0, 'mute') ?? true);
        yield* update(self);
        return null;
      },
      *standby(self, a): Gen<Value> {
        driver(self).standby = truthy(arg(a, 0, 'standby') ?? true);
        yield* update(self);
        return null;
      },
      read: (self) => read(self),
    },
    {
      properties: {
        frequency: { get: (self) => Math.round(status(self).mhz * 10) / 10 },
        is_ready: { get: (self) => status(self).ready },
        is_stereo: { get: (self) => status(self).stereo },
        signal_adc_level: { get: (self) => int(status(self).level) },
        band_limit: { get: (self) => status(self).bandLimit },
      },
    },
  );
  return module('TEA5767', { Radio });
}

/** The #286 modules, by name. */
export function wiredCommsModules(
  host: PythonHost,
  board: PythonBoard,
  rt: Runtime,
  objects: Objects,
): Record<string, () => PyModule> {
  return {
    mcp2515: () => mcp2515Module(host, board, rt),
    'umodbus.serial': () => modbusModule(host, board, rt),
    wiznet5k: () => wiznetModule(host, board, rt, objects),
    pn532: () => pn532Module(host, board, rt),
    rdm6300: () => rdm6300Module(host, rt),
    TEA5767: () => tea5767Module(host, rt),
  };
}
