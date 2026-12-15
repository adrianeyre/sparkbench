import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
  clickHole,
  expectNoSeriousAxeViolations,
  holeAt,
  SOFTWARE_WEBGPU,
  softwareWebGPU,
  topView,
  waitForBench,
} from './helpers';

const drawer = (page: Page) => page.getByTestId('parts-drawer');
/** Built-in Components in the drawer. */
const PARTS = 644;

/**
 * Drawing every part's thumbnail: a few seconds on a GPU, a couple of minutes on CI's
 * software renderer.
 */
const THUMBNAILS_TIMEOUT = 180_000;

test.describe('parts drawer (#24)', () => {
  test('lists every Component under thirteen groups', async ({ page }) => {
    await page.goto('/');
    const groups = drawer(page).locator('section.group');
    await expect(groups.locator('h3')).toHaveText([
      'Power',
      'Passives',
      'Semiconductors',
      'ICs',
      'Logic and timers',
      'Indicators',
      'Switches',
      'Sensors',
      'Actuators',
      'Sound & music',
      'Microcontrollers',
      'Connectors',
      'Household wiring',
    ]);
    const names = (i: number) => groups.nth(i).locator('button.part .name');
    await expect(names(0)).toHaveText([
      'Battery',
      'DC supply',
      'Ground',
      'Function generator',
      'AA battery',
      'Battery pack (4 × AA)',
      'Coin cell (CR2032)',
      'LiPo battery',
      'USB power (5 V)',
      '5 V regulator (7805)',
      '9 V regulator (7809)',
      '3.3 V regulator',
      'AAA battery',
      'C cell battery',
      'D cell battery',
      'Rechargeable NiMH cell',
      '2 × AA battery holder',
      '3 × AA battery holder',
      '8 × AA battery holder',
      '18650 lithium cell',
      '12 V lead-acid battery',
      'Button cell (LR44)',
      'LiPo battery (2S)',
      '6 V wall adapter',
      '9 V wall adapter',
      '12 V wall adapter',
      '6 V regulator (7806)',
      '8 V regulator (7808)',
      '12 V regulator (7812)',
      '15 V regulator (7815)',
      'Small 5 V regulator (78L05)',
      '3.3 V regulator (AMS1117)',
      'Low-dropout 5 V regulator (LM2940)',
      'Small 3.3 V regulator (LP2950)',
      'Nixie high-voltage supply (170 V)',
      'Adjustable regulator (LM317)',
      'Negative adjustable regulator (LM337)',
      '−5 V regulator (7905)',
      '−12 V regulator (7912)',
      'Low-dropout regulator (MCP1700)',
      'Adjustable shunt reference (TL431)',
      'Voltage inverter (ICL7660)',
      'Li-ion charger module (TP4056)',
      'Boost converter module (MT3608)',
      'Buck converter module (LM2596)',
      'Breadboard power module (MB102)',
    ]);
    await expect(names(1)).toHaveText([
      'Resistor',
      'Capacitor',
      'Potentiometer',
      'Ceramic capacitor',
      'Tantalum capacitor',
      'Supercapacitor',
      'Inductor',
      'Fuse',
      'Trimmer potentiometer',
      'Slide potentiometer',
      'Electrolytic capacitor (63 V)',
      'Electrolytic capacitor (6.3 V)',
      'Low-ESR capacitor',
      'Bipolar electrolytic capacitor',
      'Polyester film capacitor',
      'Polypropylene capacitor',
      'Silver mica capacitor',
      'Multilayer ceramic capacitor',
      'X2 safety capacitor',
      'Power inductor',
      'Toroidal inductor',
      'Axial inductor',
      'Ferrite bead',
      'Precision resistor (1%)',
      'Power resistor (5 W)',
      'Wirewound resistor (10 W)',
      'Current sense resistor',
      'Zero-ohm link',
      'Panel potentiometer',
      'Multi-turn trimmer',
      'Thumbwheel potentiometer',
      'Resettable fuse (polyfuse)',
      'Blade fuse',
      'Quartz crystal (HC-49)',
      'Watch crystal (32.768 kHz)',
      'Ceramic resonator (3-pin)',
      'Crystal oscillator module',
      'Varistor (MOV)',
      'Gas discharge tube (GDT)',
      'Inrush current limiter (NTC)',
      'Resistor array (SIP-9, bussed)',
      'Resistor network (DIP-16, isolated)',
      'Trimmer capacitor',
      'Air-spaced tuning capacitor',
      'Common-mode choke',
      'Centre-tapped transformer',
    ]);
    await expect(names(2)).toHaveText([
      'Diode',
      'Zener diode',
      'Bridge rectifier',
      'NPN transistor',
      'PNP transistor',
      'Schottky diode (1N5819)',
      'Germanium diode (1N34A)',
      'Rectifier diode (1N5408)',
      'NPN transistor (BC547)',
      'PNP transistor (BC557)',
      'NPN transistor (2N2222)',
      'Power transistor (BD139)',
      'Darlington transistor (TIP120)',
      'Darlington transistor (TIP125)',
      'Rectifier diode (1N4004)',
      'Rectifier diode (1N4007)',
      'Signal diode (1N914)',
      'Schottky diode (1N5822)',
      'Small Schottky diode (BAT85)',
      'Fast recovery diode (UF4007)',
      'Zener diode (3.3 V)',
      'Zener diode (4.7 V)',
      'Zener diode (5.1 V)',
      'Zener diode (6.2 V)',
      'Zener diode (9.1 V)',
      'Zener diode (12 V)',
      'TVS diode (15 V)',
      'Bridge rectifier (4 A)',
      'NPN transistor (BC337)',
      'NPN transistor (BC548)',
      'Low-noise NPN transistor (BC549)',
      'Low-noise NPN transistor (BC550)',
      'NPN transistor (2N4401)',
      'NPN transistor (S8050)',
      'High-voltage NPN transistor (2N5551)',
      'High-voltage NPN transistor (MPSA42)',
      'PNP transistor (BC327)',
      'PNP transistor (BC558)',
      'PNP transistor (2N4403)',
      'PNP transistor (S8550)',
      'High-voltage PNP transistor (2N5401)',
      'PNP transistor (2N2907)',
      'Power transistor (TIP31C)',
      'Power transistor (TIP32C)',
      'Power transistor (TIP41C)',
      'Power transistor (TIP42C)',
      'Medium-power transistor (BD140)',
      'Power transistor (MJE3055)',
      'Darlington transistor (TIP122)',
      'Darlington transistor (TIP127)',
      'Small Darlington transistor (MPSA13)',
      'Varactor diode (BB910)',
      'N-channel MOSFET (2N7000)',
      'N-channel MOSFET (BS170)',
      'Logic-level MOSFET (IRLZ44N)',
      'Power MOSFET (IRF540N)',
      'P-channel MOSFET (IRF9540)',
      'MOSFET breakout (AO3400)',
      'N-channel JFET (J201)',
      'N-channel JFET (2N5457)',
      'SCR thyristor (C106)',
      'TRIAC (BT136)',
      'DIAC (DB3)',
      'Unijunction transistor (2N2646)',
    ]);
    await expect(names(3)).toHaveText([
      'Op-amp',
      'Comparator',
      'Motor driver (L293D)',
      'Dual op-amp (LM358)',
      'Quad op-amp (LM324)',
      'Quad comparator (LM339)',
      'Darlington array (ULN2003)',
      'Optocoupler (PC817)',
      'JFET op-amp (TL071)',
      'Precision op-amp (OP07)',
      'CMOS-input op-amp (CA3140)',
      'Dual JFET op-amp (TL072)',
      'Dual audio op-amp (NE5532)',
      'Dual 3 V op-amp (MCP6002)',
      'Dual op-amp (LM2904)',
      'Quad JFET op-amp (TL074)',
      'Dual comparator (LM2903)',
      'Quad comparator (LM2901)',
      'Motor driver (SN754410)',
      'Darlington array (ULN2803)',
      'Optocoupler (TLP521)',
      'Optocoupler (LTV817)',
      'Optocoupler (4N25)',
      'Optocoupler (4N35)',
      'Analog multiplexer, 8-channel (CD4051)',
      'Analog multiplexer, 16-channel (74HC4067)',
      'PCF8574 I/O expander',
      'MCP23017 16-bit I/O expander',
      'ADS1115 16-bit ADC',
      'MCP4725 12-bit DAC',
      '24LC256 EEPROM',
      'nRF24L01 radio',
      'HC-05 Bluetooth module',
      'MCP3008 8-channel ADC',
      'ADC0804 8-bit ADC',
      'DAC0808 8-bit DAC',
      'MCP4131 digital potentiometer',
      '23LC1024 SPI SRAM',
      'Opto-TRIAC (MOC3021)',
      'Bar graph driver (LM3914)',
      'Tone decoder (NE567)',
      'Phase-locked loop (CD4046)',
      'Function generator chip (XR2206)',
      'RS-232 level shifter (MAX232)',
    ]);
    await expect(names(4)).toHaveText([
      'AND gate (74HC08)',
      'OR gate (74HC32)',
      'NOT gate (74HC04)',
      'NAND gate (74HC00)',
      'NOR gate (74HC02)',
      'XOR gate (74HC86)',
      'D flip-flop (74HC74)',
      'JK flip-flop (74HC112)',
      'Binary counter (74HC393)',
      '555 timer',
      'Dual timer (556)',
      'Schmitt NOT gate (74HC14)',
      'CMOS NAND gate (CD4011)',
      'CMOS NOR gate (CD4001)',
      'CMOS AND gate (CD4081)',
      'CMOS OR gate (CD4071)',
      'CMOS XOR gate (CD4070)',
      'CMOS NOT gate (CD4069)',
      'AND gate (74HCT08)',
      'AND gate (74LS08)',
      'OR gate (74HCT32)',
      'OR gate (74LS32)',
      'NAND gate (74HCT00)',
      'NAND gate (74LS00)',
      'Schmitt NAND gate (74HC132)',
      'XOR gate (74HCT86)',
      'NOR gate (74HCT02)',
      'NOT gate (74HCT04)',
      'NOT gate (74LS04)',
      'Schmitt inverter (74HCT14)',
      'Schmitt inverter (74LS14)',
      'CMOS Schmitt inverter (CD40106)',
      'CMOS Schmitt NAND gate (CD4093)',
      'D flip-flop (74HCT74)',
      'D flip-flop (74LS74)',
      'JK flip-flop (74HCT112)',
      'JK flip-flop (74LS112)',
      'Binary counter (74HCT393)',
      'Binary counter (74LS393)',
      'CMOS 555 timer (ICM7555)',
      'CMOS 555 timer (TLC555)',
      'CMOS 555 timer (LMC555)',
      'Dual CMOS timer (ICM7556)',
      '3-input NAND gate (74HC10)',
      '3-input AND gate (74HC11)',
      '3-input NOR gate (74HC27)',
      '4-input NAND gate (74HC20)',
      '4-input AND gate (74HC21)',
      'CMOS 4-input NAND gate (CD4012)',
      'CMOS 4-input AND gate (CD4082)',
      'CMOS 4-input OR gate (CD4072)',
      'CMOS 4-input NOR gate (CD4002)',
      'CMOS hex buffer (CD4050)',
      'Hex buffer (74HC4050)',
      'Shift register, out (74HC595)',
      'Shift register, in (74HC165)',
      'Shift register latch (74HC595)',
      'Decade counter (CD4017)',
      'Counter with oscillator (CD4060)',
      '12-stage counter (CD4040)',
      'Dual D flip-flop (CD4013)',
      'Counter with 7-segment outputs (CD4026)',
      'BCD to 7-segment decoder (CD4511)',
      'BCD to 7-segment decoder (74HC4511)',
      '3-to-8 decoder (74HC138)',
      '4-bit counter (74HC161)',
      'Quad 2-to-1 multiplexer (74HC157)',
      'Octal bus transceiver (74HC245)',
      'Octal latch (74HC573)',
      '4-bit adder (74HC283)',
      '4-bit comparator (74HC85)',
    ]);
    await expect(names(5)).toHaveText([
      'LED',
      '7-segment display (common cathode)',
      '7-segment display (common anode)',
      'RGB LED (common cathode)',
      'RGB LED (common anode)',
      'OLED screen (128×64)',
      'LCD 1602 (16×2, parallel)',
      'LCD 1602 with I2C backpack',
      'LCD 2004 (20×4) with I2C backpack',
      'OLED screen (128×32)',
      'OLED screen 1.3" (SH1106)',
      'OLED screen (SPI, 7-pin)',
      'Nokia 5110-style screen (84×48)',
      'Colour TFT screen 1.8" (128×160)',
      'Colour touchscreen 2.4" (240×320)',
      'E-paper screen 2.9" (296×128)',
      'LED matrix 8×8 (MAX7219)',
      '4-digit display with colon (TM1637)',
      '14-segment display, 4 characters (HT16K33)',
      'RGB LED ring (12 LEDs)',
      'RGB LED ring (16 LEDs)',
      'RGB LED strip',
      'RGB LED matrix 8×8',
      'LED (3 mm)',
      'LED (10 mm)',
      'Superbright LED',
      'Infrared LED',
      'Ultraviolet LED',
      'Bicolour LED',
      'LED bar graph',
      'Green 7-segment display (common cathode)',
      'Green 7-segment display (common anode)',
      '4-digit 7-segment display (common cathode)',
      '4-digit 7-segment display (common anode)',
      '16-segment display',
      'Nixie tube (IN-14 style)',
      'VFD tube (IV-6 style)',
      'Colour TFT screen 1.3" (240×240, ST7789)',
      'Round colour TFT 1.28" (GC9A01)',
      'Graphic LCD 128×64 (ST7920)',
      'APA102 LED strip (SPI)',
      'Panel voltmeter (moving coil)',
      'Panel ammeter (moving coil)',
      'Digital panel voltmeter/ammeter',
      'Laser diode (650 nm, 5 mW)',
      'Neon lamp (NE-2)',
      'Grain-of-wheat bulb (12 V)',
      'Flashing LED',
      'Power LED on a star (1 W / 3 W)',
      'Laser module (KY-008)',
    ]);
    await expect(names(6)).toHaveText([
      'Toggle switch',
      'Push button',
      'Relay',
      'Slide switch',
      'DIP switch (4-way)',
      'Tilt switch',
      'Microswitch',
      'Relay (12 V coil)',
      'Tactile button (12 mm)',
      'Arcade button',
      'Latching push button',
      'Rocker switch',
      'Mini toggle switch',
      'Key switch',
      'Changeover toggle switch',
      'Mini slide switch',
      'Roller microswitch',
      'DIP switch (2-way)',
      'DIP switch (8-way)',
      'Relay (3 V coil)',
      'Relay (24 V coil)',
      'IR remote',
      '4×4 membrane keypad',
      '3×4 membrane keypad',
      '1×4 membrane keypad',
      'Rotary encoder',
      'Joystick module',
      '5-way navigation switch',
      'AD keypad (5 buttons)',
      '4-channel relay module',
      'Solid-state relay (DC to AC)',
      'MOSFET module (IRF520)',
      'Reed relay (DIP-8)',
      'Rotary selector switch (1 pole, 12 ways)',
      'BCD thumbwheel switch',
      'Pressure mat',
      'Emergency stop',
      'Footswitch',
    ]);
    await expect(names(7)).toHaveText([
      'Light sensor (LDR)',
      'Thermistor',
      'Reed switch',
      'Hall-effect sensor',
      'Ultrasonic distance sensor',
      'DHT11 temperature and humidity sensor',
      'DHT22 temperature and humidity sensor',
      'BH1750 light meter',
      'TCS34725 colour sensor',
      'TCS3200 colour sensor',
      'APDS-9960 gesture sensor',
      'BMP280 pressure sensor',
      'BME280 weather sensor',
      'SHT31 temperature and humidity sensor',
      'AHT20 temperature and humidity sensor',
      'SGP30 air quality sensor',
      'Flex sensor',
      'Force sensor (FSR)',
      'Soil moisture probe',
      'PTC thermistor',
      'PIR motion sensor',
      'Sound sensor',
      'IR obstacle sensor',
      'Magnetic door switch',
      'LDR (GL5516)',
      'LDR (GL5539)',
      'NTC thermistor (100 kΩ)',
      'NTC thermistor (4.7 kΩ)',
      'Short flex sensor',
      'Large force sensor',
      'Water level sensor',
      'Rain sensor pad',
      'Flame sensor module',
      'Line tracking sensor',
      'Mini PIR sensor',
      'Big sound sensor module',
      'Knock sensor module',
      'Light sensor module',
      'Heat switch module',
      'Water sensor module',
      'Gas sensor module (MQ-2)',
      'Reed switch module',
      'Touch sensor module',
      'IR phototransistor',
      'TCRT5000 reflective sensor',
      '5-channel line sensor array',
      'UV sensor (VEML6070)',
      'IR receiver',
      'Touch keypad (MPR121)',
      'HX711 load-cell amplifier',
      'Load cell (bar, 5 kg)',
      'INA219 current and voltage sensor',
      'ACS712 current sensor (5 A)',
      'Voltage sensor module (0–25 V)',
      'Capacitive soil-moisture sensor v1.2',
      'Water-flow sensor (YF-S201)',
      'MAX30102 heart-rate and SpO₂ sensor',
      'MPU6050 motion sensor',
      'ADXL345 accelerometer',
      'QMC5883L compass',
      'VL53L0X laser distance sensor',
      'GP2Y0A21 IR distance sensor',
      'RCWL-0516 radar motion sensor',
      'SW-420 vibration sensor',
      'DS1307 real-time clock',
      'DS3231 precision real-time clock',
      'NEO-6M GPS module',
      'RC522 RFID reader',
      'DS18B20 waterproof temperature probe',
      'LM35 temperature sensor',
      'MAX6675 thermocouple amplifier',
      'Carbon monoxide sensor module (MQ-7)',
      'Air-quality sensor module (MQ-135)',
      'Alcohol sensor module (MQ-3)',
      'Pulse sensor',
      'AD8232 heart monitor (ECG)',
      'MLX90614 infrared thermometer',
      'AMG8833 thermal camera',
      'MAX31865 PT100 amplifier',
      'PMS5003 particle sensor',
      'GP2Y1010 dust sensor',
      'MH-Z19 CO₂ sensor',
      'SCD40 CO₂ sensor',
      'Smoke and gas sensor (MQ-2, analog)',
      'Gas sensor module (MQ-4)',
      'Gas sensor module (MQ-5)',
      'Gas sensor module (MQ-8)',
      'Gas sensor module (MQ-9)',
      'TSL2561 light sensor',
      'VEML7700 light sensor',
      'GUVA-S12SD UV sensor',
      'AS7341 spectral colour sensor',
      'MPU9250 9-axis motion sensor',
      'BNO055 orientation sensor',
      'ADXL335 analogue accelerometer',
      'PAJ7620 gesture sensor',
      'JSN-SR04T waterproof ultrasonic sensor',
      'TF-Luna lidar distance sensor',
      'Speed sensor with encoder wheel',
      'INA226 power monitor',
      'pH probe and board',
      'TDS sensor',
      'Turbidity sensor',
      'Cup anemometer',
      'Wind vane',
      'Tipping-bucket rain gauge',
      'MAX4466 microphone module',
      'MAX9814 microphone module',
      'INMP441 I2S microphone',
      'Electret microphone capsule',
      'Optical fingerprint reader',
      'OV7670 camera module',
      'Geiger counter',
      'PN532 NFC module',
      'RDM6300 125 kHz RFID reader',
      'Photodiode (BPW34)',
      'Slotted optical switch',
      'Laser receiver module',
    ]);
    await expect(names(8)).toHaveText([
      'Servo',
      'DC motor',
      'Active buzzer',
      'Passive buzzer',
      'Geared stepper motor (28BYJ-48)',
      'Stepper driver board (ULN2003)',
      'Stepper motor (NEMA 17)',
      'Stepper driver (A4988)',
      'Stepper driver (DRV8825)',
      'Dual motor driver (TB6612FNG)',
      '16-channel servo driver (PCA9685)',
      'N20 gear motor with encoder',
      'Continuous rotation servo',
      'Gauge stepper (X27)',
      'Vibration motor',
      'Gear motor',
      'Mini fan',
      'Mini water pump',
      'Cylinder vibration motor',
      'Metal-gear servo (MG996R)',
      'Micro servo (MG90S)',
      'Solenoid (5 V)',
      'Solenoid (12 V)',
      '12 V active buzzer',
      '3 V active buzzer',
      'Magnetic buzzer',
      'Mini piezo buzzer',
      'Robot chassis',
      'Electromagnet module (5 V)',
      'Dual motor driver (DRV8833)',
      'Dual motor driver (L9110S)',
      'High-power motor driver (BTS7960)',
      'Silent stepper driver (TMC2208)',
      'Brushless motor (2212 1000 KV)',
      'Brushless speed controller (30 A ESC)',
      'PC fan (4-pin PWM)',
      'Linear actuator (12 V)',
      'Peristaltic pump (12 V)',
      'Solenoid water valve (12 V)',
      'Solenoid door lock (12 V)',
      'Haptic driver (DRV2605) with vibration motor',
      'Peltier module (TEC1-12706)',
      'USB heating pad (5 V)',
    ]);
    await expect(names(9)).toHaveText([
      'Speaker (8 Ω)',
      'Piezo disc',
      'Earphone (32 Ω)',
      'Audio amplifier (LM386)',
      'Melody IC (UM66)',
      'Tone module',
      'Music box module',
      'Doorbell chime',
      'Siren module',
      'Alarm sounder (12 V)',
      'Electric bell',
      'Phone ringer',
      'Metronome module',
      'White noise module',
      'Drum module',
      'Sound effects module',
      'Keyboard module',
      'Theremin module',
      'VCO module',
      'Step sequencer',
      'Speaker (4 Ω)',
      'Speaker (16 Ω)',
      'Mini speaker',
      'Piezo tweeter',
      'Large piezo disc',
      'Headphones (16 Ω)',
      'Christmas music module',
      'Clock chime module',
      'Kick drum pad',
      'Laser sound module',
      'Melody IC (UM3481)',
      'DFPlayer Mini MP3 player',
      'ISD1820 voice recorder',
      'MAX98357 I2S amplifier',
      'VS1053 MP3 decoder',
      'Audio output transformer',
      'Stereo amplifier module (PAM8403)',
      'Power amplifier (TDA2030)',
    ]);
    // The board family (#165, #167, #168, #169): no brand names, each named by its chip;
    // then the Pi-style single-board computer (#178). The Pico W- and ESP32-S3-style
    // boards (#228) follow the boards they are based on.
    await expect(names(10)).toHaveText([
      'Nano-style board (ATmega328P)',
      'Uno-style board (ATmega328P)',
      'Mega-style board (ATmega2560)',
      'ESP32 DevKit-style board (ESP32-WROOM)',
      'ESP32-S3 DevKit-style board (ESP32-S3-WROOM-1)',
      'NodeMCU-style board (ESP8266)',
      'Pico-style board (RP2040)',
      'Pico W-style board (RP2040 + Wi-Fi)',
      'Blue Pill-style board (STM32F103)',
      'Pro Mini-style board (ATmega328P)',
      'Pro Micro-style board (ATmega32U4)',
      'Due-style board (SAM3X8E)',
      'XIAO-style board (SAMD21)',
      'Black Pill-style board (STM32F411)',
      'Digispark-style board (ATtiny85)',
      'USB-serial adapter (FTDI-style)',
      'Pi-style single-board computer',
      'ESP-01-style module (ESP8266)',
      'D1 mini-style board (ESP8266)',
      'ESP32-C3-style board (RISC-V)',
      'Pico 2-style board (RP2350)',
      'micro:bit-style board (nRF52833)',
      'ESP32-CAM-style board (OV2640 camera)',
      'Pi Zero-style single-board computer',
      'Level shifter (4-channel)',
      'Motor driver module (L298N)',
      'Level shifter (8-channel, TXS0108)',
      'microSD card module',
      '433 MHz radio transmitter (ASK)',
      '433 MHz radio receiver',
      'HC-06 Bluetooth serial module',
      'HM-10 Bluetooth Low Energy module',
      'LoRa radio module (SX1278 / RFM95)',
      'MAX485 RS-485 module',
      'MCP2515 CAN bus module',
      'W5500 Ethernet module',
      'SIM800L GSM module',
      'TEA5767 FM radio module',
      'ATmega328P chip (DIP-28)',
      'ATtiny85 chip (DIP-8)',
      'USB-serial module (CH340)',
      'USB-serial module (FT232)',
    ]);
    await expect(names(11)).toHaveText([
      'Screw terminal block (2-way)',
      'Screw terminal block (3-way)',
      'DC barrel jack (2.1 mm)',
      'USB-C breakout',
      '9 V battery snap',
      'DIP IC socket (16-pin)',
      'Crocodile clip lead',
      'JST-XH leads (2-pin)',
      '4 mm banana sockets',
    ]);
    await expect(drawer(page).locator('section.group button.part')).toHaveCount(PARTS);
  });

  test('shows a thumbnail rendered from each procedural model', async ({ page }) => {
    test.setTimeout(THUMBNAILS_TIMEOUT + 30_000);
    await page.goto('/');
    await waitForBench(page);
    test.skip(await softwareWebGPU(page), SOFTWARE_WEBGPU);
    // One per Component, plus one per Board.
    const boards = await drawer(page).locator('button[data-board]').count();
    await expect(drawer(page).locator('img.thumb')).toHaveCount(PARTS + boards, {
      timeout: THUMBNAILS_TIMEOUT,
    });
    const src = await drawer(page).locator('img.thumb').first().getAttribute('src');
    expect(src).toMatch(/^data:image\/png;base64,/);
  });

  test('entries are reachable by Tab and arrow keys, named, and Enter starts a pending placement', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    // Arrow keys and End move through the parts in open groups only (ADR-0054).
    const parts = drawer(page).locator('section.group button.part:visible');
    await page.getByRole('button', { name: 'Hide parts' }).focus();
    await page.keyboard.press('Tab');
    await expect(page.getByRole('searchbox', { name: 'Search Components' })).toBeFocused();
    // Each group's heading is a Tab stop that opens and closes it.
    await page.keyboard.press('Tab');
    await expect(drawer(page).locator('summary[data-category="power"]')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(parts.nth(0)).toBeFocused();
    await expect(parts.nth(0)).toHaveAccessibleName(/^Battery\b/);
    // One Tab stop per entry: its favourite star is reached with →, and ← goes back.
    await page.keyboard.press('ArrowRight');
    await expect(
      page.getByRole('button', { name: 'Favourite Battery', exact: true }),
    ).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await expect(parts.nth(0)).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(parts.nth(1)).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(parts.nth(2)).toBeFocused();
    // Power, Passives and Indicators start open: End reaches the last of those.
    const open = await parts.count();
    expect(open).toBe(142);
    await page.keyboard.press('End');
    await expect(parts.nth(open - 1)).toBeFocused();
    await expect(parts.nth(open - 1)).toHaveAccessibleName(/^Laser module \(KY-008\)/);
    await page.keyboard.press('ArrowUp');
    await expect(parts.nth(open - 2)).toBeFocused();
    // Parts in closed groups are out of the accessibility tree until their group opens.
    for (let i = 0; i < open; i++) await expect(parts.nth(i)).toHaveAccessibleName(/\S/);
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    await expect(
      page.getByRole('status').filter({ hasText: 'Placing Power LED on a star (1 W / 3 W)' }),
    ).toBeVisible();
  });

  test('starting a drag shows a preview following the pointer on the Bench', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const entry = drawer(page).locator('button[data-definition="resistor"]');
    await entry.scrollIntoViewIfNeeded();
    const box = (await entry.boundingBox())!;
    const canvas = (await page.locator('canvas.bench-canvas').boundingBox())!;
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(canvas.x + canvas.width * 0.4, canvas.y + canvas.height * 0.5, {
      steps: 8,
    });
    const first = await page.evaluate(() => window.__sparkbench!.previewPosition());
    expect(first).not.toBeNull();
    await page.mouse.move(canvas.x + canvas.width * 0.6, canvas.y + canvas.height * 0.55, {
      steps: 8,
    });
    const second = await page.evaluate(() => window.__sparkbench!.previewPosition());
    expect(second).not.toBeNull();
    expect(second!.x).toBeGreaterThan(first!.x + 10);
    // Releasing over the drawer cancels.
    await page.mouse.move(box.x + 20, box.y + 20, { steps: 4 });
    await page.mouse.up();
    expect(await page.evaluate(() => window.__sparkbench!.placing())).toBe(false);
    expect((await page.evaluate(() => window.__sparkbench!.circuit())).components).toHaveLength(0);
  });

  test('another breadboard can be added from the Board list', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    // Boards starts closed (ADR-0054).
    await drawer(page).locator('summary[data-category="boards"]').click();
    // The Board list's breadboard, not the breadboard power module among the parts.
    await drawer(page).locator('button[data-board="breadboard"]').click();
    const boards = await page.evaluate(() => window.__sparkbench!.circuit().boards);
    expect(boards.map((b) => b.kind)).toEqual(['breadboard', 'breadboard']);
    expect(boards[1]!.position.z).toBeLessThan(-50);
  });

  test('collapsing persists across reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Hide parts' }).click();
    await expect(drawer(page).locator('button.part').first()).toBeHidden();
    await page.reload();
    await expect(page.getByRole('button', { name: 'Show parts' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await expect(drawer(page).locator('button.part').first()).toBeHidden();
    await page.getByRole('button', { name: 'Show parts' }).click();
    await page.reload();
    await expect(drawer(page).locator('button.part').first()).toBeVisible();
  });

  test('the page still works when localStorage throws', async ({ page }) => {
    await page.addInitScript(() => {
      const fail = () => {
        throw new DOMException('denied', 'SecurityError');
      };
      Storage.prototype.getItem = fail;
      Storage.prototype.setItem = fail;
    });
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('/');
    await waitForBench(page);
    await page.getByRole('button', { name: 'Hide parts' }).click();
    await expect(page.getByRole('button', { name: 'Show parts' })).toBeVisible();
    await page.getByRole('button', { name: 'Show parts' }).click();
    await expect(drawer(page).locator('section.group button.part')).toHaveCount(PARTS);
    expect(errors).toEqual([]);
  });

  test('axe reports no violations for the drawer', async ({ page }) => {
    test.setTimeout(THUMBNAILS_TIMEOUT + 30_000);
    await page.goto('/');
    await waitForBench(page);
    // Check the drawer with its thumbnails in, where they can be drawn.
    if (!(await softwareWebGPU(page))) {
      // One per Component, plus one per Board.
      const boards = await drawer(page).locator('button[data-board]').count();
      await expect(drawer(page).locator('img.thumb')).toHaveCount(PARTS + boards, {
        timeout: THUMBNAILS_TIMEOUT,
      });
    }
    const results = await new AxeBuilder({ page })
      .include('[data-testid="parts-drawer"]')
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await page.getByRole('button', { name: 'Hide parts' }).click();
    await expectNoSeriousAxeViolations(
      await new AxeBuilder({ page }).include('[data-testid="parts-drawer"]').analyze(),
    );
  });
});

