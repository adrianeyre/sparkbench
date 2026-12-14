import {
  colourHex,
  colourPresetOf,
  type ColourPresetId,
} from '../../model/definitions/stimulus-colour';
import { keyLegend } from '../../model/definitions/input-parts';
import type { PictureId } from '../../model/definitions/stimulus-picture';
import type { ColourValue, SettingSchema } from '../../model/definitions/types';
import { m } from '../../paraglide/messages.js';

/**
 * Translated names for Settings, their units and enum options. Static tables
 * keep Paraglide's per-message tree-shaking (no dynamic `m[key]` lookups).
 */
const SETTING_NAMES: Readonly<Record<string, () => string>> = {
  voltage: m.setting_voltage,
  resistance: m.setting_resistance,
  capacitance: m.setting_capacitance,
  colour: m.setting_colour,
  wiper: m.setting_wiper,
  on: m.setting_on,
  currentLimit: m.setting_current_limit,
  inductance: m.setting_inductance,
  rating: m.setting_rating,
  // An IR receiver's hand over it, and an IR remote's address (#234).
  covered: m['setting.covered'],
  irAddress: m['setting.irAddress'],
  // #241 a clock module's backup cell
  coinCell: m['setting.coinCell'],
  pullups: m['setting.pullups'],
  // #286 wired and network comms
  terminator: m['setting.terminator'],
  crystal: m['setting.crystal'],
  interface: m['setting.interface'],
  on1: () => m.setting_dip_on({ n: 1 }),
  on2: () => m.setting_dip_on({ n: 2 }),
  on3: () => m.setting_dip_on({ n: 3 }),
  on4: () => m.setting_dip_on({ n: 4 }),
  on5: () => m.setting_dip_on({ n: 5 }),
  on6: () => m.setting_dip_on({ n: 6 }),
  on7: () => m.setting_dip_on({ n: 7 }),
  on8: () => m.setting_dip_on({ n: 8 }),
  waveform: m['setting.waveform'],
  frequency: m['setting.frequency'],
  amplitude: m['setting.amplitude'],
  offset: m['setting.offset'],
  duty: m['setting.duty'],
  model: m['setting.model'],
  tune: m['setting.tune'],
  chime: m['setting.chime'],
  note: m['setting.note'],
  tempo: m['setting.tempo'],
  drum: m['setting.drum'],
  effect: m['setting.effect'],
  pattern: m['setting.pattern'],
  octave: m['setting.octave'],
  mass: m['setting.mass'],
  enaJumper: m['setting.enaJumper'],
  enbJumper: m['setting.enbJumper'],
  regulatorJumper: m['setting.regulatorJumper'],
  supply: m['setting.supply'],
  wattage: m['setting.wattage'],
  time: m['setting.time'],
  holdTime: m['setting.holdTime'],
  level: m['setting.level'],
  fuse: m['setting.fuse'],
  power: m['setting.power'],
  kind: m['setting.kind'],
  fault: m['setting.fault'],
  mainSwitch: m['setting.mainSwitch'],
  mcb1: () => m['setting.mcbN']({ n: 1 }),
  mcb2: () => m['setting.mcbN']({ n: 2 }),
  mcb3: () => m['setting.mcbN']({ n: 3 }),
  primaryTurns: m['setting.primaryTurns'],
  secondaryTurns: m['setting.secondaryTurns'],
  speed: m['setting.speed'],
  price: m['setting.price'],
  address: m['setting.address'],
  contrast: m['setting.contrast'],
  backlightJumper: m['setting.backlightJumper'],
  colourOrder: m['setting.colourOrder'],
  backlight: m['setting.backlight'],
  length: m['setting.length'],
  order: m['setting.order'],
  // #284 panel meters
  fullScale: m['setting.fullScale'],
  maxTemperature: m['setting.maxTemperature'],
  warmUpTime: m['setting.warmUpTime'],
  setTemperature: m['setting.setTemperature'],
  differential: m['setting.differential'],
  onTime: m['setting.onTime'],
  offTime: m['setting.offTime'],
  running: m['setting.running'],
  mode: m['setting.mode'],
  position: m['setting.position'],
  sensitivity: m['setting.sensitivity'],
  mount: m['setting.mount'],
  motors: m['setting.motors'],
  // A real-time clock's coin cell holder (#241).
  // The HC-05's role, pair name and pretend phone, and the DFPlayer's card (#247).
  role: m['setting.role'],
  pairName: m['setting.pairName'],
  phone: m['setting.phone'],
  card: m['setting.card'],
  // Light parts and power modules (#273, #244).
  aimed: m['setting.aimed'],
  jdVccJumper: m['setting.jdVccJumper'],
  // Microcontroller chips' clock, and the protectors' and transformers' voltages (#269, #274).
  clock: m['setting.clock'],
  varistorVoltage: m['setting.varistorVoltage'],
  sparkoverVoltage: m['setting.sparkoverVoltage'],
  primaryVoltage: m['setting.primaryVoltage'],
  secondaryVoltage: m['setting.secondaryVoltage'],
  // A lamp holder's bulb (#291) and a contactor's coil (#291).
  bulb: m['setting.bulb'],
  coilVoltage: m['setting.coilVoltage'],
  // Analogue and power chips (#276) and power modules (#246).
  capacity: m['setting.capacity'],
  outputVoltage: m['setting.outputVoltage'],
  programResistor: m['setting.programResistor'],
  input: m['setting.input'],
  barrelVoltage: m['setting.barrelVoltage'],
  topRail: m['setting.topRail'],
  bottomRail: m['setting.bottomRail'],
  // The power connectors' Settings (#290).
  polarity: m['setting.polarity'],
  cable: m['setting.cable'],
  battery: m['setting.battery'],
  baud: m['setting.baud'],
  propeller: m['setting.propeller'],
  stroke: m['setting.stroke'],
  // A pH sensor's alarm limit and a MAX4466 microphone's gain (#283).
  limit: m['setting.limit'],
  gain: m['setting.gain'],
};

