/**
 * Datasheet cards and the compare table (#79). The numbers come from the
 * Component definitions (Pins, Settings, ratings, tolerance), so a card can't
 * drift from what the solver simulates; the words come from Paraglide messages
 * (a static table keeps per-message tree-shaking, as in `componentText.ts`).
 */
import {
  HIGH_VOLTAGE_PARTS,
  ROBOT_CHASSIS,
  evaluateParam,
  withDefaults,
  type BoardProfile,
  type ComponentDefinition,
  type DrawerGroup,
  type Param,
  type Ratings,
} from '../../model';
import type { IndexEntry } from '../../learning/content/types';
import { m } from '../../paraglide/messages.js';

export interface DatasheetEntry {
  /** What the Component is typically used for. */
  readonly use: () => string;
}

/** One entry per Component definition; a unit test fails if one is missing. */
export const DATASHEETS: Readonly<Record<string, DatasheetEntry>> = {
  battery: { use: m['datasheet.use.battery'] },
  'dc-supply': { use: m['datasheet.use.dcSupply'] },
  ground: { use: m['datasheet.use.ground'] },
  resistor: { use: m['datasheet.use.resistor'] },
  capacitor: { use: m['datasheet.use.capacitor'] },
  potentiometer: { use: m['datasheet.use.potentiometer'] },
  led: { use: m['datasheet.use.led'] },
  'toggle-switch': { use: m['datasheet.use.toggleSwitch'] },
  'push-button': { use: m['datasheet.use.pushButton'] },
  diode: { use: m['datasheet.use.diode'] },
  'zener-diode': { use: m['datasheet.use.zenerDiode'] },
  'bridge-rectifier': { use: m['datasheet.use.bridgeRectifier'] },
  'npn-transistor': { use: m['datasheet.use.npnTransistor'] },
  'pnp-transistor': { use: m['datasheet.use.pnpTransistor'] },
  'op-amp': { use: m['datasheet.use.opAmp'] },
  comparator: { use: m['datasheet.use.comparator'] },
  'seven-segment-cc': { use: m['datasheet.use.sevenSegmentCc'] },
  'seven-segment-ca': { use: m['datasheet.use.sevenSegmentCa'] },
  'rgb-led-cc': { use: m['datasheet.use.rgbLedCc'] },
  'rgb-led-ca': { use: m['datasheet.use.rgbLedCa'] },
  'function-generator': { use: m['datasheet.use.functionGenerator'] },
  'and-gate': { use: m['datasheet.use.andGate'] },
  'or-gate': { use: m['datasheet.use.orGate'] },
  'not-gate': { use: m['datasheet.use.notGate'] },
  'nand-gate': { use: m['datasheet.use.nandGate'] },
  'nor-gate': { use: m['datasheet.use.norGate'] },
  'xor-gate': { use: m['datasheet.use.xorGate'] },
  'd-flip-flop': { use: m['datasheet.use.dFlipFlop'] },
  'jk-flip-flop': { use: m['datasheet.use.jkFlipFlop'] },
  'counter-74hc393': { use: m['datasheet.use.counter393'] },
  'timer-555': { use: m['datasheet.use.timer555'] },
  ldr: { use: m['datasheet.use.ldr'] },
  thermistor: { use: m['datasheet.use.thermistor'] },
  'reed-switch': { use: m['datasheet.use.reedSwitch'] },
  'hall-sensor': { use: m['datasheet.use.hallSensor'] },
  'ultrasonic-sensor': { use: m['datasheet.use.ultrasonic'] },
  servo: { use: m['datasheet.use.servo'] },
  microcontroller: { use: m['datasheet.use.microcontroller'] },
  'uno-board': { use: m['datasheet.use.unoBoard'] },
  'mega-board': { use: m['datasheet.use.megaBoard'] },
  'esp32-board': { use: m['datasheet.use.esp32Board'] },
  'nodemcu-board': { use: m['datasheet.use.nodemcuBoard'] },
  'pico-board': { use: m['datasheet.use.picoBoard'] },
  'pico-w-board': { use: m['datasheet.use.picoWBoard'] },
  'esp32-s3-board': { use: m['datasheet.use.esp32s3Board'] },
  'blue-pill-board': { use: m['datasheet.use.bluePillBoard'] },
  // #279 microcontroller boards
  'pro-mini-board': { use: m['datasheet.use.proMiniBoard'] },
  'pro-micro-board': { use: m['datasheet.use.proMicroBoard'] },
  'due-board': { use: m['datasheet.use.dueBoard'] },
  'xiao-board': { use: m['datasheet.use.xiaoBoard'] },
  'black-pill-board': { use: m['datasheet.use.blackPillBoard'] },
  'digispark-board': { use: m['datasheet.use.digisparkBoard'] },
  'usb-serial-adapter': { use: m['datasheet.use.usbSerialAdapter'] },
  // #279 Wireless and other microcontroller boards.
  'esp01-board': { use: m['datasheet.use.esp01Board'] },
  'd1-mini-board': { use: m['datasheet.use.d1MiniBoard'] },
  'esp32-c3-board': { use: m['datasheet.use.esp32c3Board'] },
  'pico2-board': { use: m['datasheet.use.pico2Board'] },
  'microbit-board': { use: m['datasheet.use.microbitBoard'] },
  'esp32-cam-board': { use: m['datasheet.use.esp32camBoard'] },
  'pi-zero-board': { use: m['datasheet.use.piZeroBoard'] },
  'pi-board': { use: m['datasheet.use.piBoard'] },
  'oled-screen': { use: m['datasheet.use.oled'] },
  'lcd-1602': { use: m['datasheet.use.lcd1602'] },
  'lcd-1602-i2c': { use: m['datasheet.use.lcd1602I2c'] },
  'lcd-2004-i2c': { use: m['datasheet.use.lcd2004I2c'] },
  'oled-128x32': { use: m['datasheet.use.oled128x32'] },
  'oled-sh1106': { use: m['datasheet.use.oledSh1106'] },
  'oled-spi': { use: m['datasheet.use.oledSpi'] },
  'nokia-5110': { use: m['datasheet.use.nokia5110'] },
  'tft-st7735': { use: m['datasheet.use.tftSt7735'] },
  'tft-ili9341': { use: m['datasheet.use.tftIli9341'] },
  'epaper-29': { use: m['datasheet.use.epaper29'] },
  'max7219-matrix': { use: m['datasheet.use.max7219Matrix'] },
  'tm1637-display': { use: m['datasheet.use.tm1637Display'] },
  'ht16k33-alphanumeric': { use: m['datasheet.use.ht16k33Alphanumeric'] },
  'led-ring-12': { use: m['datasheet.use.ledRing12'] },
  'led-ring-16': { use: m['datasheet.use.ledRing16'] },
  'led-strip': { use: m['datasheet.use.ledStrip'] },
  'led-matrix-8x8': { use: m['datasheet.use.ledMatrix8x8'] },
  // #284 displays and meters
  'seven-segment-4digit-cc': { use: m['datasheet.use.sevenSegment4Cc'] },
  'seven-segment-4digit-ca': { use: m['datasheet.use.sevenSegment4Ca'] },
  'sixteen-segment': { use: m['datasheet.use.sixteenSegment'] },
  'nixie-in14': { use: m['datasheet.use.nixieIn14'] },
  'nixie-hv-supply': { use: m['datasheet.use.nixieHvSupply'] },
  'vfd-tube': { use: m['datasheet.use.vfdTube'] },
  'tft-st7789': { use: m['datasheet.use.tftSt7789'] },
  'tft-gc9a01': { use: m['datasheet.use.tftGc9a01'] },
  'lcd-st7920': { use: m['datasheet.use.lcdSt7920'] },
  'apa102-strip': { use: m['datasheet.use.apa102Strip'] },
  'panel-voltmeter': { use: m['datasheet.use.panelVoltmeter'] },
  'panel-ammeter': { use: m['datasheet.use.panelAmmeter'] },
  'panel-meter-digital': { use: m['datasheet.use.panelMeterDigital'] },
  dht11: { use: m['datasheet.use.dht11'] },
  dht22: { use: m['datasheet.use.dht22'] },
  bh1750: { use: m['datasheet.use.bh1750'] },
  nrf24l01: { use: m['datasheet.use.nrf24l01'] },
  hc05: { use: m['datasheet.use.hc05'] },
  'dfplayer-mini': { use: m['datasheet.use.dfplayerMini'] },
  tcs34725: { use: m['datasheet.use.tcs34725'] },
  tcs3200: { use: m['datasheet.use.tcs3200'] },
  apds9960: { use: m['datasheet.use.apds9960'] },
  bmp280: { use: m['datasheet.use.bmp280'] },
  bme280: { use: m['datasheet.use.bme280'] },
  sht31: { use: m['datasheet.use.sht31'] },
  aht20: { use: m['datasheet.use.aht20'] },
  sgp30: { use: m['datasheet.use.sgp30'] },
  'shift-register-74hc595': { use: m['datasheet.use.shiftRegister595'] },
  'shift-register-74hc165': { use: m['datasheet.use.shiftRegister165'] },
  'mux-cd4051': { use: m['datasheet.use.mux4051'] },
  'mux-74hc4067': { use: m['datasheet.use.mux4067'] },
  'level-shifter-txs0108': { use: m['datasheet.use.txs0108'] },
  'microsd-module': { use: m['datasheet.use.microsdModule'] },
  // #281 body, temperature and air sensors
  'pulse-sensor': { use: m['datasheet.use.pulseSensor'] },
  ad8232: { use: m['datasheet.use.ad8232'] },
  mlx90614: { use: m['datasheet.use.mlx90614'] },
  amg8833: { use: m['datasheet.use.amg8833'] },
  max31865: { use: m['datasheet.use.max31865'] },
  pms5003: { use: m['datasheet.use.pms5003'] },
  gp2y1010: { use: m['datasheet.use.gp2y1010'] },
  'mh-z19': { use: m['datasheet.use.mhz19'] },
  scd40: { use: m['datasheet.use.scd40'] },
  'mq-2': { use: m['datasheet.use.mq2'] },
  'mq-4': { use: m['datasheet.use.mq4'] },
  'mq-5': { use: m['datasheet.use.mq5'] },
  'mq-8': { use: m['datasheet.use.mq8'] },
  'mq-9': { use: m['datasheet.use.mq9'] },
  // #282 light, motion and distance sensors.
  tsl2561: { use: m['datasheet.use.tsl2561'] },
  veml7700: { use: m['datasheet.use.veml7700'] },
  'guva-s12sd': { use: m['datasheet.use.guvaS12sd'] },
  as7341: { use: m['datasheet.use.as7341'] },
  mpu9250: { use: m['datasheet.use.mpu9250'] },
  bno055: { use: m['datasheet.use.bno055'] },
  adxl335: { use: m['datasheet.use.adxl335'] },
  paj7620: { use: m['datasheet.use.paj7620'] },
  'jsn-sr04t': { use: m['datasheet.use.jsnSr04t'] },
  'tf-luna': { use: m['datasheet.use.tfLuna'] },
  'speed-sensor': { use: m['datasheet.use.speedSensor'] },
  ina226: { use: m['datasheet.use.ina226'] },
  'hx711-module': { use: m['datasheet.use.hx711Module'] },
  'ds18b20-probe': { use: m['datasheet.use.ds18b20Probe'] },
  lm35: { use: m['datasheet.use.lm35'] },
  'max6675-module': { use: m['datasheet.use.max6675Module'] },
  'mq7-sensor': { use: m['datasheet.use.mq7Sensor'] },
  'mq135-sensor': { use: m['datasheet.use.mq135Sensor'] },
  'mq3-sensor': { use: m['datasheet.use.mq3Sensor'] },
  'load-cell': { use: m['datasheet.use.loadCell'] },
  'ina219-module': { use: m['datasheet.use.ina219Module'] },
  pcf8574: { use: m['datasheet.use.pcf8574'] },
  mcp23017: { use: m['datasheet.use.mcp23017'] },
  'ads1115-module': { use: m['datasheet.use.ads1115Module'] },
  'mcp4725-module': { use: m['datasheet.use.mcp4725Module'] },
  'eeprom-24lc256': { use: m['datasheet.use.eeprom24lc256'] },
  'acs712-module': { use: m['datasheet.use.acs712Module'] },
  'voltage-sensor-module': { use: m['datasheet.use.voltageSensorModule'] },
  'capacitive-soil-sensor': { use: m['datasheet.use.capacitiveSoilSensor'] },
  'water-flow-sensor': { use: m['datasheet.use.waterFlowSensor'] },
  'max30102-module': { use: m['datasheet.use.max30102Module'] },
  // #283 liquid, weather, sound and other sensors
  'ph-sensor': { use: m['datasheet.use.phSensor'] },
  'tds-sensor': { use: m['datasheet.use.tdsSensor'] },
  'turbidity-sensor': { use: m['datasheet.use.turbiditySensor'] },
  anemometer: { use: m['datasheet.use.anemometer'] },
  'wind-vane': { use: m['datasheet.use.windVane'] },
  'rain-gauge': { use: m['datasheet.use.rainGauge'] },
  'max4466-mic': { use: m['datasheet.use.max4466Mic'] },
  'max9814-mic': { use: m['datasheet.use.max9814Mic'] },
  'inmp441-mic': { use: m['datasheet.use.inmp441Mic'] },
  'electret-mic': { use: m['datasheet.use.electretMic'] },
  'fingerprint-sensor': { use: m['datasheet.use.fingerprintSensor'] },
  'ov7670-camera': { use: m['datasheet.use.ov7670Camera'] },
  'geiger-counter': { use: m['datasheet.use.geigerCounter'] },
  // #286 wired and network comms
  'max485-module': { use: m['datasheet.use.max485Module'] },
  'mcp2515-can': { use: m['datasheet.use.mcp2515Can'] },
  'w5500-ethernet': { use: m['datasheet.use.w5500Ethernet'] },
  'sim800l-gsm': { use: m['datasheet.use.sim800lGsm'] },
  'pn532-nfc': { use: m['datasheet.use.pn532Nfc'] },
  'rdm6300-rfid': { use: m['datasheet.use.rdm6300Rfid'] },
  'tea5767-radio': { use: m['datasheet.use.tea5767Radio'] },
  'dc-motor': { use: m['datasheet.use.dcMotor'] },
  'motor-driver': { use: m['datasheet.use.motorDriver'] },
  // #280 Shields
  'shield-latch': { use: m['datasheet.use.shieldLatch'] },
  'level-shifter': { use: m['datasheet.use.levelShifter'] },
  'l298n-driver': { use: m['datasheet.use.l298nDriver'] },
  'stepper-28byj48': { use: m['datasheet.use.stepper28byj48'] },
  'uln2003-driver': { use: m['datasheet.use.uln2003Driver'] },
  'nema17-stepper': { use: m['datasheet.use.nema17Stepper'] },
  'a4988-driver': { use: m['datasheet.use.a4988Driver'] },
  'drv8825-driver': { use: m['datasheet.use.drv8825Driver'] },
  'tb6612fng-driver': { use: m['datasheet.use.tb6612fngDriver'] },
  'pca9685-driver': { use: m['datasheet.use.pca9685Driver'] },
  'n20-encoder-motor': { use: m['datasheet.use.n20EncoderMotor'] },
  'continuous-servo': { use: m['datasheet.use.continuousServo'] },
  'x27-gauge-stepper': { use: m['datasheet.use.x27GaugeStepper'] },
  max232: { use: m['datasheet.use.max232'] },
  'ch340-usb-serial': { use: m['datasheet.use.ch340UsbSerial'] },
  'ft232-usb-serial': { use: m['datasheet.use.ft232UsbSerial'] },
  'drv8833-driver': { use: m['datasheet.use.drv8833Driver'] },
  'l9110s-driver': { use: m['datasheet.use.l9110sDriver'] },
  'bts7960-driver': { use: m['datasheet.use.bts7960Driver'] },
  'tmc2208-driver': { use: m['datasheet.use.tmc2208Driver'] },
  'brushless-motor': { use: m['datasheet.use.brushlessMotor'] },
  'esc-30a': { use: m['datasheet.use.esc30a'] },
  'pc-fan-4pin': { use: m['datasheet.use.pcFan4pin'] },
  'linear-actuator': { use: m['datasheet.use.linearActuator'] },
  'peristaltic-pump': { use: m['datasheet.use.peristalticPump'] },
  'solenoid-valve': { use: m['datasheet.use.solenoidValve'] },
  'solenoid-lock': { use: m['datasheet.use.solenoidLock'] },
  'drv2605-haptic': { use: m['datasheet.use.drv2605Haptic'] },
  'peltier-module': { use: m['datasheet.use.peltierModule'] },
  'usb-heating-pad': { use: m['datasheet.use.usbHeatingPad'] },
  relay: { use: m['datasheet.use.relay'] },
  'active-buzzer': { use: m['datasheet.use.activeBuzzer'] },
  'passive-buzzer': { use: m['datasheet.use.passiveBuzzer'] },
  'aa-battery': { use: m['datasheet.use.aaBattery'] },
  'battery-pack-4aa': { use: m['datasheet.use.batteryPack'] },
  'coin-cell': { use: m['datasheet.use.coinCell'] },
  'lipo-battery': { use: m['datasheet.use.lipoBattery'] },
  'usb-supply': { use: m['datasheet.use.usbSupply'] },
  'regulator-7805': { use: m['datasheet.use.regulator7805'] },
  'regulator-7809': { use: m['datasheet.use.regulator7809'] },
  'regulator-3v3': { use: m['datasheet.use.regulator3v3'] },
  'ceramic-capacitor': { use: m['datasheet.use.ceramicCapacitor'] },
  'tantalum-capacitor': { use: m['datasheet.use.tantalumCapacitor'] },
  supercapacitor: { use: m['datasheet.use.supercapacitor'] },
  inductor: { use: m['datasheet.use.inductor'] },
  fuse: { use: m['datasheet.use.fuse'] },
  'trimmer-potentiometer': { use: m['datasheet.use.trimmerPotentiometer'] },
  'slide-potentiometer': { use: m['datasheet.use.slidePotentiometer'] },
  'schottky-diode': { use: m['datasheet.use.schottkyDiode'] },
  'germanium-diode': { use: m['datasheet.use.germaniumDiode'] },
  'rectifier-diode-3a': { use: m['datasheet.use.rectifierDiode3a'] },
  'bc547-transistor': { use: m['datasheet.use.bc547'] },
  'bc557-transistor': { use: m['datasheet.use.bc557'] },
  '2n2222-transistor': { use: m['datasheet.use.transistor2n2222'] },
  'bd139-transistor': { use: m['datasheet.use.bd139'] },
  'darlington-npn': { use: m['datasheet.use.tip120'] },
  'darlington-pnp': { use: m['datasheet.use.tip125'] },
  'dual-op-amp': { use: m['datasheet.use.dualOpAmp'] },
  'quad-op-amp': { use: m['datasheet.use.quadOpAmp'] },
  'quad-comparator': { use: m['datasheet.use.quadComparator'] },
  'darlington-array': { use: m['datasheet.use.darlingtonArray'] },
  optocoupler: { use: m['datasheet.use.optocoupler'] },
  'dual-timer-556': { use: m['datasheet.use.dualTimer556'] },
  'schmitt-inverter': { use: m['datasheet.use.schmittInverter'] },
  'cd4011-nand': { use: m['datasheet.use.cd4011'] },
  'cd4001-nor': { use: m['datasheet.use.cd4001'] },
  'cd4081-and': { use: m['datasheet.use.cd4081'] },
  'cd4071-or': { use: m['datasheet.use.cd4071'] },
  'cd4070-xor': { use: m['datasheet.use.cd4070'] },
  'cd4069-not': { use: m['datasheet.use.cd4069'] },
  'slide-switch': { use: m['datasheet.use.slideSwitch'] },
  'dip-switch': { use: m['datasheet.use.dipSwitch'] },
  'tilt-switch': { use: m['datasheet.use.tiltSwitch'] },
  'limit-switch': { use: m['datasheet.use.limitSwitch'] },
  'relay-12v': { use: m['datasheet.use.relay12v'] },
  'flex-sensor': { use: m['datasheet.use.flexSensor'] },
  'force-sensor': { use: m['datasheet.use.forceSensor'] },
  'soil-moisture-sensor': { use: m['datasheet.use.soilMoistureSensor'] },
  'ptc-thermistor': { use: m['datasheet.use.ptcThermistor'] },
  'pir-sensor': { use: m['datasheet.use.pirSensor'] },
  'sound-sensor': { use: m['datasheet.use.soundSensor'] },
  'ir-obstacle-sensor': { use: m['datasheet.use.irObstacleSensor'] },
  'ir-receiver': { use: m['datasheet.use.irReceiver'] },
  'ir-remote': { use: m['datasheet.use.irRemote'] },
  'vibration-motor': { use: m['datasheet.use.vibrationMotor'] },
  speaker: { use: m['datasheet.use.speaker'] },
  'piezo-disc': { use: m['datasheet.use.piezoDisc'] },
  earphone: { use: m['datasheet.use.earphone'] },
  'audio-amplifier': { use: m['datasheet.use.audioAmplifier'] },
  'melody-ic': { use: m['datasheet.use.melodyIc'] },
  'tone-module': { use: m['datasheet.use.toneModule'] },
  'music-box': { use: m['datasheet.use.musicBox'] },
  'doorbell-chime': { use: m['datasheet.use.doorbellChime'] },
  'siren-module': { use: m['datasheet.use.sirenModule'] },
  'alarm-sounder': { use: m['datasheet.use.alarmSounder'] },
  'electric-bell': { use: m['datasheet.use.electricBell'] },
  'phone-ringer': { use: m['datasheet.use.phoneRinger'] },
  'metronome-module': { use: m['datasheet.use.metronomeModule'] },
  'noise-module': { use: m['datasheet.use.noiseModule'] },
  'drum-module': { use: m['datasheet.use.drumModule'] },
  'sound-effects-module': { use: m['datasheet.use.soundEffectsModule'] },
  'keyboard-module': { use: m['datasheet.use.keyboardModule'] },
  'theremin-module': { use: m['datasheet.use.thereminModule'] },
  'vco-module': { use: m['datasheet.use.vcoModule'] },
  'step-sequencer': { use: m['datasheet.use.stepSequencer'] },
  'aaa-battery': { use: m['datasheet.use.aaaBattery'] },
  'c-cell': { use: m['datasheet.use.cCell'] },
  'd-cell': { use: m['datasheet.use.dCell'] },
  'nimh-cell': { use: m['datasheet.use.nimhCell'] },
  'battery-pack-2aa': { use: m['datasheet.use.batteryPack2aa'] },
  'battery-pack-3aa': { use: m['datasheet.use.batteryPack3aa'] },
  'battery-pack-8aa': { use: m['datasheet.use.batteryPack8aa'] },
  'cell-18650': { use: m['datasheet.use.cell18650'] },
  'lead-acid-battery': { use: m['datasheet.use.leadAcidBattery'] },
  'button-cell-lr44': { use: m['datasheet.use.buttonCellLr44'] },
  'lipo-2s-battery': { use: m['datasheet.use.lipo2sBattery'] },
  'wall-adapter-6v': { use: m['datasheet.use.wallAdapter6v'] },
  'wall-adapter-9v': { use: m['datasheet.use.wallAdapter9v'] },
  'wall-adapter-12v': { use: m['datasheet.use.wallAdapter12v'] },
  'regulator-7806': { use: m['datasheet.use.regulator7806'] },
  'regulator-7808': { use: m['datasheet.use.regulator7808'] },
  'regulator-7812': { use: m['datasheet.use.regulator7812'] },
  'regulator-7815': { use: m['datasheet.use.regulator7815'] },
  'regulator-78l05': { use: m['datasheet.use.regulator78l05'] },
  'regulator-ams1117': { use: m['datasheet.use.regulatorAms1117'] },
  'regulator-lm2940': { use: m['datasheet.use.regulatorLm2940'] },
  'regulator-lp2950': { use: m['datasheet.use.regulatorLp2950'] },
  'electrolytic-capacitor-63v': { use: m['datasheet.use.electrolytic63v'] },
  'electrolytic-capacitor-6v3': { use: m['datasheet.use.electrolytic6v3'] },
  'low-esr-capacitor': { use: m['datasheet.use.lowEsrCapacitor'] },
  'bipolar-capacitor': { use: m['datasheet.use.bipolarCapacitor'] },
  'polyester-capacitor': { use: m['datasheet.use.polyesterCapacitor'] },
  'polypropylene-capacitor': { use: m['datasheet.use.polypropyleneCapacitor'] },
  'mica-capacitor': { use: m['datasheet.use.micaCapacitor'] },
  'mlcc-capacitor': { use: m['datasheet.use.mlccCapacitor'] },
  'x2-safety-capacitor': { use: m['datasheet.use.x2Capacitor'] },
  'power-inductor': { use: m['datasheet.use.powerInductor'] },
  'toroidal-inductor': { use: m['datasheet.use.toroidalInductor'] },
  'axial-inductor': { use: m['datasheet.use.axialInductor'] },
  'ferrite-bead': { use: m['datasheet.use.ferriteBead'] },
  'precision-resistor': { use: m['datasheet.use.precisionResistor'] },
  'power-resistor-5w': { use: m['datasheet.use.powerResistor5w'] },
  'wirewound-resistor': { use: m['datasheet.use.wirewoundResistor'] },
  'current-sense-resistor': { use: m['datasheet.use.currentSenseResistor'] },
  'zero-ohm-link': { use: m['datasheet.use.zeroOhmLink'] },
  'panel-potentiometer': { use: m['datasheet.use.panelPotentiometer'] },
  'multiturn-trimmer': { use: m['datasheet.use.multiturnTrimmer'] },
  'thumbwheel-potentiometer': { use: m['datasheet.use.thumbwheelPotentiometer'] },
  'resettable-fuse': { use: m['datasheet.use.resettableFuse'] },
  'blade-fuse': { use: m['datasheet.use.bladeFuse'] },
  'diode-1n4004': { use: m['datasheet.use.diode1n4004'] },
  'diode-1n4007': { use: m['datasheet.use.diode1n4007'] },
  'diode-1n914': { use: m['datasheet.use.diode1n914'] },
  'schottky-diode-1n5822': { use: m['datasheet.use.schottky1n5822'] },
  'schottky-diode-bat85': { use: m['datasheet.use.schottkyBat85'] },
  'fast-diode-uf4007': { use: m['datasheet.use.fastDiodeUf4007'] },
  'zener-3v3': { use: m['datasheet.use.zener3v3'] },
  'zener-4v7': { use: m['datasheet.use.zener4v7'] },
  'zener-5v1': { use: m['datasheet.use.zener5v1'] },
  'zener-6v2': { use: m['datasheet.use.zener6v2'] },
  'zener-9v1': { use: m['datasheet.use.zener9v1'] },
  'zener-12v': { use: m['datasheet.use.zener12v'] },
  'tvs-diode': { use: m['datasheet.use.tvsDiode'] },
  'bridge-rectifier-4a': { use: m['datasheet.use.bridgeRectifier4a'] },
  'bc337-transistor': { use: m['datasheet.use.bc337'] },
  'bc548-transistor': { use: m['datasheet.use.bc548'] },
  'bc549-transistor': { use: m['datasheet.use.bc549'] },
  'bc550-transistor': { use: m['datasheet.use.bc550'] },
  '2n4401-transistor': { use: m['datasheet.use.transistor2n4401'] },
  's8050-transistor': { use: m['datasheet.use.s8050'] },
  '2n5551-transistor': { use: m['datasheet.use.transistor2n5551'] },
  'mpsa42-transistor': { use: m['datasheet.use.mpsa42'] },
  'bc327-transistor': { use: m['datasheet.use.bc327'] },
  'bc558-transistor': { use: m['datasheet.use.bc558'] },
  '2n4403-transistor': { use: m['datasheet.use.transistor2n4403'] },
  's8550-transistor': { use: m['datasheet.use.s8550'] },
  '2n5401-transistor': { use: m['datasheet.use.transistor2n5401'] },
  '2n2907-transistor': { use: m['datasheet.use.transistor2n2907'] },
  'tip31c-transistor': { use: m['datasheet.use.tip31c'] },
  'tip32c-transistor': { use: m['datasheet.use.tip32c'] },
  'tip41c-transistor': { use: m['datasheet.use.tip41c'] },
  'tip42c-transistor': { use: m['datasheet.use.tip42c'] },
  'bd140-transistor': { use: m['datasheet.use.bd140'] },
  'mje3055-transistor': { use: m['datasheet.use.mje3055'] },
  'tip122-transistor': { use: m['datasheet.use.tip122'] },
  'tip127-transistor': { use: m['datasheet.use.tip127'] },
  'mpsa13-transistor': { use: m['datasheet.use.mpsa13'] },
  'tl071-op-amp': { use: m['datasheet.use.tl071'] },
  'op07-op-amp': { use: m['datasheet.use.op07'] },
  'ca3140-op-amp': { use: m['datasheet.use.ca3140'] },
  'tl072-op-amp': { use: m['datasheet.use.tl072'] },
  'ne5532-op-amp': { use: m['datasheet.use.ne5532'] },
  'mcp6002-op-amp': { use: m['datasheet.use.mcp6002'] },
  'lm2904-op-amp': { use: m['datasheet.use.lm2904'] },
  'tl074-op-amp': { use: m['datasheet.use.tl074'] },
  'lm2903-comparator': { use: m['datasheet.use.lm2903'] },
  'lm2901-comparator': { use: m['datasheet.use.lm2901'] },
  'sn754410-driver': { use: m['datasheet.use.sn754410'] },
  'uln2803-driver': { use: m['datasheet.use.uln2803'] },
  'tlp521-optocoupler': { use: m['datasheet.use.tlp521'] },
  'ltv817-optocoupler': { use: m['datasheet.use.ltv817'] },
  '4n25-optocoupler': { use: m['datasheet.use.opto4n25'] },
  '4n35-optocoupler': { use: m['datasheet.use.opto4n35'] },
  'and-gate-74hct08': { use: m['datasheet.use.and74hct08'] },
  'and-gate-74ls08': { use: m['datasheet.use.and74ls08'] },
  'or-gate-74hct32': { use: m['datasheet.use.or74hct32'] },
  'or-gate-74ls32': { use: m['datasheet.use.or74ls32'] },
  'nand-gate-74hct00': { use: m['datasheet.use.nand74hct00'] },
  'nand-gate-74ls00': { use: m['datasheet.use.nand74ls00'] },
  'schmitt-nand-74hc132': { use: m['datasheet.use.schmittNand74hc132'] },
  'xor-gate-74hct86': { use: m['datasheet.use.xor74hct86'] },
  'nor-gate-74hct02': { use: m['datasheet.use.nor74hct02'] },
  'not-gate-74hct04': { use: m['datasheet.use.not74hct04'] },
  'not-gate-74ls04': { use: m['datasheet.use.not74ls04'] },
  'schmitt-inverter-74hct14': { use: m['datasheet.use.schmitt74hct14'] },
  'schmitt-inverter-74ls14': { use: m['datasheet.use.schmitt74ls14'] },
  'schmitt-inverter-cd40106': { use: m['datasheet.use.cd40106'] },
  'schmitt-nand-cd4093': { use: m['datasheet.use.cd4093'] },
  'd-flip-flop-74hct74': { use: m['datasheet.use.dFlipFlop74hct74'] },
  'd-flip-flop-74ls74': { use: m['datasheet.use.dFlipFlop74ls74'] },
  'jk-flip-flop-74hct112': { use: m['datasheet.use.jkFlipFlop74hct112'] },
  'jk-flip-flop-74ls112': { use: m['datasheet.use.jkFlipFlop74ls112'] },
  'counter-74hct393': { use: m['datasheet.use.counter74hct393'] },
  'counter-74ls393': { use: m['datasheet.use.counter74ls393'] },
  'cd4017-counter': { use: m['datasheet.use.cd4017'] },
  'cd4060-counter': { use: m['datasheet.use.cd4060'] },
  'cd4040-counter': { use: m['datasheet.use.cd4040'] },
  'cd4013-flip-flop': { use: m['datasheet.use.cd4013'] },
  'cd4026-counter': { use: m['datasheet.use.cd4026'] },
  'cd4511-decoder': { use: m['datasheet.use.cd4511'] },
  'decoder-74hc4511': { use: m['datasheet.use.decoder74hc4511'] },
  'decoder-74hc138': { use: m['datasheet.use.decoder74hc138'] },
  'counter-74hc161': { use: m['datasheet.use.counter74hc161'] },
  'mux-74hc157': { use: m['datasheet.use.mux74hc157'] },
  'transceiver-74hc245': { use: m['datasheet.use.transceiver74hc245'] },
  'latch-74hc573': { use: m['datasheet.use.latch74hc573'] },
  'adder-74hc283': { use: m['datasheet.use.adder74hc283'] },
  'comparator-74hc85': { use: m['datasheet.use.comparator74hc85'] },
  'timer-icm7555': { use: m['datasheet.use.icm7555'] },
  'timer-tlc555': { use: m['datasheet.use.tlc555'] },
  'timer-lmc555': { use: m['datasheet.use.lmc555'] },
  'dual-timer-icm7556': { use: m['datasheet.use.icm7556'] },
  'nand3-gate-74hc10': { use: m['datasheet.use.nand3Gate74hc10'] },
  'and3-gate-74hc11': { use: m['datasheet.use.and3Gate74hc11'] },
  'nor3-gate-74hc27': { use: m['datasheet.use.nor3Gate74hc27'] },
  'nand4-gate-74hc20': { use: m['datasheet.use.nand4Gate74hc20'] },
  'and4-gate-74hc21': { use: m['datasheet.use.and4Gate74hc21'] },
  'nand4-gate-cd4012': { use: m['datasheet.use.cd4012'] },
  'and4-gate-cd4082': { use: m['datasheet.use.cd4082'] },
  'or4-gate-cd4072': { use: m['datasheet.use.cd4072'] },
  'nor4-gate-cd4002': { use: m['datasheet.use.cd4002'] },
  'hex-buffer-cd4050': { use: m['datasheet.use.cd4050'] },
  'hex-buffer-74hc4050': { use: m['datasheet.use.buffer74hc4050'] },
  'led-3mm': { use: m['datasheet.use.led3mm'] },
  'led-10mm': { use: m['datasheet.use.led10mm'] },
  'led-superbright': { use: m['datasheet.use.ledSuperbright'] },
  'infrared-led': { use: m['datasheet.use.infraredLed'] },
  'uv-led': { use: m['datasheet.use.uvLed'] },
  'bicolour-led': { use: m['datasheet.use.bicolourLed'] },
  'led-bar-graph': { use: m['datasheet.use.ledBarGraph'] },
  'seven-segment-green-cc': { use: m['datasheet.use.sevenSegmentGreenCc'] },
  'seven-segment-green-ca': { use: m['datasheet.use.sevenSegmentGreenCa'] },
  'tactile-button-12mm': { use: m['datasheet.use.tactileButton12mm'] },
  'arcade-button': { use: m['datasheet.use.arcadeButton'] },
  'latching-push-button': { use: m['datasheet.use.latchingPushButton'] },
  'rocker-switch': { use: m['datasheet.use.rockerSwitch'] },
  'mini-toggle-switch': { use: m['datasheet.use.miniToggleSwitch'] },
  'key-switch': { use: m['datasheet.use.keySwitch'] },
  'spdt-toggle-switch': { use: m['datasheet.use.spdtToggleSwitch'] },
  'mini-slide-switch': { use: m['datasheet.use.miniSlideSwitch'] },
  'roller-microswitch': { use: m['datasheet.use.rollerMicroswitch'] },
  'magnetic-door-switch': { use: m['datasheet.use.magneticDoorSwitch'] },
  'dip-switch-2': { use: m['datasheet.use.dipSwitch2'] },
  'dip-switch-8': { use: m['datasheet.use.dipSwitch8'] },
  'relay-3v': { use: m['datasheet.use.relay3v'] },
  'relay-24v': { use: m['datasheet.use.relay24v'] },
  'ldr-gl5516': { use: m['datasheet.use.ldrGl5516'] },
  'ldr-gl5539': { use: m['datasheet.use.ldrGl5539'] },
  'ntc-thermistor-100k': { use: m['datasheet.use.ntc100k'] },
  'ntc-thermistor-4k7': { use: m['datasheet.use.ntc4k7'] },
  'flex-sensor-short': { use: m['datasheet.use.flexSensorShort'] },
  'force-sensor-large': { use: m['datasheet.use.forceSensorLarge'] },
  'water-level-sensor': { use: m['datasheet.use.waterLevelSensor'] },
  'rain-sensor': { use: m['datasheet.use.rainSensor'] },
  'flame-sensor': { use: m['datasheet.use.flameSensor'] },
  'line-tracking-sensor': { use: m['datasheet.use.lineTrackingSensor'] },
  'mini-pir-sensor': { use: m['datasheet.use.miniPirSensor'] },
  'big-sound-sensor': { use: m['datasheet.use.bigSoundSensor'] },
  'knock-sensor': { use: m['datasheet.use.knockSensor'] },
  'mpu6050-module': { use: m['datasheet.use.mpu6050Module'] },
  'adxl345-module': { use: m['datasheet.use.adxl345Module'] },
  'compass-module': { use: m['datasheet.use.compassModule'] },
  'vl53l0x-module': { use: m['datasheet.use.vl53l0xModule'] },
  gp2y0a21: { use: m['datasheet.use.gp2y0a21'] },
  rcwl0516: { use: m['datasheet.use.rcwl0516'] },
  sw420: { use: m['datasheet.use.sw420'] },
  'dark-sensor-module': { use: m['datasheet.use.darkSensorModule'] },
  'heat-switch-module': { use: m['datasheet.use.heatSwitchModule'] },
  'water-sensor-module': { use: m['datasheet.use.waterSensorModule'] },
  'gas-sensor': { use: m['datasheet.use.gasSensor'] },
  'reed-module': { use: m['datasheet.use.reedModule'] },
  'touch-sensor-module': { use: m['datasheet.use.touchSensorModule'] },
  'gear-motor': { use: m['datasheet.use.gearMotor'] },
  'mini-fan': { use: m['datasheet.use.miniFan'] },
  'water-pump': { use: m['datasheet.use.waterPump'] },
  'vibration-motor-cylinder': { use: m['datasheet.use.vibrationMotorCylinder'] },
  'servo-mg996r': { use: m['datasheet.use.servoMg996r'] },
  'micro-servo-mg90s': { use: m['datasheet.use.microServoMg90s'] },
  'solenoid-5v': { use: m['datasheet.use.solenoid5v'] },
  'solenoid-12v': { use: m['datasheet.use.solenoid12v'] },
  'active-buzzer-12v': { use: m['datasheet.use.activeBuzzer12v'] },
  'active-buzzer-3v': { use: m['datasheet.use.activeBuzzer3v'] },
  'magnetic-buzzer': { use: m['datasheet.use.magneticBuzzer'] },
  'mini-piezo-buzzer': { use: m['datasheet.use.miniPiezoBuzzer'] },
  'speaker-4ohm': { use: m['datasheet.use.speaker4ohm'] },
  'speaker-16ohm': { use: m['datasheet.use.speaker16ohm'] },
  'mini-speaker': { use: m['datasheet.use.miniSpeaker'] },
  'piezo-tweeter': { use: m['datasheet.use.piezoTweeter'] },
  'large-piezo-disc': { use: m['datasheet.use.largePiezoDisc'] },
  headphones: { use: m['datasheet.use.headphones'] },
  'christmas-music-module': { use: m['datasheet.use.christmasMusicModule'] },
  'clock-chime-module': { use: m['datasheet.use.clockChimeModule'] },
  'kick-drum-pad': { use: m['datasheet.use.kickDrumPad'] },
  'laser-sound-module': { use: m['datasheet.use.laserSoundModule'] },
  'melody-ic-ode': { use: m['datasheet.use.melodyIcOde'] },
  'robot-chassis': { use: m['datasheet.use.robotChassis'] },
  // Household wiring (#192–#198, #202).
  'mains-supply': { use: m['datasheet.use.mainsSupply'] },
  'lamp-holder': { use: m['datasheet.use.lampHolder'] },
  'one-way-switch': { use: m['datasheet.use.oneWaySwitch'] },
  'two-way-switch': { use: m['datasheet.use.twoWaySwitch'] },
  'intermediate-switch': { use: m['datasheet.use.intermediateSwitch'] },
  'timer-switch': { use: m['datasheet.use.timerSwitch'] },
  'pir-switch': { use: m['datasheet.use.pirSwitch'] },
  dimmer: { use: m['datasheet.use.dimmer'] },
  socket: { use: m['datasheet.use.socket'] },
  plug: { use: m['datasheet.use.plug'] },
  appliance: { use: m['datasheet.use.appliance'] },
  'extension-lead': { use: m['datasheet.use.extensionLead'] },
  mcb: { use: m['datasheet.use.mcb'] },
  rcd: { use: m['datasheet.use.rcd'] },
  'consumer-unit': { use: m['datasheet.use.consumerUnit'] },
  transformer: { use: m['datasheet.use.transformer'] },
  electromagnet: { use: m['datasheet.use.electromagnet'] },
  'fan-motor': { use: m['datasheet.use.fanMotor'] },
  'float-switch': { use: m['datasheet.use.floatSwitch'] },
  'electricity-meter': { use: m['datasheet.use.electricityMeter'] },
  // Heat, solar and backup power (#200, #201).
  generator: { use: m['datasheet.use.generator'] },
  'solar-panel': { use: m['datasheet.use.solarPanel'] },
  inverter: { use: m['datasheet.use.inverter'] },
  'battery-backup': { use: m['datasheet.use.batteryBackup'] },
  'heating-element': { use: m['datasheet.use.heatingElement'] },
  thermostat: { use: m['datasheet.use.thermostat'] },
  'time-switch': { use: m['datasheet.use.timeSwitch'] },
  'changeover-switch': { use: m['datasheet.use.changeoverSwitch'] },
  'ir-phototransistor': { use: m['datasheet.use.irPhototransistor'] },
  tcrt5000: { use: m['datasheet.use.tcrt5000'] },
  'line-sensor-array': { use: m['datasheet.use.lineSensorArray'] },
  'veml6070-uv-sensor': { use: m['datasheet.use.veml6070'] },
  // #277 data converters and memory chips.
  mcp3008: { use: m['datasheet.use.mcp3008'] },
  adc0804: { use: m['datasheet.use.adc0804'] },
  dac0808: { use: m['datasheet.use.dac0808'] },
  mcp4131: { use: m['datasheet.use.mcp4131'] },
  'sram-23lc1024': { use: m['datasheet.use.sram23lc1024'] },
  // #287 audio modules
  isd1820: { use: m['datasheet.use.isd1820'] },
  max98357: { use: m['datasheet.use.max98357'] },
  vs1053: { use: m['datasheet.use.vs1053'] },
  // Input parts (#242).
  'keypad-4x4': { use: m['datasheet.use.keypad4x4'] },
  'keypad-3x4': { use: m['datasheet.use.keypad3x4'] },
  'keypad-1x4': { use: m['datasheet.use.keypad1x4'] },
  'rotary-encoder': { use: m['datasheet.use.rotaryEncoder'] },
  'joystick-module': { use: m['datasheet.use.joystickModule'] },
  'nav-switch': { use: m['datasheet.use.navSwitch'] },
  'touch-keypad-mpr121': { use: m['datasheet.use.touchKeypad'] },
  'ad-keypad': { use: m['datasheet.use.adKeypad'] },
  // Time, location and ID (#241).
  'ds1307-rtc': { use: m['datasheet.use.ds1307Rtc'] },
  'ds3231-rtc': { use: m['datasheet.use.ds3231Rtc'] },
  'gps-neo6m': { use: m['datasheet.use.gpsNeo6m'] },
  'rfid-rc522': { use: m['datasheet.use.rfidRc522'] },
  // #285
  'ask433-transmitter': { use: m['datasheet.use.ask433Transmitter'] },
  'ask433-receiver': { use: m['datasheet.use.ask433Receiver'] },
  'hc06-bluetooth': { use: m['datasheet.use.hc06Bluetooth'] },
  'hm10-ble': { use: m['datasheet.use.hm10Ble'] },
  'lora-module': { use: m['datasheet.use.loraModule'] },
  // Light parts and power modules (#273, #244).
  'bpw34-photodiode': { use: m['datasheet.use.bpw34'] },
  'laser-diode': { use: m['datasheet.use.laserDiode'] },
  'ky008-laser-module': { use: m['datasheet.use.ky008'] },
  'laser-receiver-module': { use: m['datasheet.use.laserReceiver'] },
  'bb910-varactor': { use: m['datasheet.use.bb910'] },
  'ne2-neon-lamp': { use: m['datasheet.use.ne2'] },
  'grain-of-wheat-bulb': { use: m['datasheet.use.grainOfWheat'] },
  'flashing-led': { use: m['datasheet.use.flashingLed'] },
  'star-power-led': { use: m['datasheet.use.starPowerLed'] },
  'slotted-optical-switch': { use: m['datasheet.use.slottedSwitch'] },
  'relay-module-4ch': { use: m['datasheet.use.relayModule4'] },
  'solid-state-relay': { use: m['datasheet.use.solidStateRelay'] },
  'irf520-module': { use: m['datasheet.use.irf520Module'] },
  'electromagnet-module': { use: m['datasheet.use.electromagnetModule'] },
  // More passives and Microcontroller chips (#274, #269).
  'quartz-crystal': { use: m['datasheet.use.quartzCrystal'] },
  'watch-crystal': { use: m['datasheet.use.watchCrystal'] },
  'ceramic-resonator': { use: m['datasheet.use.ceramicResonator'] },
  'crystal-oscillator': { use: m['datasheet.use.crystalOscillator'] },
  varistor: { use: m['datasheet.use.varistor'] },
  'gas-discharge-tube': { use: m['datasheet.use.gasDischargeTube'] },
  'inrush-ntc': { use: m['datasheet.use.inrushNtc'] },
  'sip-resistor-array': { use: m['datasheet.use.sipResistorArray'] },
  'dip-resistor-network': { use: m['datasheet.use.dipResistorNetwork'] },
  'trimmer-capacitor': { use: m['datasheet.use.trimmerCapacitor'] },
  'tuning-capacitor': { use: m['datasheet.use.tuningCapacitor'] },
  'common-mode-choke': { use: m['datasheet.use.commonModeChoke'] },
  'centre-tap-transformer': { use: m['datasheet.use.centreTapTransformer'] },
  'audio-output-transformer': { use: m['datasheet.use.audioTransformer'] },
  'reed-relay': { use: m['datasheet.use.reedRelay'] },
  'atmega328p-chip': { use: m['datasheet.use.atmega328pChip'] },
  'attiny85-chip': { use: m['datasheet.use.attiny85Chip'] },
  // FETs and thyristors (#271, #272).
  '2n7000-mosfet': { use: m['datasheet.use.mosfet2n7000'] },
  'bs170-mosfet': { use: m['datasheet.use.bs170'] },
  'irlz44n-mosfet': { use: m['datasheet.use.irlz44n'] },
  'irf540n-mosfet': { use: m['datasheet.use.irf540n'] },
  'irf9540-mosfet': { use: m['datasheet.use.irf9540'] },
  'ao3400-breakout': { use: m['datasheet.use.ao3400'] },
  'j201-jfet': { use: m['datasheet.use.j201'] },
  '2n5457-jfet': { use: m['datasheet.use.jfet2n5457'] },
  'c106-scr': { use: m['datasheet.use.c106'] },
  'bt136-triac': { use: m['datasheet.use.bt136'] },
  'db3-diac': { use: m['datasheet.use.db3'] },
  'moc3021-opto-triac': { use: m['datasheet.use.moc3021'] },
  '2n2646-ujt': { use: m['datasheet.use.ujt2n2646'] },
  // Switch parts (#289) and household fittings (#291).
  'rotary-selector-switch': { use: m['datasheet.use.rotarySelectorSwitch'] },
  'bcd-thumbwheel': { use: m['datasheet.use.bcdThumbwheel'] },
  'pressure-mat': { use: m['datasheet.use.pressureMat'] },
  'emergency-stop': { use: m['datasheet.use.emergencyStop'] },
  footswitch: { use: m['datasheet.use.footswitch'] },
  'smoke-alarm': { use: m['datasheet.use.smokeAlarm'] },
  'fused-spur': { use: m['datasheet.use.fusedSpur'] },
  'usb-wall-socket': { use: m['datasheet.use.usbWallSocket'] },
  'ceiling-rose': { use: m['datasheet.use.ceilingRose'] },
  contactor: { use: m['datasheet.use.contactor'] },
  'immersion-heater': { use: m['datasheet.use.immersionHeater'] },
  'shaver-socket': { use: m['datasheet.use.shaverSocket'] },
  // Analogue and power chips (#276) and power modules (#246).
  'regulator-lm317': { use: m['datasheet.use.regulatorLm317'] },
  'regulator-lm337': { use: m['datasheet.use.regulatorLm337'] },
  'regulator-7905': { use: m['datasheet.use.regulator7905'] },
  'regulator-7912': { use: m['datasheet.use.regulator7912'] },
  'regulator-mcp1700': { use: m['datasheet.use.regulatorMcp1700'] },
  'tl431-reference': { use: m['datasheet.use.tl431Reference'] },
  'icl7660-inverter': { use: m['datasheet.use.icl7660Inverter'] },
  'tp4056-module': { use: m['datasheet.use.tp4056Module'] },
  'mt3608-module': { use: m['datasheet.use.mt3608Module'] },
  'lm2596-module': { use: m['datasheet.use.lm2596Module'] },
  'mb102-module': { use: m['datasheet.use.mb102Module'] },
  'pam8403-module': { use: m['datasheet.use.pam8403Module'] },
  'tda2030-amplifier': { use: m['datasheet.use.tda2030Amplifier'] },
  'lm3914-driver': { use: m['datasheet.use.lm3914Driver'] },
  'ne567-decoder': { use: m['datasheet.use.ne567Decoder'] },
  'cd4046-pll': { use: m['datasheet.use.cd4046Pll'] },
  'xr2206-generator': { use: m['datasheet.use.xr2206Generator'] },
  // Connectors (#290).
  'screw-terminal-2': { use: m['datasheet.use.screwTerminal2'] },
  'screw-terminal-3': { use: m['datasheet.use.screwTerminal3'] },
  'dc-barrel-jack': { use: m['datasheet.use.dcBarrelJack'] },
  'usb-c-breakout': { use: m['datasheet.use.usbCBreakout'] },
  'battery-snap-9v': { use: m['datasheet.use.batterySnap9v'] },
  'dip-ic-socket': { use: m['datasheet.use.dipIcSocket'] },
  'crocodile-clip-leads': { use: m['datasheet.use.crocodileClipLeads'] },
  'jst-xh-leads': { use: m['datasheet.use.jstXhLeads'] },
  'banana-sockets': { use: m['datasheet.use.bananaSockets'] },
};

