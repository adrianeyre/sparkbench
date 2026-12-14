import { LIBRARY_SCHEMATIC as PARTS_LIBRARY_SCHEMATIC } from '../definitions/library';
import { HOUSEHOLD_SCHEMATIC } from '../definitions/household';
import { HOUSEHOLD_POWER_SCHEMATIC } from '../definitions/household-power';
import { INPUT_SCHEMATIC } from '../definitions/input-parts';
import { FORCE_SENSOR_SCHEMATIC } from '../definitions/force-sensors';
import { TEMPERATURE_SENSOR_SCHEMATIC } from '../definitions/temperature-sensors';
import { MOTOR_SCHEMATIC } from '../definitions/motors';
import { EXPANDER_SCHEMATIC } from '../definitions/expanders';
import { MOTION_SENSOR_SCHEMATIC } from '../definitions/motion-sensors';
// #282 light, motion and distance sensors
import { PRECISION_SENSOR_SCHEMATIC } from '../definitions/precision-sensors';
// #281 body, temperature and air sensors
import { BODY_AIR_SENSOR_SCHEMATIC } from '../definitions/body-air-sensors';
// #283 liquid, weather, sound and other sensors
import { MORE_SENSOR_SCHEMATIC } from '../definitions/more-sensors';
import { LOGIC_CHIP_SCHEMATIC } from '../definitions/logic-chips';
import { LIGHT_POWER_SCHEMATIC } from '../definitions/lights-power';
import { PASSIVE_PART_SCHEMATIC } from '../definitions/passive-parts';
import { CHIP_SCHEMATIC } from '../definitions/microcontroller-chips';
import { FET_SCHEMATIC } from '../definitions/fets';
import { THYRISTOR_SCHEMATIC } from '../definitions/thyristors';
import { SWITCH_PART_SCHEMATIC } from '../definitions/switch-parts';
import { HOUSEHOLD_FITTING_SCHEMATIC } from '../definitions/household-fittings';
import { ANALOGUE_POWER_SCHEMATIC } from '../definitions/analogue-power';
import { CONNECTOR_SCHEMATIC } from '../definitions/connectors';
import { DRIVER_SCHEMATIC } from '../definitions/drivers';
import { BIG_ACTUATOR_SCHEMATIC } from '../definitions/big-actuators';

/** Library and household Components both say how they are drawn (#192, #200, #201). */
const LIBRARY_SCHEMATIC = {
  ...PARTS_LIBRARY_SCHEMATIC,
  ...HOUSEHOLD_SCHEMATIC,
  ...HOUSEHOLD_POWER_SCHEMATIC,
  ...INPUT_SCHEMATIC,
  ...FORCE_SENSOR_SCHEMATIC,
  ...MOTOR_SCHEMATIC,
  ...EXPANDER_SCHEMATIC,
  ...MOTION_SENSOR_SCHEMATIC,
  ...TEMPERATURE_SENSOR_SCHEMATIC,
  // #282 light, motion and distance sensors
  ...PRECISION_SENSOR_SCHEMATIC,
  // #281 body, temperature and air sensors
  ...BODY_AIR_SENSOR_SCHEMATIC,
  // #283 liquid, weather, sound and other sensors
  ...MORE_SENSOR_SCHEMATIC,
  ...LOGIC_CHIP_SCHEMATIC,
  ...LIGHT_POWER_SCHEMATIC,
  ...PASSIVE_PART_SCHEMATIC,
  ...CHIP_SCHEMATIC,
  ...FET_SCHEMATIC,
  ...THYRISTOR_SCHEMATIC,
  ...SWITCH_PART_SCHEMATIC,
  ...HOUSEHOLD_FITTING_SCHEMATIC,
  ...ANALOGUE_POWER_SCHEMATIC,
  ...CONNECTOR_SCHEMATIC,
  ...DRIVER_SCHEMATIC,
  ...BIG_ACTUATOR_SCHEMATIC,
};

/**
 * Schematic symbols (#82): one per Component kind, drawn in their own
 * coordinates (centre at 0, 0; y down; 10 units = one grid step). Pure data:
 * SVG path strings for the body, filled shapes, small text, and where each
 * Pin's lead ends, with the side of the row its connection leaves by.
 *
 * Every Pin's lead ends outside the body, and a straight vertical line from
 * there towards `side` clears the body, so the layout can run connections
 * straight up or down to the net tracks.
 */

export type PinSide = 'top' | 'bottom';

export interface SymbolPin {
  readonly x: number;
  readonly y: number;
  readonly side: PinSide;
  /** A short name drawn beside the Pin on block symbols (ICs, displays). */
  readonly label?: string;
}

export interface SymbolShape {
  /** Half-width and half-height of the space the symbol (with its leads) takes. */
  readonly halfWidth: number;
  readonly halfHeight: number;
  /** Stroked outlines and leads. */
  readonly paths: readonly string[];
  /** Filled shapes (arrowheads, diode triangles). */
  readonly filled?: readonly string[];
  /** Small fixed text, e.g. + and − marks, IC names. */
  readonly texts?: readonly { readonly x: number; readonly y: number; readonly text: string }[];
  readonly pins: Readonly<Record<string, SymbolPin>>;
}

/** Symbol kinds; every Component definition maps to one. */
export type SymbolKind =
  | 'battery'
  | 'dcSource'
  | 'functionGenerator'
  | 'ground'
  | 'resistor'
  | 'capacitor'
  | 'potentiometer'
  | 'led'
  | 'diode'
  | 'zener'
  | 'toggleSwitch'
  | 'pushButton'
  | 'bridgeRectifier'
  | 'npn'
  | 'pnp'
  | 'opAmp'
  | 'comparator'
  | 'sevenSegment'
  | 'rgbLed'
  | 'ldr'
  | 'thermistor'
  | 'reedSwitch'
  | 'motor'
  | 'buzzer'
  | 'speaker'
  | 'ceramicCapacitor'
  | 'inductor'
  | 'fuse'
  | 'spdt'
  | 'variableResistor'
  | 'phototransistor'
  | 'reflectiveSensor'
  | 'photodiode'
  | 'laserDiode'
  | 'varactor'
  | 'neonLamp'
  | 'lamp'
  | 'slottedSwitch'
  /** #274: a quartz crystal, a varistor, a gas discharge tube and a variable capacitor. */
  | 'crystal'
  | 'varistor'
  | 'gasDischargeTube'
  | 'variableCapacitor'
  // Discrete FETs and thyristors (#271, #272).
  | 'nmos'
  | 'pmos'
  | 'njfet'
  | 'scr'
  | 'triac'
  | 'diac'
  | 'ujt';

