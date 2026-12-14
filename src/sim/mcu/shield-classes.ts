import type { ArgType, LibraryClass, LibraryHeader, MethodSignature } from './libraries';
import type { ValueType } from './types';

/**
 * The Shields' library (#280): `AFMotor.h`, the motor shield library, with
 * the real library's class names, methods and constants. The LCD keypad
 * shield needs none of its own: `LiquidCrystal lcd(8, 9, 4, 5, 6, 7)` and
 * `analogRead(A0)`. The board side is `src/sim/shield-libraries.ts`.
 */

const sig = (
  args: readonly ArgType[],
  returns: ValueType = 'void',
  min?: number,
): MethodSignature => ({
  args,
  returns,
  ...(min !== undefined && { min }),
});

const int = (value: number) => ({ value, type: 'int' as const });

export const SHIELD_HEADERS: Readonly<Record<string, LibraryHeader>> = {
  AFMotor: {
    constants: {
      FORWARD: int(1),
      BACKWARD: int(2),
      BRAKE: int(3),
      RELEASE: int(4),
      SINGLE: int(1),
      DOUBLE: int(2),
      INTERLEAVE: int(3),
      MICROSTEP: int(4),
      // PWM frequencies: they change nothing you can see here, but a Program may pass them.
      MOTOR12_64KHZ: int(1),
      MOTOR12_8KHZ: int(2),
      MOTOR12_2KHZ: int(3),
      MOTOR12_1KHZ: int(4),
      MOTOR34_64KHZ: int(1),
      MOTOR34_8KHZ: int(2),
      MOTOR34_1KHZ: int(3),
      DC_MOTOR_PWM_RATE: int(2),
      STEPPER1_PWM_RATE: int(2),
      STEPPER2_PWM_RATE: int(2),
    },
  },
};

export const SHIELD_CLASSES: Readonly<Record<string, LibraryClass>> = {
  /** `AF_DCMotor motor(1)`: DC motor 1–4 on the shield's M1–M4 terminals. */
  AF_DCMotor: {
    header: 'AFMotor',
    ctor: sig(['int', 'int'], 'void', 1),
    methods: {
      run: sig(['int']),
      setSpeed: sig(['int']),
    },
  },
  /** `AF_Stepper stepper(200, 2)`: a stepper on M1+M2 (1) or M3+M4 (2). */
  AF_Stepper: {
    header: 'AFMotor',
    ctor: sig(['int', 'int']),
    methods: {
      step: sig(['int', 'int', 'int'], 'void', 2),
      setSpeed: sig(['int']),
      onestep: sig(['int', 'int'], 'int'),
      release: sig([]),
    },
  },
};
