import type { BoardIoPin, BoardProfile } from '../../../model';
import { compilePython, pythonCompileOptions } from '../../../sim/python';
import type { Expr, Stmt } from '../../../sim/python/ast';
import type { ProgramAnalysis } from './types';

/**
 * The Pins a Python Program names (#177, #190), for its exported file's pin
 * comment: the first arguments of `Pin`, `PWM`, `ADC` (`machine`), `LED`,
 * `Button`, `PWMOutputDevice`, `Motor` and the other gpiozero devices, as numbers, names
 * such as `'GP15'` or `'LED'`, or module-level constants. Loaded with the
 * Python parser, only when a Python Program is exported. No portability
 * warnings: what the subset runs, MicroPython and gpiozero run too.
 */

/** Each Pin-taking class and the argument names of its Pins, in order. */
const PIN_ARGUMENTS: Readonly<Record<string, readonly string[]>> = {
  Pin: ['id'],
  PWM: ['dest'],
  ADC: ['id'],
  LED: ['pin'],
  Button: ['pin'],
  PWMOutputDevice: ['pin'],
  Motor: ['forward', 'backward'],
  // More gpiozero devices (#227).
  DistanceSensor: ['echo', 'trigger'],
  MotionSensor: ['pin'],
  LightSensor: ['pin'],
  LineSensor: ['pin'],
  Servo: ['pin'],
  AngularServo: ['pin'],
  RGBLED: ['red', 'green', 'blue'],
  Buzzer: ['pin'],
  TonalBuzzer: ['pin'],
  RotaryEncoder: ['a', 'b'],
};

export function analysePython(source: string, board: BoardProfile): ProgramAnalysis {
  const compiled = compilePython(source, pythonCompileOptions(board));
  if (!compiled.ok) return { pins: [], notes: [] };
  const constants = new Map<string, number>();
  const used = new Set<BoardIoPin>();

  const value = (e: Expr): number | null => {
    switch (e.kind) {
      case 'int':
        return Number(e.value);
      case 'str': {
        if (e.value === 'LED') return board.ledBuiltin;
        const m = /^(?:GP|GPIO|BCM)(\d+)$/.exec(e.value);
        return m ? Number(m[1]) : null;
      }
      case 'name':
        return constants.get(e.name) ?? null;
      default:
        return null;
    }
  };

  const visit = (e: Expr): void => {
    switch (e.kind) {
      case 'call': {
        const name =
          e.func.kind === 'name' ? e.func.name : e.func.kind === 'attr' ? e.func.name : '';
        const params = PIN_ARGUMENTS[name];
        if (params) {
          params.forEach((param, i) => {
            const arg = e.args[i] ?? e.keywords.find((k) => k.name === param)?.value;
            const v = arg && value(arg);
            if (v === null || v === undefined) return;
            const byNumber = board.io.find((io) => io.number === v);
            // ADC(0) is channel 0 on a Pico unless 0 is itself an analog Pin.
            const pin =
              name === 'ADC' && byNumber?.adc === undefined
                ? (board.io.find((io) => io.adc === v) ?? byNumber)
                : byNumber;
            if (pin) used.add(pin);
          });
        }
        visit(e.func);
        e.args.forEach(visit);
        e.keywords.forEach((k) => visit(k.value));
        return;
      }
      case 'list':
      case 'tuple':
        e.items.forEach(visit);
        return;
      case 'binary':
      case 'bool':
        visit(e.left);
        visit(e.right);
        return;
      case 'unary':
        visit(e.operand);
        return;
      case 'compare':
        visit(e.first);
        e.rest.forEach(visit);
        return;
      case 'ifexp':
        visit(e.test);
        visit(e.body);
        visit(e.orelse);
        return;
      case 'attr':
        visit(e.object);
        return;
      case 'index':
        visit(e.object);
        visit(e.index);
        return;
      default:
        return;
    }
  };

  const statements = (body: readonly Stmt[]): void => {
    for (const s of body) {
      switch (s.kind) {
        case 'expr':
          visit(s.expr);
          break;
        case 'assign':
          visit(s.value);
          break;
        case 'augassign':
        case 'return':
          if (s.value) visit(s.value);
          break;
        case 'if':
          visit(s.test);
          statements(s.body);
          statements(s.orelse);
          break;
        case 'while':
          visit(s.test);
          statements(s.body);
          break;
        case 'for':
          visit(s.iter);
          statements(s.body);
          break;
        case 'def':
          statements(s.body);
          break;
        case 'with':
          for (const item of s.items) visit(item.context);
          statements(s.body);
          break;
        case 'try':
          statements(s.body);
          for (const h of s.handlers) statements(h.body);
          statements(s.orelse);
          statements(s.finally);
          break;
        default:
          break;
      }
    }
  };

  // Module-level constants first (`LED_PIN = 17`), so a Pin named by one is found.
  for (const s of compiled.program.body)
    if (s.kind === 'assign' && s.targets.length === 1 && s.targets[0]!.kind === 'name') {
      const v = value(s.value);
      if (v !== null) constants.set(s.targets[0]!.name, v);
    }
  statements(compiled.program.body);
  return { pins: board.io.filter((io) => used.has(io)), notes: [] };
}