/** Household wiring choices (#192–#198), by Setting then option. */
const HOUSEHOLD_OPTIONS: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  supply: { '230V50Hz': m['supply.230V50Hz'], '120V60Hz': m['supply.120V60Hz'] },
  voltage: {
    '230': () => m['stimulus.valueText']({ value: '230', unit: m.unit_volt() }),
    '120': () => m['stimulus.valueText']({ value: '120', unit: m.unit_volt() }),
    // Battery systems (#201).
    '12': () => m['setting.option.volts']({ volts: '12' }),
    '24': () => m['setting.option.volts']({ volts: '24' }),
    '48': () => m['setting.option.volts']({ volts: '48' }),
    // #279: the Pro Mini-style board and the USB-serial adapter.
    '5': () => m['setting.option.volts']({ volts: '5' }),
    '3.3': () => m['setting.option.volts']({ volts: '3.3' }),
    // A shaver socket's low outlet (#291).
    '115': () => m['stimulus.valueText']({ value: '115', unit: m.unit_volt() }),
  },
  // A thermostat's mode and a changeover switch's position (#200, #201).
  mode: {
    heating: m['thermostat.mode.heating'],
    cooling: m['thermostat.mode.cooling'],
    'cut-out': m['thermostat.mode.cutOut'],
  },
  position: {
    mains: m['changeover.position.mains'],
    off: m['changeover.position.off'],
    generator: m['changeover.position.generator'],
  },
  kind: {
    kettle: m['appliance.kettle'],
    heater: m['appliance.heater'],
    toaster: m['appliance.toaster'],
    washer: m['appliance.washer'],
  },
  fault: {
    none: m['applianceFault.none'],
    liveToCase: m['applianceFault.liveToCase'],
    liveToNeutral: m['applianceFault.liveToNeutral'],
    leakToEarth: m['applianceFault.leakToEarth'],
  },
  // The motors a Robot chassis is fitted with (#243).
  motors: { tt: m['robotMotors.tt'], n20: m['robotMotors.n20'] },
  // Where a line sensor is mounted under a Robot chassis (#236).
  mount: {
    centre: m['lineMount.centre'],
    left: m['lineMount.left'],
    right: m['lineMount.right'],
    farLeft: m['lineMount.farLeft'],
    farRight: m['lineMount.farRight'],
  },
  speed: {
    '1': () => m['fanSpeed']({ n: 1 }),
    '2': () => m['fanSpeed']({ n: 2 }),
    '3': () => m['fanSpeed']({ n: 3 }),
  },
  // A lamp holder's bulb type and a contactor's coil (#291).
  bulb: {
    incandescent: m['bulb.incandescent'],
    halogen: m['bulb.halogen'],
    cfl: m['bulb.cfl'],
    led: m['bulb.led'],
  },
  coilVoltage: {
    '230': () => m['stimulus.valueText']({ value: '230', unit: m.unit_volt() }),
    '24': () => m['setting.option.volts']({ volts: '24' }),
  },
};