/** The symbol for each built-in Component definition. */
export const SYMBOL_FOR: Readonly<Record<string, SymbolKind>> = {
  ...Object.fromEntries(
    Object.entries(LIBRARY_SCHEMATIC as Record<string, { readonly symbol?: string }>).flatMap(
      ([id, s]) => (s.symbol ? [[id, s.symbol as SymbolKind]] : []),
    ),
  ),
  battery: 'battery',
  'dc-supply': 'dcSource',
  'function-generator': 'functionGenerator',
  ground: 'ground',
  resistor: 'resistor',
  capacitor: 'capacitor',
  potentiometer: 'potentiometer',
  led: 'led',
  diode: 'diode',
  'zener-diode': 'zener',
  'toggle-switch': 'toggleSwitch',
  'push-button': 'pushButton',
  'bridge-rectifier': 'bridgeRectifier',
  'npn-transistor': 'npn',
  'pnp-transistor': 'pnp',
  'op-amp': 'opAmp',
  comparator: 'comparator',
  'seven-segment-cc': 'sevenSegment',
  'seven-segment-ca': 'sevenSegment',
  'rgb-led-cc': 'rgbLed',
  'rgb-led-ca': 'rgbLed',
  ldr: 'ldr',
  thermistor: 'thermistor',
  'reed-switch': 'reedSwitch',
  'dc-motor': 'motor',
  'active-buzzer': 'buzzer',
  'passive-buzzer': 'buzzer',
  'aa-battery': 'battery',
  'battery-pack-4aa': 'battery',
  'coin-cell': 'battery',
  'lipo-battery': 'battery',
  'usb-supply': 'dcSource',
  'ceramic-capacitor': 'ceramicCapacitor',
  'tantalum-capacitor': 'capacitor',
  supercapacitor: 'capacitor',
  inductor: 'inductor',
  fuse: 'fuse',
  'trimmer-potentiometer': 'potentiometer',
  'slide-potentiometer': 'potentiometer',
  'schottky-diode': 'diode',
  'germanium-diode': 'diode',
  'rectifier-diode-3a': 'diode',
  'bc547-transistor': 'npn',
  'bc557-transistor': 'pnp',
  '2n2222-transistor': 'npn',
  'bd139-transistor': 'npn',
  'darlington-npn': 'npn',
  'darlington-pnp': 'pnp',
  'slide-switch': 'spdt',
  'tilt-switch': 'toggleSwitch',
  'limit-switch': 'toggleSwitch',
  'flex-sensor': 'variableResistor',
  'force-sensor': 'variableResistor',
  'soil-moisture-sensor': 'variableResistor',
  'ptc-thermistor': 'thermistor',
  'vibration-motor': 'motor',
  speaker: 'speaker',
  earphone: 'speaker',
  'piezo-disc': 'buzzer',
  // More IR and light Components (#235).
  'ir-phototransistor': 'phototransistor',
  tcrt5000: 'reflectiveSensor',
};

