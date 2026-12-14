import type { BoardFeature } from '../model';
import { m } from '../paraglide/messages.js';

/**
 * Board feature names and purposes (#180), in the current language. A static
 * table keeps Paraglide's per-message tree-shaking, as in `componentText.ts`.
 * A name may have a placeholder (`{part}`, `{frequency}`) filled from the
 * feature's `nameParams`, which are part numbers and never translated.
 */
type Params = Readonly<Record<string, string>>;

const NAMES: Readonly<Record<string, (params: Params) => string>> = {
  'feature.chip': (p) => m['feature.chip']({ part: p.part ?? '' }),
  'feature.module': (p) => m['feature.module']({ part: p.part ?? '' }),
  'feature.usbSerial': (p) => m['feature.usbSerial']({ part: p.part ?? '' }),
  'feature.flash': (p) => m['feature.flash']({ part: p.part ?? '' }),
  'feature.regulator': (p) => m['feature.regulator']({ part: p.part ?? '' }),
  'feature.crystal': (p) => m['feature.crystal']({ frequency: p.frequency ?? '' }),
  'feature.reset': () => m['feature.reset'](),
  'feature.boot': () => m['feature.boot'](),
  'feature.en': () => m['feature.en'](),
  'feature.bootsel': () => m['feature.bootsel'](),
  'feature.flashButton': () => m['feature.flashButton'](),
  'feature.usbB': () => m['feature.usbB'](),
  'feature.usbMicro': () => m['feature.usbMicro'](),
  'feature.usbMini': () => m['feature.usbMini'](),
  'feature.dcJack': () => m['feature.dcJack'](),
  'feature.icsp': () => m['feature.icsp'](),
  'feature.headerDigital': () => m['feature.headerDigital'](),
  'feature.headerPower': () => m['feature.headerPower'](),
  'feature.headerAnalog': () => m['feature.headerAnalog'](),
  'feature.headerDouble': () => m['feature.headerDouble'](),
  'feature.headerPins': () => m['feature.headerPins'](),
  'feature.ledBuiltin': () => m['feature.ledBuiltin'](),
  'feature.ledPower': () => m['feature.ledPower'](),
  'feature.bootJumpers': () => m['feature.bootJumpers'](),
  'feature.radio': (p) => m['feature.radio']({ part: p.part ?? '' }),
  'feature.usbC': () => m['feature.usbC'](),
  'feature.usbNative': () => m['feature.usbNative'](),
  'feature.ledRgb': () => m['feature.ledRgb'](),
  // #279 microcontroller boards
  'feature.ftdiHeader': () => m['feature.ftdiHeader'](),
  'feature.erase': () => m['feature.erase'](),
  'feature.key': () => m['feature.key'](),
  'feature.swd': () => m['feature.swd'](),
  'feature.spiHeader': () => m['feature.spiHeader'](),
  'feature.usbPlug': () => m['feature.usbPlug'](),
  'feature.usbHid': () => m['feature.usbHid'](),
  // #279 Wireless and other microcontroller boards.
  'feature.chipBare': (p) => m['feature.chipBare']({ part: p.part ?? '' }),
  'feature.chipRp2350': (p) => m['feature.chipRp2350']({ part: p.part ?? '' }),
  'feature.chipRiscv': (p) => m['feature.chipRiscv']({ part: p.part ?? '' }),
  'feature.wifiCan': (p) => m['feature.wifiCan']({ part: p.part ?? '' }),
  'feature.wifiRadio': (p) => m['feature.wifiRadio']({ part: p.part ?? '' }),
  'feature.soc': (p) => m['feature.soc']({ part: p.part ?? '' }),
  'feature.pcbAntenna': () => m['feature.pcbAntenna'](),
  'feature.chipAntenna': () => m['feature.chipAntenna'](),
  'feature.antennaSocket': () => m['feature.antennaSocket'](),
  'feature.ledMatrix': () => m['feature.ledMatrix'](),
  'feature.buttonA': () => m['feature.buttonA'](),
  'feature.buttonB': () => m['feature.buttonB'](),
  'feature.motionSensor': (p) => m['feature.motionSensor']({ part: p.part ?? '' }),
  'feature.batteryJst': () => m['feature.batteryJst'](),
  'feature.edgeConnector': () => m['feature.edgeConnector'](),
  'feature.sdCard': () => m['feature.sdCard'](),
  'feature.camera': (p) => m['feature.camera']({ part: p.part ?? '' }),
  'feature.ledFlash': () => m['feature.ledFlash'](),
  'feature.miniHdmi': () => m['feature.miniHdmi'](),
  'feature.usbOtg': () => m['feature.usbOtg'](),
  'feature.usbPower': () => m['feature.usbPower'](),
  'feature.cameraConnector': () => m['feature.cameraConnector'](),
};

