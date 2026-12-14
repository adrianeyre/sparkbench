/**
 * Missions: audio modules (#287). A talking doorbell (an ISD1820 the board
 * records on and plays back), a chime through a MAX98357 I2S amplifier and
 * an MP3 jukebox on a VS1053. They come after every earlier Mission
 * (`index.ts`), so no earlier Mission moves.
 */
import { button, part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, pin, PLUS, sameNet, serialContains, type MissionSpec } from './types';

const topic = 'microcontroller-boards';

/** An Uno-style board on the battery, its 5 V Pin on `v5`. */
const uno = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});

const U = (id: string) => pin('microcontroller', id);
const E = (id: string) => pin('esp32-board', id);
const REC = (id: string) => pin('isd1820', id);
const AMP = (id: string) => pin('max98357', id);
const MP3 = (id: string) => pin('vs1053', id);

// ---- 1. A talking doorbell --------------------------------------------------------

const DOORBELL_C = `// A talking doorbell: the ISD1820 records for 2 seconds (REC on D3),
// then each press of the doorbell (D2) plays the message (PLAYE on D4).
const int BELL = 2;
const int REC = 3;
const int PLAYE = 4;

void setup() {
  Serial.begin(9600);
  pinMode(BELL, INPUT_PULLUP);
  pinMode(REC, OUTPUT);
  pinMode(PLAYE, OUTPUT);
  Serial.println("Recording...");
  digitalWrite(REC, HIGH);
  delay(2000);
  digitalWrite(REC, LOW);
  Serial.println("Ready");
}

void loop() {
  if (digitalRead(BELL) == LOW) {
    Serial.println("Ding dong!");
    digitalWrite(PLAYE, HIGH);
    delay(10);
    digitalWrite(PLAYE, LOW);
    delay(2500);
  }
}
`;

// ---- 2. A chime on I2S ------------------------------------------------------------

const CHIME_C = `#include <ESP_I2S.h>

// BCLK on GPIO 21, LRC on GPIO 22 and DIN on GPIO 23 go to the MAX98357.
I2SClass i2s;
uint8_t buffer[400];

void playNote(int hz, int ms) {
  int half = 8000 / hz / 2;
  for (int i = 0; i < 200; i++) {
    int sample = ((i / half) % 2 == 0) ? 4000 : -4000;
    buffer[2 * i] = sample & 0xFF;
    buffer[2 * i + 1] = (sample >> 8) & 0xFF;
  }
  for (int sent = 0; sent < ms; sent += 25) {
    i2s.write(buffer, 400);
  }
}

void setup() {
  Serial.begin(115200);
  i2s.setPins(21, 22, 23);
  i2s.begin(I2S_MODE_STD, 8000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
}

void loop() {
  Serial.println("Ding");
  playNote(800, 400);
  Serial.println("Dong");
  playNote(400, 600);
  delay(1000);
}
`;

// ---- 3. An MP3 jukebox ------------------------------------------------------------

const JUKEBOX_C = `#include <SPI.h>
#include <SD.h>
#include <Adafruit_VS1053.h>

// XRST D9, XCS D10, XDCS D8, DREQ D3 and the card's CS on D4.
Adafruit_VS1053_FilePlayer player(9, 10, 8, 3, 4);

void setup() {
  Serial.begin(9600);
  if (!player.begin()) {
    Serial.println("No VS1053");
    while (1) {}
  }
  Serial.println("VS1053 found");
  if (!SD.begin(4)) {
    Serial.println("No card");
    while (1) {}
  }
  player.setVolume(10, 10);   // lower is louder
  Serial.println("Playing track 1");
  player.playFullFile("/track001.mp3");   // waits until the track ends
  Serial.println("Playing track 2");
  player.playFullFile("/track002.mp3");
  Serial.println("Playing track 3");
  player.playFullFile("/track003.mp3");
  Serial.println("The end");
}

void loop() {}
`;

const decoderPins = {
  vcc: 'v5',
  gnd: '-',
  sck: 'sck',
  miso: 'miso',
  mosi: 'mosi',
  xcs: 'xcs',
  xdcs: 'xdcs',
  sdcs: 'card',
  dreq: 'dreq',
  xrst: 'xrst',
} as const;

