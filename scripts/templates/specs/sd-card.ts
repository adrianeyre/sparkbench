import type { TemplateSpec } from '../layout';
import { ledWithResistor, part, pot } from './parts';

/**
 * Templates for the microSD card module (#248, ADR-0107): a data logger that
 * writes a knob's reading to a file on the card, in C with the Arduino `SD`
 * library on the Nano-style board and in MicroPython with `sdcard` and `os`
 * on the Pico-style board. The files show in the SD card panel.
 */

const LOGGER_C = `#include <SPI.h>
#include <SD.h>

// A data logger: every 2 seconds the knob on A0 is added to log.csv on the
// microSD card. CS is on D4; SCK, MOSI and MISO are the SPI Pins D13, D11, D12.
const int CS = 4;
const int LED = 7;
bool ready = false;

void setup() {
  Serial.begin(9600);
  pinMode(LED, OUTPUT);
  ready = SD.begin(CS);
  if (!ready) {
    Serial.println("No SD card: check the wiring");
    return;
  }
  File f = SD.open("log.csv", FILE_WRITE);
  if (f) {
    f.println("seconds,knob");
    f.close();
  }
  Serial.println("Logging to log.csv");
}

void loop() {
  if (ready) {
    int knob = analogRead(A0);
    // FILE_WRITE adds to the end. The text reaches the card at close().
    File f = SD.open("log.csv", FILE_WRITE);
    if (f) {
      f.print(millis() / 1000);
      f.print(",");
      f.println(knob);
      f.close();
      Serial.print("Logged ");
      Serial.println(knob);
      digitalWrite(LED, HIGH);
    }
  }
  delay(100);
  digitalWrite(LED, LOW);
  delay(1900);
}
`;

const LOGGER_PY = `from machine import ADC, Pin, SPI
import sdcard, os, time

# A data logger: every 2 seconds the knob on GP26 is added to log.csv on the
# microSD card, mounted at /sd. SPI0: SCK GP18, MOSI GP19, MISO GP16; CS GP17.
spi = SPI(0, baudrate=1000000, sck=Pin(18), mosi=Pin(19), miso=Pin(16))
sd = sdcard.SDCard(spi, Pin(17, Pin.OUT))
os.mount(sd, '/sd')
knob = ADC(26)
led = Pin(15, Pin.OUT)

with open('/sd/log.csv', 'w') as f:
    f.write('seconds,knob\\n')
print('Logging to /sd/log.csv')

start = time.ticks_ms()
while True:
    value = knob.read_u16()
    seconds = time.ticks_diff(time.ticks_ms(), start) // 1000
    # 'a' adds to the end. The text reaches the card when the file is closed.
    with open('/sd/log.csv', 'a') as f:
        f.write(str(seconds) + ',' + str(value) + '\\n')
    print('Logged', value)
    led.on()
    time.sleep(0.1)
    led.off()
    time.sleep(1.9)
`;

export const SD_CARD: readonly TemplateSpec[] = [
  {
    id: 'sd-card-logger',
    topic: 'sensors',
    title: 'microSD card data logger',
    summary:
      'A board writes a knob’s reading to log.csv on a microSD card every 2 seconds, with the Arduino SD library over SPI. The LED blinks at each line.',
    run: 'Press **Run** and open the **SD card** panel: log.csv gets a new line every 2 seconds. Turn the knob and watch the numbers change. Select log.csv to read it, or download it.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D13: 'sck',
          D11: 'mosi',
          D12: 'miso',
          D4: 'cs',
          A0: 'knob',
          D7: 'blink',
        }),
        program: LOGGER_C,
      },
      part('card', 'microsd-module', {
        gnd: '-',
        vcc: 'v5',
        miso: 'miso',
        mosi: 'mosi',
        sck: 'sck',
        cs: 'cs',
      }),
      pot('knob', 'v5', 'knob', '-'),
      ...ledWithResistor('led', 'blink', '-', 'green', 330),
    ],
  },
  {
    id: 'pico-sd-card-logger',
    topic: 'sensors',
    title: 'Pico microSD logger in Python',
    summary:
      'A Pico-style board mounts a microSD card with the sdcard MicroPython driver and os.mount, then adds a knob’s reading to /sd/log.csv every 2 seconds.',
    run: 'Press **Run** and open the **SD card** panel: log.csv gets a new line every 2 seconds. Turn the knob and watch the numbers change. The card module is powered from VBUS (5 V).',
    parts: [
      {
        ...part('pico', 'pico-board', {
          GND: '-',
          VBUS: 'v5',
          '3V3': 'v33',
          GP18: 'sck',
          GP19: 'mosi',
          GP16: 'miso',
          GP17: 'cs',
          GP26: 'knob',
          GP15: 'blink',
        }),
        program: LOGGER_PY,
        programLanguage: 'python',
      },
      part('card', 'microsd-module', {
        gnd: '-',
        vcc: 'v5',
        miso: 'miso',
        mosi: 'mosi',
        sck: 'sck',
        cs: 'cs',
      }),
      pot('knob', 'v33', 'knob', '-'),
      ...ledWithResistor('led', 'blink', '-', 'green', 100),
    ],
  },
];
