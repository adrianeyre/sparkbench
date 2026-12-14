import { breadboard } from './breadboard';
import { perfboard } from './perfboard';
import { shieldBoards } from './starter-shields';
import { halfSizeBreadboard, miniBreadboard, stripboard } from './stripboard';
import { builtInComponents } from './builtins';
import { Definitions } from './registry';

export * from './types';
export * from './params';
export * from './physics';
export * from './components';
export * from './semiconductors';
export * from './ics';
export * from './displays';
export * from './screens';
export * from './lights';
export * from './builtins';
export * from './logic-sensors';
export * from './microcontroller';
export * from './robot';
export * from './program';
export * from './program-files';
export * from './boards';
// #279 microcontroller boards
export * from './boards-more';
// #279 wireless and other boards.
export * from './boards-wireless';
export * from './bus-devices';
export * from './light-sensors';
export * from './environment-sensors';
export * from './shift-mux';
export * from './clock-gps-rfid';
export {
  BOARD_HEIGHTS,
  benchPinHeight,
  benchWireHeight,
  boardTop,
  boxContains,
  featureAt,
  featureCentre,
} from './board-features';
export * from './board-builder';
export * from './breadboard';
export * from './perfboard';
export * from './shields';
export * from './starter-shields';
export * from './stripboard';
export * from './e12';
export * from './registry';
export * from './validate';
export * from './values';
export * from './stimulus-colour';
// #279: the picture Stimulus (ADR-0114).
export * from './stimulus-picture';
export * from './ir';
export * from './connectors';

const isDev = (() => {
  try {
    return Boolean((import.meta as { env?: { DEV?: boolean } }).env?.DEV);
  } catch {
    return false;
  }
})();

/** Every built-in Component and Board definition, validated at load in development. */
export const builtInDefinitions: Definitions = new Definitions(
  builtInComponents,
  [breadboard, perfboard, stripboard, halfSizeBreadboard, miniBreadboard, ...shieldBoards],
  {
    validate: isDev,
  },
);

/** Shorter name for the built-in definitions, used by the scene and UI. */
export const definitions = builtInDefinitions;
export * from './actuators';
export * from './extras';
export * from './audio';
export * from './library';
export * from './household';
export * from './household-power';
export * from './interface-modules';
export * from './ir-light-sensors';
// #241 clocks, GPS and RFID; #248 the microSD card module
export * from './clock-gps-rfid';
export * from './sd-card';
// #286 wired and network comms
export * from './wired-comms';
export * from './input-parts';
export * from './force-sensors';
// #238 environment sensors
export * from './environment-sensors';
// #281 body, temperature and air sensors
export * from './body-air-sensors';
export * from './motors';
// #239 motion and position sensors.
export * from './motion-sensors';
// #284 displays and meters
export * from './displays-meters';
// #277 data converters and memory chips.
export * from './data-converters';
// #282 light, motion and distance sensors.
export * from './precision-sensors';
// #287 audio modules
export * from './audio-modules';
// #285 wireless modules
export * from './wireless-modules';
// #283 liquid, weather, sound and other sensors
export * from './more-sensors';
export * from './lights-power';
export * from './input-parts';
export * from './force-sensors';
export * from './temperature-sensors';
export * from './motors';
export * from './expanders';
export * from './sd-card';
export * from './motion-sensors';
export * from './comms-modules';
export * from './logic-chips';
export * from './passive-parts';
export * from './microcontroller-chips';
export * from './switch-parts';
export * from './household-fittings';
export * from './analogue-power';
export * from './drivers';
export * from './big-actuators';
