/** Every generated Lesson spec, by topic in course order. */
import type { LessonSpec } from './types';
import { BASICS } from './basics';
import { RESISTORS } from './resistors';
import { LEDS_AND_DIODES } from './leds-and-diodes';
import { CAPACITORS } from './capacitors';
import { SWITCHES_AND_BUTTONS } from './switches-and-buttons';
import { TRANSISTORS } from './transistors';
import { SENSORS } from './sensors';
import { OP_AMPS_AND_COMPARATORS } from './op-amps-and-comparators';
import { TIMER_555 } from './555-timer';
import { LOGIC_AND_DIGITAL } from './logic-and-digital';
import { CIRCUIT_LAWS } from './circuit-laws';
import { ROBOTS } from './robots';
import { SCREENS_AND_DISPLAYS } from './screens-and-displays';
import { POWER_SUPPLIES_AND_BATTERIES } from './power-supplies-and-batteries';
import { MOTORS_AND_MOVEMENT } from './motors-and-movement';
import { COMMUNICATION_AND_WIRELESS } from './communication-and-wireless';
import { THYRISTORS_AND_POWER_SWITCHING } from './thyristors-and-power-switching';

export const LESSON_SPECS: readonly LessonSpec[] = [
  ...BASICS,
  ...RESISTORS,
  ...LEDS_AND_DIODES,
  ...CAPACITORS,
  ...SWITCHES_AND_BUTTONS,
  ...TRANSISTORS,
  ...SENSORS,
  ...OP_AMPS_AND_COMPARATORS,
  ...TIMER_555,
  ...LOGIC_AND_DIGITAL,
  ...CIRCUIT_LAWS,
  ...SCREENS_AND_DISPLAYS,
  ...ROBOTS,
  ...POWER_SUPPLIES_AND_BATTERIES,
  ...MOTORS_AND_MOVEMENT,
  ...COMMUNICATION_AND_WIRELESS,
  ...THYRISTORS_AND_POWER_SWITCHING,
];
