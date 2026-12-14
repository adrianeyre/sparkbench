import { describe, expect, it } from 'vitest';

import type { Board, Circuit, Component, Wire } from '../model';
import { lcdKeypadShield, motorShield, sensorShield } from '../model/definitions/starter-shields';
import { fittedComponents, stackedOnto } from '../model/shields';
import type { DigitalMessage } from './digital';
import { runCircuit } from './testing/run-circuit';

/**
 * The starter-kit Shields (#280) on an Uno-style board: AFMotor turns a DC
 * motor through the motor shield's latch and L293Ds, the LCD keypad shield's
 * buttons read apart on A0, and the sensor shield's S pins are the board's.
 */

const uno = (program: string): Component => ({
  id: 'uno',
  definitionId: 'uno-board',
  placement: { type: 'bench', position: { x: -20.32, y: 0, z: -101.6 } },
  rotation: 0,
  settings: {},
  program,
});

const hole = (boardId: string, holeId: string) => ({ type: 'hole', boardId, holeId }) as const;
const wire = (id: string, a: ReturnType<typeof hole>, b: ReturnType<typeof hole>): Wire => ({
  id,
  from: a,
  to: b,
  bendPoints: [],
  colour: '#2a9d8f',
});

function withShield(
  kind: typeof motorShield,
  program: string,
  extra: { components?: Component[]; wires?: Wire[] } = {},
): Circuit {
  const board = uno(program);
  const shield: Board = stackedOnto(
    { id: 'sh', kind: kind.id, position: { x: 0, y: 0, z: 0 }, rotation: 0, stackedOn: 'uno' },
    board,
  );
  return {
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }, shield],
    components: [board, ...fittedComponents(kind, shield), ...(extra.components ?? [])],
    wires: extra.wires ?? [],
  };
}

// ---- Motor shield ----------------------------------------------------------------

const AFMOTOR = (direction: string) => `#include <AFMotor.h>

AF_DCMotor motor(1);

void setup() {
  motor.setSpeed(255);
  motor.run(${direction});
}

void loop() {}
`;

/** A DC motor on the breadboard wired to M1, and a 9 V battery on EXT_PWR. */
function motorOnM1(direction: string, supply = true): Circuit {
  const components: Component[] = [
    {
      id: 'motor',
      definitionId: 'dc-motor',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: {
          positive: { type: 'hole', holeId: 'a20' },
          negative: { type: 'hole', holeId: 'a23' },
        },
      },
      rotation: 0,
      settings: {},
    },
  ];
  if (supply)
    components.push({
      id: 'battery',
      definitionId: 'battery',
      placement: {
        type: 'board',
        boardId: 'bb',
        pins: {
          positive: { type: 'hole', holeId: 'tp1' },
          negative: { type: 'hole', holeId: 'tn1' },
        },
      },
      rotation: 0,
      settings: { voltage: 9 },
    });
  return withShield(motorShield, AFMOTOR(direction), {
    components,
    wires: [
      wire('w1', hole('sh', 'M1A'), hole('bb', 'e20')),
      wire('w2', hole('sh', 'M1B'), hole('bb', 'e23')),
      wire('w3', hole('sh', 'EXT+'), hole('bb', 'tp5')),
      wire('w4', hole('sh', 'EXT-'), hole('bb', 'tn5')),
    ],
  });
}

const motorEmf = (circuit: Circuit, t: number): number => {
  const run = runCircuit(circuit);
  const samples = run.until(t);
  return samples.at(-1)?.elements['motor/emf']?.voltage ?? 0;
};

describe('the motor shield (#280)', () => {
  it('[unit] is fitted with a latch and two L293D-style drivers', () => {
    const kinds = (motorShield.fitted ?? []).map((f) => f.definitionId).sort();
    expect(kinds).toEqual(['motor-driver', 'motor-driver', 'shield-latch']);
  });

  it('[unit] AFMotor runs a DC motor on M1 forwards, then backwards the other way', () => {
    const forward = motorEmf(motorOnM1('FORWARD'), 0.5);
    const backward = motorEmf(motorOnM1('BACKWARD'), 0.5);
    expect(Math.abs(forward)).toBeGreaterThan(1);
    expect(Math.abs(backward)).toBeGreaterThan(1);
    expect(Math.sign(forward)).toBe(-Math.sign(backward));
  });

  it('[unit] RELEASE leaves the motor still', () => {
    expect(Math.abs(motorEmf(motorOnM1('RELEASE'), 0.5))).toBeLessThan(0.2);
  });

  it('[unit] with nothing on EXT_PWR the motor does not turn', () => {
    expect(Math.abs(motorEmf(motorOnM1('FORWARD', false), 0.5))).toBeLessThan(0.2);
  });
});

