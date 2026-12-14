/**
 * Missions for the #283 sensors, each a small real thing: a weather station
 * with wind and rain (anemometer, rain gauge, wind vane), a fingerprint door
 * lock, a water tester (pH, TDS and turbidity), a loudness meter (a MAX4466
 * or MAX9814 board, then a bare electret capsule), an I2S sound meter
 * (INMP441), a camera night light (OV7670) and a Geiger counter. Their Steps
 * check every one of the #283 Catalogue entries. They come after every
 * other Mission, so the Missions before them keep their numbers.
 */
import { pictureIndex } from '../../src/model';
import { ledWithResistor, part, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import {
  CAMERA_C,
  CAMERA_PY,
  FINGER_C,
  I2S_MIC_PY,
  WATER_C,
  WEATHER_C,
} from '../templates/specs/more-sensors';
import { any, exists, netVoltage, pin, sameNet, serialContains, type MissionSpec } from './types';

const topic = 'sensors';

/** The Nano-style board on the 9 V battery: GND on `-`, its 5 V on `v5`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});
/** The Pico-style board on its own USB: GND on `-`, 3.3 V on `v3`, VBUS (5 V) on `v5`. */
const pico = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('pico', 'pico-board', { GND: '-', '3V3': 'v3', VBUS: 'v5', ...pins }),
  program,
  programLanguage: 'python',
});
const N = (id: string) => pin('microcontroller', id);
const P = (id: string) => pin('pico-board', id);
const ledOn = (reason: string) => netVoltage(reason, pin('led', 'anode'), { min: 1.5 });
const ledOff = (reason: string) => netVoltage(reason, pin('led', 'anode'), { max: 0.5 });

// ---- Programs only the Missions use ---------------------------------------------------

const LOUD_C = `// A loudness meter: a microphone board on A0 and a bare electret
// capsule on A1. Each loop measures how far each one swings in 50 ms.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

int swing(int pin) {
  int low = 1023;
  int high = 0;
  unsigned long start = millis();
  while (millis() - start < 50) {
    int v = analogRead(pin);
    if (v < low) low = v;
    if (v > high) high = v;
  }
  return high - low;
}

void loop() {
  int board = swing(A0);
  int capsule = swing(A1);
  Serial.print("A0 swing ");
  Serial.print(board);
  Serial.print("  A1 swing ");
  Serial.println(capsule);
  // Loud: the LED on D13 lights.
  digitalWrite(13, board > 200);
}
`;

const I2S_PICO_C = `#include <I2S.h>

// An INMP441 on I2S: SCK on GP16, WS on GP17, SD on GP18 (no data out: -1).
void setup() {
  Serial.begin(115200);
  pinMode(15, OUTPUT);
  I2S.setAllPins(16, 17, -1, -1, 18);
  I2S.begin(I2S_PHILIPS_MODE, 16000, 16);
}

void loop() {
  long peak = 0;
  for (int i = 0; i < 256; i++) {
    long left = I2S.read();
    I2S.read();
    if (abs(left) > peak) peak = abs(left);
  }
  Serial.print("Peak ");
  Serial.println(peak);
  digitalWrite(15, peak > 1000);
}
`;

const GEIGER_C = `// A Geiger counter: each particle pulls VIN low for 100 us,
// counted on an interrupt on D2.
volatile unsigned long counts = 0;

void click() {
  counts++;
}

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(2), click, FALLING);
}

void loop() {
  // Count for 5 s, then scale to counts per minute.
  delay(5000);
  noInterrupts();
  unsigned long n = counts;
  counts = 0;
  interrupts();
  unsigned long cpm = n * 12;
  float usvh = cpm / 151.5;
  Serial.print(cpm);
  Serial.print(" CPM  ");
  Serial.print(usvh, 2);
  Serial.println(" uSv/h");
  digitalWrite(13, usvh > 1);
}
`;

const CAMERA_PINS = {
  GP4: 'sda',
  GP5: 'scl',
  GP6: 'd0',
  GP7: 'd1',
  GP8: 'd2',
  GP9: 'd3',
  GP10: 'd4',
  GP11: 'd5',
  GP12: 'd6',
  GP13: 'd7',
  GP14: 'pclk',
  GP15: 'vsync',
  GP16: 'href',
  GP17: 'xclk',
  GP18: 'dark',
};

