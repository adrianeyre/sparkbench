import type { PartSpec, TemplateSpec } from '../layout';
import { button, part } from './parts';

/**
 * Templates for the audio modules (#287): the ISD1820 voice recorder on its
 * own buttons and as a board's talking doorbell, the MAX98357 I2S amplifier
 * (ESP_I2S in C, machine.I2S in MicroPython) and the VS1053 MP3 decoder
 * (Adafruit_VS1053 in C, the `vs1053_syn` driver in MicroPython).
 */

const TOPIC = 'sound-and-music';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

/** An Uno-style board on the 5 V battery, with these Pins too. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { '5V': '+', GND: '-', ...pins }),
  program,
});

/** An ESP32-style board on the 5 V battery (into VIN), with these Pins too. */
const esp32 = (
  program: string,
  pins: Readonly<Record<string, string>>,
  programLanguage: 'c' | 'python' = 'c',
): PartSpec => ({
  ...part('board', 'esp32-board', { GND_2: '-', ...pins }),
  program,
  programLanguage,
});

/** The ESP32's I2S Pins here, on its breadboard-side row: GPIO 21 BCLK, 22 LRC (word select), 23 DIN. */
const ESP32_I2S = { D21: 'bclk', D22: 'lrc', D23: 'din' } as const;

/** A MAX98357 on the 5 V rail, its GAIN and SD left open (9 dB, both channels mixed). */
const amplifier = (): PartSpec =>
  part('amp', 'max98357', { lrc: 'lrc', bclk: 'bclk', din: 'din', gnd: '-', vin: '+' });

/** A VS1053 board on `vcc`, its SPI and control Pins on the nets of the same names. */
const decoder = (vcc: string): PartSpec =>
  part('mp3', 'vs1053', {
    vcc,
    gnd: '-',
    sck: 'sck',
    miso: 'miso',
    mosi: 'mosi',
    xcs: 'xcs',
    xdcs: 'xdcs',
    sdcs: 'sdcs',
    dreq: 'dreq',
    xrst: 'xrst',
  });

// ---- Programs ----------------------------------------------------------------------------

const DOORBELL_C = `// A talking doorbell: an ISD1820 records a 2 second message, then the
// doorbell button (D2) plays it once with a pulse on PLAYE (D4).
const int BELL = 2;
const int REC = 3;
const int PLAYE = 4;

void setup() {
  Serial.begin(9600);
  pinMode(BELL, INPUT_PULLUP);
  pinMode(REC, OUTPUT);
  pinMode(PLAYE, OUTPUT);
  Serial.println("Recording...");
  digitalWrite(REC, HIGH);   // hold REC to record what the microphone hears
  delay(2000);
  digitalWrite(REC, LOW);
  Serial.println("Ready: press the doorbell");
}

void loop() {
  if (digitalRead(BELL) == LOW) {
    Serial.println("Ding dong!");
    digitalWrite(PLAYE, HIGH);   // a short pulse plays the whole message
    delay(10);
    digitalWrite(PLAYE, LOW);
    delay(2500);   // let it finish before it can start again
  }
}
`;

const TONE_C = `#include <ESP_I2S.h>

// An ESP32 sends sound to a MAX98357 amplifier over I2S:
// BCLK on GPIO 21, LRC on GPIO 22, DIN on GPIO 23.
I2SClass i2s;
const int RATE = 8000;
uint8_t buffer[400];

// Fills the buffer with 200 samples of a square wave: half HIGH, half LOW.
void makeNote(int hz) {
  int half = RATE / hz / 2;
  for (int i = 0; i < 200; i++) {
    int sample = ((i / half) % 2 == 0) ? 4000 : -4000;
    buffer[2 * i] = sample & 0xFF;          // low byte first
    buffer[2 * i + 1] = (sample >> 8) & 0xFF;
  }
}

void playNote(int hz, int ms) {
  makeNote(hz);
  for (int sent = 0; sent < ms; sent += 25) {
    i2s.write(buffer, 400);   // 200 samples at 8000 a second: 25 ms
  }
}

void setup() {
  Serial.begin(115200);
  i2s.setPins(21, 22, 23);
  if (!i2s.begin(I2S_MODE_STD, RATE, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO)) {
    Serial.println("I2S failed");
    while (1) {}
  }
  Serial.println("Ding dong");
}

void loop() {
  playNote(800, 400);   // ding
  playNote(400, 600);   // dong
  delay(1000);
}
`;

const TONE_PY = `from machine import I2S, Pin
import time

# An ESP32 sends sound to a MAX98357 amplifier over I2S:
# BCLK on GPIO 21, LRC (word select) on GPIO 22, DIN on GPIO 23.
amp = I2S(0, sck=Pin(21), ws=Pin(22), sd=Pin(23), mode=I2S.TX,
          bits=16, format=I2S.MONO, rate=8000, ibuf=4000)

def note(hz):
    # 200 samples of a square wave, two bytes each, low byte first.
    half = 8000 // hz // 2
    buf = bytearray(400)
    for i in range(200):
        v = 4000 if (i // half) % 2 == 0 else -4000
        buf[2 * i] = v & 0xFF
        buf[2 * i + 1] = (v >> 8) & 0xFF
    return buf

ding = note(800)
dong = note(400)
print('Ding dong')
while True:
    for i in range(16):
        amp.write(ding)
    for i in range(24):
        amp.write(dong)
    time.sleep(1)
`;

