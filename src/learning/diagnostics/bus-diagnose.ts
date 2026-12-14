import {
  evaluateParam,
  pinVoltageLimit,
  type BoardProfile,
  type Component,
  type ComponentDefinition,
  type PinRef,
} from '../../model';
import type { Sample } from '../../sim/transient';
// #279 microcontroller boards: a USB-serial adapter is a UART end too.
import { usbSerialEnds } from './usb-serial-diagnose';

/**
 * Bus Diagnoses (ADR-0063): why serial bytes (#171) or I2C transactions (#172)
 * don't get through. Wiring mistakes are found from the Circuit alone; the
 * baud rate, missing pull-ups and wrong addresses come from the last Run's
 * board reports (`baud0`, `i2cMissing` …, see `sim/board-libraries.ts`).
 */
export type BusDiagnosisRule =
  /** One board's TX is wired to another's TX (and so RX to RX): nothing can arrive. */
  | 'uartTxToTx'
  /** Serial between boards with no ground wire between them. */
  | 'uartNoCommonGround'
  /** The two ends of a serial link were begun at different baud rates. */
  | 'uartBaudMismatch'
  /** A 5 V board's TX into a 3.3 V board's RX. */
  | 'uartVoltage'
  /** SDA wired to SCL and SCL to SDA. */
  | 'i2cSwapped'
  /** A device on the board's SDA and SCL lines with no ground wire to the board (#235, #237). */
  | 'i2cNoCommonGround'
  /** Nothing pulls SDA and SCL up, so no transaction can work. */
  | 'i2cNoPullups'
  /** The Program talks to an address no device on the bus has. */
  | 'i2cWrongAddress'
  /** Two devices on one bus answer the same address. */
  | 'i2cDuplicateAddress'
  /** An SPI device's chip select (CS) isn't driven LOW by the board, so it never listens (#221). */
  | 'spiCsNotDriven'
  /** The device's MOSI (DIN) is on the board's MISO and its MISO on the board's MOSI. */
  | 'spiMosiMisoSwapped'
  /** The device shares the board's MOSI but its clock (SCK) isn't on the board's SCK. */
  | 'spiNoSck'
  /** The Program's SPI mode isn't one the device takes. */
  | 'spiModeMismatch'
  /** An SPI device with no ground wire to the board. */
  | 'spiNoCommonGround'
  // #284 displays and meters
  /** The device's clock is on the board's data line and its data on the board's clock (an APA102's CI and DI). */
  | 'spiClockDataSwapped'
  /** An ST7920 LCD on a board's lines with PSB not tied LOW: it stays in parallel mode and ignores them. */
  | 'st7920SerialModeOff'
  /** #277: a 23LC1024's HOLD isn't tied to its supply, so it pauses and ignores every message. */
  | 'spiHoldNotHigh'
  /** Addressable LEDs: the data signal is too low for the LEDs' supply, so they ignore it (#233). */
  | 'ledDataLevel'
  /** 3.3 V data into 5 V LEDs: it works, but only just. */
  | 'ledDataMarginal'
  /** Gentle: no 300–500 Ω resistor between the board's Pin and the LEDs' DIN. */
  | 'ledNoSeriesResistor'
  /** Gentle: no large capacitor across the LEDs' supply. */
  | 'ledNoCapacitor'
  /** Addressable LEDs with no ground wire to the board. */
  | 'ledNoCommonGround'
  /** A TM1637's CLK and DIO are swapped (#232). */
  | 'twoWireSwapped'
  /** A TM1637 with no ground wire to the board. */
  | 'twoWireNoCommonGround'
  /** The Program reads an HX711 on Pins that no powered HX711 is wired to (#240). */
  | 'hx711NotFound'
  /** The HX711's DT and SCK are on each other's Pins. */
  | 'hx711Swapped'
  /** The HX711 is on the right Pins but doesn't share the board's ground. */
  | 'hx711NoCommonGround'
  /** A load cell's wires don't go to the HX711 pads of the same name. */
  | 'loadCellMiswired'
  /** #248: the microSD module's VCC is on 3.3 V; its regulator needs 5 V, so the card never starts. */
  | 'sdModuleLowSupply';

