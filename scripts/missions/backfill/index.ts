/**
 * Missions that cover the Catalogue entries no Mission covered yet (ADR-0099,
 * #292-#304), one file per backfill issue. They come after every other
 * generated Mission, so the earlier Missions keep their numbers.
 */
import type { MissionSpec } from '../types';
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
import { ENVIRONMENT } from './environment';
import { ICS } from './ics';
import { MOTION_TIME_ID } from './motion-time-id';
import { POWER_COMMS } from './power-comms';

export const BACKFILL_MISSIONS: MissionSpec[] = [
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
  ...ENVIRONMENT,
  ...ICS,
  ...MOTION_TIME_ID,
  ...POWER_COMMS,
];
