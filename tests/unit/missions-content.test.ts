import { describe, expect, it } from 'vitest';

import { parseItem } from '../../src/learning/content/schema';
import type { Mission } from '../../src/learning/content/types';
import type { Circuit, Component, Wire } from '../../src/model/circuit';
import { evaluateCheck } from '../../src/model/checks/evaluate';
import { builtInDefinitions as definitions } from '../../src/model/definitions';
import { onBoard } from '../../src/model/testing/builders';
import { runCircuit } from '../../src/sim/testing/run-circuit';
import type { Bench } from './missions-bench';
import { folders, open } from './missions-bench';

/**
 * Missions 1–10 (#49, #50, #87, #103) played end to end against the real
 * solver: follow each Step's Ghost hint, Run, change Settings and Stimuli live
 * and Reset, as a learner would, and check the Mission advances and completes.
 * For Missions 6–9 each Step's check must also fail on the Bench as the
 * previous Step left it, and pass for a layout in other Holes. The e2e specs
 * do the same through the UI.
 */
describe('Mission 1: Light an LED (#49)', () => {
  it('passes on topology, then LED current within 5–20 mA during a Run', () => {
    const b = open('light-an-led');
    const [resistor] = b.followHint();
    expect(b.step).toBe('run-it');
    b.runFor(0.1);
    expect(b.feedback).toBe('too-bright'); // 220 Ω: about 32 mA
    b.set(resistor!, 'resistance', 470);
    b.runFor(0.1);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 2: Add a switch (#49)', () => {
  it('passes when the LED is lit with the switch on and dark with it off', () => {
    const b = open('add-a-switch');
    const [toggle] = b.followHint();
    expect(b.step).toBe('switch-on');
    b.runFor(0.1);
    expect(b.feedback).toBe('switch-is-off');
    b.set(toggle!, 'on', true);
    b.runFor(0.1);
    expect(b.step).toBe('switch-off');
    expect(b.latest('led/d').current).toBeGreaterThan(0.005);
    b.set(toggle!, 'on', false);
    b.runFor(0.1);
    expect(b.latest('led/d').current).toBeLessThan(1e-4);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 3: Why resistors matter (#49)', () => {
  it('burns the LED out, Reset clears the damage, and a resistor fixes it', () => {
    const b = open('why-resistors-matter');
    const [jumper] = b.followHint();
    expect(b.step).toBe('burn-it');
    b.runFor(0.05);
    expect(b.damaged.has('led')).toBe(true);
    expect(b.step).toBe('reset-it');
    b.runFor(0.05);
    expect(b.feedback).toBe('still-damaged');

    b.reset();
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('fix-it');

    // With the jumper still in place the current goes round the resistor.
    const [resistor] = b.followHint();
    b.set(resistor!, 'resistance', 470);
    b.runFor(0.1);
    expect(b.feedback).toBe('not-in-series');
    b.removeWire(jumper!);
    b.runFor(0.1);
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 4: Voltage divider and potentiometer dimmer (#50)', () => {
  it('measures the divider midpoint, then dims an LED with the potentiometer', () => {
    const b = open('divider-and-dimmer');
    const [bottom] = b.followHint();
    expect(b.step).toBe('measure-middle');
    b.runFor(0.05);
    expect(b.feedback).toBe('middle-too-low'); // 1 kΩ over 220 Ω: about 1.6 V
    b.set(bottom!, 'resistance', 1000);
    b.runFor(0.05);
    expect(b.step).toBe('add-pot');

    const [pot] = b.followHint();
    expect(b.step).toBe('brighten');
    b.runFor(0.05);
    expect(b.feedback).toBe('still-dim'); // Wiper half way: under 1 mA
    const dim = b.latest('led/d').current;

    b.set(pot!, 'wiper', 0);
    b.runFor(0.05);
    const bright = b.latest('led/d').current;
    expect(bright).toBeGreaterThan(dim * 10);
    expect(b.step).toBe('dim');

    b.set(pot!, 'wiper', 0.5);
    b.runFor(0.05);
    expect(b.step).toBe('complete');
  });
});

describe('Mission 5: Capacitor charge and discharge (#50)', () => {
  it('charges to ≥ 90% of the supply, then discharges to ≤ 10%, over a few seconds each', () => {
    const b = open('charge-a-capacitor');
    const [capacitor] = b.followHint();
    expect(b.step).toBe('charge');
    b.runFor(0.2);
    expect(b.feedback).toBe('still-charging');

    b.set('charge-switch', 'on', true);
    b.runFor(1);
    // One time constant (10 kΩ × 100 µF = 1 s): about 63% full, still visibly rising.
    const after1s = b.latest(`${capacitor}/c`).voltage;
    expect(after1s).toBeGreaterThan(5);
    expect(after1s).toBeLessThan(6.5);
    expect(b.step).toBe('charge');
    b.runFor(2);
    expect(b.step).toBe('discharge');

    b.set('charge-switch', 'on', false);
    b.set('discharge-switch', 'on', true);
    b.runFor(1);
    expect(b.step).toBe('discharge');
    b.runFor(2);
    expect(b.latest(`${capacitor}/c`).voltage).toBeLessThan(0.9);
    expect(b.step).toBe('complete');
  });

  it("doesn't count the discharge Step while the discharge switch is off", () => {
    const b = open('charge-a-capacitor');
    b.followHint();
    b.set('charge-switch', 'on', true);
    b.runFor(3);
    expect(b.step).toBe('discharge');
    b.set('charge-switch', 'on', false);
    b.runFor(0.2);
    expect(b.feedback).toBe('discharge-switch-off');
  });
});

describe('Mission 10: Program a microcontroller (#103)', () => {
  const BUTTON_PROGRAM = `void setup() {
  pinMode(13, OUTPUT);
  pinMode(2, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(2) == LOW) {
    digitalWrite(13, HIGH);
  } else {
    digitalWrite(13, LOW);
  }
}
`;

  /** Plays the Mission with the reference solution: each Step's Ghost hint, then Run. */
  function reference(): { b: Bench; button: string; board: string } {
    const b = open('program-a-microcontroller');
    expect(b.step).toBe('wire-led');
    const [board] = b.followHint();
    expect(b.step).toBe('run-blink');
    // The default program blinks D13: on for the first second.
    b.runFor(0.3);
    expect(b.step).toBe('add-button');
    const [button] = b.followHint();
    expect(b.step).toBe('button-controls-led');
    return { b, button: button!, board: board! };
  }

  it('passes every Step for the reference solution, the button holding the LED on', () => {
    const { b, button, board } = reference();
    b.program(board, BUTTON_PROGRAM);
    // Not pressed: the LED is off, so the Step isn't passed.
    b.runFor(1.6);
    expect(b.step).toBe('button-controls-led');
    expect(b.feedback).toBe('led-off-while-held');
    // Held for the whole window: passed.
    b.press(button, true);
    b.runFor(1.6);
    expect(b.step).toBe('complete');
  });

  it('the default blink program does not pass the last Step: the LED must stay lit', () => {
    const { b, button } = reference();
    b.press(button, true);
    b.runFor(4);
    expect(b.step).toBe('button-controls-led');
  });

  /** A Circuit with each Step's reference parts, a Run's samples and the check result. */
  function check(stepIndex: number, circuit: Circuit, program?: string, held = false): boolean {
    const mission = parsed();
    const step = mission.steps[stepIndex]!;
    const withProgram = program
      ? {
          ...circuit,
          components: circuit.components.map((c) =>
            c.definitionId === 'microcontroller' ? { ...c, program } : c,
          ),
        }
      : circuit;
    const run = runCircuit(withProgram);
    for (const c of withProgram.components)
      if (c.definitionId === 'push-button') run.stimulus(c.id, 'pressed', held);
    // Blink is on for its first second; the last Step's 1.5 s window needs a longer Run.
    const samples = run.until(program ? 1.8 : 0.5).slice(-2000);
    return evaluateCheck(step.check, {
      circuit: withProgram,
      definitions,
      samples,
      damaged: run.damaged(),
    }).pass;
  }

  function parsed(): Mission {
    const folder = folders.find(
      (f) => f.kind === 'missions' && f.id === 'program-a-microcontroller',
    );
    const result = parseItem('missions', folder?.json);
    if (!result.ok) throw new Error(result.errors.join('; '));
    return result.value as Mission;
  }

  /** The reference build after `upTo` Steps' Ghost hints, with the LED and resistor where given. */
  function build(
    upTo: number,
    {
      led = { anode: 'c34', cathode: 'c35' },
      resistor = { '1': 'e30', '2': 'e34' },
      signal = 'a30',
      ground = 'a35',
    } = {},
  ): Circuit {
    const mission = parsed();
    const start = mission.circuit;
    const components: Component[] = [
      onBoard('resistor', 'resistor', resistor, { resistance: 220 }),
      onBoard('led', 'led', led, { colour: 'red' }),
    ];
    const wires: Wire[] = [];
    let n = 0;
    for (const step of mission.steps.slice(0, upTo)) {
      for (const g of step.ghost ?? []) {
        if (g.type === 'component')
          components.push(onBoard(`g${++n}`, g.definitionId, g.pins, {}, g.boardId));
        else if (g.type === 'wire') {
          // The LED's own wires follow it when it moves.
          const at = (h: string) => (h === 'a30' ? signal : h === 'a35' ? ground : h);
          const hole = (holeId: string) => ({
            type: 'hole' as const,
            boardId: g.boardId,
            holeId: at(holeId),
          });
          wires.push({
            id: `w${++n}`,
            from: hole(g.from),
            to: hole(g.to),
            bendPoints: [],
            colour: '#4433ee',
          });
        }
      }
    }
    return { ...start, components, wires };
  }

  const reversed = { led: { anode: 'c35', cathode: 'c34' } };
  /** LED and resistor in other Holes (rows and columns), still in series from D13 to GND. */
  const moved = {
    resistor: { '1': 'b50', '2': 'b54' },
    led: { anode: 'd54', cathode: 'd56' },
    signal: 'a50',
    ground: 'a56',
  };

  it('each Step passes for the reference solution and fails with the LED reversed', () => {
    // Steps 1 and 3 check topology; 2 and 4 also measure the LED's current during a Run.
    expect(check(0, build(1))).toBe(true);
    expect(check(0, build(1, reversed))).toBe(false);
    expect(check(1, build(1))).toBe(true);
    expect(check(1, build(1, reversed))).toBe(false);
    expect(check(2, build(3))).toBe(true);
    expect(check(2, build(3, reversed))).toBe(false);
    expect(check(3, build(3), BUTTON_PROGRAM, true)).toBe(true);
    expect(check(3, build(3, reversed), BUTTON_PROGRAM, true)).toBe(false);
  });

  it('Step checks pass with the LED and resistor in different Holes from the Ghost hint', () => {
    expect(check(0, build(1, moved))).toBe(true);
    expect(check(1, build(1, moved))).toBe(true);
    expect(check(2, build(3, moved))).toBe(true);
    expect(check(3, build(3, moved), BUTTON_PROGRAM, true)).toBe(true);
    expect(check(3, build(3, moved), BUTTON_PROGRAM, false)).toBe(false);
  });
});

describe('Mission 6: Night light (#87)', () => {
  it('passes each Step with a different layout: other Holes, the LDR reversed', () => {
    const b = open('build-a-night-light');
    let ldr = '';
    b.completeStep('add-ldr', () => (ldr = b.component('ldr', { '1': 'f19', '2': 'f17' })));
    b.completeStep('add-transistor', () =>
      b.component('npn-transistor', { emitter: 'i20', base: 'i21', collector: 'i22' }),
    );
    b.completeStep('run-in-light', () => b.runFor(0.1));
    b.completeStep('make-dark', () => {
      b.stimulus(ldr, 'light', 5);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('build-a-night-light');
    let ldr = '';
    b.completeStep('add-ldr', () => (ldr = b.followHint()[0]!));
    b.completeStep('add-transistor', () => b.followHint());
    b.completeStep('run-in-light', () => b.runFor(0.1));
    expect(b.latest('led/d').current).toBeLessThan(1e-4);
    b.completeStep('make-dark', () => {
      b.stimulus(ldr, 'light', 1);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
    expect(b.latest('led/d').current).toBeGreaterThan(0.005);
    expect(b.damaged.size).toBe(0);
  });
});

describe('Mission 7: 555 blinker (#87)', () => {
  it('passes each Step with the capacitor and LED in other Holes', () => {
    const b = open('555-blinker');
    let capacitor = '';
    b.completeStep('add-capacitor', () => {
      capacitor = b.component('capacitor', { positive: 'h27', negative: 'h28' });
    });
    b.completeStep('add-led', () => b.component('led', { anode: 'b28', cathode: 'b29' }));
    b.completeStep('run-it', () => b.runFor(2.5));
    b.completeStep('speed-up', () => {
      b.set(capacitor, 'capacitance', 47e-6);
      b.runFor(1.2);
    });
  });

  it('does not count the LED the wrong way round', () => {
    const b = open('555-blinker');
    b.followHint();
    b.component('led', { anode: 'b29', cathode: 'b28' });
    expect(b.step).toBe('add-led');
    expect(b.passes('add-led')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('555-blinker');
    let capacitor = '';
    b.completeStep('add-capacitor', () => (capacitor = b.followHint()[0]!));
    expect(b.passes('run-it')).toBe(false);
    b.completeStep('add-led', () => b.followHint());
    b.runFor(1);
    expect(b.feedback).toBe('keep-running');
    b.completeStep('run-it', () => b.runFor(1.5));
    expect(b.passes('speed-up')).toBe(false);
    b.completeStep('speed-up', () => {
      b.set(capacitor, 'capacitance', 22e-6);
      b.runFor(1.2);
    });
    expect(b.step).toBe('complete');
  });
});

describe('Mission 8: Traffic light (#87)', () => {
  it('passes each Step with the Wires in other Holes', () => {
    const b = open('traffic-light');
    b.completeStep('connect-clock', () => b.wire('a7', 'a16'));
    b.completeStep('run-count', () => b.runFor(2.5));
    b.completeStep('wire-red', () => b.wire('d19', 'd28'));
    b.completeStep('wire-green', () => b.wire('c29', 'c39'));
    b.completeStep('run-sequence', () => b.runFor(4));
    expect(b.step).toBe('complete');
  });

  it('does not count a Wire to the wrong counter output', () => {
    const b = open('traffic-light');
    b.wire('a7', 'a16');
    b.runFor(2.5);
    b.wire('d18', 'd28'); // Q0, not Q1
    expect(b.step).toBe('wire-red');
    expect(b.passes('wire-red')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('traffic-light');
    b.completeStep('connect-clock', () => b.followHint());
    b.completeStep('run-count', () => b.runFor(2.5));
    b.completeStep('wire-red', () => b.followHint());
    b.completeStep('wire-green', () => b.followHint());
    b.completeStep('run-sequence', () => b.runFor(4));
    expect(b.step).toBe('complete');
    expect(b.damaged.size).toBe(0);
  });
});

describe('Mission 9: Motor with transistor and flyback diode (#87)', () => {
  it('passes each Step with the transistor and diode in other Holes', () => {
    const b = open('motor-and-flyback-diode');
    b.completeStep('add-transistor', () =>
      b.component('npn-transistor', { emitter: 'f41', base: 'f42', collector: 'f43' }),
    );
    b.completeStep('switch-on', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    b.completeStep('add-diode', () => {
      // On the other bank, joined to the motor's columns by two Wires.
      b.component('diode', { anode: 'b43', cathode: 'b47' });
      b.wire('a43', 'j43');
      b.wire('a47', 'h47');
    });
    b.completeStep('switch-on-again', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off-safely', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(b.step).toBe('complete');
  });

  it('does not count a diode the wrong way round', () => {
    const b = open('motor-and-flyback-diode');
    b.followHint();
    b.set('switch', 'on', true);
    b.runFor(0.3);
    b.set('switch', 'on', false);
    b.runFor(0.1);
    b.component('diode', { anode: 'h47', cathode: 'h43' });
    expect(b.step).toBe('add-diode');
    expect(b.passes('add-diode')).toBe(false);
  });

  it('each Step fails on the previous Step and passes on the reference solution', () => {
    const b = open('motor-and-flyback-diode');
    b.completeStep('add-transistor', () => b.followHint());
    b.runFor(0.1);
    expect(b.feedback).toBe('motor-not-spinning');
    b.completeStep('switch-on', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(
      b.damaged.has(b.store.get().components.find((c) => c.definitionId === 'npn-transistor')!.id),
    ).toBe(true);
    b.completeStep('add-diode', () => b.followHint());
    expect(b.damaged.size).toBe(0);
    b.completeStep('switch-on-again', () => {
      b.set('switch', 'on', true);
      b.runFor(0.3);
    });
    b.completeStep('switch-off-safely', () => {
      b.set('switch', 'on', false);
      b.runFor(0.1);
    });
    expect(b.damaged.size).toBe(0);
    expect(b.step).toBe('complete');
  });
});

describe('Solder a perfboard light (#304)', () => {
  const bridge = (b: Bench, id: string, from: string, to: string) =>
    b.history.apply({ type: 'addBridge', bridge: { id, boardId: 'pb', from, to } });
  const solder = (b: Bench, component: string, pins: string[]) =>
    b.history.apply({
      type: 'solder',
      joints: pins.map((pin) => ({
        id: `${component}-${pin}`,
        componentId: component,
        pinId: pin,
      })),
    });

  it('passes each Step once the legs are soldered and the Pads bridged, then lights the LED', () => {
    const b = open('solder-a-perfboard-light');
    expect(b.step).toBe('solder-resistor');
    b.completeStep('solder-resistor', () => {
      solder(b, 'r1', ['1', '2']);
      bridge(b, 'br1', 'b1', 'a1');
    });
    b.completeStep('join-led', () => {
      solder(b, 'led', ['anode', 'cathode']);
      bridge(b, 'br2', 'a5', 'a6');
    });
    b.completeStep('close-loop', () => bridge(b, 'br3', 'a7', 'b7'));
    b.completeStep('run-it', () => b.runFor(0.2));
    expect(b.step).toBe('complete');
  });

  it('does not join the resistor until its legs are soldered', () => {
    const b = open('solder-a-perfboard-light');
    bridge(b, 'br1', 'b1', 'a1');
    expect(b.passes('solder-resistor')).toBe(false);
    solder(b, 'r1', ['1']);
    expect(b.passes('solder-resistor')).toBe(true);
  });
});

/**
 * Missions 11 onwards are written by `scripts/generate-missions.ts`, which also
 * writes what a learner does in each Step (`scripts/missions/plays.json`): the
 * spec id of each Ghost hint's part, then the Settings, Stimuli and Runs the
 * Step's words ask for. Each is played here as the bespoke tests above play
 * theirs: every Step fails on the Bench as the previous Step left it, passes
 * once its Ghost hint is placed and its words followed, and the Mission ends
 * complete with nothing damaged (unless the Mission is about damage).
 */