export interface BusDiagnosis {
  readonly id: string;
  readonly rule: BusDiagnosisRule;
  readonly components: readonly string[];
  readonly pins: readonly PinRef[];
  readonly wires: readonly string[];
  /** Extra words for the message: an address, two baud rates. The UI names `components[1]` as `other`. */
  readonly data?: Readonly<Record<string, string>>;
}

interface Known {
  readonly component: Component;
  readonly definition: ComponentDefinition;
}

/** A Microcontroller board: a Component whose definition has a board profile. */
type Board = Known & {
  readonly definition: ComponentDefinition & { readonly board: BoardProfile };
};

/** #282: I2C devices whose SDA and SCL Pins have other ids, by definition id. */
const I2C_PIN_IDS: Readonly<Record<string, readonly [string, string]>> = {
  'tf-luna': ['rxd', 'txd'],
};

const pin = (componentId: string, pinId: string): PinRef => ({ type: 'pin', componentId, pinId });
const hex = (address: number) => `0x${address.toString(16).toUpperCase().padStart(2, '0')}`;

/** Digital block logics that are I2C devices: the register device and screen, and the sensors of #237 and the PCA9685 (#243). */
const I2C_LOGICS: ReadonlySet<string> = new Set([
  'i2cDevice',
  'bh1750',
  'tcs34725',
  'apds9960',
  // The PCA9685 servo driver (#243).
  'pwmDriver',
  // The real-time clocks (#241).
  'ds1307',
  'ds3231',
  // #281 body, temperature and air sensors
  'mlx90614',
  'amg8833',
  'scd40',
  // #282 light, motion and distance sensors.
  'tsl2561',
  'veml7700',
  'as7341',
  'mpu9250',
  'bno055',
  'paj7620',
  'tfLuna',
  'ina226',
]);

/**
 * An I2C device's address, from its block's `address` param and the
 * Component's Settings, or as the last Run reported it (a BH1750's ADDR Pin
 * picks its address, #237).
 */
function deviceAddress(known: Known, sample: Sample | null): number | null {
  const block = known.definition.electrical.find(
    (p) => p.kind === 'digitalBlock' && I2C_LOGICS.has(p.logic),
  );
  if (!block || block.kind !== 'digitalBlock') return null;
  const reported = sample?.digital?.[known.component.id]?.address;
  // #282: -1 is a part that isn't on I2C now (a TF-Luna with CONFIG open).
  if (typeof reported === 'number') return reported < 0 ? null : reported;
  const param = block.params?.address;
  // #241 the clock chips are always at 0x68.
  if (block.logic === 'ds1307' || block.logic === 'ds3231') return 0x68;
  if (param === undefined) return 0x3c;
  return evaluateParam(param, known.definition, known.component.settings);
}