/**
 * A board's facts for its datasheet and the board comparison (#164, #181),
 * all derived from its profile (ADR-0027), never written twice.
 */
export interface BoardFacts {
  readonly kind: BoardProfile['kind'];
  readonly chip: string;
  readonly clockMHz: number;
  readonly logicVoltage: number;
  readonly flashKB: number;
  readonly ramKB: number;
  readonly digitalPins: number;
  readonly analogPins: number;
  readonly pwmPins: number;
  readonly adcBits: number;
  readonly uarts: number;
  readonly i2c: boolean;
  /** Each hardware SPI port's Pins by name, e.g. `SCK D13, MOSI D11, MISO D12, CS D10` (#221). */
  readonly spi: readonly string[];
  readonly wifi: boolean;
  readonly bluetooth: boolean;
  readonly languages: BoardProfile['languages'];
  /** Names of 5 V-tolerant Pins on a 3.3 V board. */
  readonly fiveVoltTolerant: readonly string[];
}

export function boardFacts(definition: ComponentDefinition): BoardFacts | null {
  const board = definition.board;
  if (!board) return null;
  const onHeader = board.io.filter((io) => !io.pin.startsWith('#'));
  const nameOf = (id: string) => definition.pins.find((p) => p.id === id)?.name ?? id;
  return {
    kind: board.kind,
    chip: board.chip,
    clockMHz: board.clockMHz,
    logicVoltage: board.logicVoltage,
    flashKB: board.flashKB,
    ramKB: board.ramKB,
    digitalPins: onHeader.length,
    analogPins: onHeader.filter((io) => io.adc !== undefined).length,
    pwmPins: onHeader.filter((io) => io.pwm).length,
    adcBits: board.adcBits,
    uarts: board.uarts.length,
    i2c: board.i2c !== undefined,
    spi: (board.spi ?? []).map(
      (p) =>
        `${p.port}: SCK ${nameOf(p.sck)}, MOSI ${nameOf(p.mosi)}, MISO ${nameOf(p.miso)}, CS ${nameOf(p.cs)}`,
    ),
    wifi: board.wifi,
    bluetooth: board.bluetooth,
    languages: board.languages,
    fiveVoltTolerant:
      board.logicVoltage < 5
        ? onHeader.filter((io) => io.fiveVoltTolerant).map((io) => nameOf(io.pin))
        : [],
  };
}

