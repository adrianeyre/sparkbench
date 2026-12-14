/**
 * Quizzes that cover the Catalogue entries no Quiz covered yet (ADR-0099,
 * #292-#304), one file per backfill issue, numbered from `FIRST_BACKFILL_ORDER`.
 */
import type { QuizSpec } from '../../types';
import { LOGIC } from './logic';
import { SENSORS } from './sensors';
import { SOUND } from './sound';
import { POWER } from './power';
import { LEDS } from './leds';
import { TRANSISTORS } from './transistors';
import { MOTORS } from './motors';
import { SWITCHES } from './switches';
import { SCREENS } from './screens';
import { PASSIVES } from './passives';
import { ANALOGUE } from './analogue';
import { BOARDS } from './boards';
import { HOUSEHOLD } from './household';
import { ENVIRONMENT } from './environment';
import { ICS } from './ics';
import { MOTION_TIME_ID } from './motion-time-id';
import { POWER_COMMS } from './power-comms';

export const BACKFILL_QUIZ_SPECS: readonly QuizSpec[] = [
  ...LOGIC,
  ...SENSORS,
  ...SOUND,
  ...POWER,
  ...LEDS,
  ...TRANSISTORS,
  ...MOTORS,
  ...SWITCHES,
  ...SCREENS,
  ...PASSIVES,
  ...ANALOGUE,
  ...BOARDS,
  ...HOUSEHOLD,
  ...ENVIRONMENT,
  ...ICS,
  ...MOTION_TIME_ID,
  ...POWER_COMMS,
];
