/**
 * The microSD card Mission (#248, ADR-0107): a greenhouse logger that writes
 * the temperature to a file on the card every 10 seconds. The card's files
 * live in the Run, so the check looks at what the Run wrote.
 */
import { part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, pin, sameNet, sdCardHolds, type MissionSpec } from './types';

const topic = 'sensors';

/** The Pico-style board on its own USB: GND on `-`, 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});

const P = (id: string) => pin('pico-board', id);

const LOGGER_PY = `from machine import Pin, SPI
import dht, sdcard, os, time

# A greenhouse logger: a DHT22 on GP15 and a microSD card on SPI0.
sensor = dht.DHT22(Pin(15))
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
sd = sdcard.SDCard(spi, Pin(17, Pin.OUT))
os.mount(sd, '/sd')

# 'w' starts a new file, with a heading line.
with open('/sd/temp.csv', 'w') as f:
    f.write('seconds,celsius\\n')

seconds = 0
while True:
    sensor.measure()
    temp = sensor.temperature()
    # 'a' adds a line to the end. It reaches the card when the file closes.
    with open('/sd/temp.csv', 'a') as f:
        f.write(str(seconds) + ',' + str(temp) + '\\n')
    print(seconds, 's:', temp, 'C')
    seconds += 10
    time.sleep(10)
`;

const LOGGER_C = `#include <SPI.h>
#include <SD.h>
#include <DHT.h>

// A greenhouse logger: a DHT22 on GP15 and a microSD card on SPI0.
DHT sensor(15, DHT22);
int seconds = 0;

void setup() {
  Serial.begin(115200);
  sensor.begin();
  if (!SD.begin(17)) {
    Serial.println("No SD card: check the wiring");
  }
  // FILE_WRITE adds to the end, so start a new file by removing the old one.
  SD.remove("temp.csv");
  File f = SD.open("temp.csv", FILE_WRITE);
  if (f) {
    f.println("seconds,celsius");
    f.close();
  }
}

void loop() {
  float temp = sensor.readTemperature();
  // The line reaches the card at close().
  File f = SD.open("temp.csv", FILE_WRITE);
  if (f) {
    f.print(seconds);
    f.print(",");
    f.println(temp, 1);
    f.close();
  }
  Serial.print(seconds);
  Serial.print(" s: ");
  Serial.print(temp, 1);
  Serial.println(" C");
  seconds += 10;
  delay(10000);
}
`;

export const SD_CARD_MISSIONS: MissionSpec[] = [
  {
    id: 'log-the-temperature',
    topic,
    title: 'Log the temperature every 10 seconds',
    summary:
      'A greenhouse needs a record of how warm it gets. Write the temperature to a file on a microSD card every 10 seconds.',
    complete:
      'The greenhouse has its log. Each line is a time and a temperature, split by a comma: a CSV file that a spreadsheet can open.',
    parts: [
      pico(LOGGER_PY, {
        GP15: 'data',
        GP18: 'sck',
        GP19: 'mosi',
        GP16: 'miso',
        GP17: 'cs',
      }),
      part('card', 'microsd-module', {
        gnd: '-',
        vcc: 'v5',
        miso: 'miso',
        mosi: 'mosi',
        sck: 'sck',
        cs: 'cs',
      }),
      part('sensor', 'dht22', { vcc: 'v3', data: 'data', gnd: '-' }),
    ],
    programs: { pico: { python: LOGGER_PY, c: LOGGER_C } },
    steps: [
      {
        id: 'add-card',
        text: 'The board’s **Python** Program reads a **DHT22** and adds a line to **temp.csv** every 10 seconds. Select the board to read it.\n\nAdd the **microSD card module**. Wire **VCC** to **VBUS** (5 V) and **GND** to **GND**. It talks over **SPI**: **SCK** to **GP18**, **MOSI** to **GP19**, **MISO** to **GP16** and **CS** to **GP17**.',
        add: ['card'],
        check: [
          exists('needs-card', 'microsd-module'),
          sameNet('card-not-powered', pin('microsd-module', 'vcc'), P('VBUS')),
          sameNet('card-not-powered', pin('microsd-module', 'gnd'), P('GND')),
          sameNet('card-not-wired', pin('microsd-module', 'sck'), P('GP18')),
          sameNet('card-not-wired', pin('microsd-module', 'mosi'), P('GP19')),
          sameNet('card-not-wired', pin('microsd-module', 'miso'), P('GP16')),
          sameNet('card-not-wired', pin('microsd-module', 'cs'), P('GP17')),
        ],
      },
      {
        id: 'add-sensor',
        text: 'Add the **DHT22**. Wire **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
        add: ['sensor'],
        check: [
          sameNet('sensor-not-wired', pin('dht22', 'vcc'), P('3V3')),
          sameNet('sensor-not-wired', pin('dht22', 'data'), P('GP15')),
          sameNet('sensor-not-wired', pin('dht22', 'gnd'), P('GND')),
        ],
      },
      {
        id: 'log-it',
        text: 'Press **Run** and open the **SD card** panel. Every 10 seconds **temp.csv** gets a new line. Keep it running for half a minute.',
        tip: 'Press **Run**, open the **SD card** panel and wait half a minute.',
        check: [sdCardHolds('log-short', 'temp.csv', 4, undefined, 'microsd-module')],
        play: [{ run: 21 }],
      },
      {
        id: 'warm-up',
        text: 'The sun comes out. Select the DHT22 and set its **Temperature** to **30**. Within 10 seconds a line ending in 30.0 is added to the log.',
        tip: 'Keep it running and set the DHT22’s **Temperature** to 30.',
        check: [sdCardHolds('not-warmer', 'temp.csv', 5, ',30.0', 'microsd-module')],
        play: [{ stimulus: ['sensor', 'temperature', 30] }, { run: 11 }],
      },
    ],
    hints: {
      'needs-card': 'Drag a **microSD card module** from the **Parts** drawer.',
      'card-not-powered':
        'The card module needs **VCC** on **VBUS** (5 V) and **GND** on **GND**. Its regulator makes the 3.3 V the card needs.',
      'card-not-wired':
        'Check the four SPI wires: **SCK** to **GP18**, **MOSI** to **GP19**, **MISO** to **GP16** and **CS** to **GP17**.',
      'sensor-not-wired':
        'The DHT22 needs three wires: **VCC** to **3V3**, **DATA** to **GP15** and **GND** to **GND**.',
      'log-short':
        'temp.csv doesn’t have three readings yet. Keep it running for half a minute. If there is no file, check **MISO**: without it the board can’t hear the card. **Why isn’t it working?** can tell you more.',
      'not-warmer':
        'No line ends in 30.0 yet. Keep it running, set the DHT22’s **Temperature** to 30, and wait 10 seconds.',
    },
    deeper: {
      csv: 'CSV means comma-separated values. Each line is one row, and the commas split it into columns. A spreadsheet opens the file as a table, ready to draw a graph.',
      buffer:
        'A card is written in blocks of 512 bytes. The driver keeps the text in memory until the block is full or the file is closed. Close the file each time, or a power cut loses the last lines.',
      'empty-card':
        'The card here is pretend: its files live in the Run. Press **Reset** and the card is empty again. While it runs, the **SD card** panel can download a file.',
    },
  },
];
