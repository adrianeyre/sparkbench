/**
 * Backfill Missions: #238 environment and gas sensors (ADR-0099). Each starts
 * from the sensor's own Template with the sensor taken out, so the learner
 * wires it in and then changes what it senses. The MQ gas sensors share one
 * Family Mission on their DO pin, which works the same way on all three.
 */
import { AHT20_C, BMP280_C, SGP30_C, SHT31_C } from '../../templates/specs/environment-sensors';
import { DS18B20_C, LM35_C, MAX6675_C } from '../../templates/specs/temperature-sensors';
import { ledWithResistor, part, res } from '../../templates/specs/parts';
import type { PartSpec } from '../../templates/layout';
import {
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  serialContains,
  type MissionSpec,
} from '../types';

const topic = 'sensors';
const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';
const MQ = fam('mq-gas-sensors');

/** The Uno-style board on the 9 V supply, running `program`. */
const board = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', ...pins }),
  program,
});

const B = (id: string) => pin('microcontroller', id);

/** An LED of one colour, for a Circuit with more than one. */
const ledOf = (colour: string) => sel('led', { colour: { oneOf: [colour] } });

export const ENVIRONMENT: MissionSpec[] = [
  {
    id: 'two-probes-one-wire',
    topic,
    title: 'Two probes on one wire',
    summary:
      'A DS18B20 probe sits in a fish tank. Add a second probe for the room on the same data wire, and the board reads both.',
    complete:
      'Both probes share one data wire. Each DS18B20 has its own 64-bit address burned in at the factory, so the board can ask each one in turn. You could add ten more probes to the same wire, and still use only one board pin.',
    parts: [
      board(DS18B20_C, { '5V': 'v5', D2: 'dq', D13: 'd13' }),
      part('tank', 'ds18b20-probe', { gnd: '-', dq: 'dq', vdd: 'v5' }),
      part('room', 'ds18b20-probe', { gnd: '-', dq: 'dq', vdd: 'v5' }),
      res('pullup', 'v5', 'dq', 4700),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
    programs: { board: { c: DS18B20_C } },
    steps: [
      {
        id: 'add-probe',
        text: 'The board already reads one **DS18B20 probe** on **D2**, with a 4.7 kΩ pull-up. Add a second **DS18B20 probe** beside it. Its **GND** goes to −, its **VDD** to the board’s **5V** Pin and its **DQ** to the same **D2** wire.',
        add: ['room'],
        check: [
          exists('needs-probe', 'ds18b20-probe', 2),
          noShort(),
          sameNet('dq-not-shared', pin('ds18b20-probe', 'dq'), B('D2')),
          sameNet('vdd-not-on-5v', pin('ds18b20-probe', 'vdd'), B('5V')),
          sameNet('gnd-not-to-minus', pin('ds18b20-probe', 'gnd'), MINUS),
        ],
      },
      {
        id: 'warm-the-room',
        text: 'Press **Run** and open the **Serial monitor**. The board says it found 2 probes and prints both temperatures. Select the new probe and raise its **Temperature** to 30 °C. The LED lights.',
        tip: 'Press **Run**, then select the second probe and raise its **Temperature**.',
        check: [
          serialContains('one-probe', 'Found 2 probes'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'room-still-cool' }),
        ],
        play: [{ run: 2 }, { stimulus: ['room', 'temperature', 30] }, { run: 2.5 }],
      },
    ],
    hints: {
      'needs-probe': 'Drag a second **DS18B20 probe** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'dq-not-shared':
        'Each probe’s **DQ** must share a column with the board’s **D2** Pin. Both use the same wire.',
      'vdd-not-on-5v': 'Each probe’s **VDD** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'Each probe’s **GND** must share a column with the black wire.',
      'one-probe':
        'The board has not found 2 probes. Check that the new probe’s **DQ** is on **D2**, then press **Run** again.',
      'led-lit': 'The LED current is not right yet.',
      'room-still-cool':
        'The LED is dark. Select the new probe and raise its **Temperature** above 26 °C while the Circuit runs.',
    },
    deeper: {
      'one-wire-bus':
        'On the 1-Wire bus the board pulls the line low in short or long pulses to send bits. The probes answer the same way. The 4.7 kΩ resistor pulls the line back up between pulses. At the start, the board searches the bus bit by bit to find every probe’s address.',
      'parasite-power':
        'A DS18B20 can even run with no VDD wire at all, by charging a tiny capacitor from the data line. This is called parasite power. It saves a wire on a long cable, but the pull-up must be strong enough while the probe measures.',
    },
  },
  {
    id: 'ten-millivolts-a-degree',
    topic,
    title: 'Ten millivolts a degree',
    summary:
      'An LM35 puts out 10 mV for each degree Celsius. Wire one to a board, measure its voltage, and warn when it gets hot.',
    complete:
      'Your thermometer works. The LM35 needs no library: at 25 °C it puts out 0.25 V, and the Program multiplies the voltage by 100 to get degrees. Above 30 °C the Program lights the LED.',
    parts: [
      board(LM35_C, { '5V': 'v5', A0: 'temp', D13: 'd13' }),
      part('lm35', 'lm35', { vs: 'v5', out: 'temp', gnd: '-' }),
      ...ledWithResistor('led', 'd13', '-', 'red', 330),
    ],
    programs: { board: { c: LM35_C } },
    steps: [
      {
        id: 'add-lm35',
        text: 'Add an **LM35 temperature sensor**. Its **+VS** goes to the board’s **5V** Pin, its **GND** by the black wire and its **VOUT** to **A0**. Press **Run**. The room is 25 °C, so VOUT is 0.25 V.',
        add: ['lm35'],
        check: [
          exists('needs-lm35', 'lm35'),
          noShort(),
          sameNet('vs-not-on-5v', pin('lm35', 'vs'), B('5V')),
          sameNet('gnd-not-to-minus', pin('lm35', 'gnd'), MINUS),
          sameNet('out-not-on-a0', pin('lm35', 'out'), B('A0')),
          netVoltage('out-voltage', pin('lm35', 'out'), { min: 0.2, max: 0.3 }),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'heat-it',
        text: 'Open the **Serial monitor**: it says about 25 °C. Select the LM35 and raise its **Temperature** to 35 °C. VOUT rises to 0.35 V and the LED lights.',
        tip: 'Keep it running, then select the LM35 and raise its **Temperature**.',
        check: [
          serialContains('no-reading', ' C'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'still-cool' }),
        ],
        play: [{ stimulus: ['lm35', 'temperature', 35] }, { run: 1.5 }],
      },
    ],
    hints: {
      'needs-lm35': 'Drag an **LM35** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vs-not-on-5v': 'The LM35’s **+VS** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The LM35’s **GND** must share a column with the black wire.',
      'out-not-on-a0': 'The LM35’s **VOUT** must share a column with the board’s **A0** Pin.',
      'out-voltage':
        'VOUT is not about 0.25 V. Check that **+VS** and **GND** are not swapped, and press **Run**.',
      'no-reading':
        'The board has printed no reading. Press **Run** and open the **Serial monitor**.',
      'led-lit': 'The LED current is not right yet.',
      'still-cool':
        'The LED is dark. Select the LM35 and raise its **Temperature** above 30 °C while the Circuit runs.',
    },
    deeper: {
      'why-no-library':
        'A DHT or a DS18B20 sends its reading as bits, so the board needs a library to decode them. The LM35 just makes a voltage. The board’s ADC turns 0 to 5 V into 0 to 1023, so each step is about 5 mV: half a degree.',
      'better-resolution':
        'The LM35 never goes above 1.5 V, so most of the ADC’s range is wasted. Some Programs switch the board to its 1.1 V internal reference. Then each step is about 1 mV, a tenth of a degree, but the sensor can only read up to 110 °C.',
    },
  },
  {
    id: 'is-the-oven-hot-enough',
    topic,
    title: 'Is the oven hot enough?',
    summary:
      'A thermocouple can go inside a hot oven, where other sensors would melt. Wire up a MAX6675 and light an LED when the oven reaches 180 °C.',
    complete:
      'Your oven thermometer works. The thermocouple makes a tiny voltage, about 41 µV per degree. The MAX6675 amplifies it, turns it into a number and sends it over SPI. It also tells the board when the probe is unplugged.',
    parts: [
      board(MAX6675_C, { '5V': 'v5', D4: 'so', D5: 'cs', D6: 'sck', D13: 'd13' }),
      part('thermocouple', 'max6675-module', {
        gnd: '-',
        vcc: 'v5',
        sck: 'sck',
        cs: 'cs',
        so: 'so',
      }),
      ...ledWithResistor('led', 'd13', '-', 'yellow', 330),
    ],
    programs: { board: { c: MAX6675_C } },
    steps: [
      {
        id: 'add-module',
        text: 'Add a **MAX6675 thermocouple module**. Its **GND** goes by the black wire and its **VCC** to the board’s **5V** Pin. Then **SO** goes to **D4**, **CS** to **D5** and **SCK** to **D6**.',
        add: ['thermocouple'],
        check: [
          exists('needs-module', 'max6675-module'),
          noShort(),
          sameNet('vcc-not-on-5v', pin('max6675-module', 'vcc'), B('5V')),
          sameNet('gnd-not-to-minus', pin('max6675-module', 'gnd'), MINUS),
          sameNet('so-not-on-d4', pin('max6675-module', 'so'), B('D4')),
          sameNet('cs-not-on-d5', pin('max6675-module', 'cs'), B('D5')),
          sameNet('sck-not-on-d6', pin('max6675-module', 'sck'), B('D6')),
        ],
      },
      {
        id: 'heat-the-oven',
        text: 'Press **Run** and open the **Serial monitor**. It reads the kitchen, about 25 °C. Select the module and raise its **Temperature** to 200 °C. The oven is ready, so the LED lights.',
        tip: 'Press **Run**, then select the module and raise its **Temperature**.',
        check: [
          serialContains('no-reading', ' C'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'oven-cold' }),
        ],
        play: [{ run: 1.5 }, { stimulus: ['thermocouple', 'temperature', 200] }, { run: 2.5 }],
      },
      {
        id: 'unplug-probe',
        text: 'Now turn on **Thermocouple unplugged**. The Program sees the open probe and says so, instead of printing a wrong number.',
        tip: 'Select the module and turn on **Thermocouple unplugged** while it runs.',
        check: [serialContains('no-open-warning', 'Thermocouple open')],
        play: [{ stimulus: ['thermocouple', 'probeOpen', true] }, { run: 2.5 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **MAX6675 thermocouple module** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-on-5v': 'The module’s **VCC** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The module’s **GND** must share a column with the black wire.',
      'so-not-on-d4': 'The module’s **SO** must share a column with the board’s **D4** Pin.',
      'cs-not-on-d5': 'The module’s **CS** must share a column with the board’s **D5** Pin.',
      'sck-not-on-d6': 'The module’s **SCK** must share a column with the board’s **D6** Pin.',
      'no-reading': 'The board has printed no reading. Press **Run** and check the five wires.',
      'led-lit': 'The LED current is not right yet.',
      'oven-cold':
        'The LED is dark. Select the module and raise its **Temperature** to 180 °C or more while the Circuit runs.',
      'no-open-warning':
        'The Program has not said the probe is open. Select the module and turn on **Thermocouple unplugged**.',
    },
    deeper: {
      'two-metals':
        'A thermocouple is two wires of different metals joined at the tip. Heat the tip and a small voltage appears between the other ends. A K-type uses chromel and alumel, and works up to about 1250 °C.',
      'cold-junction':
        'The voltage depends on the difference between the hot tip and the cold end at the module. So the MAX6675 also measures its own temperature and adds it back. This is called cold-junction compensation.',
    },
  },
  {
    id: 'will-it-rain',
    topic,
    title: 'Will it rain?',
    summary:
      'Air pressure falls before rain. Wire a BMP280 barometer to a board and light a blue LED when the pressure drops below 1000 hPa.',
    complete:
      'Your barometer works. The BMP280 measures air pressure and temperature, and the board reads them over I2C. Falling pressure is the oldest weather forecast there is.',
    parts: [
      board(BMP280_C, { '3V3': 'v33', A4: 'sda', A5: 'scl', D13: 'rain' }),
      part('sensor', 'bmp280', { vcc: 'v33', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'rain', '-', 'blue', 330),
    ],
    programs: { board: { c: BMP280_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **BMP280** pressure sensor. It is a 3.3 V part, so its **VCC** goes to the board’s **3V3** Pin, not 5V. Its **GND** goes by the black wire, **SDA** to **A4** and **SCL** to **A5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'bmp280'),
          noShort(),
          sameNet('vcc-not-on-3v3', pin('bmp280', 'vcc'), B('3V3')),
          sameNet('gnd-not-to-minus', pin('bmp280', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('bmp280', 'sda'), B('A4')),
          sameNet('scl-not-on-a5', pin('bmp280', 'scl'), B('A5')),
        ],
      },
      {
        id: 'storm-coming',
        text: 'Press **Run** and open the **Serial monitor**. It prints the pressure, about 1013 hPa. Select the sensor and lower its **Pressure** to 990 hPa. Rain is coming, so the LED lights.',
        tip: 'Press **Run**, then select the sensor and lower its **Pressure**.',
        check: [
          serialContains('no-reading', 'Pressure: '),
          current('led-lit', 'led', { min: 0.0005, max: 0.03 }, { tooLow: 'still-fair' }),
        ],
        play: [{ run: 1.5 }, { stimulus: ['sensor', 'pressure', 990] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **BMP280** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-on-3v3':
        'The BMP280’s **VCC** must share a column with the board’s **3V3** Pin. 5 V would damage it.',
      'gnd-not-to-minus': 'The BMP280’s **GND** must share a column with the black wire.',
      'sda-not-on-a4': 'The BMP280’s **SDA** must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The BMP280’s **SCL** must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no pressure. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
      'led-lit': 'The LED current is not right yet.',
      'still-fair':
        'The LED is dark. Select the sensor and lower its **Pressure** below 1000 hPa while the Circuit runs.',
    },
    deeper: {
      'pressure-and-height':
        'Air pressure also falls as you climb: about 12 hPa for every 100 m near the ground. That is how the Program works out its height. A drone or a fitness watch uses the same trick to tell which floor you are on.',
      'bmp-or-bme':
        'The BMP280 measures pressure and temperature. The BME280 looks almost the same, and also measures humidity. Both run on 3.3 V and answer at 0x76 or 0x77.',
    },
  },
  {
    id: 'bathroom-fan',
    topic,
    title: 'Bathroom fan',
    summary:
      'A shower fills the room with steam. Use an SHT31 humidity sensor to turn on a fan LED when the air gets damp.',
    complete:
      'Your bathroom fan works. The SHT31 measures how damp the air is, as relative humidity. Above 60 %, the Program turns the fan on. A real fan would run through a relay or a transistor.',
    parts: [
      board(SHT31_C, { '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'fan' }),
      part('sensor', 'sht31', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'fan', '-', 'green', 330),
    ],
    programs: { board: { c: SHT31_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'Add an **SHT31** humidity sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'sht31'),
          noShort(),
          sameNet('vin-not-on-5v', pin('sht31', 'vin'), B('5V')),
          sameNet('gnd-not-to-minus', pin('sht31', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('sht31', 'sda'), B('A4')),
          sameNet('scl-not-on-a5', pin('sht31', 'scl'), B('A5')),
        ],
      },
      {
        id: 'take-a-shower',
        text: 'Press **Run** and open the **Serial monitor**. The air is 50 % humidity. Select the sensor and raise its **Humidity** to 80 %, like after a hot shower. The fan LED lights.',
        tip: 'Press **Run**, then select the sensor and raise its **Humidity**.',
        check: [
          serialContains('no-reading', 'Humidity: '),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'still-dry' }),
        ],
        play: [{ run: 1.5 }, { stimulus: ['sensor', 'humidity', 80] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **SHT31** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vin-not-on-5v': 'The SHT31’s **VIN** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The SHT31’s **GND** must share a column with the black wire.',
      'sda-not-on-a4': 'The SHT31’s **SDA** must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The SHT31’s **SCL** must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no humidity. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
      'led-lit': 'The LED current is not right yet.',
      'still-dry':
        'The fan LED is dark. Select the sensor and raise its **Humidity** above 60 % while the Circuit runs.',
    },
    deeper: {
      'relative-humidity':
        'Warm air can hold more water than cold air. Relative humidity says how full the air is, compared with the most it could hold at that temperature. At 100 %, water starts to form drops on cold mirrors and windows.',
      'checked-readings':
        'The SHT31 sends a small check number, a CRC, after each reading. If a bit gets lost on the wires, the numbers don’t match, and the library reports a failed read instead of a wrong value.',
    },
  },
  {
    id: 'too-warm-in-here',
    topic,
    title: 'Too warm in here',
    summary:
      'An AHT20 measures the temperature and humidity of a room. Wire one to a board and light an LED when the room gets above 25 °C.',
    complete:
      'Your room thermometer works. The AHT20 is a small, cheap sensor that always answers at address 0x38. The library gives its readings as two events, one for temperature and one for humidity.',
    parts: [
      board(AHT20_C, { '5V': 'v5', A4: 'sda', A5: 'scl', D13: 'warm' }),
      part('sensor', 'aht20', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('led', 'warm', '-', 'red', 330),
    ],
    programs: { board: { c: AHT20_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'Add an **AHT20** temperature and humidity sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'aht20'),
          noShort(),
          sameNet('vin-not-on-5v', pin('aht20', 'vin'), B('5V')),
          sameNet('gnd-not-to-minus', pin('aht20', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('aht20', 'sda'), B('A4')),
          sameNet('scl-not-on-a5', pin('aht20', 'scl'), B('A5')),
        ],
      },
      {
        id: 'warm-up',
        text: 'Press **Run** and open the **Serial monitor**. The room is 20 °C. Select the sensor and raise its **Temperature** to 28 °C. The LED lights.',
        tip: 'Press **Run**, then select the sensor and raise its **Temperature**.',
        check: [
          serialContains('no-reading', 'Temperature: '),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'still-cool' }),
        ],
        play: [{ run: 1.5 }, { stimulus: ['sensor', 'temperature', 28] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **AHT20** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vin-not-on-5v': 'The AHT20’s **VIN** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The AHT20’s **GND** must share a column with the black wire.',
      'sda-not-on-a4': 'The AHT20’s **SDA** must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The AHT20’s **SCL** must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no temperature. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
      'led-lit': 'The LED current is not right yet.',
      'still-cool':
        'The LED is dark. Select the sensor and raise its **Temperature** above 25 °C while the Circuit runs.',
    },
    deeper: {
      'fixed-address':
        'Every AHT20 answers at 0x38, and you can’t change it. So two AHT20s can’t share one I2C bus. An SHT31 has an AD pin that moves it from 0x44 to 0x45, so two of those can.',
      'module-regulator':
        'The bare AHT20 chip is a 3.3 V part. This module has a small regulator and pull-up resistors on it, so it is happy on 5 V too.',
    },
  },
  {
    id: 'open-a-window',
    topic,
    title: 'Open a window',
    summary:
      'An SGP30 smells the air for carbon dioxide and fumes. Build a meter with a green LED for fresh air and a red one for stuffy.',
    complete:
      'Your air meter works. The SGP30 measures gases from paint, cooking and breath, and estimates the carbon dioxide, eCO₂, from them. Above 1000 ppm, the red LED says it is time to open a window.',
    parts: [
      board(SGP30_C, { '5V': 'v5', A4: 'sda', A5: 'scl', D12: 'fresh', D13: 'stuffy' }),
      part('sensor', 'sgp30', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      ...ledWithResistor('fresh', 'fresh', '-', 'green', 330),
      ...ledWithResistor('stuffy', 'stuffy', '-', 'red', 330),
    ],
    programs: { board: { c: SGP30_C } },
    steps: [
      {
        id: 'add-sensor',
        text: 'Add an **SGP30** air quality sensor. Its **VIN** goes to the board’s **5V** Pin and its **GND** by the black wire. Then **SDA** to **A4** and **SCL** to **A5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'sgp30'),
          noShort(),
          sameNet('vin-not-on-5v', pin('sgp30', 'vin'), B('5V')),
          sameNet('gnd-not-to-minus', pin('sgp30', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('sgp30', 'sda'), B('A4')),
          sameNet('scl-not-on-a5', pin('sgp30', 'scl'), B('A5')),
        ],
      },
      {
        id: 'fresh-air',
        text: 'Press **Run** and open the **Serial monitor**. The sensor warms up for 15 seconds and reads 400 ppm, like fresh air outside. The green LED lights.',
        tip: 'Press **Run** and wait for the warm-up.',
        check: [
          serialContains('no-reading', 'eCO2 '),
          current('fresh-lit', ledOf('green'), { min: 0.003, max: 0.03 }, { tooLow: 'not-fresh' }),
        ],
        play: [{ run: 3 }],
      },
      {
        id: 'stuffy-air',
        text: 'Wait until the warm-up is over. Then select the sensor and raise its **eCO₂** to 1500 ppm, like a full classroom. The red LED lights.',
        tip: 'Keep it running, then select the sensor and raise its **eCO₂**.',
        check: [
          current('stuffy-lit', ledOf('red'), { min: 0.003, max: 0.03 }, { tooLow: 'not-stuffy' }),
        ],
        play: [{ run: 14 }, { stimulus: ['sensor', 'eco2', 1500] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **SGP30** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vin-not-on-5v': 'The SGP30’s **VIN** must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The SGP30’s **GND** must share a column with the black wire.',
      'sda-not-on-a4': 'The SGP30’s **SDA** must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The SGP30’s **SCL** must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no eCO2 reading. Check that **SDA** and **SCL** are not swapped, then press **Run**.',
      'fresh-lit': 'The green LED current is not right yet.',
      'not-fresh':
        'The green LED is dark. Check that the sensor’s **eCO₂** is back at 400 ppm, and press **Run**.',
      'stuffy-lit': 'The red LED current is not right yet.',
      'not-stuffy':
        'The red LED is dark. Wait for the 15-second warm-up, then raise the sensor’s **eCO₂** above 1000 ppm.',
    },
    deeper: {
      'estimated-co2':
        'The SGP30 does not count carbon dioxide directly. It measures hydrogen and other gases that people breathe out along with it, and works out an estimate. That is why it is called eCO₂: equivalent CO₂.',
      baseline:
        'The sensor keeps track of the cleanest air it has seen, called its baseline. It needs a reading every second to do that. Real projects save the baseline, so the sensor doesn’t have to learn it again after a restart.',
    },
  },
  {
    id: 'pick-an-mq-gas-sensor',
    topic,
    title: 'Pick an MQ gas sensor',
    summary:
      'The MQ-7 smells carbon monoxide, the MQ-135 stuffy air and the MQ-3 alcohol. Any of them can sound an alarm on its own, with no board.',
    complete:
      'Your gas alarm works. The module compares AO with the level set by its small dial. When the gas pushes AO past that level, DO is pulled low, and the LED lights. An MQ-7 makes a carbon monoxide alarm, an MQ-135 a stuffy-room alarm and an MQ-3 a breathalyser. Only the sensing bead inside is different.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('sensor', 'mq7-sensor', { vcc: '+', gnd: '-', do: 'out', ao: 'ao' }),
      ...ledWithResistor('led', '+', 'out', 'red', 330),
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add an **MQ gas sensor**. The **MQ-7** is a good choice. An **MQ-135** or an **MQ-3** is wired the same way. Its **VCC** goes by the red wire, its **GND** by the black wire and its **DO** by the LED’s short leg. Press **Run**. While the heater warms up, the LED is lit. After about 30 seconds, the LED goes dark.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', MQ),
          noShort(),
          sameNet('vcc-not-to-plus', pin(MQ, 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin(MQ, 'gnd'), MINUS),
          sameNet('do-not-to-led', pin(MQ, 'do'), pin('led', 'cathode')),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'still-warming' }),
        ],
        play: [{ run: 32 }],
      },
      {
        id: 'smell-gas',
        text: 'Select the sensor and raise its **Gas** level. For the MQ-7, 400 ppm of carbon monoxide is enough. AO rises past the dial’s level, so DO goes low and the LED lights.',
        tip: 'Select the sensor, then raise **Gas** while the Circuit runs. If the LED never lights, turn its **Sensitivity** up.',
        check: [current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'no-gas' })],
        play: [{ stimulus: ['sensor', 'gas', 400] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **MQ-7**, **MQ-135** or **MQ-3** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-plus': 'The sensor’s **VCC** must share a column with the red wire.',
      'gnd-not-to-minus': 'The sensor’s **GND** must share a column with the black wire.',
      'do-not-to-led': 'The sensor’s **DO** must share a column with the LED’s short leg.',
      'led-dark':
        'The LED is lit, but there is no gas. Keep it running: the heater takes up to 30 seconds to warm up.',
      'still-warming':
        'The LED is still lit. Keep it running until the heater has warmed up, and check that the sensor’s **Gas** is low.',
      'led-lit': 'The LED current is not right yet.',
      'no-gas':
        'The LED is dark. Select the sensor and raise its **Gas**. If it still stays dark, turn its **Sensitivity** up.',
    },
    deeper: {
      'heated-bead':
        'Inside each MQ sensor is a small bead of tin oxide, kept hot by a heater. Clean air makes the bead a poor conductor. The gas it is made for lets current through more easily, so AO rises. The heater takes about 150 mA, so these sensors drain a battery fast.',
      'which-gas':
        'The MQ-7 is tuned for carbon monoxide and the MQ-3 for alcohol. The MQ-135 reacts to several gases that build up in a stuffy room. The MQ-3’s bead has a much higher resistance, so its module uses a 200 kΩ load resistor instead of 10 kΩ.',
    },
  },
];
