/** Every generated Quiz spec, in order. */
import type { QuizSpec } from '../types';
import { ANALOGUE_POWER_QUIZZES } from './analogue-power';
import { BASICS } from './basics';
// #285
import { WIRELESS_QUIZZES } from './wireless';
import { CAPACITORS } from './capacitors';
import { CONNECTORS } from './connectors';
import { DRIVERS_ACTUATORS } from './drivers-actuators';
import { LAWS } from './laws';
import { LEDS } from './leds';
import { LIGHT_POWER_QUIZZES } from './lights-power';
import { LOGIC } from './logic';
import { LOGIC_CHIPS } from './logic-chips';
import { OP_AMPS } from './opamps';
import { PASSIVES_AND_CHIPS } from './passives-and-chips';
import { POWER_SWITCHING_QUIZZES } from './power-switching';
import { RESISTORS } from './resistors';
import { SCREENS } from './screens';
// #284 displays and meters
import { DISPLAY_METER_QUIZZES } from './displays-meters';
// #282 light, motion and distance sensors.
import { PRECISION_SENSOR_QUIZZES } from './precision-sensors';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_QUIZZES } from './body-air-sensors';
import { SENSORS } from './sensors';
import { SHIELDS } from './shields';
import { SOUND } from './sound';
import { SWITCH_PARTS } from './switch-parts';
import { SWITCHES } from './switches';
import { TIMER_555 } from './timer555';
import { TRANSISTORS } from './transistors';
// #277 data converters and memory chips.
import { DATA_CONVERTER_QUIZZES } from './data-converters';
// #287 audio modules
import { AUDIO_MODULE_QUIZZES } from './audio-modules';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSOR_QUIZZES } from './more-sensors';
// #286 wired and network comms modules
import { WIRED_COMMS_QUIZZES } from './wired-comms';
import { BACKFILL_QUIZ_SPECS } from './backfill';

export { BACKFILL_QUIZ_SPECS };

/** The learning backfill's Quizzes (ADR-0099, #292-#304) number on from 201. */
export const FIRST_BACKFILL_ORDER = 201;

/** Generated Quizzes come after the hand-made ones (orders 1–4). */
export const FIRST_ORDER = 5;

/**
 * Quizzes after the Microcontroller boards ones (105–118) number on from 119
 * (#253), so the boards' numbers stay put; the stripboard and connector ones
 * (#268, #290) follow them.
 */
export const FIRST_LATE_ORDER = 119;
/**
 * Orders the hand-made Microcontroller boards Quizzes already hold among the late
 * ones (the Pico W-, ESP32-S3- and Pi-style boards'), which the late Quizzes step over.
 * The #279 boards' Quizzes are at 170–188, after the late Quizzes and before the backfill.
 */
export const BOARD_QUIZ_ORDERS: ReadonlySet<number> = new Set([131, 132, 133, 134, 135]);
export const LATE_QUIZ_SPECS: readonly QuizSpec[] = [
  ...SCREENS,
  // main's Quizzes keep their numbers; this branch's follow them.
  ...LOGIC_CHIPS,
  ...LIGHT_POWER_QUIZZES,
  ...PASSIVES_AND_CHIPS,
  ...POWER_SWITCHING_QUIZZES,
  ...SWITCH_PARTS,
  ...ANALOGUE_POWER_QUIZZES,
  ...CONNECTORS,
  ...DRIVERS_ACTUATORS,
  // #284 displays and meters
  ...DISPLAY_METER_QUIZZES,
  // #277 data converters and memory chips
  ...DATA_CONVERTER_QUIZZES,
  // #280 Shields
  ...SHIELDS,
  // #282 light, motion and distance sensors, after them so no number changes.
  ...PRECISION_SENSOR_QUIZZES,
  // #287 audio modules
  ...AUDIO_MODULE_QUIZZES,
  // #281 body, temperature and air sensors, last so no number changes.
  ...BODY_AIR_SENSOR_QUIZZES,
  // #285 433 MHz, Bluetooth and LoRa modules
  ...WIRELESS_QUIZZES,
  // #283: appended, so earlier Quizzes keep their numbers.
  ...MORE_SENSOR_QUIZZES,
  // #286
  ...WIRED_COMMS_QUIZZES,
];

export const QUIZ_SPECS: readonly QuizSpec[] = [
  ...BASICS,
  ...RESISTORS,
  ...LEDS,
  ...CAPACITORS,
  ...SWITCHES,
  ...TRANSISTORS,
  ...SENSORS,
  ...OP_AMPS,
  ...TIMER_555,
  ...LOGIC,
  ...LAWS,
  ...SOUND,
];