/** Reference designator prefixes (R1, C1, D1, …) by definition id. */
export const DESIGNATOR_PREFIX: Readonly<Record<string, string>> = {
  ...Object.fromEntries(Object.entries(LIBRARY_SCHEMATIC).map(([id, s]) => [id, s.prefix])),
  battery: 'BT',
  'dc-supply': 'V',
  'function-generator': 'G',
  ground: 'GND',
  resistor: 'R',
  capacitor: 'C',
  potentiometer: 'RV',
  led: 'LED',
  diode: 'D',
  'zener-diode': 'D',
  'toggle-switch': 'SW',
  'push-button': 'SW',
  'bridge-rectifier': 'BR',
  'npn-transistor': 'Q',
  'pnp-transistor': 'Q',
  'op-amp': 'U',
  comparator: 'U',
  'seven-segment-cc': 'DS',
  'seven-segment-ca': 'DS',
  'rgb-led-cc': 'LED',
  'rgb-led-ca': 'LED',
  'and-gate': 'U',
  'or-gate': 'U',
  'not-gate': 'U',
  'nand-gate': 'U',
  'nor-gate': 'U',
  'xor-gate': 'U',
  'd-flip-flop': 'U',
  'jk-flip-flop': 'U',
  'counter-74hc393': 'U',
  'timer-555': 'U',
  ldr: 'LDR',
  thermistor: 'TH',
  'reed-switch': 'SW',
  'hall-sensor': 'U',
  'ultrasonic-sensor': 'U',
  'esp32-board': 'U',
  'esp32-s3-board': 'U',
  'nodemcu-board': 'U',
  'pico-w-board': 'U',
  // #279 microcontroller boards
  'pro-mini-board': 'U',
  'pro-micro-board': 'U',
  'due-board': 'U',
  'xiao-board': 'U',
  'black-pill-board': 'U',
  'digispark-board': 'U',
  'usb-serial-adapter': 'U',
  // #279 Wireless and other microcontroller boards.
  'esp01-board': 'U',
  'd1-mini-board': 'U',
  'esp32-c3-board': 'U',
  'pico2-board': 'U',
  'microbit-board': 'U',
  'esp32-cam-board': 'U',
  'pi-zero-board': 'U',
  'oled-screen': 'U',
  'lcd-1602': 'DS',
  'lcd-1602-i2c': 'DS',
  'lcd-2004-i2c': 'DS',
  'oled-128x32': 'DS',
  'oled-sh1106': 'DS',
  'oled-spi': 'DS',
  'nokia-5110': 'DS',
  'tft-st7735': 'DS',
  'tft-ili9341': 'DS',
  'epaper-29': 'DS',
  'max7219-matrix': 'DS',
  'tm1637-display': 'DS',
  'ht16k33-alphanumeric': 'DS',
  'led-ring-12': 'LED',
  'led-ring-16': 'LED',
  'led-strip': 'LED',
  'led-matrix-8x8': 'LED',
  dht11: 'U',
  dht22: 'U',
  bh1750: 'U',
  nrf24l01: 'U',
  hc05: 'U',
  'dfplayer-mini': 'U',
  tcs34725: 'U',
  tcs3200: 'U',
  apds9960: 'U',
  bmp280: 'U',
  bme280: 'U',
  sht31: 'U',
  aht20: 'U',
  sgp30: 'U',
  'microsd-module': 'U',
  // #285
  'ask433-transmitter': 'U',
  'ask433-receiver': 'U',
  'hc06-bluetooth': 'U',
  'hm10-ble': 'U',
  'lora-module': 'U',
  // #286 wired and network comms
  'max485-module': 'U',
  'mcp2515-can': 'U',
  'w5500-ethernet': 'U',
  'sim800l-gsm': 'U',
  'pn532-nfc': 'U',
  'rdm6300-rfid': 'U',
  'tea5767-radio': 'U',
  servo: 'M',
  'dc-motor': 'M',
  'motor-driver': 'U',
  // #280 Shields
  'shield-latch': 'U',
  'level-shifter': 'U',
  'l298n-driver': 'U',
  relay: 'K',
  'active-buzzer': 'BZ',
  'passive-buzzer': 'BZ',
  'aa-battery': 'BT',
  'battery-pack-4aa': 'BT',
  'coin-cell': 'BT',
  'lipo-battery': 'BT',
  'usb-supply': 'V',
  'regulator-7805': 'U',
  'regulator-7809': 'U',
  'regulator-3v3': 'U',
  'ceramic-capacitor': 'C',
  'tantalum-capacitor': 'C',
  supercapacitor: 'C',
  inductor: 'L',
  fuse: 'F',
  'trimmer-potentiometer': 'RV',
  'slide-potentiometer': 'RV',
  'schottky-diode': 'D',
  'germanium-diode': 'D',
  'rectifier-diode-3a': 'D',
  'bc547-transistor': 'Q',
  'bc557-transistor': 'Q',
  '2n2222-transistor': 'Q',
  'bd139-transistor': 'Q',
  'darlington-npn': 'Q',
  'darlington-pnp': 'Q',
  'dual-op-amp': 'U',
  'quad-op-amp': 'U',
  'quad-comparator': 'U',
  'darlington-array': 'U',
  optocoupler: 'U',
  'dual-timer-556': 'U',
  'schmitt-inverter': 'U',
  'cd4011-nand': 'U',
  'cd4001-nor': 'U',
  'cd4081-and': 'U',
  'cd4071-or': 'U',
  'cd4070-xor': 'U',
  'cd4069-not': 'U',
  'slide-switch': 'SW',
  'dip-switch': 'SW',
  'tilt-switch': 'SW',
  'limit-switch': 'SW',
  'relay-12v': 'K',
  'flex-sensor': 'R',
  'force-sensor': 'R',
  'soil-moisture-sensor': 'R',
  'ptc-thermistor': 'TH',
  'pir-sensor': 'U',
  'sound-sensor': 'U',
  'ir-obstacle-sensor': 'U',
  'vibration-motor': 'M',
  speaker: 'LS',
  earphone: 'LS',
  'piezo-disc': 'BZ',
  'audio-amplifier': 'U',
  'melody-ic': 'U',
  'tone-module': 'U',
  'music-box': 'U',
  'doorbell-chime': 'U',
  'siren-module': 'U',
  'alarm-sounder': 'BZ',
  'electric-bell': 'BZ',
  'phone-ringer': 'U',
  'metronome-module': 'U',
  'noise-module': 'U',
  'drum-module': 'U',
  'sound-effects-module': 'U',
  'keyboard-module': 'U',
  'theremin-module': 'U',
  'vco-module': 'U',
  'step-sequencer': 'U',
  'robot-chassis': 'A',
  'ir-phototransistor': 'Q',
  tcrt5000: 'U',
  'line-sensor-array': 'U',
  'veml6070-uv-sensor': 'U',
  // #234: a 38 kHz IR receiver module, and a handheld IR remote (an assembly, like the chassis).
  'ir-receiver': 'U',
  'ir-remote': 'A',
  // #245: shift registers, multiplexers and the 8-channel level shifter.
  'shift-register-74hc595': 'U',
  'shift-register-74hc165': 'U',
  'mux-cd4051': 'U',
  'mux-74hc4067': 'U',
  'level-shifter-txs0108': 'U',
  // #241: the clock, GPS and RFID modules.
  'ds1307-rtc': 'U',
  'ds3231-rtc': 'U',
  'gps-neo6m': 'U',
  'rfid-rc522': 'U',
  // #284 displays and meters
  'seven-segment-4digit-cc': 'DS',
  'seven-segment-4digit-ca': 'DS',
  'sixteen-segment': 'DS',
  'nixie-in14': 'DS',
  'nixie-hv-supply': 'PS',
  'vfd-tube': 'DS',
  'tft-st7789': 'DS',
  'tft-gc9a01': 'DS',
  'lcd-st7920': 'DS',
  'apa102-strip': 'LED',
  'panel-voltmeter': 'P',
  'panel-ammeter': 'P',
  'panel-meter-digital': 'P',
  // #277 data converters and memory chips.
  mcp3008: 'U',
  adc0804: 'U',
  dac0808: 'U',
  mcp4131: 'U',
  'sram-23lc1024': 'U',
  // #287 audio modules
  isd1820: 'U',
  max98357: 'U',
  vs1053: 'U',
};

/**
 * Parts drawn as a labelled block (ICs, modules): the name in the box. DIP
 * ICs keep their pin order (1 … n/2 along the bottom, the rest back along the
 * top, as on the chip); modules have their Pins along the top.
 */
export const BLOCK_SYMBOLS: Readonly<
  Record<string, { readonly name: string; readonly dip: boolean }>