/** One Board feature of a Robot chassis on its datasheet: its name and its terminals' names. */
export interface RobotFeatureFacts {
  readonly id: string;
  readonly nameKey: string;
  /** Each terminal's short name and translation key. */
  readonly pins: readonly { readonly name: string; readonly nameKey: string }[];
}

/** A Robot chassis' facts for its datasheet (#206), from its definition (ADR-0027). */
export interface RobotFacts {
  readonly features: readonly RobotFeatureFacts[];
  /** Wheel diameter and track (mm), and the gear ratio. */
  readonly diameter: number;
  readonly track: number;
  readonly ratio: number;
}

export function robotFacts(definition: ComponentDefinition): RobotFacts | null {
  if (!definition.robot) return null;
  const pin = (id: string) => definition.pins.find((p) => p.id === id);
  return {
    features: definition.robot.features.map((f) => ({
      id: f.id,
      nameKey: f.nameKey,
      pins: f.pins.flatMap((id) => {
        const p = pin(id);
        return p ? [{ name: p.name, nameKey: p.nameKey }] : [];
      }),
    })),
    diameter: 2 * ROBOT_CHASSIS.wheelRadius,
    track: ROBOT_CHASSIS.trackWidth,
    ratio: ROBOT_CHASSIS.gearRatio,
  };
}