export const AUDIO_MODULE_MISSIONS: MissionSpec[] = [
  {
    id: 'talking-doorbell',
    topic,
    title: 'Talking doorbell',
    summary:
      'Make a doorbell that speaks. An ISD1820 voice recorder keeps a short message, and the board plays it each time someone presses the bell.',
    complete:
      'Your doorbell talks. The ISD1820 stores the sound in its own memory, so the board only has to give it a short pulse on PLAYE to hear the message again.',
    parts: [
      uno(DOORBELL_C, { D2: 'bell', D3: 'rec', D4: 'playe' }),
      part('recorder', 'isd1820', { vcc: 'v5', gnd: '-', rec: 'rec', playe: 'playe' }),
      button('doorbell', 'bell', '-'),
    ],
    steps: [
      {
        id: 'add-recorder',
        text: 'The board’s Program records a message, then plays it when the doorbell is pressed. Select the board to read it.\n\nAdd the **ISD1820** voice recorder. Power it: **VCC** to **5V** and **GND** to **GND**. Then **REC** to **D3** and **PLAYE** to **D4**. Press **Run**: the board records for 2 seconds, then says “Ready”.',
        add: ['recorder'],
        check: [
          exists('needs-recorder', 'isd1820'),
          sameNet('recorder-not-powered', REC('vcc'), U('5V')),
          sameNet('recorder-not-powered', REC('gnd'), U('GND')),
          sameNet('rec-not-wired', REC('rec'), U('D3')),
          sameNet('playe-not-wired', REC('playe'), U('D4')),
          serialContains('not-ready', 'Ready'),
        ],
        play: [{ run: 2.3 }],
      },
      {
        id: 'add-bell',
        text: 'Add a **push button** for the doorbell: one leg to **D2**, the other to **GND**. **Run**, wait for “Ready”, then press it: the recorder plays its message.',
        add: ['doorbell'],
        check: [
          sameNet('bell-not-wired', pin('push-button', '1'), U('D2')),
          sameNet('bell-not-wired', pin('push-button', '2'), U('GND')),
          serialContains('no-ding', 'Ding dong!'),
        ],
        play: [{ run: 2.3 }, { stimulus: ['doorbell', 'pressed', true] }, { run: 2.6 }],
      },
    ],
    hints: {
      'needs-recorder':
        'Drag an **ISD1820** from the **Parts** drawer (it is with the sound parts).',
      'recorder-not-powered': 'Wire the recorder’s **VCC** to **5V** and its **GND** to **GND**.',
      'rec-not-wired':
        'The board holds **REC** HIGH to record: wire **REC** to **D3**, the Pin the Program uses.',
      'playe-not-wired': 'A short pulse on **PLAYE** plays the message: wire **PLAYE** to **D4**.',
      'not-ready':
        'Press **Run** and wait a little over 2 seconds: the board says “Ready” when it has recorded.',
      'bell-not-wired':
        'The button goes between **D2** and **GND**. The Program turns on D2’s pull-up, so a press reads LOW.',
      'no-ding':
        'Wait for “Ready”, then press the button. If nothing happens, check the button is on **D2** and **GND**.',
    },
    deeper: {
      'how-it-records':
        'The ISD1820 keeps sound as tiny charges in memory cells, a little like a camera keeps light. It holds up to 10 seconds, and it keeps the message when the power goes off.',
      'edge-or-level':
        '**PLAYE** is edge-triggered: one short pulse plays the whole message. **PLAYL** is level-triggered: it plays only while you hold it HIGH.',
    },
  },
  {
    id: 'i2s-chime',
    topic,
    title: 'A chime in numbers',
    summary:
      'Send sound as numbers. An ESP32 sends a two-note chime over I2S to a MAX98357, which drives a speaker loud enough for a room.',
    complete:
      'The chime plays. The ESP32 sends 8000 numbers a second on DIN, ticking BCLK for each bit; LRC says which channel each number is for, and the MAX98357 turns them into sound.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      {
        ...part('board', 'esp32-board', { GND_2: '-', D21: 'bclk', D22: 'lrc', D23: 'din' }),
        program: CHIME_C,
      },
      part('amp', 'max98357', { lrc: 'lrc', bclk: 'bclk', din: 'din', gnd: 'amp-gnd', vin: '+' }),
    ],
    steps: [
      {
        id: 'add-amplifier',
        text: 'The ESP32’s Program sends a chime over **I2S**. Select the board to read it.\n\nAdd the **MAX98357** amplifier. Wire **VIN** to the battery’s **+**, then the three I2S wires: **BCLK** to **D21**, **LRC** to **D22** and **DIN** to **D23**. Leave its **GND** for now.',
        add: ['amp'],
        check: [
          exists('needs-amplifier', 'max98357'),
          sameNet('amp-not-powered', AMP('vin'), PLUS),
          sameNet('clocks-not-wired', AMP('bclk'), E('D21')),
          sameNet('clocks-not-wired', AMP('lrc'), E('D22')),
          sameNet('data-not-wired', AMP('din'), E('D23')),
        ],
      },
      {
        id: 'share-ground',
        text: 'With no ground, the amplifier has no return path and can’t tell HIGH from LOW. Add a **Wire** from its **GND** to the **−** rail, where the ESP32’s GND is. Press **Run** and turn the sound on.',
        link: [['amp-gnd', '-']],
        check: [
          sameNet('no-common-ground', AMP('gnd'), E('GND_2')),
          serialContains('no-chime', 'Dong'),
        ],
        play: [{ run: 0.6 }],
      },
    ],
    hints: {
      'needs-amplifier':
        'Drag a **MAX98357** from the **Parts** drawer (it is with the sound parts).',
      'amp-not-powered': 'Wire the amplifier’s **VIN** to the battery’s **+** rail.',
      'no-common-ground':
        'Wire the amplifier’s **GND** to the **−** rail. The ESP32’s GND is there too, so they share a ground.',
      'clocks-not-wired':
        '**BCLK** (the bit clock) goes to **D21** and **LRC** (left or right) to **D22**. Swapped, the amplifier hears nothing.',
      'data-not-wired': '**DIN** carries the numbers: wire it to **D23**.',
      'no-chime': 'Press **Run** and wait half a second for “Dong” in the Serial monitor.',
    },
    deeper: {
      'why-digital':
        'A wire carrying sound as a voltage picks up hum and hiss. I2S sends the sound as numbers instead, so it arrives exactly as it left. Only the amplifier turns it back into a voltage.',
      'class-d':
        'The MAX98357 is a class D amplifier: it switches its output fully on and off very fast. The speaker averages the pulses into sound, and little power is wasted as heat.',
    },
  },
  {
    id: 'mp3-jukebox',
    topic,
    title: 'An MP3 jukebox',
    summary:
      'Play music files. A VS1053 decodes MP3 tracks from its microSD card, and the board picks the tracks over SPI.',
    complete:
      'Your jukebox plays all three tracks. The VS1053 does the hard work of decoding; the board only sends it the file, a little at a time, whenever DREQ says it is ready for more.',
    parts: [
      uno(JUKEBOX_C, {
        D13: 'sck',
        D11: 'mosi',
        D12: 'miso',
        D10: 'xcs',
        D8: 'xdcs',
        D4: 'sdcs',
        D3: 'dreq',
        D9: 'xrst',
      }),
      part('mp3', 'vs1053', decoderPins),
    ],
    steps: [
      {
        id: 'add-decoder',
        text: 'The board’s Program plays three tracks on a **VS1053**. Select the board to read it.\n\nAdd the **VS1053** board. Power it: **VCC** to **5V** and **GND** to **GND**. Then SPI: **SCK** to **D13**, **MOSI** to **D11** and **MISO** to **D12**. Then its control Pins: **XCS** to **D10**, **XDCS** to **D8**, **DREQ** to **D3** and **XRST** to **D9**. Press **Run**: the board finds the chip, but not the card.',
        add: ['mp3'],
        check: [
          exists('needs-decoder', 'vs1053'),
          sameNet('decoder-not-powered', MP3('vcc'), U('5V')),
          sameNet('decoder-not-powered', MP3('gnd'), U('GND')),
          sameNet('decoder-not-on-spi', MP3('sck'), U('D13')),
          sameNet('decoder-not-on-spi', MP3('mosi'), U('D11')),
          sameNet('decoder-not-on-spi', MP3('miso'), U('D12')),
          sameNet('controls-not-wired', MP3('xcs'), U('D10')),
          sameNet('controls-not-wired', MP3('xdcs'), U('D8')),
          sameNet('controls-not-wired', MP3('dreq'), U('D3')),
          sameNet('controls-not-wired', MP3('xrst'), U('D9')),
          serialContains('not-found', 'VS1053 found'),
        ],
        play: [{ run: 0.5 }],
      },
      {
        id: 'add-card-select',
        text: 'The microSD card has its own chip select. Add a **Wire** from **SDCS** to **D4** and **Run** again: the tracks play one after another.',
        link: [['card', 'sdcs']],
        check: [
          sameNet('card-not-wired', MP3('sdcs'), U('D4')),
          serialContains('not-playing', 'Playing track 2'),
        ],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'needs-decoder': 'Drag a **VS1053** from the **Parts** drawer (it is with the sound parts).',
      'decoder-not-powered': 'Wire **VCC** to **5V** and **GND** to **GND**.',
      'decoder-not-on-spi':
        'Three SPI wires: **SCK** to **D13**, **MOSI** to **D11** and **MISO** to **D12**. MOSI is data out of the board, so it goes to the module’s MOSI.',
      'controls-not-wired':
        '**XCS** (commands) to **D10**, **XDCS** (sound data) to **D8**, **DREQ** to **D3** and **XRST** to **D9**.',
      'card-not-wired':
        'The microSD card has its own chip select: wire **SDCS** to **D4**, or the board can’t find the files.',
      'not-found':
        'The board can’t talk to the VS1053. Check the three SPI wires and **XCS**: a swapped MOSI and MISO loses every answer.',
      'not-playing':
        'Wait 3 seconds: the first track must end before track 2 starts. If it says “No card”, check **SDCS** on **D4**.',
    },
    deeper: {
      'what-mp3-is':
        'An MP3 file keeps only the parts of a sound people can hear well, so it is about ten times smaller. Turning it back into sound takes lots of maths: the VS1053 has a chip just for that.',
      'two-chip-selects':
        'The VS1053 listens on two chip selects: **XCS** for commands, like the volume, and **XDCS** for the music itself. The card has a third, so three devices share one set of SPI wires.',
    },
  },
];