> = {
  ...Object.fromEntries(
    Object.entries(LIBRARY_SCHEMATIC).flatMap(([id, s]) => (s.block ? [[id, s.block]] : [])),
  ),
  'and-gate': { name: '74HC08', dip: true },
  'or-gate': { name: '74HC32', dip: true },
  'not-gate': { name: '74HC04', dip: true },
  'nand-gate': { name: '74HC00', dip: true },
  'nor-gate': { name: '74HC02', dip: true },
  'xor-gate': { name: '74HC86', dip: true },
  'd-flip-flop': { name: '74HC74', dip: true },
  'jk-flip-flop': { name: '74HC112', dip: true },
  'counter-74hc393': { name: '74HC393', dip: true },
  'shift-register-74hc595': { name: '74HC595', dip: true },
  'shift-register-74hc165': { name: '74HC165', dip: true },
  'mux-cd4051': { name: 'CD4051', dip: true },
  'mux-74hc4067': { name: '74HC4067', dip: false },
  'level-shifter-txs0108': { name: 'TXS0108', dip: false },
  'timer-555': { name: 'NE555', dip: true },
  'hall-sensor': { name: 'HALL', dip: false },
  'ultrasonic-sensor': { name: 'HC-SR04', dip: false },
  servo: { name: 'SERVO', dip: false },
  // The near header along the bottom, the far header back along the top, as on the board.
  microcontroller: { name: 'MCU', dip: true },
  // The board family (ADR-0065): each block is named by its chip.
  'uno-board': { name: 'ATmega328P', dip: true },
  'mega-board': { name: 'ATmega2560', dip: true },
  'esp32-board': { name: 'ESP32', dip: true },
  'nodemcu-board': { name: 'ESP8266', dip: true },
  'pico-board': { name: 'RP2040', dip: true },
  'pico-w-board': { name: 'RP2040', dip: true },
  'esp32-s3-board': { name: 'ESP32-S3', dip: true },
  'blue-pill-board': { name: 'STM32F103', dip: true },
  // #279 microcontroller boards
  'pro-mini-board': { name: 'ATmega328P', dip: true },
  'pro-micro-board': { name: 'ATmega32U4', dip: true },
  'due-board': { name: 'SAM3X8E', dip: true },
  'xiao-board': { name: 'SAMD21', dip: true },
  'black-pill-board': { name: 'STM32F411', dip: true },
  'digispark-board': { name: 'ATtiny85', dip: true },
  'usb-serial-adapter': { name: 'USB-UART', dip: false },
  'pi-board': { name: 'BCM2711', dip: true },
  // #279 Wireless and other microcontroller boards.
  'esp01-board': { name: 'ESP8266', dip: true },
  'd1-mini-board': { name: 'ESP8266', dip: true },
  'esp32-c3-board': { name: 'ESP32-C3', dip: true },
  'pico2-board': { name: 'RP2350', dip: true },
  'microbit-board': { name: 'nRF52833', dip: true },
  'esp32-cam-board': { name: 'ESP32', dip: true },
  'pi-zero-board': { name: 'RP3A0', dip: true },
  'oled-screen': { name: 'SSD1306', dip: false },
  'lcd-1602': { name: 'HD44780', dip: false },
  'lcd-1602-i2c': { name: 'HD44780 I2C', dip: false },
  'lcd-2004-i2c': { name: 'HD44780 I2C', dip: false },
  'oled-128x32': { name: 'SSD1306', dip: false },
  'oled-sh1106': { name: 'SH1106', dip: false },
  'oled-spi': { name: 'SSD1306 SPI', dip: false },
  'nokia-5110': { name: 'PCD8544', dip: false },
  'tft-st7735': { name: 'ST7735', dip: false },
  'tft-ili9341': { name: 'ILI9341', dip: false },
  'epaper-29': { name: 'E-PAPER', dip: false },
  'max7219-matrix': { name: 'MAX7219', dip: false },
  'tm1637-display': { name: 'TM1637', dip: false },
  'ht16k33-alphanumeric': { name: 'HT16K33', dip: false },
  'led-ring-12': { name: 'WS2812B x12', dip: false },
  'led-ring-16': { name: 'WS2812B x16', dip: false },
  'led-strip': { name: 'WS2812B', dip: false },
  'led-matrix-8x8': { name: 'WS2812B 8x8', dip: false },
  dht11: { name: 'DHT11', dip: false },
  dht22: { name: 'DHT22', dip: false },
  bh1750: { name: 'BH1750', dip: false },
  nrf24l01: { name: 'NRF24L01', dip: false },
  hc05: { name: 'HC-05', dip: false },
  'dfplayer-mini': { name: 'DFPLAYER', dip: false },
  tcs34725: { name: 'TCS34725', dip: false },
  tcs3200: { name: 'TCS3200', dip: false },
  apds9960: { name: 'APDS-9960', dip: false },
  bmp280: { name: 'BMP280', dip: false },
  bme280: { name: 'BME280', dip: false },
  sht31: { name: 'SHT31', dip: false },
  aht20: { name: 'AHT20', dip: false },
  sgp30: { name: 'SGP30', dip: false },
  'microsd-module': { name: 'microSD', dip: false },
  // #285
  'ask433-transmitter': { name: 'FS1000A', dip: false },
  'ask433-receiver': { name: 'RX433', dip: false },
  'hc06-bluetooth': { name: 'HC-06', dip: false },
  'hm10-ble': { name: 'HM-10', dip: false },
  'lora-module': { name: 'SX1278', dip: false },
  // #286 wired and network comms
  'max485-module': { name: 'MAX485', dip: false },
  'mcp2515-can': { name: 'MCP2515', dip: false },
  'w5500-ethernet': { name: 'W5500', dip: false },
  'sim800l-gsm': { name: 'SIM800L', dip: false },
  'pn532-nfc': { name: 'PN532', dip: false },
  'rdm6300-rfid': { name: 'RDM6300', dip: false },
  'tea5767-radio': { name: 'TEA5767', dip: false },
  'motor-driver': { name: 'L293D', dip: true },
  // #280 Shields
  'shield-latch': { name: '74HC595', dip: true },
  'level-shifter': { name: 'LEVEL SHIFT', dip: false },
  'l298n-driver': { name: 'L298N', dip: false },
  relay: { name: 'RELAY', dip: false },
  'regulator-7805': { name: '7805', dip: false },
  'regulator-7809': { name: '7809', dip: false },
  'regulator-3v3': { name: '3V3', dip: false },
  'dual-op-amp': { name: 'LM358', dip: true },
  'quad-op-amp': { name: 'LM324', dip: true },
  'quad-comparator': { name: 'LM339', dip: true },
  'darlington-array': { name: 'ULN2003', dip: true },
  optocoupler: { name: 'PC817', dip: true },
  'dual-timer-556': { name: 'NE556', dip: true },
  'schmitt-inverter': { name: '74HC14', dip: true },
  'cd4011-nand': { name: 'CD4011', dip: true },
  'cd4001-nor': { name: 'CD4001', dip: true },
  'cd4081-and': { name: 'CD4081', dip: true },
  'cd4071-or': { name: 'CD4071', dip: true },
  'cd4070-xor': { name: 'CD4070', dip: true },
  'cd4069-not': { name: 'CD4069', dip: true },
  'dip-switch': { name: 'DIP SW', dip: true },
  'relay-12v': { name: 'RELAY 12V', dip: false },
  'pir-sensor': { name: 'PIR', dip: false },
  'sound-sensor': { name: 'MIC', dip: false },
  'ir-obstacle-sensor': { name: 'IR', dip: false },
  'audio-amplifier': { name: 'LM386', dip: true },
  'melody-ic': { name: 'UM66', dip: false },
  'tone-module': { name: 'TONE', dip: false },
  'music-box': { name: 'MUSIC', dip: false },
  'doorbell-chime': { name: 'CHIME', dip: false },
  'siren-module': { name: 'SIREN', dip: false },
  'alarm-sounder': { name: 'SOUNDER', dip: false },
  'electric-bell': { name: 'BELL', dip: false },
  'phone-ringer': { name: 'RINGER', dip: false },
  'metronome-module': { name: 'METRO', dip: false },
  'noise-module': { name: 'NOISE', dip: false },
  'drum-module': { name: 'DRUM', dip: false },
  'sound-effects-module': { name: 'SFX', dip: false },
  'keyboard-module': { name: 'KEYS', dip: false },
  'theremin-module': { name: 'THEREMIN', dip: false },
  'vco-module': { name: 'VCO', dip: false },
  'step-sequencer': { name: 'SEQ', dip: false },
  'robot-chassis': { name: 'ROBOT', dip: false },
  'line-sensor-array': { name: 'LINE SENSOR ×5', dip: false },
  'veml6070-uv-sensor': { name: 'VEML6070', dip: false },
  'ir-receiver': { name: 'IR 38kHz', dip: false },
  'ir-remote': { name: 'IR REMOTE', dip: false },
  'ds1307-rtc': { name: 'DS1307', dip: false },
  'ds3231-rtc': { name: 'DS3231', dip: false },
  'gps-neo6m': { name: 'NEO-6M GPS', dip: false },
  'rfid-rc522': { name: 'RC522', dip: false },
  // #284 displays and meters
  'seven-segment-4digit-cc': { name: '7SEG ×4 CC', dip: true },
  'seven-segment-4digit-ca': { name: '7SEG ×4 CA', dip: true },
  'sixteen-segment': { name: '16SEG CC', dip: true },
  'nixie-in14': { name: 'NIXIE', dip: false },
  'nixie-hv-supply': { name: '170V HV', dip: false },
  'vfd-tube': { name: 'VFD', dip: false },
  'tft-st7789': { name: 'ST7789', dip: false },
  'tft-gc9a01': { name: 'GC9A01', dip: false },
  'lcd-st7920': { name: 'ST7920', dip: false },
  'apa102-strip': { name: 'APA102 ×N', dip: false },
  'panel-voltmeter': { name: 'V', dip: false },
  'panel-ammeter': { name: 'A', dip: false },
  'panel-meter-digital': { name: 'V/A', dip: false },
  // #277 data converters and memory chips.
  mcp3008: { name: 'MCP3008', dip: true },
  adc0804: { name: 'ADC0804', dip: true },
  dac0808: { name: 'DAC0808', dip: true },
  mcp4131: { name: 'MCP4131', dip: true },
  'sram-23lc1024': { name: '23LC1024', dip: true },
  // #287 audio modules
  isd1820: { name: 'ISD1820', dip: false },
  max98357: { name: 'MAX98357', dip: false },
  vs1053: { name: 'VS1053', dip: false },
};