const PURPOSES: Readonly<Record<string, () => string>> = {
  'feature.chip.purpose': m['feature.chip.purpose'],
  'feature.module.purpose': m['feature.module.purpose'],
  'feature.usbSerial.purpose': m['feature.usbSerial.purpose'],
  'feature.flash.purpose': m['feature.flash.purpose'],
  'feature.regulator.purpose': m['feature.regulator.purpose'],
  'feature.crystal.purpose': m['feature.crystal.purpose'],
  'feature.reset.purpose': m['feature.reset.purpose'],
  'feature.boot.purpose': m['feature.boot.purpose'],
  'feature.en.purpose': m['feature.en.purpose'],
  'feature.bootsel.purpose': m['feature.bootsel.purpose'],
  'feature.flashButton.purpose': m['feature.flashButton.purpose'],
  'feature.usbB.purpose': m['feature.usbB.purpose'],
  'feature.usbMicro.purpose': m['feature.usbMicro.purpose'],
  'feature.usbMini.purpose': m['feature.usbMini.purpose'],
  'feature.dcJack.purpose': m['feature.dcJack.purpose'],
  'feature.icsp.purpose': m['feature.icsp.purpose'],
  'feature.headerDigital.purpose': m['feature.headerDigital.purpose'],
  'feature.headerPower.purpose': m['feature.headerPower.purpose'],
  'feature.headerAnalog.purpose': m['feature.headerAnalog.purpose'],
  'feature.headerDouble.purpose': m['feature.headerDouble.purpose'],
  'feature.headerPins.purpose': m['feature.headerPins.purpose'],
  'feature.ledBuiltin.purpose': m['feature.ledBuiltin.purpose'],
  'feature.ledPower.purpose': m['feature.ledPower.purpose'],
  'feature.bootJumpers.purpose': m['feature.bootJumpers.purpose'],
  'feature.radio.purpose': m['feature.radio.purpose'],
  'feature.usbC.purpose': m['feature.usbC.purpose'],
  'feature.usbNative.purpose': m['feature.usbNative.purpose'],
  'feature.ledRgb.purpose': m['feature.ledRgb.purpose'],
  // #279 microcontroller boards
  'feature.ftdiHeader.purpose': m['feature.ftdiHeader.purpose'],
  'feature.erase.purpose': m['feature.erase.purpose'],
  'feature.key.purpose': m['feature.key.purpose'],
  'feature.swd.purpose': m['feature.swd.purpose'],
  'feature.spiHeader.purpose': m['feature.spiHeader.purpose'],
  'feature.usbPlug.purpose': m['feature.usbPlug.purpose'],
  'feature.usbHid.purpose': m['feature.usbHid.purpose'],
  // #279 Wireless and other microcontroller boards.
  'feature.chipBare.purpose': m['feature.chipBare.purpose'],
  'feature.chipRp2350.purpose': m['feature.chipRp2350.purpose'],
  'feature.chipRiscv.purpose': m['feature.chipRiscv.purpose'],
  'feature.wifiCan.purpose': m['feature.wifiCan.purpose'],
  'feature.wifiRadio.purpose': m['feature.wifiRadio.purpose'],
  'feature.soc.purpose': m['feature.soc.purpose'],
  'feature.pcbAntenna.purpose': m['feature.pcbAntenna.purpose'],
  'feature.chipAntenna.purpose': m['feature.chipAntenna.purpose'],
  'feature.antennaSocket.purpose': m['feature.antennaSocket.purpose'],
  'feature.ledMatrix.purpose': m['feature.ledMatrix.purpose'],
  'feature.buttonA.purpose': m['feature.buttonA.purpose'],
  'feature.buttonB.purpose': m['feature.buttonB.purpose'],
  'feature.motionSensor.purpose': m['feature.motionSensor.purpose'],
  'feature.batteryJst.purpose': m['feature.batteryJst.purpose'],
  'feature.edgeConnector.purpose': m['feature.edgeConnector.purpose'],
  'feature.sdCard.purpose': m['feature.sdCard.purpose'],
  'feature.camera.purpose': m['feature.camera.purpose'],
  'feature.ledFlash.purpose': m['feature.ledFlash.purpose'],
  'feature.miniHdmi.purpose': m['feature.miniHdmi.purpose'],
  'feature.usbOtg.purpose': m['feature.usbOtg.purpose'],
  'feature.usbPower.purpose': m['feature.usbPower.purpose'],
  'feature.cameraConnector.purpose': m['feature.cameraConnector.purpose'],
};

/** A Board feature's name, such as "ATmega328P microcontroller". */
export function featureName(feature: Pick<BoardFeature, 'nameKey' | 'nameParams'>): string {
  const message = NAMES[feature.nameKey];
  if (!message) throw new Error(`No message for "${feature.nameKey}"`);
  return message(feature.nameParams ?? {});
}

/** A Board feature's one-line purpose. */
export function featurePurpose(feature: Pick<BoardFeature, 'purposeKey'>): string {
  const message = PURPOSES[feature.purposeKey];
  if (!message) throw new Error(`No message for "${feature.purposeKey}"`);
  return message();
}

/** Every name and purpose key in the tables (for tests). */
export const featureTextKeys: readonly string[] = [...Object.keys(NAMES), ...Object.keys(PURPOSES)];