/** Screen and LED choices (#229–#233), by Setting then option. */
const DISPLAY_OPTIONS: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  colourOrder: { bgr: m['colourOrder.bgr'], rgb: m['colourOrder.rgb'] },
  order: { serpentine: m['ledOrder.serpentine'], rowMajor: m['ledOrder.rowMajor'] },
  // #247: an HC-05's role (its pair names are names, shown as they are)
  role: { slave: m['bluetoothRole.slave'], master: m['bluetoothRole.master'] },
  // A Microcontroller chip's clock (#269).
  clock: { internal: m['chipClock.internal'], crystal: m['chipClock.crystal'] },
  // A breadboard power module's input and jumpers (#246).
  input: { usb: m['mb102.input.usb'], barrel: m['mb102.input.barrel'] },
  topRail: { '5V': m['mb102.rail.5V'], '3.3V': m['mb102.rail.3V3'], off: m['mb102.rail.off'] },
  bottomRail: { '5V': m['mb102.rail.5V'], '3.3V': m['mb102.rail.3V3'], off: m['mb102.rail.off'] },
  propeller: { none: m['propeller.none'], '8x4.5': m['propeller.8x4.5'] },
};

/** Function generator waveforms. */
const WAVEFORMS: Readonly<Record<string, () => string>> = {
  square: m['waveform.square'],
  sine: m['waveform.sine'],
  triangle: m['waveform.triangle'],
  sawtooth: m['waveform.sawtooth'],
};

/** Sound module choices (ADR-0058), by Setting then option. */
const SOUND_OPTIONS: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  tune: {
    twinkle: m['tune.twinkle'],
    ode: m['tune.ode'],
    frere: m['tune.frere'],
    scale: m['tune.scale'],
  },
  chime: { dingDong: m['chime.dingDong'], westminster: m['chime.westminster'] },
  drum: {
    kick: m['drum.kick'],
    snare: m['drum.snare'],
    hiHat: m['drum.hiHat'],
    tom: m['drum.tom'],
  },
  effect: {
    laser: m['effect.laser'],
    coin: m['effect.coin'],
    powerUp: m['effect.powerUp'],
    explosion: m['effect.explosion'],
  },
  pattern: {
    arpeggio: m['pattern.arpeggio'],
    bassline: m['pattern.bassline'],
    steps: m['pattern.steps'],
  },
};