/** Approximate advance of one character of the 8-unit mark text and the 9-unit IC name. */
export const MARK_CHAR = 5;
const NAME_CHAR = 6;

const top = (x: number, y = -30): SymbolPin => ({ x, y, side: 'top' });
const bottom = (x: number, y = 30): SymbolPin => ({ x, y, side: 'bottom' });

/** A two-lead vertical part: leads from ±30 to ±`body`. */
const leads = (body = 20) => `M0 -30V${-body}M0 ${body}V30`;

/** Two small arrows pointing out to the right: light from an LED. */
const lightArrows = {
  paths: ['M10 -6l10 -8M12 2l10 -8'],
  filled: ['M20 -14l-5 1l3 3zM22 -6l-5 1l3 3z'],
};

/**
 * An NPN phototransistor centred on (cx, 0): collector up, emitter down, no
 * base lead, with light arriving from the upper left.
 */
const phototransistorBody = (cx: number) => ({
  paths: [
    `M${cx - 12} 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0`,
    `M${cx - 4} -10V10`,
    `M${cx - 4} -5L${cx + 10} -14V-30M${cx - 4} 5L${cx + 10} 14V30`,
    `M${cx - 26} -20l10 8M${cx - 26} -10l10 8`,
  ],
  filled: [`M${cx + 10} 14l-7 -1l3 -5z`, `M${cx - 16} -12l-5 -1l2 -4zM${cx - 16} -2l-5 -1l2 -4z`],
});

/** A diode pointing down (anode at the top), its bar at y = 6. */
const diodeBody = (bar: string) => ({
  paths: [leads(8), bar],
  filled: ['M-9 -8H9L0 6z'],
});

/** A block symbol for an IC or display: a box with Pins along its top and bottom. */
function block(
  name: string,
  topPins: readonly string[],
  bottomPins: readonly string[],
  labels: Readonly<Record<string, string>> = {},
): SymbolShape {
  const count = Math.max(topPins.length, bottomPins.length);
  // Pins far enough apart that their labels never touch, on the 10-unit grid,
  // and a box wide enough for the name: text stays inside the symbol.
  const longest = Math.max(
    1,
    ...[...topPins, ...bottomPins].map((id) => (labels[id] ?? id).length),
  );
  const spacing = Math.max(20, Math.ceil((longest * MARK_CHAR + 4) / 10) * 10);
  const halfWidth = Math.max(
    25,
    (count * spacing) / 2 + 10,
    Math.ceil(name.length * NAME_CHAR) / 2 + 10,
  );
  const xs = (n: number) => Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * spacing);
  const pins: Record<string, SymbolPin> = {};
  const paths = [`M${-halfWidth + 5} -20H${halfWidth - 5}V20H${-halfWidth + 5}z`];
  const texts: { x: number; y: number; text: string }[] = [{ x: 0, y: 3, text: name }];
  topPins.forEach((id, i) => {
    const x = xs(topPins.length)[i]!;
    pins[id] = { ...top(x), label: labels[id] ?? id };
    paths.push(`M${x} -30V-20`);
    texts.push({ x, y: -13, text: labels[id] ?? id });
  });
  bottomPins.forEach((id, i) => {
    const x = xs(bottomPins.length)[i]!;
    pins[id] = { ...bottom(x), label: labels[id] ?? id };
    paths.push(`M${x} 20V30`);
    texts.push({ x, y: 17, text: labels[id] ?? id });
  });
  return { halfWidth, halfHeight: 30, paths, texts, pins };
}