test.describe('Wires in the parts drawer', () => {
  test('lists every Wire colour after Power, each with its pattern in its name', async ({
    page,
  }) => {
    await page.goto('/');
    const wires = page.getByTestId('drawer-wires');
    await expect(wires.locator('button.part .name')).toHaveText([
      'Wire: Red (solid)',
      'Wire: Black (dashed)',
      'Wire: White (dotted)',
      'Wire: Blue (long dashes)',
      'Wire: Green (double rings)',
      'Wire: Purple (spiral)',
      'Wire: Grey (dash-dot)',
      'Wire: Pink (wide bands)',
    ]);
    // Straight after the Power group.
    const after = await wires.evaluate(
      (el) => el.previousElementSibling?.querySelector('h3')?.textContent,
    );
    expect(after).toBe('Power');
  });

  test('dragging a Wire onto a Hole starts a Wire there, in that colour', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await topView(page);
    const entry = page.getByTestId('drawer-wires').locator('button[data-wire="blue"]');
    await entry.scrollIntoViewIfNeeded();
    const box = (await entry.boundingBox())!;
    const from = await holeAt(page, 'a10');
    await page.mouse.move(box.x + 20, box.y + 20);
    await page.mouse.down();
    await page.mouse.move(from.x, from.y, { steps: 10 });
    await page.mouse.up();
    await expect(entry).toHaveAttribute('aria-pressed', 'true');
    await clickHole(page, 'a20');
    await expect
      .poll(async () => (await page.evaluate(() => window.__sparkbench!.circuit())).wires)
      .toEqual([
        expect.objectContaining({
          from: expect.objectContaining({ holeId: 'a10' }),
          to: expect.objectContaining({ holeId: 'a20' }),
          colour: '#4433ee',
        }),
      ]);
  });

  test('Enter on a Wire turns the Wire tool on in that colour', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    const entry = page.getByTestId('drawer-wires').locator('button[data-wire="green"]');
    await entry.focus();
    await page.keyboard.press('Enter');
    await expect
      .poll(() => page.evaluate(() => window.__sparkbench!.wiring()))
      .toEqual(expect.objectContaining({ kind: 'wire', colour: '#88ee22' }));
  });

  test('search finds Wires by colour and by other names', async ({ page }) => {
    await page.goto('/');
    const search = page.getByRole('searchbox', { name: 'Search Components' });
    await search.fill('jumper');
    await expect(page.getByTestId('drawer-wires').locator('button.part')).toHaveCount(8);
    await search.fill('pink');
    await expect(page.getByTestId('drawer-wires').locator('button.part .name')).toHaveText([
      'Wire: Pink (wide bands)',
    ]);
  });
});