/**
 * Which terminals a wall switch joins in each position (#193), worked out
 * from its switch primitives so the datasheet can't drift from the model.
 * Empty for anything without an on/off Stimulus driving its contacts.
 */
export function switchPositions(
  definition: ComponentDefinition,
): { readonly on: boolean; readonly pairs: readonly (readonly [string, string])[] }[] {
  const contacts = definition.electrical.filter(
    (p): p is Extract<typeof p, { kind: 'switch' }> => p.kind === 'switch' && p.stimulus === 'on',
  );
  if (contacts.length === 0 || definition.stimuli?.on?.type !== 'boolean') return [];
  return [false, true].map((on) => ({
    on,
    pairs: contacts
      .filter((c) => on !== (c.invert === true))
      .map((c) => [c.terminals[0], c.terminals[1]] as const),
  }));
}

/** True for the mains parts, whose datasheet carries the safety note (#192). */
export const needsMainsSafetyNote = (definition: ComponentDefinition): boolean =>
  definition.group === 'household';

/** #284: True for the nixie tube and its 170 V supply, whose datasheet carries the high-voltage note. */
export const needsHighVoltageSafetyNote = (definition: ComponentDefinition): boolean =>
  HIGH_VOLTAGE_PARTS.has(definition.id);

export function datasheetFor(definitionId: string): DatasheetEntry | undefined {
  return DATASHEETS[definitionId];
}