export const SYMBOLS: Readonly<Record<SymbolKind, SymbolShape>> = {
  battery: {
    halfWidth: 20,
    halfHeight: 30,
    // Two cells: long plate (+), short plate, long, short.
    paths: ['M0 -30V-9M0 9V30', 'M-14 -9H14M-7 -3H7M-14 3H14M-7 9H7'],
    texts: [{ x: 13, y: -14, text: '+' }],
    pins: { positive: top(0), negative: bottom(0) },
  },
  dcSource: {
    halfWidth: 20,
    halfHeight: 30,
    paths: [leads(16), 'M-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0'],
    texts: [
      { x: 0, y: -4, text: '+' },
      { x: 0, y: 11, text: '−' },
    ],
    pins: { positive: top(0), negative: bottom(0) },
  },
  functionGenerator: {
    halfWidth: 20,
    halfHeight: 30,
    paths: [
      leads(16),
      'M-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0',
      'M-10 0c3 -10 7 -10 10 0s7 10 10 0',
    ],
    texts: [{ x: 13, y: -18, text: '+' }],
    pins: { positive: top(0), negative: bottom(0) },
  },
  ground: {
    halfWidth: 15,
    halfHeight: 30,
    paths: ['M0 -30V0', 'M-14 0H14M-9 6H9M-4 12H4'],
    pins: { gnd: top(0) },
  },
  resistor: {
    halfWidth: 15,
    halfHeight: 30,
    paths: [leads(20), 'M0 -20l8 3.3l-16 6.7l16 6.7l-16 6.7l16 6.7l-16 6.7l8 3.2'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  capacitor: {
    halfWidth: 20,
    halfHeight: 30,
    paths: ['M0 -30V-4M0 4V30', 'M-14 -4H14', 'M-14 7q14 -7 28 0'],
    texts: [{ x: 12, y: -10, text: '+' }],
    pins: { positive: top(0), negative: bottom(0) },
  },
  potentiometer: {
    halfWidth: 25,
    halfHeight: 30,
    paths: [leads(20), 'M0 -20l8 3.3l-16 6.7l16 6.7l-16 6.7l16 6.7l-16 6.7l8 3.2', 'M20 30V0H12'],
    filled: ['M10 0l7 -4v8z'],
    pins: { '1': top(0), '2': bottom(0), wiper: bottom(20) },
  },
  led: {
    halfWidth: 25,
    halfHeight: 30,
    ...diodeBody('M-9 6H9'),
    paths: [leads(8), 'M-9 6H9', ...lightArrows.paths],
    filled: ['M-9 -8H9L0 6z', ...lightArrows.filled],
    pins: { anode: top(0), cathode: bottom(0) },
  },
  diode: {
    halfWidth: 15,
    halfHeight: 30,
    ...diodeBody('M-9 6H9'),
    pins: { anode: top(0), cathode: bottom(0) },
  },
  zener: {
    halfWidth: 15,
    halfHeight: 30,
    ...diodeBody('M-12 9l3 -3H9l3 -3'),
    pins: { anode: top(0), cathode: bottom(0) },
  },
  toggleSwitch: {
    halfWidth: 15,
    halfHeight: 30,
    paths: ['M0 -30V-12M0 12V30', 'M0 12L9 -10'],
    filled: ['M-2 -12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M-2 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  pushButton: {
    halfWidth: 20,
    halfHeight: 30,
    paths: ['M-10 -30V-8M10 -30V-8M-10 -8H10', 'M-10 30V8M10 30V8', 'M-14 0H14M0 0V-4'],
    pins: { '1': top(-10), '1b': top(10), '2': bottom(-10), '2b': bottom(10) },
  },
  bridgeRectifier: {
    halfWidth: 25,
    halfHeight: 30,
    paths: [
      'M-20 -20H20V20H-20z',
      'M0 -14L14 0L0 14L-14 0z',
      'M-10 -30V-20M10 -30V-20M-10 20V30M10 20V30',
    ],
    texts: [
      { x: -10, y: -12, text: '+' },
      { x: 10, y: -12, text: '~' },
      { x: 10, y: 17, text: '~' },
      { x: -10, y: 17, text: '−' },
    ],
    pins: { positive: top(-10), ac1: top(10), ac2: bottom(10), negative: bottom(-10) },
  },
  npn: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-30 0H-4M-4 -10V10',
      'M-4 -5L10 -14V-30M-4 5L10 14V30',
      'M-30 0V30',
    ],
    filled: ['M10 14l-7 -1l3 -5z'],
    pins: { collector: top(10), emitter: bottom(10), base: bottom(-30) },
  },
  pnp: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-30 0H-4M-4 -10V10',
      'M-4 -5L10 -14V-30M-4 5L10 14V30',
      'M-30 0V30',
    ],
    filled: ['M-4 -5l8 -1l-3 -5z'],
    pins: { emitter: top(10), collector: bottom(10), base: bottom(-30) },
  },
  // An enhancement MOSFET (#271): gate plate, broken channel, body to source, arrow in for N.
  nmos: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-30 30V9H-9M-9 -10V10',
      'M-4 -12V-6M-4 -3V3M-4 6V12',
      'M-4 -9H10V-30M-4 9H10V30M-4 0H10V9',
    ],
    filled: ['M-3 0l6 -3v6z'],
    pins: { drain: top(10), source: bottom(10), gate: bottom(-30) },
  },
  // A P-channel MOSFET: source at the top, arrow out of the channel.
  pmos: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-30 30V9H-9M-9 -10V10',
      'M-4 -12V-6M-4 -3V3M-4 6V12',
      'M-4 -9H10V-30M-4 9H10V30M-4 0H10V-9',
    ],
    filled: ['M9 0l-6 -3v6z'],
    pins: { source: top(10), drain: bottom(10), gate: bottom(-30) },
  },
  // An N-channel JFET: a solid channel, the gate's arrow pointing into it.
  njfet: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-4 -12V12',
      'M-4 -8H10V-30M-4 8H10V30',
      'M-30 30V8H-4',
    ],
    filled: ['M-4 8l-7 -3v6z'],
    pins: { drain: top(10), source: bottom(10), gate: bottom(-30) },
  },
  // An SCR: a diode with the gate leaving the cathode side.
  scr: {
    halfWidth: 25,
    halfHeight: 30,
    paths: [leads(8), 'M-9 6H9', 'M4 6L20 18V30'],
    filled: ['M-9 -8H9L0 6z'],
    pins: { anode: top(0), cathode: bottom(0), gate: bottom(20) },
  },
  // A TRIAC: two diodes back to back between two plates, the gate by MT1.
  triac: {
    halfWidth: 25,
    halfHeight: 30,
    paths: ['M0 -30V-8M0 8V30', 'M-12 -8H12M-12 8H12', 'M10 8L20 18V30'],
    filled: ['M-12 -8H0L-6 8z', 'M0 8H12L6 -8z'],
    pins: { mt2: top(0), mt1: bottom(0), gate: bottom(20) },
  },
  // A DIAC: the same two diodes, no gate.
  diac: {
    halfWidth: 15,
    halfHeight: 30,
    paths: ['M0 -30V-8M0 8V30', 'M-12 -8H12M-12 8H12'],
    filled: ['M-12 -8H0L-6 8z', 'M0 8H12L6 -8z'],
    pins: { a1: top(0), a2: bottom(0) },
  },
  // A unijunction transistor: one bar with B2 and B1 at its ends, the emitter's arrow slanting in.
  ujt: {
    halfWidth: 30,
    halfHeight: 30,
    paths: [
      'M-12 0a17 17 0 1 0 34 0a17 17 0 1 0 -34 0',
      'M-2 -12V12',
      'M-2 -9H10V-30M-2 9H10V30',
      'M-30 30V14L-2 0',
    ],
    filled: ['M-2 0l-7 1l3 5z'],
    pins: { b2: top(10), b1: bottom(10), emitter: bottom(-30) },
  },
  opAmp: {
    halfWidth: 40,
    halfHeight: 40,
    paths: [
      'M-30 -30V30L30 0z',
      'M-40 -15H-30M-40 15H-30M30 0H40',
      'M-40 -15V-40M-40 15V40M40 0V40',
      'M0 -15V-40M0 15V40',
      'M-15 22.5V40M15 7.5V40',
    ],
    texts: [
      { x: -23, y: -11, text: '−' },
      { x: -23, y: 19, text: '+' },
      { x: 25, y: -32, text: 'NC' },
    ],
    pins: {
      inm: top(-40, -40),
      inp: bottom(-40, 40),
      out: bottom(40, 40),
      vpos: top(0, -40),
      vneg: bottom(0, 40),
      null1: bottom(-15, 40),
      null2: bottom(15, 40),
      nc: top(25, -40),
    },
  },
  motor: {
    halfWidth: 20,
    halfHeight: 30,
    // A circle with an M.
    paths: [leads(16), 'M-16 0a16 16 0 1 0 32 0a16 16 0 1 0 -32 0'],
    texts: [
      { x: 0, y: 5, text: 'M' },
      { x: 13, y: -20, text: '+' },
    ],
    pins: { positive: top(0), negative: bottom(0) },
  },
  buzzer: {
    halfWidth: 20,
    halfHeight: 30,
    // A half-round sounder on its flat side, with sound arcs.
    paths: [leads(10), 'M-14 -10H14V10H-14z', 'M18 -8q5 8 0 16'],
    texts: [
      { x: 0, y: 4, text: 'BZ' },
      { x: 13, y: -16, text: '+' },
    ],
    pins: { positive: top(0), negative: bottom(0) },
  },
  speaker: {
    halfWidth: 25,
    halfHeight: 30,
    // A loudspeaker: a small box (the magnet) with a cone opening to the right.
    paths: ['M0 -30V-8H-4M0 30V8H-4', 'M-4 -8H4V8H-4z', 'M4 -8L14 -18V18L4 8', 'M18 -8q5 8 0 16'],
    texts: [{ x: -12, y: -14, text: '+' }],
    pins: { positive: top(0), negative: bottom(0) },
  },
  phototransistor: {
    halfWidth: 30,
    halfHeight: 30,
    ...phototransistorBody(0),
    pins: { c: top(10), e: bottom(10) },
  },
  reflectiveSensor: {
    halfWidth: 40,
    halfHeight: 30,
    // An IR LED (left) whose light bounces back to a phototransistor (right).
    paths: ['M-25 -30V-8M-25 8V30', 'M-34 6H-16', ...phototransistorBody(12).paths],
    filled: ['M-34 -8H-16L-25 6z', ...phototransistorBody(12).filled],
    pins: { a: top(-25), k: bottom(-25), c: top(22), e: bottom(22) },
  },
  // Diodes, lamps and light parts (#273).
  photodiode: {
    halfWidth: 30,
    halfHeight: 30,
    // A diode with light arriving: two arrows pointing in.
    paths: [leads(8), 'M-9 6H9', 'M26 -18l-12 8M26 -6l-12 8'],
    filled: ['M-9 -8H9L0 6z', 'M14 -10l3 -5l3 3zM14 2l3 -5l3 3z'],
    pins: { anode: top(0), cathode: bottom(0) },
  },
  laserDiode: {
    halfWidth: 35,
    halfHeight: 30,
    // The laser diode (COM down to LD) with its light, and the monitor photodiode beside it.
    paths: [
      leads(8),
      'M-9 6H9',
      'M-12 -2l-12 -8M-12 6l-12 -8',
      'M0 -20H22V-8M22 6V30',
      'M13 -8H31',
    ],
    filled: ['M-9 -8H9L0 6z', 'M-24 -10l5 0l-2 4zM-24 -2l5 0l-2 4z', 'M13 6H31L22 -8z'],
    pins: { common: top(0), ld: bottom(0), pd: bottom(22) },
  },
  varactor: {
    halfWidth: 15,
    halfHeight: 30,
    // A diode whose bar is a capacitor's two plates.
    paths: ['M0 -30V-8M0 10V30', 'M-9 6H9', 'M-9 10H9'],
    filled: ['M-9 -8H9L0 6z'],
    pins: { anode: top(0), cathode: bottom(0) },
  },
  neonLamp: {
    halfWidth: 20,
    halfHeight: 30,
    // Two electrodes facing each other in a gas-filled bulb (the dot).
    paths: ['M0 -30V-5M0 5V30', 'M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0', 'M-7 -5H7M-7 5H7'],
    filled: ['M6 -10a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
    pins: { a: top(0), b: bottom(0) },
  },
  lamp: {
    halfWidth: 20,
    halfHeight: 30,
    // A filament lamp: a circle with a cross.
    paths: [
      'M0 -30V-14M0 14V30',
      'M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0',
      'M-10 -10L10 10M10 -10L-10 10',
    ],
    pins: { '1': top(0), '2': bottom(0) },
  },
  slottedSwitch: {
    halfWidth: 40,
    halfHeight: 30,
    // An IR LED (left) shining across the slot (dashed) to a phototransistor (right).
    paths: [
      'M-25 -30V-8M-25 8V30',
      'M-34 6H-16',
      'M-7 -24V-18M-7 -12V-6M-7 0V6M-7 12V18',
      ...phototransistorBody(12).paths,
    ],
    filled: ['M-34 -8H-16L-25 6z', ...phototransistorBody(12).filled],
    pins: { a: top(-25), k: bottom(-25), c: top(22), e: bottom(22) },
  },
  ldr: {
    halfWidth: 25,
    halfHeight: 30,
    // A resistor with light arriving: two arrows pointing in.
    paths: [
      leads(20),
      'M0 -20l8 3.3l-16 6.7l16 6.7l-16 6.7l16 6.7l-16 6.7l8 3.2',
      'M24 -16l-12 8M24 -4l-12 8',
    ],
    filled: ['M12 -8l3 -5l3 3zM12 4l3 -5l3 3z'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  thermistor: {
    halfWidth: 20,
    halfHeight: 30,
    // A resistor crossed by a bent line: its value follows temperature.
    paths: [
      leads(20),
      'M0 -20l8 3.3l-16 6.7l16 6.7l-16 6.7l16 6.7l-16 6.7l8 3.2',
      'M-14 14L12 -12H17',
    ],
    texts: [{ x: -14, y: -10, text: 'θ' }],
    pins: { '1': top(0), '2': bottom(0) },
  },
  reedSwitch: {
    halfWidth: 20,
    halfHeight: 30,
    // A switch in a glass envelope.
    paths: ['M0 -30V-12M0 12V30', 'M0 12L8 -10', 'M-14 0a14 18 0 1 0 28 0a14 18 0 1 0 -28 0'],
    filled: ['M-2 -12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0', 'M-2 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  ceramicCapacitor: {
    halfWidth: 20,
    halfHeight: 30,
    // Two flat plates: not polarised.
    paths: ['M0 -30V-4M0 4V30', 'M-14 -4H14', 'M-14 4H14'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  crystal: {
    halfWidth: 20,
    halfHeight: 30,
    // A quartz slab between two plates (#274).
    paths: ['M0 -30V-10M0 10V30', 'M-14 -10H14', 'M-14 10H14', 'M-10 -6H10V6H-10z'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  varistor: {
    halfWidth: 20,
    halfHeight: 30,
    // A resistor with a bent line through it, marked U: it conducts above its voltage (#274).
    paths: [leads(20), 'M-6 -20H6V20H-6z', 'M-14 16H-8L10 -16'],
    texts: [{ x: 12, y: 16, text: 'U' }],
    pins: { '1': top(0), '2': bottom(0) },
  },
  gasDischargeTube: {
    halfWidth: 20,
    halfHeight: 30,
    // Two electrodes facing each other in a gas-filled envelope, with its dot (#274).
    paths: ['M0 -30V-5M0 5V30', 'M-8 -5H8', 'M-8 5H8', 'M-14 0a14 14 0 1 0 28 0a14 14 0 1 0 -28 0'],
    filled: ['M8 -2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  variableCapacitor: {
    halfWidth: 20,
    halfHeight: 30,
    // Two plates with an arrow through them: its capacitance is set by hand (#274).
    paths: ['M0 -30V-4M0 4V30', 'M-14 -4H14', 'M-14 4H14', 'M-14 14L12 -12'],
    filled: ['M14 -14l-7 1l6 6z'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  inductor: {
    halfWidth: 15,
    halfHeight: 30,
    // Four turns of a coil.
    paths: [leads(20), 'M0 -20a5 5 0 0 1 0 10a5 5 0 0 1 0 10a5 5 0 0 1 0 10a5 5 0 0 1 0 10'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  fuse: {
    halfWidth: 15,
    halfHeight: 30,
    // A box with the wire running through it.
    paths: ['M0 -30V30', 'M-6 -14H6V14H-6z'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  spdt: {
    halfWidth: 25,
    halfHeight: 30,
    // The common Pin at the bottom, its blade reaching towards Pin 1 or Pin 2 at the top.
    paths: ['M0 30V12', 'M-10 -30V-12M10 -30V-12', 'M0 12L-9 -10'],
    filled: [
      'M-2 12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
      'M-12 -12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
      'M8 -12a2 2 0 1 0 4 0a2 2 0 1 0 -4 0',
    ],
    pins: { '1': top(-10), '2': top(10), common: bottom(0) },
  },
  variableResistor: {
    halfWidth: 20,
    halfHeight: 30,
    // A resistor with an arrow through it: its value changes with what it senses.
    paths: [
      leads(20),
      'M0 -20l8 3.3l-16 6.7l16 6.7l-16 6.7l16 6.7l-16 6.7l8 3.2',
      'M-14 14L12 -12',
    ],
    filled: ['M14 -14l-7 1l6 6z'],
    pins: { '1': top(0), '2': bottom(0) },
  },
  comparator: block('LM393', ['vcc', 'out1', 'in1m', 'in1p'], ['gnd', 'out2', 'in2m', 'in2p'], {
    vcc: 'V+',
    gnd: 'GND',
    out1: 'O1',
    out2: 'O2',
    in1m: '1−',
    in1p: '1+',
    in2m: '2−',
    in2p: '2+',
  }),
  sevenSegment: block('8.', ['a', 'b', 'c', 'd', 'e'], ['f', 'g', 'dp', 'com1', 'com2'], {
    com1: 'C',
    com2: 'C',
    dp: 'dp',
  }),
  rgbLed: block('RGB', ['red', 'green', 'blue'], ['common'], {
    red: 'R',
    green: 'G',
    blue: 'B',
    common: 'K/A',
  }),
};

/** A Pin as a symbol needs it: its id and the short name printed on a block. */
export interface SymbolPinInput {
  readonly id: string;
  readonly name?: string;
}

/** Whether a definition has its own symbol (drawn or a named block), not the generic one. */
export const hasSymbol = (definitionId: string): boolean =>
  SYMBOL_FOR[definitionId] !== undefined || BLOCK_SYMBOLS[definitionId] !== undefined;

/** The symbol for a definition: drawn, a named block, or a generic block built from its Pins. */
export function symbolFor(definitionId: string, pins: readonly SymbolPinInput[]): SymbolShape {
  const kind = SYMBOL_FOR[definitionId];
  if (kind) return SYMBOLS[kind];
  const labels = Object.fromEntries(pins.map((p) => [p.id, p.name ?? p.id]));
  const ids = pins.map((p) => p.id);
  const spec = BLOCK_SYMBOLS[definitionId];
  if (spec?.dip) {
    const half = Math.ceil(ids.length / 2);
    // Top row reads right to left from pin n/2 + 1, as on the chip seen from above.
    return block(spec.name, ids.slice(half).reverse(), ids.slice(0, half), labels);
  }
  if (spec) return block(spec.name, ids, [], labels);
  const half = Math.ceil(ids.length / 2);
  return block('?', ids.slice(0, half), ids.slice(half), labels);
}