export function busDiagnoses(
  known: readonly Known[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  sample: Sample | null,
): BusDiagnosis[] {
  const out: BusDiagnosis[] = [];
  const boards = known.filter((k): k is Board => k.definition.board?.kind === 'microcontroller');
  const groundOf = (k: Known) => netOf(k.component.id, k.definition.referencePin ?? 'gnd');
  const report = (id: string) => sample?.digital?.[id];

  // ---- UART: every pair of boards with a serial port each ----------------------
  // #279: and each USB-serial adapter, as a serial port of its own.
  const uartEnds: Board[] = [...boards, ...usbSerialEnds(known)];
  for (const [i, a] of uartEnds.entries()) {
    for (const b of uartEnds.slice(i + 1)) {
      for (const ua of a.definition.board.uarts) {
        for (const ub of b.definition.board.uarts) {
          const aTx = netOf(a.component.id, ua.tx);
          const aRx = netOf(a.component.id, ua.rx);
          const bTx = netOf(b.component.id, ub.tx);
          const bRx = netOf(b.component.id, ub.rx);
          const names = { port: ua.port };
          if (aTx !== undefined && aTx === bTx) {
            out.push({
              id: `uartTxToTx:${a.component.id}:${ua.port}:${b.component.id}:${ub.port}`,
              rule: 'uartTxToTx',
              components: [a.component.id, b.component.id],
              pins: [pin(a.component.id, ua.tx), pin(b.component.id, ub.tx)],
              wires: [],
              data: names,
            });
            continue;
          }
          // The links that are wired the right way: A's TX to B's RX, or B's TX to A's RX.
          const links: [Board, string, Board, string, number, number][] = [];
          if (aTx !== undefined && aTx === bRx)
            links.push([
              a,
              ua.tx,
              b,
              ub.rx,
              a.definition.board.uarts.indexOf(ua),
              b.definition.board.uarts.indexOf(ub),
            ]);
          if (bTx !== undefined && bTx === aRx)
            links.push([
              b,
              ub.tx,
              a,
              ua.rx,
              b.definition.board.uarts.indexOf(ub),
              a.definition.board.uarts.indexOf(ua),
            ]);
          if (links.length === 0) continue;
          const pins = links.flatMap(([from, tx, to, rx]) => [
            pin(from.component.id, tx),
            pin(to.component.id, rx),
          ]);
          if (groundOf(a) !== groundOf(b)) {
            out.push({
              id: `uartNoCommonGround:${a.component.id}:${b.component.id}:${ua.port}:${ub.port}`,
              rule: 'uartNoCommonGround',
              components: [a.component.id, b.component.id],
              pins: [
                ...pins,
                pin(a.component.id, a.definition.referencePin ?? 'gnd'),
                pin(b.component.id, b.definition.referencePin ?? 'gnd'),
              ],
              wires: [],
              data: names,
            });
          }
          for (const [from, tx, to, rx] of links) {
            const sent = from.definition.board.logicVoltage;
            if (sent <= pinVoltageLimit(to.definition.board, rx)) continue;
            out.push({
              id: `uartVoltage:${from.component.id}:${tx}:${to.component.id}:${rx}`,
              rule: 'uartVoltage',
              components: [to.component.id, from.component.id],
              pins: [pin(from.component.id, tx), pin(to.component.id, rx)],
              wires: [],
              data: { volts: String(sent) },
            });
          }
          const [, , , , pa, pb] = links[0]!;
          const first = links[0]![0];
          const second = links[0]![2];
          const baudA = report(first.component.id)?.[`baud${pa}`];
          const baudB = report(second.component.id)?.[`baud${pb}`];
          if (typeof baudA === 'number' && typeof baudB === 'number' && baudA !== baudB) {
            out.push({
              id: `uartBaudMismatch:${a.component.id}:${b.component.id}:${ua.port}:${ub.port}`,
              rule: 'uartBaudMismatch',
              components: [a.component.id, b.component.id],
              pins,
              wires: [],
              data: { first: String(baudA), second: String(baudB) },
            });
          }
        }
      }
    }
  }

  // ---- I2C ----------------------------------------------------------------------
  const devices = known.flatMap((k) => {
    const address = deviceAddress(k, sample);
    if (address === null) return [];
    // #282: a part whose I2C lines share Pins with its UART (the TF-Luna's RXD/SDA, TXD/SCL).
    const [sdaPin, sclPin] = I2C_PIN_IDS[k.definition.id] ?? ['sda', 'scl'];
    return [
      {
        known: k,
        address,
        sdaPin,
        sclPin,
        sda: netOf(k.component.id, sdaPin),
        scl: netOf(k.component.id, sclPin),
        gnd: groundOf(k),
      },
    ];
  });
  for (const board of boards) {
    const i2c = board.definition.board.i2c;
    if (!i2c) continue;
    const id = board.component.id;
    const sda = netOf(id, i2c.sda);
    const scl = netOf(id, i2c.scl);
    const onBus = devices.filter((d) => d.sda !== undefined && d.sda === sda && d.scl === scl);
    for (const d of devices) {
      if (d.sda === undefined || d.sda !== scl || d.scl !== sda) continue;
      out.push({
        id: `i2cSwapped:${id}:${d.known.component.id}`,
        rule: 'i2cSwapped',
        components: [d.known.component.id, id],
        pins: [
          pin(d.known.component.id, d.sdaPin),
          pin(d.known.component.id, d.sclPin),
          pin(id, i2c.sda),
          pin(id, i2c.scl),
        ],
        wires: [],
      });
    }
    // On the lines but with its ground elsewhere: it can't read the board's levels (#235, #237).
    const boardGround = groundOf(board);
    for (const d of onBus) {
      if (d.gnd === boardGround) continue;
      out.push({
        id: `i2cNoCommonGround:${id}:${d.known.component.id}`,
        rule: 'i2cNoCommonGround',
        components: [d.known.component.id, id],
        pins: [
          pin(d.known.component.id, d.known.definition.referencePin ?? 'gnd'),
          pin(id, board.definition.referencePin ?? 'gnd'),
        ],
        wires: [],
      });
    }
    const byAddress = new Map<number, typeof onBus>();
    for (const d of onBus) byAddress.set(d.address, [...(byAddress.get(d.address) ?? []), d]);
    for (const [address, same] of byAddress) {
      if (same.length < 2) continue;
      out.push({
        id: `i2cDuplicateAddress:${id}:${address}`,
        rule: 'i2cDuplicateAddress',
        components: same.map((d) => d.known.component.id),
        pins: [],
        wires: [],
        data: { address: hex(address) },
      });
    }
    const runReport = report(id);
    if (runReport?.i2cNoPullups === true) {
      out.push({
        id: `i2cNoPullups:${id}`,
        rule: 'i2cNoPullups',
        components: [id],
        pins: [pin(id, i2c.sda), pin(id, i2c.scl)],
        wires: [],
      });
    }
    const missing = runReport?.i2cMissing;
    if (
      typeof missing === 'number' &&
      !out.some((d) => d.rule === 'i2cSwapped' || d.rule === 'i2cNoCommonGround')
    ) {
      out.push({
        id: `i2cWrongAddress:${id}:${missing}`,
        rule: 'i2cWrongAddress',
        components: [id, ...onBus.map((d) => d.known.component.id)],
        pins: [],
        wires: [],
        data: {
          address: hex(missing),
          found: onBus.map((d) => hex(d.address)).join(', ') || '—',
        },
      });
    }
  }
  out.push(...spiDiagnoses(known, boards, netOf, groundOf, report));
  // #284: an ST7920 on a board's lines with PSB not tied LOW never reads them.
  for (const lcd of known.filter((k) => k.definition.id === 'lcd-st7920')) {
    const lid = lcd.component.id;
    const sid = netOf(lid, 'rw');
    const board = boards.find((b) =>
      b.definition.board.io.some((io) => netOf(b.component.id, io.pin) === sid),
    );
    if (!board || netOf(lid, 'psb') === groundOf(lcd)) continue;
    out.push({
      id: `st7920SerialModeOff:${lid}`,
      rule: 'st7920SerialModeOff',
      components: [lid, board.component.id],
      pins: [pin(lid, 'psb')],
      wires: [],
    });
  }
  out.push(...lineDiagnoses(known, boards, netOf, groundOf, report));
  // ---- HX711 and load cells (#240) --------------------------------------------------
  for (const board of boards) {
    const runReport = report(board.component.id);
    const problem = runReport?.hx711Problem;
    if (typeof problem !== 'number') continue;
    const rule = HX711_RULES[problem];
    if (rule === undefined) continue;
    const id = board.component.id;
    const pinFor = (n: unknown) =>
      typeof n === 'number'
        ? board.definition.board.io.find((io) => io.number === n)?.pin
        : undefined;
    const dt = pinFor(runReport?.hx711Dt);
    const sck = pinFor(runReport?.hx711Sck);
    const modules = known.filter((k) => k.definition.id === 'hx711-module');
    out.push({
      id: `${rule}:${id}`,
      rule,
      components: [id, ...modules.map((m) => m.component.id)],
      pins: [
        ...(dt !== undefined ? [pin(id, dt)] : []),
        ...(sck !== undefined ? [pin(id, sck)] : []),
        ...modules.flatMap((m) => [pin(m.component.id, 'dt'), pin(m.component.id, 'sck')]),
      ],
      wires: [],
      data: { dt: String(runReport?.hx711Dt ?? ''), sck: String(runReport?.hx711Sck ?? '') },
    });
  }
  const amplifiers = known.filter((k) => k.definition.id === 'hx711-module');
  for (const cell of known.filter((k) => k.definition.id === 'load-cell')) {
    const terminals = LOAD_CELL_TERMINALS.map((t) => netOf(cell.component.id, t));
    // Only a load cell wired to an HX711 at all: some terminal shares a Net with a pad.
    for (const amp of amplifiers) {
      const pads = LOAD_CELL_TERMINALS.map((t) => netOf(amp.component.id, t));
      const touches = terminals.some((n) => n !== undefined && pads.includes(n));
      if (!touches) continue;
      const right = terminals.every((n, i) => n !== undefined && n === pads[i]);
      if (right) continue;
      out.push({
        id: `loadCellMiswired:${cell.component.id}:${amp.component.id}`,
        rule: 'loadCellMiswired',
        components: [cell.component.id, amp.component.id],
        pins: LOAD_CELL_TERMINALS.flatMap((t, i) =>
          terminals[i] === pads[i] ? [] : [pin(cell.component.id, t), pin(amp.component.id, t)],
        ),
        wires: [],
      });
    }
  }
  // Wires aren't listed: the highlighted Pins show where to look.
  return out;
}

/** A digital block's Pin for one of its inputs (`sck` → the Pin id it reads), if it has one. */
function blockPin(known: Known, logic: string, input: string): string | undefined {
  const block = known.definition.electrical.find(
    (p) =>
      p.kind === 'digitalBlock' &&
      (logic === 'spiDevice' ? SPI_LOGICS.has(p.logic) : p.logic === logic) &&
      p.inputs[input] !== undefined,
  );
  return block?.kind === 'digitalBlock' ? block.inputs[input]?.terminal : undefined;
}

type Report = (id: string) => Readonly<Record<string, unknown>> | undefined;

/** Digital block logics that are SPI devices: the generic one, and the RC522 reader (#241). */
const SPI_LOGICS: ReadonlySet<string> = new Set(['spiDevice', 'rc522']);

/** SPI (#221, ADR-0082): wiring mistakes against each board's hardware SPI Pins, and the Run's reasons. */
function spiDiagnoses(
  known: readonly Known[],
  boards: readonly Board[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  groundOf: (k: Known) => string | undefined,
  report: Report,
): BusDiagnosis[] {
  const out: BusDiagnosis[] = [];
  // The screens' and drivers' `spiDevice` blocks, and the microSD card module's card (#248).
  const spiLogic = (k: Known) =>
    ['spiDevice', 'sdCard'].find((logic) => blockPin(k, logic, 'mosi') !== undefined);
  const devices = known.filter((k) => spiLogic(k) !== undefined);
  for (const board of boards) {
    const id = board.component.id;
    for (const port of board.definition.board.spi ?? []) {
      const sck = netOf(id, port.sck);
      const mosi = netOf(id, port.mosi);
      const miso = netOf(id, port.miso);
      for (const d of devices) {
        const did = d.component.id;
        const pinOf = (input: string) => blockPin(d, spiLogic(d)!, input);
        const net = (input: string) => {
          const p = pinOf(input);
          return p === undefined ? undefined : netOf(did, p);
        };
        const dMosi = net('mosi');
        const dMiso = net('miso');
        // #284: clock on the board's MOSI and data on its SCK.
        if (dMosi !== undefined && dMosi === sck && net('sck') === mosi) {
          out.push({
            id: `spiClockDataSwapped:${id}:${did}`,
            rule: 'spiClockDataSwapped',
            components: [did, id],
            pins: [pin(did, pinOf('sck')!), pin(did, pinOf('mosi')!)],
            wires: [],
          });
          continue;
        }
        if (dMosi !== undefined && dMosi === miso && (dMiso === undefined || dMiso === mosi)) {
          out.push({
            id: `spiMosiMisoSwapped:${id}:${did}`,
            rule: 'spiMosiMisoSwapped',
            components: [did, id],
            pins: [pin(did, pinOf('mosi')!), pin(id, port.miso), pin(id, port.mosi)],
            wires: [],
          });
          continue;
        }
        if (dMosi === undefined || dMosi !== mosi) continue;
        if (net('sck') !== sck) {
          out.push({
            id: `spiNoSck:${id}:${did}`,
            rule: 'spiNoSck',
            components: [did, id],
            pins: [pin(did, pinOf('sck')!), pin(id, port.sck)],
            wires: [],
          });
        }
        if (groundOf(d) !== groundOf(board)) {
          out.push({
            id: `spiNoCommonGround:${id}:${did}`,
            rule: 'spiNoCommonGround',
            components: [did, id],
            pins: [
              pin(did, d.definition.referencePin ?? 'gnd'),
              pin(id, board.definition.referencePin ?? 'gnd'),
            ],
            wires: [],
          });
        }
        // #277: HOLD (a 23LC1024's) must sit HIGH: on the chip's supply or a board Pin.
        const hold = pinOf('hold');
        const holdNet = net('hold');
        const block = d.definition.electrical.find(
          (p) => p.kind === 'digitalBlock' && p.inputs.hold !== undefined,
        );
        const supplyNet = block?.kind === 'digitalBlock' ? netOf(did, block.power.vcc) : undefined;
        const holdDriven = board.definition.board.io.some((io) => netOf(id, io.pin) === holdNet);
        if (hold !== undefined && holdNet !== supplyNet && !holdDriven) {
          out.push({
            id: `spiHoldNotHigh:${id}:${did}`,
            rule: 'spiHoldNotHigh',
            components: [did, id],
            pins: [pin(did, hold)],
            wires: [],
          });
        }
        // CS on nothing the board drives (and not tied to ground): the device never listens.
        const cs = pinOf('cs');
        const csNet = net('cs');
        const boardDrives = board.definition.board.io.some((io) => netOf(id, io.pin) === csNet);
        if (cs !== undefined && csNet !== groundOf(d) && !boardDrives) {
          out.push({
            id: `spiCsNotDriven:${id}:${did}`,
            rule: 'spiCsNotDriven',
            components: [did, id],
            pins: [pin(did, cs)],
            wires: [],
          });
        }
      }
    }
    // What the Run found that the wiring alone doesn't show (software SPI, the mode).
    const r = report(id);
    const has = (rule: BusDiagnosisRule) =>
      out.some((d) => d.rule === rule && d.components.includes(id));
    const fromRun: [string, BusDiagnosisRule][] = [
      ['spiCsNotDriven', 'spiCsNotDriven'],
      ['spiSwapped', 'spiMosiMisoSwapped'],
      ['spiNoSck', 'spiNoSck'],
      ['spiNoGround', 'spiNoCommonGround'],
      ['spiMode', 'spiModeMismatch'],
      // #284
      ['spiClockDataSwapped', 'spiClockDataSwapped'],
    ];
    for (const [flag, rule] of fromRun) {
      if (r?.[flag] !== true || has(rule)) continue;
      const first = devices[0]?.component.id ?? id;
      out.push({ id: `${rule}:${id}:run`, rule, components: [first, id], pins: [], wires: [] });
    }
  }
  return out;
}

/** The addressable-LED line (#233) and the TM1637 line (#232). */
function lineDiagnoses(
  known: readonly Known[],
  boards: readonly Board[],
  netOf: (componentId: string, pinId: string) => string | undefined,
  groundOf: (k: Known) => string | undefined,
  report: Report,
): BusDiagnosis[] {
  const out: BusDiagnosis[] = [];
  const boardNets = new Map<string, Board>();
  for (const b of boards)
    for (const io of b.definition.board.io) {
      const n = netOf(b.component.id, io.pin);
      if (n !== undefined) boardNets.set(n, b);
    }
  const capacitors = known.flatMap((k) =>
    k.definition.electrical.flatMap((p) =>
      p.kind === 'capacitor'
        ? [new Set(p.terminals.map((t) => netOf(k.component.id, t)).filter((n) => n !== undefined))]
        : [],
    ),
  );
  for (const chain of known.filter((k) => blockPin(k, 'ledChain', 'din') !== undefined)) {
    const id = chain.component.id;
    const din = netOf(id, 'din');
    const vcc = netOf(id, 'vcc');
    const gnd = groundOf(chain);
    const board = din !== undefined ? boardNets.get(din) : undefined;
    // Only the first part on a chain is fed from a board: the rest are fed by DOUT.
    if (board) {
      const bid = board.component.id;
      out.push({
        id: `ledNoSeriesResistor:${id}`,
        rule: 'ledNoSeriesResistor',
        components: [id, bid],
        pins: [pin(id, 'din')],
        wires: [],
      });
      if (gnd !== groundOf(board)) {
        out.push({
          id: `ledNoCommonGround:${id}`,
          rule: 'ledNoCommonGround',
          components: [id, bid],
          pins: [pin(id, 'gnd'), pin(bid, board.definition.referencePin ?? 'gnd')],
          wires: [],
        });
      }
    }
    const fedFromBoard =
      board !== undefined ||
      !known.some((k) => k.component.id !== id && netOf(k.component.id, 'dout') === din);
    if (fedFromBoard && vcc !== undefined && !capacitors.some((c) => c.has(vcc) && c.has(gnd!))) {
      out.push({
        id: `ledNoCapacitor:${id}`,
        rule: 'ledNoCapacitor',
        components: [id],
        pins: [pin(id, 'vcc'), pin(id, 'gnd')],
        wires: [],
      });
    }
  }
  for (const b of boards) {
    const id = b.component.id;
    const r = report(id);
    const chains = known
      .filter((k) => blockPin(k, 'ledChain', 'din') !== undefined)
      .map((k) => k.component.id);
    const tm = known
      .filter((k) => blockPin(k, 'tm1637', 'clk') !== undefined)
      .map((k) => k.component.id);
    const add = (rule: BusDiagnosisRule, others: readonly string[]) => {
      if (out.some((d) => d.rule === rule)) return;
      out.push({
        id: `${rule}:${id}`,
        rule,
        components: [others[0] ?? id, id],
        pins: [],
        wires: [],
      });
    };
    if (r?.ledLevel === true) add('ledDataLevel', chains);
    else if (r?.ledMarginal === true) add('ledDataMarginal', chains);
    if (r?.ledNoGround === true) add('ledNoCommonGround', chains);
    if (r?.twoWireSwapped === true) add('twoWireSwapped', tm);
    if (r?.twoWireNoGround === true) add('twoWireNoCommonGround', tm);
  }
  return out;
}

/** The board report's `hx711Problem` codes (see `force-libraries.ts`). */
const HX711_RULES: Readonly<Record<number, BusDiagnosisRule>> = {
  1: 'hx711NotFound',
  2: 'hx711Swapped',
  3: 'hx711NoCommonGround',
};
/** A load cell's terminals, each to the HX711 pad of the same id. */
const LOAD_CELL_TERMINALS = ['ep', 'em', 'am', 'ap'] as const;