/** Stimulus names (ADR-0022). */
const STIMULI: Readonly<Record<string, () => string>> = {
  pressed: m['stimulus.press'],
  // An IR remote's keys (#234).
  key: m['stimulus.irKeys'],
  light: m['stimulus.light'],
  temperature: m['stimulus.temperature'],
  magnetDistance: m['stimulus.magnetDistance'],
  distance: m['stimulus.distance'],
  tilt: m['stimulus.tilt'],
  bend: m['stimulus.bend'],
  force: m['stimulus.force'],
  moisture: m['stimulus.moisture'],
  quietness: m['stimulus.quietness'],
  hand: m['stimulus.hand'],
  gas: m['stimulus.gas'],
  // A MAX6675's thermocouple unplugged or broken (#238).
  probeOpen: m['stimulus.probeOpen'],
  bumpLeft: m['stimulus.bumpLeft'],
  bumpRight: m['stimulus.bumpRight'],
  on: m['stimulus.on'],
  motion: m['stimulus.motion'],
  test: m['stimulus.test'],
  reset: m['stimulus.reset'],
  testRcd: m['stimulus.testRcd'],
  resetRcd: m['stimulus.resetRcd'],
  reset1: () => m['stimulus.resetN']({ n: 1 }),
  reset2: () => m['stimulus.resetN']({ n: 2 }),
  reset3: () => m['stimulus.resetN']({ n: 3 }),
  level: m['stimulus.level'],
  humidity: m['stimulus.humidity'],
  sunlight: m['stimulus.sunlight'],
  touched: m['stimulus.touched'],
  cardInserted: m['stimulus.cardInserted'],
  touchX: m['stimulus.touchX'],
  touchY: m['stimulus.touchY'],
  colour: m['stimulus.colour'],
  ir: m['stimulus.ir'],
  reflectance: m['stimulus.reflectance'],
  surfaceDistance: m['stimulus.surfaceDistance'],
  reflectance1: () => m['stimulus.reflectanceN']({ n: 1 }),
  reflectance2: () => m['stimulus.reflectanceN']({ n: 2 }),
  reflectance3: () => m['stimulus.reflectanceN']({ n: 3 }),
  reflectance4: () => m['stimulus.reflectanceN']({ n: 4 }),
  reflectance5: () => m['stimulus.reflectanceN']({ n: 5 }),
  uvIndex: m['stimulus.uvIndex'],
  swipeUp: m['stimulus.swipeUp'],
  swipeDown: m['stimulus.swipeDown'],
  swipeLeft: m['stimulus.swipeLeft'],
  swipeRight: m['stimulus.swipeRight'],
  // Weather and air sensors (#238).
  pressure: m['stimulus.pressure'],
  eco2: m['stimulus.eco2'],
  tvoc: m['stimulus.tvoc'],
  // Input parts (#242).
  turn: m['stimulus.turn'],
  stickX: m['stimulus.stickX'],
  stickY: m['stimulus.stickY'],
  navUp: m['stimulus.navUp'],
  navDown: m['stimulus.navDown'],
  navLeft: m['stimulus.navLeft'],
  navRight: m['stimulus.navRight'],
  navCentre: m['stimulus.navCentre'],
  weight: m['stimulus.weight'],
  flow: m['stimulus.flow'],
  finger: m['stimulus.finger'],
  heartRate: m['stimulus.heartRate'],
  // #281 body, temperature and air sensors
  electrodes: m['stimulus.electrodes'],
  objectTemperature: m['stimulus.objectTemperature'],
  objectX: m['stimulus.objectX'],
  objectY: m['stimulus.objectY'],
  pm25: m['stimulus.pm25'],
  pm10: m['stimulus.pm10'],
  dust: m['stimulus.dust'],
  co2: m['stimulus.co2'],
  // Motion and position sensors (#239).
  roll: m['stimulus.roll'],
  pitch: m['stimulus.pitch'],
  rateX: m['stimulus.rateX'],
  rateY: m['stimulus.rateY'],
  rateZ: m['stimulus.rateZ'],
  tap: m['stimulus.tap'],
  heading: m['stimulus.compassHeading'],
  shake: m['stimulus.shake'],
  // The GPS module and RFID reader (#241).
  latitude: m['stimulus.latitude'],
  longitude: m['stimulus.longitude'],
  satellites: m['stimulus.satellites'],
  fix: m['stimulus.gpsFix'],
  tag: m['stimulus.tag'],
  // #286 wired and network comms
  cable: m['stimulus.cable'],
  signal: m['stimulus.signal'],
  inserted: m['stimulus.inserted'],
  // A micro:bit's and an ESP32-C3's buttons, its motion and compass, and a camera's picture (#279).
  buttonA: m['stimulus.buttonA'],
  buttonB: m['stimulus.buttonB'],
  boot: m['stimulus.boot'],
  tiltX: m['stimulus.tiltX'],
  tiltY: m['stimulus.tiltY'],
  compass: m['stimulus.compass'],
  picture: m['stimulus.picture'],
  // #282 light, motion and distance sensors.
  accelX: m['stimulus.accelX'],
  accelY: m['stimulus.accelY'],
  accelZ: m['stimulus.accelZ'],
  gestureForward: m['stimulus.gestureForward'],
  gestureBackward: m['stimulus.gestureBackward'],
  gestureClockwise: m['stimulus.gestureClockwise'],
  gestureAnticlockwise: m['stimulus.gestureAnticlockwise'],
  gestureWave: m['stimulus.gestureWave'],
  wheelSpeed: m['stimulus.wheelSpeed'],
  // #287: what an ISD1820's microphone hears.
  sound: m['stimulus.sound'],
  // #283 liquid, weather, sound and other sensors
  ph: m['stimulus.ph'],
  tds: m['stimulus.tds'],
  turbidity: m['stimulus.turbidity'],
  wind: m['stimulus.wind'],
  direction: m['stimulus.direction'],
  rain: m['stimulus.rain'],
  tone: m['stimulus.tone'],
  fingerprint: m['stimulus.fingerprint'],
  radiation: m['stimulus.radiation'],
  // Light parts and power modules (#273, #244).
  blocked: m['stimulus.blocked'],
  puck: m['stimulus.puck'],
  // A surge on a varistor's or gas discharge tube's line (#274).
  surge: m['stimulus.surge'],
  // Switch parts (#289) and the smoke alarm (#291).
  position: m['stimulus.position'],
  digit: m['stimulus.digit'],
  stopped: m['stimulus.stopped'],
  smoke: m['stimulus.smoke'],
};