const PLAYER_C = `#include <SPI.h>
#include <SD.h>
#include <Adafruit_VS1053.h>

// A VS1053 MP3 decoder board: XRST on D9, XCS on D10, XDCS on D8,
// DREQ on D3 and the microSD card's CS on D4.
Adafruit_VS1053_FilePlayer player(9, 10, 8, 3, 4);

void setup() {
  Serial.begin(9600);
  if (!player.begin()) {
    Serial.println("No VS1053: check the SPI wires");
    while (1) {}
  }
  if (!SD.begin(4)) {
    Serial.println("No card");
    while (1) {}
  }
  player.setVolume(10, 10);   // lower numbers are louder
  Serial.println("Playing track001.mp3");
  player.startPlayingFile("/track001.mp3");
}

void loop() {
  if (player.stopped()) {
    Serial.println("Playing track003.mp3");
    player.playFullFile("/track003.mp3");
    Serial.println("Done");
    while (1) {}
  }
  delay(100);
}
`;

const PLAYER_PY = `from machine import SPI, Pin
from vs1053_syn import VS1053

# A VS1053 MP3 decoder board on SPI 2: SCK GPIO 18, MOSI 23, MISO 19.
# XRST 21, DREQ 22, XDCS 15, XCS 5 and the microSD card's CS 4.
spi = SPI(2, sck=Pin(18), mosi=Pin(23), miso=Pin(19))
player = VS1053(spi, Pin(21, Pin.OUT), Pin(22, Pin.IN), Pin(15, Pin.OUT),
                Pin(5, Pin.OUT), Pin(4, Pin.OUT))
player.volume(-10, -10)   # in dB: 0 is loudest
print('VS1053 version', player.version())
for name in ('track001.mp3', 'track004.mp3'):
    print('Playing', name)
    player.play('/fc/' + name)
print('Done')
`;

export const AUDIO_MODULES: readonly TemplateSpec[] = [
  {
    id: 'isd1820-voice-recorder',
    topic: TOPIC,
    title: 'Record and play back: the ISD1820',
    summary:
      'An ISD1820 voice recorder keeps up to 10 seconds of sound. Hold REC to record what its microphone hears, then press PLAYE to hear it again.',
    run: 'Press **Run**, then hold the left button for a few seconds: the module records. Press the right button: it plays the message back once. Select the module to change the sound its microphone hears.',
    supply: FIVE_VOLTS,
    parts: [
      part('recorder', 'isd1820', { vcc: '+', gnd: '-', rec: 'rec', playe: 'playe' }),
      button('rec-button', '+', 'rec'),
      button('play-button', '+', 'playe'),
    ],
  },
  {
    id: 'isd1820-talking-doorbell',
    topic: TOPIC,
    title: 'A talking doorbell',
    summary:
      'A board holds REC on an ISD1820 for 2 seconds to record a message. When the doorbell button is pressed, a pulse on PLAYE plays the message.',
    run: 'Press **Run** and open the **Serial monitor**. Wait for “Ready”, then press the button: the module plays its message once.',
    supply: FIVE_VOLTS,
    parts: [
      uno(DOORBELL_C, { D2: 'bell', D3: 'rec', D4: 'playe' }),
      button('doorbell', 'bell', '-'),
      part('recorder', 'isd1820', { vcc: '+', gnd: '-', rec: 'rec', playe: 'playe' }),
    ],
  },
  {
    id: 'esp32-max98357-chime',
    topic: TOPIC,
    title: 'Digital sound: the MAX98357 amplifier',
    summary:
      'An ESP32 sends sound as numbers over I2S, three wires: BCLK, LRC and DIN. A MAX98357 turns the numbers into a loud signal for its speaker.',
    run: 'Press **Run** and turn the sound on: the board plays a two-note chime every second. Wire SD to GND to switch the amplifier off.',
    supply: FIVE_VOLTS,
    parts: [esp32(TONE_C, ESP32_I2S), amplifier()],
  },
  {
    id: 'esp32-max98357-python',
    topic: TOPIC,
    title: 'Python: a MAX98357 on I2S',
    summary:
      'machine.I2S sends the samples of a two-note chime from an ESP32 to a MAX98357 amplifier: BCLK, LRC (word select) and DIN.',
    run: 'Press **Run** and turn the sound on: the board plays the chime again and again.',
    supply: FIVE_VOLTS,
    parts: [esp32(TONE_PY, ESP32_I2S, 'python'), amplifier()],
  },
  {
    id: 'vs1053-mp3-player',
    topic: TOPIC,
    title: 'An MP3 player: the VS1053',
    summary:
      'A VS1053 decodes MP3 files from its microSD card. Adafruit_VS1053 starts a track over SPI, and the board feeds it while it plays.',
    run: 'Press **Run**, turn the sound on and open the **Serial monitor**: the module plays a doorbell chime, then a longer tune.',
    supply: FIVE_VOLTS,
    parts: [
      uno(PLAYER_C, {
        D13: 'sck',
        D11: 'mosi',
        D12: 'miso',
        D10: 'xcs',
        D8: 'xdcs',
        D4: 'sdcs',
        D3: 'dreq',
        D9: 'xrst',
      }),
      decoder('+'),
    ],
  },
  {
    id: 'esp32-vs1053-python',
    topic: TOPIC,
    title: 'Python: a VS1053 MP3 player',
    summary:
      'The vs1053_syn driver talks to a VS1053 on SPI from an ESP32: it reads the chip’s version, then plays two tracks from the card, one after the other.',
    run: 'Press **Run**, turn the sound on and open the **Serial monitor**: each track plays to its end before the next one starts.',
    supply: FIVE_VOLTS,
    parts: [
      esp32(
        PLAYER_PY,
        {
          D18: 'sck',
          D23: 'mosi',
          D19: 'miso',
          D5: 'xcs',
          D15: 'xdcs',
          D4: 'sdcs',
          D22: 'dreq',
          D21: 'xrst',
          '3V3': 'v33',
        },
        'python',
      ),
      decoder('v33'),
    ],
  },
];