export const GROUP_NAMES: Readonly<Record<DrawerGroup, () => string>> = {
  power: m['drawer.group.power'],
  passives: m['drawer.group.passives'],
  semiconductors: m['drawer.group.semiconductors'],
  ics: m['drawer.group.ics'],
  logic: m['drawer.group.logic'],
  indicators: m['drawer.group.indicators'],
  switches: m['drawer.group.switches'],
  sensors: m['drawer.group.sensors'],
  actuators: m['drawer.group.actuators'],
  audio: m['drawer.group.audio'],
  microcontrollers: m['drawer.group.microcontrollers'],
  connectors: m['drawer.group.connectors'],
  household: m['drawer.group.household'],
};

/** The drawer's group order, used to order the index and sort the table's Group column. */
export const GROUP_ORDER: readonly DrawerGroup[] = [
  'power',
  'passives',
  'semiconductors',
  'ics',
  'logic',
  'indicators',
  'switches',
  'sensors',
  'actuators',
  'audio',
  'microcontrollers',
  'connectors',
  'household',
];

export type RatingId =
  'maxCurrent' | 'continuousCurrent' | 'maxVoltage' | 'maxReverseVoltage' | 'maxPower';

export const RATING_UNITS: Readonly<Record<RatingId, string>> = {
  maxCurrent: 'A',
  continuousCurrent: 'A',
  maxVoltage: 'V',
  maxReverseVoltage: 'V',
  maxPower: 'W',
};

