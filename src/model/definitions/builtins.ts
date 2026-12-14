import { phase1Components } from './components';
import {
  rgbLedCommonAnode,
  rgbLedCommonCathode,
  sevenSegmentCommonAnode,
  sevenSegmentCommonCathode,
} from './displays';
import { comparator, opAmp } from './ics';
import { actuatorComponents } from './actuators';
import { bridgeRectifier, diode, npnTransistor, pnpTransistor, zenerDiode } from './semiconductors';
import { logicAndSensorComponents } from './logic-sensors';
import { microcontroller } from './microcontroller';
import { robotChassis } from './robot';
import { boardFamily, piBoard } from './boards';
// #279 microcontroller boards
import { moreBoards } from './boards-more';
// #279 wireless and other boards.
import { wirelessBoards } from './boards-wireless';
import { busDeviceComponents } from './bus-devices';
import { screenComponents } from './screens';
import { lightSensorComponents } from './light-sensors';
import { environmentSensorComponents } from './environment-sensors';
import { sdCardComponents } from './sd-card';
import { interfaceModuleComponents } from './interface-modules';
import { extraComponents } from './extras';
import { audioComponents } from './audio';
import { libraryComponents } from './library';
import { householdComponents } from './household';
import { householdPowerComponents } from './household-power';
import { irLightSensorComponents } from './ir-light-sensors';
import { irComponents } from './ir';
import { inputPartComponents } from './input-parts';
import { forceSensorComponents } from './force-sensors';
import { motionSensorComponents } from './motion-sensors';
import { temperatureSensorComponents } from './temperature-sensors';
import { motorComponents } from './motors';
import { shiftMuxComponents } from './shift-mux';
import { expanderComponents } from './expanders';
import { clockGpsRfidComponents } from './clock-gps-rfid';
import { commsModules } from './comms-modules';
// #281 body, temperature and air sensors
import { bodyAirSensorComponents } from './body-air-sensors';
// #284 displays and meters
import { displayMeterComponents } from './displays-meters';
// #277 data converters and memory chips.
import { dataConverterComponents } from './data-converters';
// #285 wireless modules
import { wirelessModuleComponents } from './wireless-modules';
// #286 wired and network comms
import { wiredCommsComponents } from './wired-comms';
import { shieldLatch } from './starter-shields';
// #282 light, motion and distance sensors.
import { precisionSensorComponents } from './precision-sensors';
// #287 audio modules
import { audioModuleComponents } from './audio-modules';
// #283 liquid, weather, sound and other sensors
import { moreSensorComponents } from './more-sensors';
import { logicChipComponents } from './logic-chips';
import { lightPowerComponents } from './lights-power';
import { passivePartComponents } from './passive-parts';
import { microcontrollerChipComponents } from './microcontroller-chips';
import { fetComponents } from './fets';
import { thyristorComponents } from './thyristors';
import { switchPartComponents } from './switch-parts';
import { householdFittingComponents } from './household-fittings';
import { analoguePowerComponents } from './analogue-power';
import { connectorComponents } from './connectors';
import { driverComponents } from './drivers';
import { bigActuatorComponents } from './big-actuators';
import type { ComponentDefinition } from './types';

/** The Phase 3 Components (PRD §6.2): semiconductors, ICs and displays. */
export const phase3Components: readonly ComponentDefinition[] = [
  diode,
  zenerDiode,
  bridgeRectifier,
  npnTransistor,
  pnpTransistor,
  opAmp,
  comparator,
  sevenSegmentCommonCathode,
  sevenSegmentCommonAnode,
  rgbLedCommonCathode,
  rgbLedCommonAnode,
];

/** Every built-in Component definition, in parts-drawer order within each group. */
export const builtInComponents: readonly ComponentDefinition[] = [
  ...phase1Components,
  ...phase3Components,
  ...logicAndSensorComponents,
  ...actuatorComponents,
  microcontroller,
  ...boardFamily,
  // #279 microcontroller boards
  ...moreBoards,
  piBoard,
  // #279 wireless and other boards.
  ...wirelessBoards,
  ...busDeviceComponents,
  ...screenComponents,
  ...lightSensorComponents,
  ...environmentSensorComponents,
  ...interfaceModuleComponents,
  ...motorComponents,
  ...extraComponents,
  ...audioComponents,
  ...libraryComponents,
  ...irLightSensorComponents,
  robotChassis,
  ...householdComponents,
  ...householdPowerComponents,
  ...householdFittingComponents,
  ...irComponents,
  ...inputPartComponents,
  ...forceSensorComponents,
  ...shiftMuxComponents,
  ...expanderComponents,
  ...sdCardComponents,
  ...motionSensorComponents,
  ...clockGpsRfidComponents,
  ...commsModules,
  ...temperatureSensorComponents,
  // #281 body, temperature and air sensors
  ...bodyAirSensorComponents,
  // #284 displays and meters
  ...displayMeterComponents,
  // #277 data converters and memory chips.
  ...dataConverterComponents,
  // #285 wireless modules: 433 MHz, HC-06, HM-10, LoRa
  ...wirelessModuleComponents,
  // #280 Shields: the motor shield's latch.
  shieldLatch,
  // #282 light, motion and distance sensors.
  ...precisionSensorComponents,
  // #287 audio modules
  ...audioModuleComponents,
  // #283 liquid, weather, sound and other sensors
  ...moreSensorComponents,
  // #286 wired and network comms
  ...wiredCommsComponents,
  ...logicChipComponents,
  ...lightPowerComponents,
  ...passivePartComponents,
  ...microcontrollerChipComponents,
  ...fetComponents,
  ...thyristorComponents,
  ...switchPartComponents,
  ...analoguePowerComponents,
  ...connectorComponents,
  ...driverComponents,
  ...bigActuatorComponents,
];
