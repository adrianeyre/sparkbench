/** Every generated Mission spec, in topic order (Missions 11 onwards). */
import { TOPICS } from '../../src/learning/content/types';
import { AIR_QUALITY_MISSIONS } from './air-quality';
import { BASICS } from './basics';
// #279: seven more Microcontroller boards' Missions, after every other.
import { WIRELESS_BOARD_MISSIONS } from './boards-wireless';
// #286 wired and network comms modules
import { WIRED_COMMS_MISSIONS } from './wired-comms';
import { CAPACITORS } from './capacitors';
import { CIRCUIT_LAWS } from './circuit-laws';
import { CLOCK_GPS_RFID_MISSIONS } from './clock-gps-rfid';
import { IR_MISSIONS } from './ir';
import { LEDS } from './leds';
import { LOGIC_ANALYSER_MISSIONS } from './logic-analyser';
import { LOGIC } from './logic';
import { MOTOR_MISSIONS } from './motors';
import { MOTION_MISSIONS } from './motion';
import { DRIVER_MISSIONS } from './drivers-actuators';
import { OP_AMPS } from './op-amps';
import { RESISTORS } from './resistors';
import { LINE_MISSIONS } from './line-following';
import { ROBOT_MISSIONS } from './robots';
import { RADIO_MISSIONS } from './radio';
import { SCREEN_MISSIONS } from './screens';
import { SD_CARD_MISSIONS } from './sd-card';
import { SHIELD_MISSIONS } from './shields';
// #284 displays and meters
import { DISPLAY_METER_MISSIONS } from './displays-meters';
// #282 light, motion and distance sensors.
import { PRECISION_SENSOR_MISSIONS } from './precision-sensors';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_MISSIONS } from './body-air-sensors';
import { SENSORS } from './sensors';
import { SHIFT_REGISTER_MISSIONS } from './shift-registers';
import { SOUND } from './sound';
import { SWITCHES } from './switches';
import { LIGHT_POWER_MISSIONS } from './lights-power';
import { TIMER_555 } from './timer555';
import { TRANSISTORS } from './transistors';
import { WEATHER_MISSIONS } from './weather';
import { POWER_SWITCHING_MISSIONS } from './power-switching';
import { SWITCH_PART_MISSIONS } from './switch-parts';
import { CONNECTOR_MISSIONS } from './connectors';
import type { MissionSpec } from './types';
// #277 data converters and memory chips.
import { DATA_CONVERTER_MISSIONS } from './data-converters';
// #287 audio modules
import { AUDIO_MODULE_MISSIONS } from './audio-modules';
// #285
import { WIRELESS_MISSIONS } from './wireless';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSOR_MISSIONS } from './more-sensors';
import { LOGIC_CHIP_MISSIONS } from './logic-chips';
import { PASSIVE_CHIP_MISSIONS } from './passives-and-chips';
import { ANALOGUE_POWER_MISSIONS } from './analogue-power';
import { BACKFILL_MISSIONS } from './backfill';

const ALL: MissionSpec[] = [
  ...BASICS,
  ...RESISTORS,
  ...LEDS,
  ...CAPACITORS,
  ...SWITCHES,
  ...TRANSISTORS,
  ...SENSORS,
  ...IR_MISSIONS,
  ...LOGIC_ANALYSER_MISSIONS,
  ...AIR_QUALITY_MISSIONS,
  ...OP_AMPS,
  ...TIMER_555,
  ...LOGIC,
  ...CIRCUIT_LAWS,
  ...SOUND,
];

/**
 * Robots (#211) come last whatever their topic's place, so the Missions before
 * them keep their numbers; the motor Missions (#243) follow them, then Screens
 * and displays (#253), then the weather station (#238), the shift register Mission (#245),
 * the microSD card (#248), the motion sensors' (#239), time and ID (#241) and the radio
 * (#245, #247), then the learning backfill (ADR-0099, #292-#304), then the new Catalogue
 * entries of #263 (#275, #273, #244, …).
 */
export const MISSION_SPECS: MissionSpec[] = [
  ...[...ALL].sort((a, b) => TOPICS.indexOf(a.topic) - TOPICS.indexOf(b.topic)),
  ...ROBOT_MISSIONS,
  ...LINE_MISSIONS,
  ...MOTOR_MISSIONS,
  ...SCREEN_MISSIONS,
  ...WEATHER_MISSIONS,
  ...SHIFT_REGISTER_MISSIONS,
  ...SD_CARD_MISSIONS,
  ...MOTION_MISSIONS,
  ...CLOCK_GPS_RFID_MISSIONS,
  // The Radio link and the DFPlayer Mini (#245, #247).
  ...RADIO_MISSIONS,
  // #284 displays and meters
  ...DISPLAY_METER_MISSIONS,
  // #277 data converters and memory chips, after every earlier Mission.
  ...DATA_CONVERTER_MISSIONS,
  // #279
  ...WIRELESS_BOARD_MISSIONS,
  // #280 Shields
  ...SHIELD_MISSIONS,
  // #282 light, motion and distance sensors: after them, so no other Mission's number changes.
  ...PRECISION_SENSOR_MISSIONS,
  // #287 audio modules, after every earlier Mission.
  ...AUDIO_MODULE_MISSIONS,
  // #281 body, temperature and air sensors: after every other Mission.
  ...BODY_AIR_SENSOR_MISSIONS,
  // #285 433 MHz, Bluetooth and LoRa modules
  ...WIRELESS_MISSIONS,
  // #283: last, so the Missions before keep their numbers
  ...MORE_SENSOR_MISSIONS,
  ...BACKFILL_MISSIONS,
  // #286 wired and network comms modules, last so the Missions before keep their numbers
  ...WIRED_COMMS_MISSIONS,
  ...LOGIC_CHIP_MISSIONS,
  ...LIGHT_POWER_MISSIONS,
  ...PASSIVE_CHIP_MISSIONS,
  ...POWER_SWITCHING_MISSIONS,
  ...SWITCH_PART_MISSIONS,
  ...ANALOGUE_POWER_MISSIONS,
  ...CONNECTOR_MISSIONS,
  ...DRIVER_MISSIONS,
];