const RATING_IDS = Object.keys(RATING_UNITS) as RatingId[];

export interface RatingValue {
  readonly id: RatingId;
  readonly value: number;
  readonly unit: string;
  /** True when the rating depends on a Setting, so this is the value at the default Settings. */
  readonly atDefault: boolean;
}

/** A definition's ratings as numbers, at its default Settings. */
export function ratingValues(definition: ComponentDefinition): RatingValue[] {
  const ratings: Ratings = definition.ratings ?? {};
  const settings = withDefaults(definition);
  return RATING_IDS.flatMap((id) => {
    const param: Param | undefined = ratings[id];
    if (param === undefined) return [];
    return [
      {
        id,
        value: evaluateParam(param, definition, settings),
        unit: RATING_UNITS[id],
        atDefault: typeof param !== 'number',
      },
    ];
  });
}

/** The key specs the compare table shows and sorts by. Null when not rated. */
export interface KeySpecs {
  readonly pins: number;
  readonly maxCurrent: number | null;
  readonly maxVoltage: number | null;
  readonly maxPower: number | null;
}

export function keySpecs(definition: ComponentDefinition): KeySpecs {
  const values = ratingValues(definition);
  const value = (id: RatingId) => values.find((r) => r.id === id)?.value ?? null;
  return {
    pins: definition.pins.length,
    maxCurrent: value('maxCurrent'),
    // A reverse-voltage rating is the only voltage limit some Components have (diodes, bridges).
    maxVoltage: value('maxVoltage') ?? value('maxReverseVoltage'),
    maxPower: value('maxPower'),
  };
}

