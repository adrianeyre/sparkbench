import { describe, expect, it } from 'vitest';
import { megaBoard, PI_BOOT_TIME, piBoard } from '../model';
import type { DigitalMessage } from './digital';
import { R } from './testing/elements';
import { partsNetlist, type Part } from './testing/parts';
import { TransientSimulation } from './transient';

/**
 * The Pi-style single-board computer (#178): its pretend boot, gpiozero on
 * BCM-numbered Pins, and pyserial over a USB link to a Mega-style board.
 */

const piGrounds = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5', 'GND_6', 'GND_7', 'GND_8'].map((g) => [g, '0']),
);
const megaGrounds = Object.fromEntries(
  ['GND', 'GND_2', 'GND_3', 'GND_4', 'GND_5'].map((g) => [g, 'mgnd']),
);

function pi(program: string, pins: Readonly<Record<string, string>> = {}): Part {
  return { id: 'pi', definition: piBoard, pins: { ...piGrounds, ...pins }, program };
}

function mega(program: string, pins: Readonly<Record<string, string>> = {}): Part {
  return { id: 'mega', definition: megaBoard, pins: { ...megaGrounds, ...pins }, program };
}

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

const voltage = (sim: TransientSimulation, node: string) => sim.values().nodeVoltages[node] ?? 0;

describe('Pi-style single-board computer (#178)', () => {
  it('LED(17).on() puts 3.3 V on GPIO 17 after the boot delay (acceptance)', () => {
    const program = `from gpiozero import LED
led = LED(17)
led.on()
`;
    const sim = new TransientSimulation(
      partsNetlist([pi(program, { GPIO17: 'g17' })], [R('load', 'g17', '0', 10_000)]),
      { sampleInterval: 0.01 },
    );
    // `advance` runs the simulation up to a time.
    const early = sim.advance(PI_BOOT_TIME / 2);
    // Still booting: the Program hasn't run, so GPIO 17 is an input.
    expect(voltage(sim, 'g17')).toBeLessThan(0.1);
    expect(early.at(-1)?.digital?.pi?.booting).toBe(true);
    const later = sim.advance(PI_BOOT_TIME + 0.05);
    expect(later.at(-1)?.digital?.pi?.booting).toBe(false);
    expect(voltage(sim, 'g17')).toBeGreaterThan(3.2);
    expect(voltage(sim, 'g17')).toBeLessThan(3.35);
  });

  it('flashes its ACT light while booting, then keeps it on', () => {
    const sim = new TransientSimulation(partsNetlist([pi('import time\n')]), {
      sampleInterval: 0.02,
    });
    const samples = sim.advance(PI_BOOT_TIME + 0.3);
    const lit = samples.map((s) => Math.abs(s.elements['pi/ledL']?.current ?? 0) > 1e-3);
    const booting = lit.filter((_, i) => samples[i]!.time < PI_BOOT_TIME - 0.05);
    expect(booting.some(Boolean)).toBe(true);
    expect(booting.some((on) => !on)).toBe(true);
    expect(lit.at(-1)).toBe(true);
  });

  it('runs the default Program: LED(17) blinks once a second', () => {
    const sim = new TransientSimulation(
      partsNetlist(
        [{ ...pi(''), program: undefined, pins: { ...piGrounds, GPIO17: 'g17' } }],
        [R('load', 'g17', '0', 10_000)],
      ),
      { sampleInterval: 0.05 },
    );
    sim.advance(PI_BOOT_TIME + 0.5);
    expect(voltage(sim, 'g17')).toBeGreaterThan(3);
    sim.advance(PI_BOOT_TIME + 1.5);
    expect(voltage(sim, 'g17')).toBeLessThan(0.1);
  });

  it('a serial write over the USB link reaches the Mega-style board’s Serial.read() (acceptance)', () => {
    const python = `import serial
import time
ser = serial.Serial('/dev/ttyACM0', 9600)
time.sleep(0.5)
ser.write(b'F')
`;
    const c = `void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
}
void loop() {
  if (Serial.available() > 0) {
    int c = Serial.read();
    Serial.print((char)c);
    if (c == 'F') digitalWrite(7, HIGH);
  }
}
`;
    // One Wire joins the two USB sockets: the USB link. Nothing else connects the boards.
    const sim = new TransientSimulation(
      partsNetlist(
        [pi(python, { USB: 'usb' }), mega(c, { USB: 'usb', D7: 'd7' })],
        [R('load', 'd7', 'mgnd', 10_000)],
      ),
      { sampleInterval: 0.01 },
    );
    sim.advance(PI_BOOT_TIME + 0.4);
    expect(voltage(sim, 'd7') - voltage(sim, 'mgnd')).toBeLessThan(0.1);
    sim.advance(PI_BOOT_TIME + 0.7);
    expect(voltage(sim, 'd7') - voltage(sim, 'mgnd')).toBeGreaterThan(4.8);
    expect(serialText(sim.takeMessages().messages)).toContain('F');
  });

  it('the USB link carries 5 V: the Mega is powered from the Pi', () => {
    const sim = new TransientSimulation(
      partsNetlist([
        pi('import time\n', { USB: 'usb' }),
        mega(`void setup() {}\nvoid loop() {}\n`, { USB: 'usb' }),
      ]),
      { sampleInterval: 0.01 },
    );
    sim.advance(0.05);
    expect(voltage(sim, 'usb') - voltage(sim, '0')).toBeCloseTo(5, 1);
  });

  it('the Mega answers back: Serial.write reaches the Pi’s readline() over the same link', () => {
    const python = `import serial
ser = serial.Serial('/dev/ttyUSB0', 9600, timeout=2)
ser.write(b'?')
line = ser.readline()
print(line, ser.in_waiting)
`;
    const c = `void setup() { Serial.begin(9600); }
void loop() {
  if (Serial.read() == '?') Serial.println("OK");
}
`;
    const sim = new TransientSimulation(
      partsNetlist([pi(python, { USB: 'usb' }), mega(c, { USB: 'usb' })]),
      { sampleInterval: 0.01 },
    );
    sim.advance(PI_BOOT_TIME + 0.5);
    expect(serialText(sim.takeMessages().messages)).toContain("b'OK\\r\\n' 0");
  });

  it('a port the Pi doesn’t have is an error naming it', () => {
    const sim = new TransientSimulation(
      partsNetlist([pi(`import serial\nserial.Serial('/dev/ttyXYZ', 9600)\n`)]),
      { sampleInterval: 0.01 },
    );
    sim.advance(PI_BOOT_TIME + 0.1);
    const error = sim.takeMessages().messages.find((m) => m.type === 'error');
    expect(error).toMatchObject({ code: 'pySerialPort', line: 2, data: { port: '/dev/ttyXYZ' } });
  });
});
