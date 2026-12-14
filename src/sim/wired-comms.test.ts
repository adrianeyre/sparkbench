import { describe, expect, it } from 'vitest';
import { dcSupply, picoBoard, sim800lGsm, type ComponentDefinition } from '../model';
import type { DigitalMessage } from './digital';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';
import { PRETEND_STATIONS } from '../model';
import { stationAt, teaFrequency, teaPll } from './wired-comms';

/**
 * The #286 modules' own behaviour: the SIM800L's AT commands, its texts to
 * the pretend phone and its brown-out, and the TEA5767's tuning helpers. The
 * libraries that drive the others are tested in `wired-comms-libraries.test.ts`.
 */

const part = (
  id: string,
  definition: ComponentDefinition,
  pins: Readonly<Record<string, string>>,
  settings?: Part['settings'],
): Part => ({ id, definition, pins, ...(settings && { settings }) });

const serial = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const SMS_C = `void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  delay(4000);
  Serial1.println("AT+CMGF=1");
  delay(200);
  Serial1.println("AT+CMGS=\\"+447700900123\\"");
  delay(200);
  Serial1.print("Door open");
  Serial1.write(26);
}
void loop() {
  while (Serial1.available()) Serial.write(Serial1.read());
}
`;

/** A Pico on Serial1 (GP0 TX, GP1 RX) to the modem, which runs from `supply`. */
function modem(supply: 'bench' | 'board') {
  return [
    {
      id: 'mcu',
      definition: picoBoard,
      pins: { GND: '0', '3V3': '3v3', GP0: 'tx', GP1: 'rx' },
      program: SMS_C,
    } satisfies Part,
    part('gsm', sim800lGsm, {
      vcc: supply === 'bench' ? 'v4' : '3v3',
      gnd: '0',
      rxd: 'tx',
      txd: 'rx',
    }),
    ...(supply === 'bench'
      ? [part('psu', dcSupply, { positive: 'v4', negative: '0' }, { voltage: 4, currentLimit: 3 })]
      : []),
  ];
}

describe('SIM800L (#286)', () => {
  it('registers, then texts the pretend phone', () => {
    const sim = new TransientSimulation(partsNetlist(modem('bench')), { sampleInterval: 1e-3 });
    sim.advance(6.5);
    expect(sim.result.status).toBe('ok');
    const messages = sim.takeMessages().messages;
    const text = serial(messages);
    expect(text).toContain('OK');
    expect(text).toMatch(/\+CMGS: \d+/);
    const toPhone = messages.filter(
      (m) => m.type === 'radio' && m.link === 'gsm' && m.to.includes('phone'),
    );
    expect(toPhone.length).toBeGreaterThan(0);
    const last = toPhone.at(-1)!;
    expect(last.type === 'radio' && String.fromCharCode(...last.bytes)).toBe('Door open');
    expect(sim.blockReport('gsm/modem')).not.toHaveProperty('simBrownOut');
  });

  it("browns out on a board's 3.3 V pin", () => {
    const sim = new TransientSimulation(partsNetlist(modem('board')), { sampleInterval: 1e-3 });
    sim.advance(4.5);
    const text = serial(sim.takeMessages().messages);
    expect(text).toContain('UNDER-VOLTAGE POWER DOWN');
    expect(sim.blockReport('gsm/modem')).toMatchObject({ simBrownOut: true });
  });
});

describe('TEA5767 tuning (#286)', () => {
  it('turns a frequency into a PLL word and back', () => {
    for (const s of PRETEND_STATIONS) {
      expect(teaFrequency(teaPll(s.mhz))).toBeCloseTo(s.mhz, 1);
      expect(stationAt(s.mhz)).toBe(s);
    }
    expect(stationAt(90)).toBeNull();
  });
});