/** Lessons whose Circuit uses the Component, in Lesson order. */
export function lessonsFor(
  definitionId: string,
  lessons: readonly IndexEntry[],
): readonly IndexEntry[] {
  return lessons.filter((lesson) => lesson.components?.includes(definitionId));
}

export type SortColumn = 'name' | 'group' | 'pins' | 'maxCurrent' | 'maxVoltage' | 'maxPower';
export type SortDirection = 'ascending' | 'descending';

export interface CompareRow {
  readonly id: string;
  readonly name: string;
  readonly group: DrawerGroup;
  readonly specs: KeySpecs;
}

/** Rows whose name contains the query (case- and accent-insensitive). */
export function filterRows(rows: readonly CompareRow[], query: string): CompareRow[] {
  const fold = (s: string) =>
    s
      .normalize('NFD')
      .replace(/\p{Diacritic}/gu, '')
      .toLocaleLowerCase();
  const q = fold(query.trim());
  return q === '' ? [...rows] : rows.filter((row) => fold(row.name).includes(q));
}

/** Sorts rows by a column; unrated values always go last, ties by name. */
export function sortRows(
  rows: readonly CompareRow[],
  column: SortColumn,
  direction: SortDirection,
): CompareRow[] {
  const sign = direction === 'ascending' ? 1 : -1;
  const byName = (a: CompareRow, b: CompareRow) => a.name.localeCompare(b.name);
  return [...rows].sort((a, b) => {
    if (column === 'name') return sign * byName(a, b);
    if (column === 'group') {
      const d = GROUP_ORDER.indexOf(a.group) - GROUP_ORDER.indexOf(b.group);
      return d !== 0 ? sign * d : byName(a, b);
    }
    const x = a.specs[column];
    const y = b.specs[column];
    if (x === null && y === null) return byName(a, b);
    if (x === null) return 1;
    if (y === null) return -1;
    return x !== y ? sign * (x - y) : byName(a, b);
  });
}