/** A choice Stimulus's options (#241), by Stimulus then option. */
const STIMULUS_CHOICES: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  tag: {
    none: m['stimulus.tagNone'],
    card: m['stimulus.tagCard'],
    fob: m['stimulus.tagFob'],
    unknown: m['stimulus.tagUnknown'],
  },
  // #283 liquid, weather, sound and other sensors
  fingerprint: {
    none: m['stimulus.fingerprint.none'],
    fingerA: m['stimulus.fingerprint.fingerA'],
    fingerB: m['stimulus.fingerprint.fingerB'],
    fingerC: m['stimulus.fingerprint.fingerC'],
  },
};

/** A choice Stimulus's option in words, e.g. "Key fob". */
export const stimulusChoiceLabel = (id: string, option: string): string =>
  STIMULUS_CHOICES[id]?.[option]?.() ?? option;

/** The numbered and keyed Stimuli of the input parts (#242): "Key 5", "Touch pad 3", "Button 2". */
function inputStimulusLabel(id: string): string | undefined {
  const key = keyLegend(id);
  if (key !== null) return m['stimulus.key']({ key });
  const touch = /^touch(\d+)$/.exec(id);
  if (touch) return m['stimulus.touchN']({ n: Number(touch[1]) });
  const button = /^button(\d+)$/.exec(id);
  if (button) return m['stimulus.buttonN']({ n: Number(button[1]) });
  return undefined;
}

/** The colour Stimulus's presets (#222), by `COLOUR_PRESETS` id. */
const COLOUR_PRESET_NAMES: Readonly<Record<ColourPresetId, () => string>> = {
  red: m['stimulus.colourRed'],
  green: m['stimulus.colourGreen'],
  blue: m['stimulus.colourBlue'],
  yellow: m['stimulus.colourYellow'],
  white: m['stimulus.colourWhite'],
  black: m['stimulus.colourBlack'],
  skin: m['stimulus.colourSkin'],
  ripeTomato: m['stimulus.colourRipeTomato'],
  unripeTomato: m['stimulus.colourUnripeTomato'],
};

/** A colour preset's translated name, e.g. "Ripe tomato". */
export const colourPresetLabel = (id: ColourPresetId): string => COLOUR_PRESET_NAMES[id]();

/** The picture Stimulus's built-in pictures (#279, ADR-0114), by `PICTURES` id. */
const PICTURE_NAMES: Readonly<Record<PictureId, () => string>> = {
  wall: m['stimulus.pictureWall'],
  face: m['stimulus.pictureFace'],
  person: m['stimulus.picturePerson'],
  redBall: m['stimulus.pictureRedBall'],
  sunset: m['stimulus.pictureSunset'],
  night: m['stimulus.pictureNight'],
  colourBars: m['stimulus.pictureColourBars'],
};

/** A built-in picture's translated name, e.g. "Red ball"; its id if it has none. */
export const pictureLabel = (id: string): string =>
  (PICTURE_NAMES as Readonly<Record<string, () => string>>)[id]?.() ?? id;

/**
 * A colour Stimulus in words, so colour is never the only cue (WCAG 1.4.1):
 * its preset's name or "Custom colour", and its hex, e.g. "Red (#D32F2F)".
 */
export function colourText(colour: ColourValue): string {
  const preset = colourPresetOf(colour);
  return m['stimulus.colourValue']({
    name: preset ? colourPresetLabel(preset) : m['stimulus.colourCustom'](),
    hex: colourHex(colour).toUpperCase(),
  });
}

/** A Stimulus's translated name, e.g. "Light level". */
export const stimulusLabel = (id: string): string =>
  STIMULI[id]?.() ?? inputStimulusLabel(id) ?? id;

const UNITS: Readonly<Record<string, () => string>> = {
  V: m.unit_volt,
  A: m.unit_amp,
  W: m.unit_watt,
  Ω: m.unit_ohm,
  F: m.unit_farad,
  s: m.unit_second,
  Hz: m.unit_hertz,
  H: m.unit_henry,
  bpm: m.unit_bpm,
  g: m.unit_gram,
  mAh: m['unit.mAh'],
};

