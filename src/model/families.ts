/**
 * Families (glossary, ADR-0099): named groups of Catalogue entries that do the
 * same job and differ only in ratings, pinout or package. A Step check's part
 * selector can name a Family instead of one kind (`{ "family": "small-signal-npn" }`),
 * and then any member matches. Every member a Family Step names counts as
 * covered by that Mission (`tests/unit/learning-coverage.test.ts`).
 *
 * Defined once, here. Members are Component definition ids; a member may sit
 * in only one Family, so "which Family is this part in?" has one answer.
 * Members can differ in pinout (a CD4081 and a 74HC08), so a Family Step that
 * must work with every member checks what the part does (an LED's current)
 * rather than which numbered Pin joins what.
 */
export const FAMILIES = {
  // ---- power -------------------------------------------------------------------
  /** Cells, packs and rechargeables: two terminals and a voltage. */
  batteries: [
    'battery',
    'aa-battery',
    'aaa-battery',
    'c-cell',
    'd-cell',
    'nimh-cell',
    'coin-cell',
    'button-cell-lr44',
    'battery-pack-2aa',
    'battery-pack-3aa',
    'battery-pack-4aa',
    'battery-pack-8aa',
    'cell-18650',
    'lipo-battery',
    'lipo-2s-battery',
    'lead-acid-battery',
  ],
  /** Bench supplies, USB power and plug-in adapters: a steady DC voltage. */
  'dc-supplies': [
    'dc-supply',
    'usb-supply',
    'wall-adapter-6v',
    'wall-adapter-9v',
    'wall-adapter-12v',
  ],
  /** Three-legged linear regulators with a fixed output voltage. */
  regulators: [
    'regulator-7805',
    'regulator-7806',
    'regulator-7808',
    'regulator-7809',
    'regulator-7812',
    'regulator-7815',
    'regulator-78l05',
    'regulator-3v3',
    'regulator-ams1117',
    'regulator-lm2940',
    'regulator-lp2950',
  ],
  // ---- passives ----------------------------------------------------------------
  resistors: [
    'resistor',
    'precision-resistor',
    'power-resistor-5w',
    'wirewound-resistor',
    'current-sense-resistor',
  ],
  potentiometers: [
    'potentiometer',
    'trimmer-potentiometer',
    'slide-potentiometer',
    'panel-potentiometer',
    'multiturn-trimmer',
    'thumbwheel-potentiometer',
  ],
  /** Capacitors with a + leg that must face the higher voltage. */
  'polarised-capacitors': [
    'capacitor',
    'electrolytic-capacitor-63v',
    'electrolytic-capacitor-6v3',
    'low-esr-capacitor',
    'tantalum-capacitor',
    'supercapacitor',
  ],
  /** Capacitors that go in either way round. */
  'non-polarised-capacitors': [
    'ceramic-capacitor',
    'bipolar-capacitor',
    'polyester-capacitor',
    'polypropylene-capacitor',
    'mica-capacitor',
    'mlcc-capacitor',
    'x2-safety-capacitor',
  ],
  inductors: ['inductor', 'power-inductor', 'toroidal-inductor', 'axial-inductor', 'ferrite-bead'],
  fuses: ['fuse', 'resettable-fuse', 'blade-fuse'],
  // ---- diodes and LEDs ---------------------------------------------------------
  /** Rectifier, signal, fast and Schottky diodes: current one way only. */
  diodes: [
    'diode',
    'diode-1n4004',
    'diode-1n4007',
    'rectifier-diode-3a',
    'diode-1n914',
    'fast-diode-uf4007',
    'schottky-diode',
    'schottky-diode-1n5822',
    'schottky-diode-bat85',
    'germanium-diode',
  ],
  /** Diodes that hold a set voltage when reversed (a TVS diode is a fast one). */
  'zener-diodes': [
    'zener-diode',
    'zener-3v3',
    'zener-4v7',
    'zener-5v1',
    'zener-6v2',
    'zener-9v1',
    'zener-12v',
    'tvs-diode',
  ],
  'bridge-rectifiers': ['bridge-rectifier', 'bridge-rectifier-4a'],
  /** Two-legged LEDs. */
  leds: ['led', 'led-3mm', 'led-10mm', 'led-superbright', 'infrared-led', 'uv-led', 'bicolour-led'],
  'common-cathode-displays': ['seven-segment-cc', 'seven-segment-green-cc'],
  'common-anode-displays': ['seven-segment-ca', 'seven-segment-green-ca'],
  // ---- transistors -------------------------------------------------------------
  'small-signal-npn': [
    'npn-transistor',
    'bc547-transistor',
    'bc548-transistor',
    'bc549-transistor',
    'bc550-transistor',
    'bc337-transistor',
    '2n2222-transistor',
    '2n4401-transistor',
    's8050-transistor',
    '2n5551-transistor',
    'mpsa42-transistor',
  ],
  'small-signal-pnp': [
    'pnp-transistor',
    'bc557-transistor',
    'bc558-transistor',
    'bc327-transistor',
    '2n2907-transistor',
    '2n4403-transistor',
    's8550-transistor',
    '2n5401-transistor',
  ],
  'power-npn': ['bd139-transistor', 'tip31c-transistor', 'tip41c-transistor', 'mje3055-transistor'],
  'power-pnp': ['bd140-transistor', 'tip32c-transistor', 'tip42c-transistor'],
  'darlington-npn': ['darlington-npn', 'tip122-transistor', 'mpsa13-transistor'],
  'darlington-pnp': ['darlington-pnp', 'tip127-transistor'],
  'darlington-arrays': ['darlington-array', 'uln2803-driver'],
  optocouplers: [
    'optocoupler',
    'tlp521-optocoupler',
    'ltv817-optocoupler',
    '4n25-optocoupler',
    '4n35-optocoupler',
  ],
  /** N-channel enhancement MOSFETs (#271): a gate voltage turns the drain-source channel on. */
  'n-channel-mosfets': [
    '2n7000-mosfet',
    'bs170-mosfet',
    'irlz44n-mosfet',
    'irf540n-mosfet',
    'ao3400-breakout',
  ],
  /** N-channel JFETs (#271): on with the gate at the source, pinched off by a negative gate. */
  jfets: ['j201-jfet', '2n5457-jfet'],
  // ---- analogue chips ----------------------------------------------------------
  'single-op-amps': ['op-amp', 'tl071-op-amp', 'op07-op-amp', 'ca3140-op-amp'],
  'dual-op-amps': [
    'dual-op-amp',
    'tl072-op-amp',
    'ne5532-op-amp',
    'mcp6002-op-amp',
    'lm2904-op-amp',
  ],
  'quad-op-amps': ['quad-op-amp', 'tl074-op-amp'],
  'dual-comparators': ['comparator', 'lm2903-comparator'],
  'quad-comparators': ['quad-comparator', 'lm2901-comparator'],
  '555-timers': ['timer-555', 'timer-icm7555', 'timer-tlc555', 'timer-lmc555'],
  '556-timers': ['dual-timer-556', 'dual-timer-icm7556'],
  'h-bridge-chips': ['motor-driver', 'sn754410-driver'],
  // ---- 74 and 4000 series logic: one Family per gate kind -----------------------
  'and-gates': ['and-gate', 'and-gate-74hct08', 'and-gate-74ls08', 'cd4081-and'],
  'or-gates': ['or-gate', 'or-gate-74hct32', 'or-gate-74ls32', 'cd4071-or'],
  'nand-gates': ['nand-gate', 'nand-gate-74hct00', 'nand-gate-74ls00', 'cd4011-nand'],
  'nor-gates': ['nor-gate', 'nor-gate-74hct02', 'cd4001-nor'],
  'xor-gates': ['xor-gate', 'xor-gate-74hct86', 'cd4070-xor'],
  'not-gates': ['not-gate', 'not-gate-74hct04', 'not-gate-74ls04', 'cd4069-not'],
  'schmitt-inverters': [
    'schmitt-inverter',
    'schmitt-inverter-74hct14',
    'schmitt-inverter-74ls14',
    'schmitt-inverter-cd40106',
  ],
  'schmitt-nand-gates': ['schmitt-nand-74hc132', 'schmitt-nand-cd4093'],
  'three-input-gates': ['nand3-gate-74hc10', 'and3-gate-74hc11', 'nor3-gate-74hc27'],
  'four-input-gates': [
    'nand4-gate-74hc20',
    'nand4-gate-cd4012',
    'and4-gate-74hc21',
    'and4-gate-cd4082',
    'or4-gate-cd4072',
    'nor4-gate-cd4002',
  ],
  'd-flip-flops': ['d-flip-flop', 'd-flip-flop-74hct74', 'd-flip-flop-74ls74'],
  'jk-flip-flops': ['jk-flip-flop', 'jk-flip-flop-74hct112', 'jk-flip-flop-74ls112'],
  'binary-counters': ['counter-74hc393', 'counter-74hct393', 'counter-74ls393'],
  'hex-buffers': ['hex-buffer-cd4050', 'hex-buffer-74hc4050'],
  // ---- switches ----------------------------------------------------------------
  'push-buttons': ['push-button', 'tactile-button-12mm', 'arcade-button'],
  /** Switches that stay where you leave them: on or off. */
  'on-off-switches': [
    'toggle-switch',
    'rocker-switch',
    'mini-toggle-switch',
    'key-switch',
    'latching-push-button',
  ],
  /** Switches with a common leg that joins one side or the other. */
  'changeover-switches': ['slide-switch', 'spdt-toggle-switch', 'mini-slide-switch'],
  'limit-switches': ['limit-switch', 'roller-microswitch'],
  'dip-switches': ['dip-switch', 'dip-switch-2', 'dip-switch-8'],
  relays: ['relay', 'relay-3v', 'relay-12v', 'relay-24v'],
  'reed-switches': ['reed-switch', 'magnetic-door-switch'],
  // ---- sensors -----------------------------------------------------------------
  ldrs: ['ldr', 'ldr-gl5516', 'ldr-gl5539'],
  'ntc-thermistors': ['thermistor', 'ntc-thermistor-100k', 'ntc-thermistor-4k7'],
  'flex-sensors': ['flex-sensor', 'flex-sensor-short'],
  'force-sensors': ['force-sensor', 'force-sensor-large'],
  /** Bare strips whose resistance falls when water bridges their tracks. */
  'water-strips': ['soil-moisture-sensor', 'water-level-sensor', 'rain-sensor'],
  'motion-sensor-modules': ['pir-sensor', 'mini-pir-sensor'],
  'sound-sensor-modules': ['sound-sensor', 'big-sound-sensor', 'knock-sensor'],
  /** Three-pin modules whose output switches when they sense something. */
  'detector-modules': [
    'ir-obstacle-sensor',
    'flame-sensor',
    'line-tracking-sensor',
    'dark-sensor-module',
    'heat-switch-module',
    'water-sensor-module',
    'gas-sensor',
    'reed-module',
    'touch-sensor-module',
  ],
  'dht-sensors': ['dht11', 'dht22'],
  /**
   * MQ gas sensor modules with four pins (VCC, GND, DO, AO): each smells its own
   * gas, but DO goes low past the trimmer's level on every one. The three-pin
   * MQ-2 `gas-sensor` is wired differently, so it stays with the detector modules.
   */
  'mq-gas-sensors': ['mq7-sensor', 'mq135-sensor', 'mq3-sensor'],
  // ---- outputs -----------------------------------------------------------------
  'i2c-oleds': ['oled-screen', 'oled-128x32', 'oled-sh1106'],
  'i2c-character-lcds': ['lcd-1602-i2c', 'lcd-2004-i2c'],
  'tft-screens': ['tft-st7735', 'tft-ili9341'],
  'addressable-leds': ['led-ring-12', 'led-ring-16', 'led-strip', 'led-matrix-8x8'],
  servos: ['servo', 'servo-mg996r', 'micro-servo-mg90s'],
  'dc-motors': [
    'dc-motor',
    'gear-motor',
    'mini-fan',
    'water-pump',
    'vibration-motor',
    'vibration-motor-cylinder',
  ],
  solenoids: ['solenoid-5v', 'solenoid-12v'],
  'step-stick-drivers': ['a4988-driver', 'drv8825-driver'],
  'active-buzzers': ['active-buzzer', 'active-buzzer-12v', 'active-buzzer-3v'],
  'passive-buzzers': ['passive-buzzer', 'magnetic-buzzer', 'mini-piezo-buzzer'],
  speakers: ['speaker', 'speaker-4ohm', 'speaker-16ohm', 'mini-speaker'],
  'piezo-discs': ['piezo-disc', 'piezo-tweeter', 'large-piezo-disc'],
  earphones: ['earphone', 'headphones'],
  /** Modules that play a sound of their own while they have power. */
  'sound-modules': [
    'tone-module',
    'music-box',
    'siren-module',
    'alarm-sounder',
    'electric-bell',
    'phone-ringer',
    'metronome-module',
    'noise-module',
    'theremin-module',
    'christmas-music-module',
    'clock-chime-module',
  ],
  /** Modules that play once each time their trigger Pin is pulled. */
  'triggered-sound-modules': [
    'doorbell-chime',
    'drum-module',
    'sound-effects-module',
    'kick-drum-pad',
    'laser-sound-module',
  ],
  'melody-chips': ['melody-ic', 'melody-ic-ode'],
  // ---- boards ------------------------------------------------------------------
  'pico-boards': ['pico-board', 'pico-w-board'],
} as const satisfies Readonly<Record<string, readonly string[]>>;

export type FamilyId = keyof typeof FAMILIES;

export const FAMILY_IDS = Object.keys(FAMILIES) as FamilyId[];

export function isFamily(id: string): id is FamilyId {
  return Object.hasOwn(FAMILIES, id);
}

/** The members of a Family: Component definition ids. */
export function familyMembers(id: FamilyId): readonly string[] {
  return FAMILIES[id];
}

const FAMILY_OF = new Map<string, FamilyId>(
  FAMILY_IDS.flatMap((family) => FAMILIES[family].map((member) => [member, family] as const)),
);

/** The Family a Component definition belongs to, if any. */
export function familyOf(definitionId: string): FamilyId | undefined {
  return FAMILY_OF.get(definitionId);
}