export const MORE_SENSOR_MISSIONS: MissionSpec[] = [
  // ---- Weather station with wind and rain -----------------------------------------------
  {
    id: 'weather-station-wind-and-rain',
    topic,
    title: 'Weather station with wind and rain',
    summary:
      'Build a weather station for the school garden. It counts the anemometer’s turns for the wind speed, the rain gauge’s tips for the rain, and reads the wind vane for the direction.',
    complete:
      'The weather station works. Two of its sensors are just switches: a magnet closes them as the cups spin or the bucket tips. The board counts the clicks. The vane is a resistor that changes as it turns.',
    parts: [
      nano(WEATHER_C, { D2: 'wind', D3: 'rain', A0: 'vane' }),
      part('anemometer', 'anemometer', { a: 'wind', b: '-' }),
      part('gauge', 'rain-gauge', { a: 'rain', b: '-' }),
      res('pull', 'v5', 'vane', 10_000),
      part('vane', 'wind-vane', { a: 'vane', b: '-' }),
    ],
    steps: [
      {
        id: 'add-anemometer',
        text: 'The board has a **C** Program loaded. Select the board to read it.\n\nAdd the **cup anemometer**. Wire one of its wires to **D2** and the other to **GND**. Press **Run**, select it and set its **Wind speed** to **24 km/h**. Open the **Serial monitor**.',
        add: ['anemometer'],
        check: [
          exists('needs-anemometer', 'anemometer'),
          any('anemometer-not-wired', [
            sameNet('anemometer-not-wired', pin('anemometer', 'a'), N('D2')),
            sameNet('anemometer-not-wired', pin('anemometer', 'b'), N('D2')),
          ]),
          serialContains('no-wind', 'Wind 2'),
        ],
        play: [{ stimulus: ['anemometer', 'wind', 24] }, { run: 2.2 }],
      },
      {
        id: 'add-rain-gauge',
        text: 'Add the **tipping-bucket rain gauge**. Wire one wire to **D3** and the other to **GND**. Press **Run** and set its **Rainfall** to **300 mm/h**: a cloudburst! Each tip of its little bucket is 0.2794 mm of rain.',
        add: ['gauge'],
        check: [
          exists('needs-gauge', 'rain-gauge'),
          any('gauge-not-wired', [
            sameNet('gauge-not-wired', pin('rain-gauge', 'a'), N('D3')),
            sameNet('gauge-not-wired', pin('rain-gauge', 'b'), N('D3')),
          ]),
          serialContains('no-rain', 'Rain so far 0.2'),
        ],
        play: [{ stimulus: ['gauge', 'rain', 300] }, { run: 4.6 }],
      },
      {
        id: 'add-vane',
        text: 'A **10 kΩ resistor** joins **A0** to **5V**. Add the **wind vane**. Wire one wire to **A0** and the other to **GND**. Press **Run** and turn its **Wind direction** to **90°** (east).',
        add: ['vane'],
        check: [
          exists('needs-vane', 'wind-vane'),
          any('vane-not-wired', [
            sameNet('vane-not-wired', pin('wind-vane', 'a'), N('A0')),
            sameNet('vane-not-wired', pin('wind-vane', 'b'), N('A0')),
          ]),
          serialContains('no-direction', 'from 90.0 degrees'),
        ],
        play: [{ stimulus: ['vane', 'direction', 90] }, { run: 1.2 }],
      },
    ],
    hints: {
      'needs-anemometer': 'Drag a **Cup anemometer** from the **Parts** drawer.',
      'anemometer-not-wired':
        'Wire one of the anemometer’s wires to **D2** and the other to **GND**.',
      'no-wind':
        'Press **Run**, then select the anemometer and set its **Wind speed**. The board counts for a second before it prints.',
      'needs-gauge': 'Drag a **Tipping-bucket rain gauge** from the **Parts** drawer.',
      'gauge-not-wired': 'Wire one of the gauge’s wires to **D3** and the other to **GND**.',
      'no-rain':
        'Press **Run**, then select the gauge and set its **Rainfall** to 300 mm/h, and wait a few seconds.',
      'needs-vane': 'Drag a **Wind vane** from the **Parts** drawer.',
      'vane-not-wired': 'Wire one of the vane’s wires to **A0** and the other to **GND**.',
      'no-direction': 'Press **Run**, then select the vane and set its **Wind direction** to 90°.',
    },
    deeper: {
      interrupts:
        'The board counts clicks with an interrupt. Each time D2 falls, it stops what it is doing for a moment and adds one. So it never misses a click, even while it is printing.',
      'vane-ladder':
        'Inside the vane are eight reed switches, each with its own resistor. The magnet on the tail closes one or two of them. So each of the 16 directions has its own resistance, and the board looks up the nearest one.',
    },
  },

  // ---- Fingerprint door lock --------------------------------------------------------------
  {
    id: 'fingerprint-door',
    topic,
    title: 'Fingerprint door lock',
    summary:
      'Make a door that opens for the right finger. Wire an optical fingerprint reader to the board, then try a finger it knows.',
    complete:
      'The door opens for a finger it knows. The reader stores a pattern of each enrolled finger, not a photo. The board only asks: did you find a match, and which one?',
    parts: [
      nano(FINGER_C, { D2: 'ftx', D3: 'frx', D9: 'servo', D7: 'open' }),
      part('servo', 'servo', { gnd: '-', vplus: 'v5', signal: 'servo' }),
      ...ledWithResistor('led', 'open', '-', 'green', 330),
      part('reader', 'fingerprint-sensor', { vin: 'v5', gnd: '-', tx: 'ftx', rx: 'frx' }),
    ],
    steps: [
      {
        id: 'add-reader',
        text: 'The board has a **C** Program, a lock **servo** on D9 and a green LED on D7. Select the board to read the Program.\n\nAdd the **optical fingerprint reader**. Wire **V+** to **5V** and **GND** to **GND**. Its **TX** sends to the board, so it goes to **D2**. Its **RX** listens, so it goes to **D3**. Press **Run** and open the **Serial monitor**.',
        add: ['reader'],
        check: [
          exists('needs-reader', 'fingerprint-sensor'),
          sameNet('reader-not-powered', pin('fingerprint-sensor', 'vin'), N('5V')),
          sameNet('reader-not-wired', pin('fingerprint-sensor', 'tx'), N('D2')),
          sameNet('reader-not-wired', pin('fingerprint-sensor', 'rx'), N('D3')),
          serialContains('no-reader', 'Found the fingerprint reader'),
        ],
        play: [{ run: 1.5 }],
      },
      {
        id: 'open-the-door',
        text: 'Select the reader and set **Finger on the glass** to **Finger A**. The door unlocks for three seconds.',
        tip: 'Select the reader and set **Finger on the glass** to **Finger A**.',
        check: [ledOn('door-locked'), serialContains('door-locked', 'Welcome')],
        play: [{ run: 1.5 }, { stimulus: ['reader', 'fingerprint', 1] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-reader': 'Drag an **Optical fingerprint reader** from the **Parts** drawer.',
      'reader-not-powered': 'Wire the reader’s **V+** to **5V** and **GND** to **GND**.',
      'reader-not-wired':
        'Cross the serial wires: the reader’s **TX** to **D2** and its **RX** to **D3**. Each one’s TX talks to the other’s RX.',
      'no-reader':
        'The board can’t find the reader. Check that TX and RX are not swapped, then press **Run** again.',
      'door-locked':
        'Select the reader and set **Finger on the glass** to **Finger A** or **Finger B**. **Finger C** is not enrolled.',
    },
    deeper: {
      enrol:
        'To enrol a finger, the reader takes two pictures of it, turns each into a pattern of ridge ends and splits, and checks they agree. Then it stores the pattern at a number from 1 to 127.',
    },
  },

  // ---- Water tester ----------------------------------------------------------------------
  {
    id: 'water-tester',
    topic,
    title: 'Is the pond water healthy?',
    summary:
      'Test the school pond. Three probes go in the water: one for acid or alkali (pH), one for what is dissolved in it (TDS) and one for how cloudy it is.',
    complete:
      'The water tester works. Fish like a pH between 6.5 and 8, not too much dissolved in the water, and water clear enough for plants to get light.',
    parts: [
      nano(WATER_C, { A0: 'ph', A1: 'tds', A2: 'ntu' }),
      part('ph', 'ph-sensor', { vcc: 'v5', gnd: '-', po: 'ph' }),
      part('tds', 'tds-sensor', { vcc: 'v5', gnd: '-', a: 'tds' }),
      part('turbidity', 'turbidity-sensor', { vcc: 'v5', gnd: '-', out: 'ntu' }),
    ],
    steps: [
      {
        id: 'add-ph',
        text: 'The board has a **C** Program loaded. Select it to read it.\n\nAdd the **pH probe and board**. Wire **V+** to **5V**, **G** to **GND** and **PO** to **A0**.',
        add: ['ph'],
        check: [
          exists('needs-ph', 'ph-sensor'),
          sameNet('ph-not-wired', pin('ph-sensor', 'po'), N('A0')),
        ],
      },
      {
        id: 'add-tds',
        text: 'Add the **TDS sensor**. Wire **+** to **5V**, **−** to **GND** and **A** to **A1**.',
        add: ['tds'],
        check: [
          exists('needs-tds', 'tds-sensor'),
          sameNet('tds-not-wired', pin('tds-sensor', 'a'), N('A1')),
        ],
      },
      {
        id: 'add-turbidity',
        text: 'Add the **turbidity sensor**. Wire **VCC** to **5V**, **GND** to **GND** and **OUT** to **A2**. Press **Run** and open the **Serial monitor**. Then select each probe and change the water.',
        add: ['turbidity'],
        check: [
          exists('needs-turbidity', 'turbidity-sensor'),
          sameNet('turbidity-not-powered', pin('turbidity-sensor', 'vcc'), N('5V')),
          // The three share 5 V: each probe's power is checked once all are in.
          sameNet('ph-not-powered', pin('ph-sensor', 'vcc'), N('5V')),
          sameNet('tds-not-powered', pin('tds-sensor', 'vcc'), N('5V')),
          sameNet('turbidity-not-wired', pin('turbidity-sensor', 'out'), N('A2')),
          serialContains('no-readings', 'NTU'),
        ],
        play: [{ run: 1.2 }],
      },
    ],
    hints: {
      'needs-ph': 'Drag a **pH probe and board** from the **Parts** drawer.',
      'ph-not-powered': 'Wire the pH board’s **V+** to **5V** and **G** to **GND**.',
      'ph-not-wired': 'Wire the pH board’s **PO** (its voltage out) to **A0**.',
      'needs-tds': 'Drag a **TDS sensor** from the **Parts** drawer.',
      'tds-not-powered': 'Wire the TDS board’s **+** to **5V** and **−** to **GND**.',
      'tds-not-wired': 'Wire the TDS board’s **A** to **A1**.',
      'needs-turbidity': 'Drag a **Turbidity sensor** from the **Parts** drawer.',
      'turbidity-not-powered':
        'Wire the turbidity sensor’s **VCC** to **5V** and **GND** to **GND**.',
      'turbidity-not-wired': 'Wire the turbidity sensor’s **OUT** to **A2**.',
      'no-readings': 'Press **Run** and open the **Serial monitor**.',
    },
    deeper: {
      ph: 'pH 7 is neutral. Lower is acid, like lemon juice; higher is alkaline, like soap. The probe makes a tiny voltage, and its board turns it into 2.5 V at pH 7, rising as the water gets more acid.',
      tds: 'TDS counts what is dissolved in the water, in parts per million. Dissolved salts help water carry electricity, so the probe measures how well it conducts.',
    },
  },

  // ---- Loudness meter --------------------------------------------------------------------
  {
    id: 'loudness-meter',
    topic,
    title: 'How loud is the classroom?',
    summary:
      'Build a loudness meter. Wire a microphone board, then compare it with a bare microphone capsule that has no amplifier.',
    complete:
      'The meter hears the room. A microphone makes only a few millivolts. The board’s amplifier makes that big enough for an analog Pin to read. The bare capsule barely moves the reading.',
    parts: [
      nano(LOUD_C, { A0: 'mic', A1: 'cap', D13: 'loud' }),
      ...ledWithResistor('led', 'loud', '-', 'red', 330),
      res('bias', 'v5', 'cap', 2_200),
      part('micboard', 'max4466-mic', { vcc: 'v5', gnd: '-', out: 'mic' }),
      part('capsule', 'electret-mic', { plus: 'cap', minus: '-' }),
    ],
    steps: [
      {
        id: 'add-mic-board',
        text: 'The board has a **C** Program and a red LED on D13. Select the board to read it.\n\nAdd a microphone board: the **MAX4466** or the **MAX9814**. Wire its power to **5V** and **GND**, and its **OUT** to **A0**. Press **Run**, select the microphone and raise its **Sound level** to **90 dB**.',
        add: ['micboard'],
        check: [
          any('needs-mic', [
            exists('needs-mic', 'max4466-mic'),
            exists('needs-mic', 'max9814-mic'),
          ]),
          any('mic-not-wired', [
            sameNet('mic-not-wired', pin('max4466-mic', 'out'), N('A0')),
            sameNet('mic-not-wired', pin('max9814-mic', 'out'), N('A0')),
          ]),
          ledOn('too-quiet'),
        ],
        play: [{ stimulus: ['micboard', 'sound', 90] }, { run: 0.5 }],
      },
      {
        id: 'add-capsule',
        text: 'A **2.2 kΩ resistor** joins **A1** to **5V**. Add the bare **electret microphone capsule**: its **+** leg to **A1** and its **−** leg to **GND**. Press **Run**, raise its **Sound level** to **90 dB** too, and compare the two swings.',
        add: ['capsule'],
        check: [
          exists('needs-capsule', 'electret-mic'),
          sameNet('capsule-not-wired', pin('electret-mic', 'plus'), N('A1')),
          sameNet('capsule-not-wired', pin('electret-mic', 'minus'), N('GND')),
          serialContains('no-swing', 'A1 swing'),
        ],
        play: [{ stimulus: ['capsule', 'sound', 90] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-mic':
        'Drag a **MAX4466 microphone module** or a **MAX9814 microphone module** from the **Parts** drawer.',
      'mic-not-wired':
        'Wire the microphone board’s **OUT** to **A0**, and its power to **5V** and **GND**.',
      'too-quiet':
        'Press **Run**, then select the microphone and raise its **Sound level** to 90 dB.',
      'needs-capsule': 'Drag an **Electret microphone capsule** from the **Parts** drawer.',
      'capsule-not-wired': 'The capsule’s **+** leg goes to **A1**, and its **−** leg to **GND**.',
      'no-swing': 'Press **Run** and open the **Serial monitor**.',
    },
    deeper: {
      agc: 'The MAX9814 has automatic gain: it turns itself down for loud sounds, so they never clip. The MAX4466 has a fixed gain you set with a tiny knob.',
      decibels:
        'Every 20 dB is ten times the sound pressure. A quiet room is about 40 dB, talking about 60 dB and a shout about 90 dB.',
    },
  },

  // ---- I2S sound meter ------------------------------------------------------------------
  {
    id: 'i2s-sound-meter',
    topic,
    title: 'Digital sound meter',
    summary:
      'Wire an INMP441 digital microphone to the Pico over I2S. It sends numbers, not a voltage, so nothing is lost on the way.',
    complete:
      'The digital microphone works. Its own chip measures the sound 16,000 times a second and sends each sample as a number, one bit at a time, in step with the board’s clock.',
    parts: [
      pico(I2S_MIC_PY, { GP16: 'sck', GP17: 'ws', GP18: 'sd', GP15: 'loud' }),
      ...ledWithResistor('led', 'loud', '-', 'red', 100),
      part('mic', 'inmp441-mic', {
        vdd: 'v3',
        gnd: '-',
        lr: '-',
        sck: 'sck',
        ws: 'ws',
        sd: 'sd',
      }),
    ],
    programs: { pico: { python: I2S_MIC_PY, c: I2S_PICO_C } },
    steps: [
      {
        id: 'add-mic',
        text: 'The **Pico-style board** has a **Python** Program and a red LED on GP15. Select the board to read the Program.\n\nAdd the **INMP441 I2S microphone**. Wire **VDD** to **3V3** and **GND** and **L/R** to **GND**. Then **SCK** to **GP16**, **WS** to **GP17** and **SD** to **GP18**. Press **Run** and raise its **Sound level** to **100 dB**.',
        add: ['mic'],
        check: [
          exists('needs-mic', 'inmp441-mic'),
          sameNet('mic-not-powered', pin('inmp441-mic', 'vdd'), P('3V3')),
          sameNet('mic-not-wired', pin('inmp441-mic', 'sck'), P('GP16')),
          sameNet('mic-not-wired', pin('inmp441-mic', 'ws'), P('GP17')),
          sameNet('mic-not-wired', pin('inmp441-mic', 'sd'), P('GP18')),
          ledOn('too-quiet'),
        ],
        play: [{ stimulus: ['mic', 'sound', 100] }, { run: 0.5 }],
      },
      {
        id: 'quiet-room',
        text: 'Now make the room quiet: set the microphone’s **Sound level** to **50 dB**. The peaks shrink and the LED goes out.',
        tip: 'Select the microphone and lower its **Sound level**.',
        check: [exists('needs-mic', 'inmp441-mic'), ledOff('still-loud')],
        play: [{ stimulus: ['mic', 'sound', 50] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-mic': 'Drag an **INMP441 I2S microphone** from the **Parts** drawer.',
      'mic-not-powered': 'Wire the microphone’s **VDD** to **3V3**. 5 V would damage it.',
      'mic-not-wired':
        'Wire **SCK** to **GP16**, **WS** to **GP17** and **SD** to **GP18**. If SCK and WS are swapped, no samples come.',
      'too-quiet': 'Press **Run**, then select the microphone and raise its **Sound level**.',
      'still-loud': 'Select the microphone and lower its **Sound level** to 50 dB.',
    },
    deeper: {
      'left-right':
        'Two INMP441s can share the same three wires for stereo. The L/R Pin picks the slot: to GND it sends on the left, to 3V3 on the right.',
    },
  },

  // ---- Camera night light ---------------------------------------------------------------
  {
    id: 'camera-night-light',
    topic,
    title: 'Camera night light',
    summary:
      'An OV7670 camera is wired to the Pico, but the board can’t talk to it yet. Add the missing pull-up resistors, then make a light that comes on when the picture goes dark.',
    complete:
      'The camera sees. The board sets it up over two wires, like I2C, then reads each picture one byte at a time on eight data wires, adding up how bright it is.',
    parts: [
      pico(CAMERA_PY, CAMERA_PINS),
      ...ledWithResistor('led', 'dark', '-', 'yellow', 100),
      part('camera', 'ov7670-camera', {
        v33: 'v3',
        gnd: '-',
        sioc: 'scl',
        siod: 'sda',
        vsync: 'vsync',
        href: 'href',
        pclk: 'pclk',
        xclk: 'xclk',
        d0: 'd0',
        d1: 'd1',
        d2: 'd2',
        d3: 'd3',
        d4: 'd4',
        d5: 'd5',
        d6: 'd6',
        d7: 'd7',
      }),
      res('pullsda', 'v3', 'sda', 4_700),
      res('pullscl', 'v3', 'scl', 4_700),
    ],
    programs: { pico: { python: CAMERA_PY, c: CAMERA_C } },
    steps: [
      {
        id: 'add-pullups',
        text: 'The **OV7670 camera** stands on the Bench, wired to the board. Select the board to read its **Python** Program.\n\nThe camera’s **SIOD** and **SIOC** lines need pull-up resistors, and it has none. Add a **4.7 kΩ resistor** from **GP4** to **3V3**, and another from **GP5** to **3V3**. Press **Run** and open the **Serial monitor**.',
        add: ['pullsda', 'pullscl'],
        check: [
          exists('needs-camera', 'ov7670-camera'),
          sameNet('camera-not-wired', pin('ov7670-camera', 'siod'), P('GP4')),
          sameNet('camera-not-wired', pin('ov7670-camera', 'sioc'), P('GP5')),
          exists('needs-pullups', 'resistor', 3),
          serialContains('no-picture', 'Brightness'),
        ],
        play: [
          { set: ['pullsda', 'resistance', 4700] },
          { set: ['pullscl', 'resistance', 4700] },
          { run: 2 },
        ],
      },
      {
        id: 'go-dark',
        text: 'Select the camera and set its **Picture in front of the camera** to the **night** scene. The yellow LED lights.',
        tip: 'Select the camera and pick the night scene.',
        check: [ledOn('still-light')],
        play: [{ run: 1 }, { stimulus: ['camera', 'picture', pictureIndex('night')] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-camera': 'Drag an **OV7670 camera module** from the **Parts** drawer.',
      'camera-not-wired': 'The camera’s **SIOD** goes to **GP4** and **SIOC** to **GP5**.',
      'needs-pullups':
        'Add two **4.7 kΩ resistors**: one from **GP4** to **3V3**, one from **GP5** to **3V3**.',
      'no-picture':
        'Press **Run** and open the **Serial monitor**. If an error says no camera was found, check the two pull-up resistors.',
      'still-light':
        'Select the camera and change its **Picture in front of the camera** to the night scene.',
    },
    deeper: {
      'pull-ups':
        'On SIOD and SIOC, each part only ever pulls a line down to 0 V. A resistor to 3.3 V pulls it back up. With no resistor, the line never goes high, and the camera never hears the board.',
      pixels:
        'An 80 × 60 picture is 4,800 pixels. In YUV each pixel has a brightness byte and a colour byte, so the board reads 9,600 bytes for every picture.',
    },
  },

  // ---- Geiger counter -------------------------------------------------------------------
  {
    id: 'geiger-counter-alarm',
    topic,
    title: 'Radiation alarm',
    summary:
      'Count the clicks of a Geiger counter, turn them into a dose, and light a warning LED when it is far above the background.',
    complete:
      'The radiation alarm works. Each click is one particle passing through the tube. Clicks come at random, so the board counts for five seconds and works out the rate.',
    parts: [
      nano(GEIGER_C, { D2: 'pulse', D13: 'warn' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
      part('geiger', 'geiger-counter', { v5: 'v5', gnd: '-', vin: 'pulse' }),
    ],
    steps: [
      {
        id: 'add-counter',
        text: 'The board has a **C** Program and a red warning LED on D13. Select the board to read it.\n\nAdd the **Geiger counter**. Wire **5V** to **5V**, **GND** to **GND** and **VIN** (its pulse output) to **D2**. Press **Run**, select it and raise its **Radiation level** to **2 µSv/h**. Wait five seconds.',
        add: ['geiger'],
        check: [
          exists('needs-counter', 'geiger-counter'),
          sameNet('counter-not-powered', pin('geiger-counter', 'v5'), N('5V')),
          sameNet('counter-not-wired', pin('geiger-counter', 'vin'), N('D2')),
          serialContains('no-counts', 'CPM'),
          ledOn('no-alarm'),
        ],
        play: [{ stimulus: ['geiger', 'radiation', 2] }, { run: 5.3 }],
      },
      {
        id: 'back-to-background',
        text: 'Take the source away: set the **Radiation level** back to **0.1 µSv/h**, the background all around us. After the next reading the LED goes out.',
        tip: 'Select the Geiger counter and lower its **Radiation level**.',
        check: [exists('needs-counter', 'geiger-counter'), ledOff('still-high')],
        play: [{ stimulus: ['geiger', 'radiation', 0.1] }, { run: 5.5 }],
      },
    ],
    hints: {
      'needs-counter': 'Drag a **Geiger counter** from the **Parts** drawer.',
      'counter-not-powered': 'Wire the counter’s **5V** to **5V** and **GND** to **GND**.',
      'counter-not-wired': 'Wire the counter’s **VIN** (its pulse output) to **D2**.',
      'no-counts': 'Press **Run** and wait five seconds for the first reading.',
      'no-alarm':
        'Select the Geiger counter and raise its **Radiation level** above 1 µSv/h, then wait five seconds.',
      'still-high':
        'Lower the **Radiation level** to 0.1 µSv/h and wait five seconds for the next reading.',
    },
    deeper: {
      background:
        'Radiation is all around us, from rocks, the air and space. The background is about 0.1 µSv/h, which this tube counts as about 15 clicks a minute.',
    },
  },
];