// ---- LCD keypad shield ---------------------------------------------------------------

const KEYPAD = `#include <LiquidCrystal.h>

LiquidCrystal lcd(8, 9, 4, 5, 6, 7);

void setup() {
  Serial.begin(9600);
  lcd.begin(16, 2);
  lcd.print("Menu");
}

void loop() {
  Serial.println(analogRead(A0));
  delay(50);
}
`;

const serialOf = (list: readonly DigitalMessage[]) =>
  list.flatMap((m) => (m.type === 'serial' ? [m.text] : [])).join('');

/** The last A0 reading printed with `button` held (or none). */
function keypadReading(button: string | null): { a0: number; text: string } {
  const run = runCircuit(withShield(lcdKeypadShield, KEYPAD));
  if (button) run.stimulus(`sh-key-${button}`, 'pressed', true);
  run.until(0.4);
  const messages = run.run.takeMessages().messages;
  const lines = serialOf(messages).trim().split(/\s+/);
  const screens = messages.filter((m) => m.type === 'screen') as { text?: string }[];
  return { a0: Number(lines.at(-1)), text: screens.at(-1)?.text ?? '' };
}

describe('the LCD keypad shield (#280)', () => {
  it('[unit] shows text on its LCD from LiquidCrystal lcd(8, 9, 4, 5, 6, 7)', () => {
    expect(keypadReading(null).text).toContain('Menu');
  });

  it.each([
    [null, 1023],
    ['right', 0],
    ['up', 145],
    ['down', 329],
    ['left', 505],
    ['select', 741],
  ] as const)('[unit] analogRead(A0) with %s held reads about %d', (button, expected) => {
    const { a0 } = keypadReading(button);
    expect(a0).toBeGreaterThanOrEqual(expected - 15);
    expect(a0).toBeLessThanOrEqual(expected + 15);
  });
});

// ---- Sensor shield -------------------------------------------------------------------

describe('the sensor shield (#280)', () => {
  it('[unit] brings every digital and analogue Pin out as a G/V/S column', () => {
    const ids = new Set(sensorShield.layout.holes.map((h) => h.id));
    for (const pin of ['D0', 'D7', 'D13', 'A0', 'A5'])
      for (const end of ['g', 'v', 's']) expect(ids, `${pin}-${end}`).toContain(`${pin}-${end}`);
    const groupWith = (id: string) => sensorShield.connectionGroups.find((g) => g.includes(id));
    expect(groupWith('D9-s')).toContain('D9');
    expect(groupWith('D9-v')).toContain('5V');
    expect(groupWith('A3-g')).toContain('GND');
  });

  it('[unit] an LED on D13’s S and G pins blinks with the board', () => {
    const blink = `void setup() { pinMode(13, OUTPUT); }
void loop() { digitalWrite(13, HIGH); delay(200); digitalWrite(13, LOW); delay(200); }
`;
    const circuit = withShield(sensorShield, blink, {
      components: [
        {
          id: 'r',
          definitionId: 'resistor',
          placement: {
            type: 'board',
            boardId: 'bb',
            pins: { '1': { type: 'hole', holeId: 'a30' }, '2': { type: 'hole', holeId: 'a34' } },
          },
          rotation: 0,
          settings: { resistance: 330 },
        },
        {
          id: 'led',
          definitionId: 'led',
          placement: {
            type: 'board',
            boardId: 'bb',
            pins: {
              anode: { type: 'hole', holeId: 'b34' },
              cathode: { type: 'hole', holeId: 'b35' },
            },
          },
          rotation: 0,
          settings: {},
        },
      ],
      wires: [
        wire('w1', hole('sh', 'D13-s'), hole('bb', 'e30')),
        wire('w2', hole('sh', 'D13-g'), hole('bb', 'e35')),
      ],
    });
    const run = runCircuit(circuit);
    expect(run.until(0.1).at(-1)?.components['led']?.power ?? 0).toBeGreaterThan(1e-3);
    expect(run.until(0.3).at(-1)?.components['led']?.power ?? 0).toBeLessThan(1e-6);
  });
});