/** Power connector choices (#290), by Setting then option. */
const CONNECTOR_OPTIONS: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  polarity: {
    'centre-positive': m['setting.option.centrePositive'],
    'centre-negative': m['setting.option.centreNegative'],
  },
};

/** Colour names, for LED colours and resistor bands. */
export const COLOURS: Readonly<Record<string, () => string>> = {
  black: m['colour.black'],
  brown: m['colour.brown'],
  red: m['colour.red'],
  orange: m['colour.orange'],
  yellow: m['colour.yellow'],
  green: m['colour.green'],
  blue: m['colour.blue'],
  violet: m['colour.violet'],
  grey: m['colour.grey'],
  white: m['colour.white'],
  gold: m['colour.gold'],
  silver: m['colour.silver'],
  yellowBlue: m['colour.yellowBlue'],
};

/** The translated symbol for a unit used in Component definitions (`Ω`, `V`, …). */
export function unitSymbol(unit: string): string {
  return UNITS[unit]?.() ?? unit;
}

/** A Setting's label with its unit, e.g. "Resistance (Ω)"; the wiper is a percentage. */
export function settingLabel(id: string, schema: SettingSchema): string {
  const name = SETTING_NAMES[id]?.() ?? id;
  if (id === 'wiper') return m.settings_with_unit({ name, unit: m.unit_percent() });
  if (id === 'price') return m.settings_with_unit({ name, unit: currencyPerKWh() });
  if (schema.type !== 'number' || schema.unit === '') return name;
  return m.settings_with_unit({ name, unit: unitSymbol(schema.unit) });
}

/** The HC-05's roles (#247); its pair names show as they are. */
const RADIO_OPTIONS: Readonly<Record<string, Readonly<Record<string, () => string>>>> = {
  role: { slave: m['setting.option.slave'], master: m['setting.option.master'] },
};

export function enumOptionName(settingId: string, option: string): string {
  const radio = RADIO_OPTIONS[settingId]?.[option];
  if (radio) return radio();
  if (settingId === 'colour' || settingId === 'backlight') return COLOURS[option]?.() ?? option;
  const display = DISPLAY_OPTIONS[settingId]?.[option];
  if (display) return display();
  if (settingId === 'waveform') return WAVEFORMS[option]?.() ?? option;
  // #247: an HC-05's pair name is a name, shown in capitals as the module reports it.
  if (settingId === 'pairName') return option.toUpperCase();
  // #285: a 433 MHz module's frequency band, in MHz.
  if (settingId === 'frequency' && /^\d+$/.test(option))
    return m['library.datasheet.clockValue']({ mhz: option });
  const sound = SOUND_OPTIONS[settingId]?.[option] ?? HOUSEHOLD_OPTIONS[settingId]?.[option];
  if (sound) return sound();
  const household = HOUSEHOLD_OPTIONS[settingId]?.[option];
  if (household) return household();
  const connector = CONNECTOR_OPTIONS[settingId]?.[option];
  if (connector) return connector();
  return option;
}

export const settingNameIds = Object.keys(SETTING_NAMES);

/** The Stimulus ids that have a translated name. */
export const stimulusNameIds = [
  ...Object.keys(STIMULI),
  // The input parts' numbered and keyed Stimuli (#242), named by `inputStimulusLabel`.
  ...[...'0123456789ABCD'].map((k) => `key${k}`),
  'keyStar',
  'keyHash',
  ...Array.from({ length: 12 }, (_, n) => `touch${n}`),
  ...Array.from({ length: 5 }, (_, n) => `button${n + 1}`),
];

/** The ISO 4217 currency a locale's electricity prices are in (#202), e.g. GBP for English. */
export const localCurrency = (): string => m['meter.currency']();

/** "£/kWh" (or "€/kWh", "kr/kWh", …) for the current locale. */
export function currencyPerKWh(locale?: string): string {
  const symbol =
    new Intl.NumberFormat(locale, { style: 'currency', currency: localCurrency() })
      .formatToParts(0)
      .find((p) => p.type === 'currency')?.value ?? localCurrency();
  return `${symbol}/${m['unit.kWh']()}`;
}

/** A price or cost in the locale's currency, e.g. "£0.25". */
export function formatMoney(amount: number, locale?: string): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency: localCurrency() }).format(
    amount,
  );
}