test.describe('parts drawer search and favourites (#80)', () => {
  const search = (page: Page) => page.getByRole('searchbox', { name: 'Search Components' });
  const shown = (page: Page) => drawer(page).locator('section.group button.part .name');
  const count = (page: Page) => page.getByTestId('parts-search-count');
  const LDR_NAME = 'Light sensor (LDR)';

  test('search filters by name, alias and category, with the result count announced', async ({
    page,
  }) => {
    await page.goto('/');
    await search(page).fill('POT');
    await expect(shown(page)).toHaveText([
      'Potentiometer',
      'Trimmer potentiometer',
      'Slide potentiometer',
      'Panel potentiometer',
      'Thumbwheel potentiometer',
      'MCP4131 digital potentiometer',
    ]);
    await expect(count(page)).toHaveText('Components found: 6');
    await expect(count(page)).toHaveAttribute('role', 'status');

    // Aliases (#80): the LDR is found by its other names, in any case.
    await search(page).fill('LDR');
    await expect(shown(page)).toHaveText([
      LDR_NAME,
      'LDR (GL5516)',
      'LDR (GL5539)',
      'Light sensor module',
    ]);
    await search(page).fill('photoresistor');
    await expect(shown(page)).toHaveText([LDR_NAME, 'LDR (GL5516)', 'LDR (GL5539)']);
    await search(page).fill('Light Dependent');
    await expect(shown(page)).toHaveText([LDR_NAME]);

    await search(page).fill('light emitting');
    await expect(shown(page)).toHaveText(['LED', 'LED (3 mm)']);
    await search(page).fill('variable resistor');
    await expect(shown(page)).toHaveText([
      'Potentiometer',
      'Trimmer potentiometer',
      'MCP4131 digital potentiometer',
    ]);
    await search(page).fill('switches');
    await expect(shown(page)).toHaveText([
      'Toggle switch',
      'Push button',
      'Relay',
      'Slide switch',
      'DIP switch (4-way)',
      'Tilt switch',
      'Microswitch',
      'Relay (12 V coil)',
      'Tactile button (12 mm)',
      'Arcade button',
      'Latching push button',
      'Rocker switch',
      'Mini toggle switch',
      'Key switch',
      'Changeover toggle switch',
      'Mini slide switch',
      'Roller microswitch',
      'DIP switch (2-way)',
      'DIP switch (8-way)',
      'Relay (3 V coil)',
      'Relay (24 V coil)',
      'IR remote',
      '4×4 membrane keypad',
      '3×4 membrane keypad',
      '1×4 membrane keypad',
      'Rotary encoder',
      'Joystick module',
      '5-way navigation switch',
      'AD keypad (5 buttons)',
      '4-channel relay module',
      'Solid-state relay (DC to AC)',
      'MOSFET module (IRF520)',
      'Reed relay (DIP-8)',
      'Rotary selector switch (1 pole, 12 ways)',
      'BCD thumbwheel switch',
      'Pressure mat',
      'Emergency stop',
      'Footswitch',
    ]);

    await search(page).fill('flux capacitor');
    await expect(page.getByTestId('parts-search-none')).toHaveText(
      'No Components match “flux capacitor”.',
    );
    await expect(count(page)).toHaveText('Components found: 0');

    await drawer(page).getByRole('button', { name: 'Clear search' }).click();
    await expect(search(page)).toBeFocused();
    await expect(drawer(page).locator('section.group button.part')).toHaveCount(PARTS);
    await expect(count(page)).toHaveText('');
  });

  test('search and favourites are fully operable by keyboard, and starring persists across reload', async ({
    page,
  }) => {
    await page.goto('/');
    await waitForBench(page);
    await page.getByRole('button', { name: 'Hide parts' }).focus();
    await page.keyboard.press('Tab');
    await expect(search(page)).toBeFocused();
    // "led" alone also finds parts whose aliases mention LEDs, listed before the LED itself.
    await page.keyboard.type('light emitting');
    await expect(count(page)).toHaveText(/Components found: [1-9]/);
    // Arrow down moves from the search box into the results.
    await page.keyboard.press('ArrowDown');
    const led = drawer(page).locator('section.group button[data-definition="led"]');
    await expect(led).toBeFocused();
    await expect(led).toHaveAccessibleName(/^LED\b/);

    const star = drawer(page).locator('section.group button[data-star="led"]');
    await expect(
      drawer(page).getByText('Press → on a Component to reach its favourite star'),
    ).toBeVisible();
    await page.keyboard.press('ArrowRight');
    await expect(star).toBeFocused();
    await expect(star).toHaveAccessibleName('Favourite LED');
    await expect(star).toHaveAttribute('aria-pressed', 'false');
    await page.keyboard.press('Space');
    await expect(star).toHaveAttribute('aria-pressed', 'true');
    await expect(star).toHaveAttribute('data-tooltip', 'Remove LED from favourites');

    // Escape clears the search; Favourites is listed first.
    await search(page).focus();
    await page.keyboard.press('Escape');
    await expect(search(page)).toHaveValue('');
    const favourites = drawer(page).getByRole('region', { name: 'Favourites' });
    await expect(favourites.locator('button.part .name')).toHaveText(['LED']);
    await page.keyboard.press('ArrowDown');
    await expect(favourites.locator('button.part')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect.poll(() => page.evaluate(() => window.__sparkbench!.placing())).toBe(true);
    await page.keyboard.press('Escape');

    await page.reload();
    await expect(favourites.locator('button.part .name')).toHaveText(['LED']);
    await expect(drawer(page).locator('section.group button[data-star="led"]')).toHaveAttribute(
      'aria-pressed',
      'true',
    );

    // Unstar from the Favourites section, by keyboard.
    await favourites.locator('button.part').focus();
    await page.keyboard.press('ArrowRight');
    await expect(favourites.getByRole('button', { name: 'Favourite LED' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(favourites).toHaveCount(0);
    await page.reload();
    await expect(drawer(page).getByRole('region', { name: 'Favourites' })).toHaveCount(0);
  });

  test('axe reports no violations while searching and with favourites', async ({ page }) => {
    await page.goto('/');
    await waitForBench(page);
    await drawer(page).locator('section.group button[data-star="resistor"]').click();
    await search(page).fill('res');
    const results = await new AxeBuilder({ page })
      .include('[data-testid="parts-drawer"]')
      .analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
    await search(page).fill('nothing matches this');
    const empty = await new AxeBuilder({ page }).include('[data-testid="parts-drawer"]').analyze();
    expect(empty.violations.map((v) => v.id)).toEqual([]);
  });
});
