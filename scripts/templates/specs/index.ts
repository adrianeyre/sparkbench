import type { TemplateSpec } from '../layout';
import { BASICS, LEDS, RESISTORS } from './basics';
import { CAPACITORS, SWITCHES, TRANSISTORS } from './components';
import { ORIGINALS } from './originals';
import { LAWS, LOGIC, OP_AMPS, SENSORS, TIMERS } from './systems';
import { SOUND } from './sound';
import { LIBRARY_POWER } from './library-power';
import {
  LIBRARY_CAPACITORS,
  LIBRARY_LEDS,
  LIBRARY_RESISTORS,
  LIBRARY_SWITCHES,
} from './library-passives';
import { LIBRARY_TRANSISTORS } from './library-transistors';
import { LIBRARY_OP_AMPS, LIBRARY_SENSORS, LIBRARY_TIMERS } from './library-sensors';
import { LIBRARY_LOGIC, LIBRARY_SOUND } from './library-logic';
import { ROBOTS } from './robots';
import { LIBRARY_MODULES } from './library-modules';
import { BUSES } from './buses';
import { SCREENS } from './screens';
// #284 displays and meters
import { DISPLAYS_METERS } from './displays-meters';
import { LINE_SENSOR_TEMPLATES } from './line-sensors';
import { LIGHT_SENSORS } from './light-sensors';
import { IR } from './ir';
import { INPUT_PARTS } from './input-parts';
import { FORCE_SENSORS } from './force-sensors';
import { LIGHT_POWER } from './lights-power';
import { POWER_SWITCHING } from './power-switching';
import { MOTORS } from './motors';
import { ENVIRONMENT_SENSORS } from './environment-sensors';
import { SHIFT_MUX } from './shift-mux';
import { EXPANDERS } from './expanders';
import { SD_CARD } from './sd-card';
import { MOTION_SENSORS } from './motion-sensors';
import { CLOCK_GPS_RFID } from './clock-gps-rfid';
import { COMMS } from './comms';
import { TEMPERATURE_SENSORS } from './temperature-sensors';
// #277 data converters and memory chips.
import { DATA_CONVERTERS } from './data-converters';
// #285
import { WIRELESS } from './wireless';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSORS } from './more-sensors';
// #286 wired and network comms modules
import { WIRED_COMMS } from './wired-comms';
// #279: seven more Microcontroller boards' Templates.
import { WIRELESS_BOARD_TEMPLATES } from './boards-wireless';
import { SHIELD_TEMPLATES } from './shields';
// #282 light, motion and distance sensors.
import { PRECISION_SENSORS } from './precision-sensors';
// #287 audio modules
import { AUDIO_MODULES } from './audio-modules';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSORS } from './body-air-sensors';
import { LOGIC_CHIP_TEMPLATES } from './logic-chips';
import { PASSIVES_AND_CHIPS } from './passives-and-chips';
import { SWITCH_PARTS } from './switch-parts';
import { ANALOGUE_POWER } from './analogue-power';
import { CONNECTORS } from './connectors';
import { DRIVERS_ACTUATORS } from './drivers-actuators';

/**
 * Every Template (ADR-0052, ADR-0058): the first 120, then the parts-library
 * Templates (ADR-0059) that put every built-in Component in at least one Circuit.
 */
export const TEMPLATE_SPECS: readonly TemplateSpec[] = [
  ...ORIGINALS,
  ...BASICS,
  ...RESISTORS,
  ...LEDS,
  ...CAPACITORS,
  ...SWITCHES,
  ...TRANSISTORS,
  ...SENSORS,
  ...OP_AMPS,
  ...TIMERS,
  ...LOGIC,
  ...LAWS,
  ...SOUND,
  ...LIBRARY_POWER,
  ...LIBRARY_RESISTORS,
  ...LIBRARY_LEDS,
  ...LIBRARY_CAPACITORS,
  ...LIBRARY_SWITCHES,
  ...LIBRARY_TRANSISTORS,
  ...LIBRARY_SENSORS,
  ...LIBRARY_OP_AMPS,
  ...LIBRARY_TIMERS,
  ...LIBRARY_LOGIC,
  ...LIBRARY_SOUND,
  ...ROBOTS,
  ...MOTORS,
  ...LIBRARY_MODULES,
  ...BUSES,
  ...SCREENS,
  // #284 displays and meters
  ...DISPLAYS_METERS,
  ...LINE_SENSOR_TEMPLATES,
  ...LIGHT_SENSORS,
  ...IR,
  ...INPUT_PARTS,
  ...FORCE_SENSORS,
  ...ENVIRONMENT_SENSORS,
  ...SHIFT_MUX,
  ...EXPANDERS,
  ...SD_CARD,
  ...MOTION_SENSORS,
  ...CLOCK_GPS_RFID,
  ...COMMS,
  ...TEMPERATURE_SENSORS,
  // #277 data converters and memory chips.
  ...DATA_CONVERTERS,
  // #285 433 MHz, Bluetooth and LoRa modules
  ...WIRELESS,
  // #283
  ...MORE_SENSORS,
  // #279
  ...WIRELESS_BOARD_TEMPLATES,
  // #280 Shields
  ...SHIELD_TEMPLATES,
  // #282 light, motion and distance sensors.
  ...PRECISION_SENSORS,
  // #287 audio modules
  ...AUDIO_MODULES,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSORS,
  // #286 wired and network comms modules
  ...WIRED_COMMS,
  ...LOGIC_CHIP_TEMPLATES,
  ...LIGHT_POWER,
  ...PASSIVES_AND_CHIPS,
  ...POWER_SWITCHING,
  ...SWITCH_PARTS,
  ...ANALOGUE_POWER,
  ...CONNECTORS,
  ...DRIVERS_ACTUATORS,
];
