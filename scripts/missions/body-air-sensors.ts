/**
 * Missions: body, temperature and air sensors (#281). Each is a small real
 * thing, and together their Steps check every one of the #281 Catalogue
 * entries: a heart-rate monitor on a screen (pulse sensor, then AD8232), a
 * thermal camera picture (AMG8833, then MLX90614), a CO₂ traffic light
 * (SCD40, then MH-Z19), a dusty workshop (GP2Y1010, then PMS5003), a kettle
 * thermometer (MAX31865) and a gas leak alarm (any of the MQ-2, MQ-4, MQ-5,
 * MQ-8 and MQ-9). They come after every other Mission, so no other
 * Mission's number changes.
 */
import { ledWithResistor, part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import {
  any,
  exists,
  netVoltage,
  pin,
  sameNet,
  screenShows,
  serialContains,
  type MissionSpec,
} from './types';

/** The Nano-style board on the 9 V battery: GND on `-`, its 5 V on `v5`, 3.3 V on `v3`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', '3V3': 'v3', ...pins }),
  program,
});
const N = (id: string) => pin('microcontroller', id);
/** The Mega-style board on the 9 V battery: GND on `-`, its 5 V on `v5`. */
const mega = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'mega-board', { VIN: '+', GND: '-', '5V': 'v5', ...pins }),
  program,
});
const M = (id: string) => pin('mega-board', id);
const ledOn = (reason: string) => netVoltage(reason, pin('led', 'anode'), { min: 1.5 });

const oled: PartSpec = part('oled', 'oled-screen', { gnd: '-', vcc: 'v5', scl: 'scl', sda: 'sda' });

// ---- 1. Heart-rate monitor on a screen ------------------------------------------------

const HEART_C = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// A heart-rate monitor: a pulse sensor on A0, an AD8232 on A1
// (LO+ on 10, LO- on 11), and an OLED on I2C.
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
const int THRESHOLD = 600;
bool beat = false;
unsigned long lastBeat = 0;
int bpm = 0;
unsigned long lastDraw = 0;

void setup() {
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  pinMode(10, INPUT);
  pinMode(11, INPUT);
}

void loop() {
  int signal = analogRead(A0);
  if (signal > THRESHOLD && !beat) {
    beat = true;
    unsigned long now = millis();
    if (lastBeat > 0) {
      bpm = 60000 / (now - lastBeat);
    }
    lastBeat = now;
  }
  if (signal < THRESHOLD - 50) {
    beat = false;
  }
  // No beat for 2 seconds: no finger.
  if (millis() - lastBeat > 2000) {
    bpm = 0;
  }
  if (millis() - lastDraw > 250) {
    lastDraw = millis();
    oled.clearDisplay();
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(0, 0);
    if (bpm > 0) {
      oled.print("BPM ");
      oled.print(bpm);
    } else {
      oled.print("Finger on the sensor");
    }
    oled.setCursor(0, 20);
    if (digitalRead(10) == HIGH || digitalRead(11) == HIGH) {
      oled.print("ECG pads off");
    } else {
      oled.print("ECG ");
      oled.print(analogRead(A1));
    }
    oled.display();
  }
  delay(20);
}
`;

// ---- 2. Thermal camera picture ----------------------------------------------------------

const THERMAL_C = `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_AMG88xx.h>
#include <Adafruit_MLX90614.h>

// A thermal camera: the AMG8833's 64 pixels as squares on the OLED,
// filled where it is warm, and an MLX90614 for one exact spot.
Adafruit_SSD1306 oled(128, 64, &Wire, -1);
Adafruit_AMG88xx amg;
Adafruit_MLX90614 mlx = Adafruit_MLX90614();
float pixels[64];
bool spot = false;

void setup() {
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  amg.begin();
  spot = mlx.begin();
  delay(300);
}

void loop() {
  amg.readPixels(pixels);
  float hottest = pixels[0];
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);
  for (int i = 0; i < 64; i++) {
    int x = (i % 8) * 8;
    int y = (i / 8) * 8;
    if (pixels[i] > hottest) {
      hottest = pixels[i];
    }
    // Warmer than 28 °C: a filled square; cooler: an outline.
    if (pixels[i] > 28) {
      oled.fillRect(x, y, 7, 7, SSD1306_WHITE);
    } else {
      oled.drawRect(x, y, 7, 7, SSD1306_WHITE);
    }
  }
  oled.setCursor(70, 0);
  oled.print("Max ");
  oled.print(hottest, 0);
  oled.print("C");
  if (spot) {
    oled.setCursor(70, 20);
    oled.print("Spot ");
    oled.print(mlx.readObjectTempC(), 1);
  }
  oled.display();
  delay(200);
}
`;

// ---- 3. CO₂ traffic light ----------------------------------------------------------------

const CO2_C = `#include <Wire.h>
#include <SensirionI2CScd4x.h>

// A CO2 traffic light: an SCD40 on I2C, and an MH-Z19's PWM on pin 2.
// Green below 800 ppm, amber to 1200, red above.
SensirionI2CScd4x scd4x;

void setup() {
  Serial.begin(9600);
  Wire.begin();
  scd4x.begin(Wire);
  scd4x.stopPeriodicMeasurement();
  scd4x.startPeriodicMeasurement();
  pinMode(2, INPUT);
  pinMode(11, OUTPUT);
  pinMode(12, OUTPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  delay(1000);
  // The MH-Z19's PWM: HIGH for 2 ms + 1 ms for every 5 ppm, every 1004 ms.
  unsigned long high = pulseIn(2, HIGH, 1100000);
  if (high > 0) {
    Serial.print("MH-Z19: ");
    Serial.print((high / 1000 - 2) * 5);
    Serial.println(" ppm");
  }
  bool ready = false;
  scd4x.getDataReadyFlag(ready);
  if (!ready) {
    return;
  }
  uint16_t co2 = 0;
  float t = 0;
  float h = 0;
  scd4x.readMeasurement(co2, t, h);
  Serial.print("SCD40: ");
  Serial.print(co2);
  Serial.println(" ppm");
  digitalWrite(11, co2 < 800);
  digitalWrite(12, co2 >= 800 && co2 <= 1200);
  digitalWrite(13, co2 > 1200);
  if (co2 > 1200) {
    Serial.println("Open a window!");
  }
}
`;

// ---- 4. Dusty workshop -------------------------------------------------------------------

const DUST_C = `#include <PMS.h>

// A workshop dust monitor: a GP2Y1010 (LED on pin 2, Vo on A0), and a
// PMS5003 on Serial1 (its TX to RX1, pin 19).
PMS pms(Serial1);
PMS::DATA data;
unsigned long lastFlash = 0;

void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
  pinMode(2, OUTPUT);
  digitalWrite(2, HIGH);
}

void loop() {
  if (pms.read(data)) {
    Serial.print("PMS5003 PM2.5: ");
    Serial.print(data.PM_AE_UG_2_5);
    Serial.println(" ug/m3");
  }
  if (millis() - lastFlash > 500) {
    lastFlash = millis();
    // Flash the GP2Y1010's LED and read Vo 0.28 ms later.
    digitalWrite(2, LOW);
    delayMicroseconds(280);
    int raw = analogRead(A0);
    delayMicroseconds(40);
    digitalWrite(2, HIGH);
    float dust = (raw * 5.0 / 1023 - 0.9) / 5.0;
    if (dust < 0) {
      dust = 0;
    }
    Serial.print("GP2Y1010 Dust: ");
    Serial.print(dust * 1000, 0);
    Serial.println(" ug/m3");
  }
}
`;

// ---- 5. Kettle thermometer -----------------------------------------------------------------

const KETTLE_C = `#include <Adafruit_MAX31865.h>

// A kettle thermometer: a PT100 probe through a MAX31865
// (CS 10, SDI 11, SDO 12, CLK 13).
Adafruit_MAX31865 thermo = Adafruit_MAX31865(10, 11, 12, 13);

void setup() {
  Serial.begin(9600);
  thermo.begin(MAX31865_3WIRE);
}

void loop() {
  float t = thermo.temperature(100.0, 430.0);
  Serial.print("Water: ");
  Serial.print(t, 1);
  Serial.println(" C");
  if (t > 99.5) {
    Serial.println("Boiling!");
  }
  delay(500);
}
`;

// ---- 6. Gas leak alarm ---------------------------------------------------------------------

const GAS_C = `// A gas leak alarm: a gas sensor module's AO on A0 and DO on pin 7,
// and an alarm LED on pin 13.
void setup() {
  Serial.begin(9600);
  pinMode(7, INPUT);
  pinMode(13, OUTPUT);
}

void loop() {
  int level = analogRead(A0);
  // DO goes LOW once AO passes the level set by the blue trimmer. A cold
  // element reads high, so the alarm waits 20 seconds for the heater.
  bool alarm = millis() > 20000 && digitalRead(7) == LOW;
  Serial.print("Gas level: ");
  Serial.println(level);
  digitalWrite(13, alarm);
  delay(500);
}
`;

const MQ_KINDS = ['mq-2', 'mq-4', 'mq-5', 'mq-8', 'mq-9'] as const;

export const BODY_AIR_SENSOR_MISSIONS: MissionSpec[] = [
  {
    id: 'heart-rate-monitor-on-a-screen',
    topic: 'screens-and-displays',
    title: 'Heart-rate monitor on a screen',
    summary:
      'The PE department wants a heart-rate monitor for the gym. Add a pulse sensor that shows the beats per minute on an OLED, then an AD8232 heart monitor for the heart’s electrical trace.',
    complete:
      'The gym has its heart-rate monitor. The pulse sensor watches blood swell the finger with each beat; the AD8232 listens to the heart’s own electrical signal. Two ways to see the same heartbeat.',
    parts: [
      nano(HEART_C, { A4: 'sda', A5: 'scl', A0: 'pulse', A1: 'ecg', D10: 'lop', D11: 'lom' }),
      oled,
      part('pulse', 'pulse-sensor', { s: 'pulse', vcc: 'v5', gnd: '-' }),
      part('ecg', 'ad8232', { gnd: '-', vcc: 'v3', out: 'ecg', lop: 'lop', lom: 'lom' }),
    ],
    steps: [
      {
        id: 'add-pulse-sensor',
        text: 'The **OLED** is already on I2C, and the board has a **C** Program loaded. Select the board to read it.\n\nAdd the **pulse sensor**. Wire **S** to **A0**, **+** to **5V** and **−** to **GND**. Press **Run**, select the pulse sensor and tick **Finger on the sensor**: the screen shows the BPM.',
        add: ['pulse'],
        check: [
          exists('needs-pulse', 'pulse-sensor'),
          sameNet('pulse-not-wired', pin('pulse-sensor', 's'), N('A0')),
          sameNet('pulse-not-wired', pin('pulse-sensor', 'vcc'), N('5V')),
          sameNet('pulse-not-wired', pin('pulse-sensor', 'gnd'), N('GND')),
          screenShows('no-bpm', 'BPM', 'oled-screen'),
        ],
        play: [{ stimulus: ['pulse', 'finger', true] }, { run: 3 }],
      },
      {
        id: 'add-ecg',
        text: 'Now add the **AD8232 heart monitor**. Wire **GND** to **GND**, **3.3V** to **3V3**, **OUTPUT** to **A1**, **LO+** to **D10** and **LO−** to **D11**. Press **Run**: with its pads on the skin, the screen shows the ECG reading under the BPM.',
        add: ['ecg'],
        check: [
          exists('needs-ad8232', 'ad8232'),
          sameNet('ad8232-not-wired', pin('ad8232', 'vcc'), N('3V3')),
          sameNet('ad8232-not-wired', pin('ad8232', 'out'), N('A1')),
          sameNet('ad8232-not-wired', pin('ad8232', 'lop'), N('D10')),
          sameNet('ad8232-not-wired', pin('ad8232', 'lom'), N('D11')),
          screenShows('no-ecg', 'ECG', 'oled-screen'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-pulse': 'Drag a **pulse sensor** from the **Parts** drawer.',
      'pulse-not-wired':
        'The pulse sensor needs three wires: **S** to **A0**, **+** to **5V** and **−** to **GND**.',
      'no-bpm':
        'No BPM yet. Press **Run**, select the pulse sensor and tick **Finger on the sensor**, then wait for two beats.',
      'needs-ad8232': 'Drag an **AD8232 heart monitor** from the **Parts** drawer.',
      'ad8232-not-wired':
        'The AD8232 needs **3.3V** to **3V3** (not 5V), **GND** to **GND**, **OUTPUT** to **A1**, **LO+** to **D10** and **LO−** to **D11**.',
      'no-ecg': 'Press **Run** again: the board checks the AD8232 when it draws the screen.',
    },
    deeper: {
      'two-ways':
        'The pulse sensor shines green light into the finger. Each beat pushes more blood in, which soaks up more light. The AD8232 instead measures the tiny voltage the heart muscle makes as it squeezes: a few thousandths of a volt, which it amplifies about a thousand times.',
      bpm: 'The board times the gap between two beats. 60000 milliseconds in a minute, divided by the gap, gives beats per minute: a gap of 800 ms is 75 BPM.',
    },
  },
  {
    id: 'thermal-camera-picture',
    topic: 'screens-and-displays',
    title: 'Thermal camera picture',
    summary:
      'A rescue team wants to find warm people in the dark. Add an AMG8833 thermal camera and draw its heat picture on the OLED, then an MLX90614 to measure one spot exactly.',
    complete:
      'Your thermal camera works in the dark. Everything warm gives off infrared light, which our eyes can’t see but these sensors can.',
    parts: [
      nano(THERMAL_C, { A4: 'sda', A5: 'scl' }),
      oled,
      part('camera', 'amg8833', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('spot', 'mlx90614', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
    ],
    steps: [
      {
        id: 'add-camera',
        text: 'The **OLED** is already on I2C, and the board has a **C** Program loaded. Select the board to read it.\n\nAdd the **AMG8833 thermal camera**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**: the warm spot shows as filled squares, with the hottest temperature beside it.',
        add: ['camera'],
        check: [
          exists('needs-camera', 'amg8833'),
          sameNet('camera-not-wired', pin('amg8833', 'vin'), N('5V')),
          sameNet('camera-not-wired', pin('amg8833', 'scl'), N('A5')),
          sameNet('camera-not-wired', pin('amg8833', 'sda'), N('A4')),
          screenShows('no-picture', 'Max', 'oled-screen'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'add-spot',
        text: 'The camera’s pixels are coarse. Add an **MLX90614 infrared thermometer** on the same two wires: **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5**, **SDA** to **A4**. Press **Run**: the screen adds the exact temperature of one spot.',
        add: ['spot'],
        check: [
          exists('needs-mlx', 'mlx90614'),
          sameNet('mlx-not-wired', pin('mlx90614', 'scl'), N('A5')),
          sameNet('mlx-not-wired', pin('mlx90614', 'sda'), N('A4')),
          screenShows('no-spot', 'Spot', 'oled-screen'),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-camera': 'Drag an **AMG8833 thermal camera** from the **Parts** drawer.',
      'camera-not-wired':
        'The AMG8833 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'no-picture':
        'No picture yet. Press **Run**. If there is an error under the code, check **SDA** and **SCL** are not swapped.',
      'needs-mlx': 'Drag an **MLX90614 infrared thermometer** from the **Parts** drawer.',
      'mlx-not-wired':
        'Wire the MLX90614’s **SCL** to **A5** and **SDA** to **A4**, beside the others.',
      'no-spot': 'Press **Run** again: the board looks for the MLX90614 when it starts.',
    },
    deeper: {
      infrared:
        'Everything gives off infrared light, and the warmer it is the more it gives. The AMG8833 has 64 tiny thermometers behind a lens, one for each pixel. The MLX90614 has just one, so it can be more exact.',
      'three-parts':
        'The OLED (0x3C), the camera (0x69) and the thermometer (0x5A) all share the same two I2C wires. Each answers only to its own address.',
    },
  },
  {
    id: 'co2-traffic-light',
    topic: 'sensors',
    title: 'CO₂ traffic light',
    summary:
      'Stale air makes a class sleepy. Build a traffic light that turns red when the CO₂ is too high, with an SCD40, then check it against an MH-Z19.',
    complete:
      'The class can see when to open a window. We breathe out carbon dioxide: in a closed room full of people it climbs from about 420 ppm outside to well over 1000.',
    parts: [
      nano(CO2_C, { A4: 'sda', A5: 'scl', D2: 'pwm', D11: 'green', D12: 'amber', D13: 'red' }),
      ...ledWithResistor('led', 'red', '-', 'red', 330),
      ...ledWithResistor('amber', 'amber', '-', 'yellow', 330),
      ...ledWithResistor('green', 'green', '-', 'green', 330),
      part('scd', 'scd40', { vin: 'v5', gnd: '-', scl: 'scl', sda: 'sda' }),
      part('mhz', 'mh-z19', { vin: 'v5', gnd: '-', pwm: 'pwm' }),
    ],
    steps: [
      {
        id: 'add-scd40',
        text: 'The board has a **C** Program and three LEDs: green on D11, amber on D12 and red on D13. Select the board to read it.\n\nAdd the **SCD40 CO₂ sensor**. Wire **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**. Press **Run**, select it and raise its **CO₂ level** to **1500 ppm**. After its next reading (every 5 seconds) the red LED lights.',
        add: ['scd'],
        check: [
          exists('needs-scd40', 'scd40'),
          sameNet('scd40-not-wired', pin('scd40', 'vin'), N('5V')),
          sameNet('scd40-not-wired', pin('scd40', 'scl'), N('A5')),
          sameNet('scd40-not-wired', pin('scd40', 'sda'), N('A4')),
          serialContains('not-red', 'Open a window!'),
        ],
        play: [{ stimulus: ['scd', 'co2', 1500] }, { run: 8 }],
      },
      {
        id: 'add-mhz19',
        text: 'Check it with a second sensor. Add the **MH-Z19 CO₂ sensor**: **Vin** to **5V**, **GND** to **GND** and **PWM** to **D2**. Its PWM pin gives the CO₂ level as the length of a pulse, which the board times with pulseIn. Press **Run**: the Serial monitor shows the MH-Z19 too. It reads 400 ppm for its first minute while it preheats.',
        add: ['mhz'],
        check: [
          exists('needs-mhz19', 'mh-z19'),
          sameNet('mhz19-not-wired', pin('mh-z19', 'vin'), N('5V')),
          sameNet('mhz19-not-wired', pin('mh-z19', 'pwm'), N('D2')),
          serialContains('no-mhz19', 'MH-Z19: 400 ppm'),
        ],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'needs-scd40': 'Drag an **SCD40 CO₂ sensor** from the **Parts** drawer.',
      'scd40-not-wired':
        'The SCD40 needs **VIN** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'not-red':
        'The red LED is off. Keep it running for more than 5 seconds, then set the SCD40’s **CO₂ level** above 1200 ppm.',
      'needs-mhz19': 'Drag an **MH-Z19 CO₂ sensor** from the **Parts** drawer.',
      'mhz19-not-wired':
        'Wire the MH-Z19’s **Vin** to **5V**, **GND** to **GND** and **PWM** to **D2**.',
      'no-mhz19':
        'Press **Run** and open the **Serial monitor**: it needs about 2 seconds to time a pulse.',
    },
    deeper: {
      'two-ways':
        'The MH-Z19 shines infrared light through a tube: CO₂ soaks up one colour of it, so less arrives at the far end. The SCD40 flashes light into a tiny chamber and listens with a microphone: CO₂ warms up and makes a faint sound.',
      pwm: 'The MH-Z19’s PWM pin is high for 2 ms plus 1 ms for every 5 ppm, once a second. 400 ppm is 82 ms high; 2000 ppm is 402 ms.',
    },
  },
  {
    id: 'dusty-workshop',
    topic: 'sensors',
    title: 'Dusty workshop',
    summary:
      'Sanding wood fills a workshop with fine dust. Build a dust monitor on a Mega-style board: a cheap GP2Y1010 first, then a PMS5003 particle counter on its second serial port.',
    complete:
      'The workshop knows when to put on masks. The finest dust, PM2.5, is small enough to get deep into the lungs, so it is the number air quality reports watch.',
    parts: [
      mega(DUST_C, { D2: 'ledctl', A0: 'vo', D18: 'tx1', D19: 'rx1' }),
      part('dust', 'gp2y1010', {
        vled: 'v5',
        ledgnd: '-',
        led: 'ledctl',
        sgnd: '-',
        vo: 'vo',
        vcc: 'v5',
      }),
      part('pms', 'pms5003', { vcc: 'v5', gnd: '-', tx: 'rx1', rx: 'tx1' }),
    ],
    steps: [
      {
        id: 'add-gp2y1010',
        text: 'The board has a **C** Program loaded. Select the board to read it.\n\nAdd the **GP2Y1010 dust sensor**. Wire **V-LED** and **Vcc** to **5V**, **LED-GND** and **S-GND** to **GND**, **LED** to **D2** and **Vo** to **A0**. Press **Run**, select it and raise its **Dust** to **0.35 mg/m³**: the Serial monitor shows about 350 µg/m³.',
        add: ['dust'],
        check: [
          exists('needs-gp2y1010', 'gp2y1010'),
          sameNet('gp2y1010-not-wired', pin('gp2y1010', 'led'), M('D2')),
          sameNet('gp2y1010-not-wired', pin('gp2y1010', 'vo'), M('A0')),
          sameNet('gp2y1010-not-wired', pin('gp2y1010', 'vcc'), M('5V')),
          serialContains('no-dust', 'GP2Y1010 Dust: 3'),
        ],
        play: [{ stimulus: ['dust', 'dust', 0.35] }, { run: 1.2 }],
      },
      {
        id: 'add-pms5003',
        text: 'Now add the **PMS5003 particle sensor**, which counts the specks with a laser. Wire **VCC** to **5V**, **GND** to **GND**, its **TX** to **RX1 (D19)** and its **RX** to **TX1 (D18)**: TX always goes to RX. Press **Run**: a PMS5003 line arrives every second.',
        add: ['pms'],
        check: [
          exists('needs-pms5003', 'pms5003'),
          sameNet('pms5003-not-wired', pin('pms5003', 'tx'), M('D19')),
          sameNet('pms5003-not-wired', pin('pms5003', 'vcc'), M('5V')),
          serialContains('no-pms', 'PMS5003 PM2.5'),
        ],
        play: [{ run: 2.5 }],
      },
    ],
    hints: {
      'needs-gp2y1010': 'Drag a **GP2Y1010 dust sensor** from the **Parts** drawer.',
      'gp2y1010-not-wired':
        'The GP2Y1010 needs **V-LED** and **Vcc** to **5V**, **LED-GND** and **S-GND** to **GND**, **LED** to **D2** and **Vo** to **A0**.',
      'no-dust':
        'Not 350 µg/m³ yet. Press **Run**, select the dust sensor and set its **Dust** to 0.35 mg/m³.',
      'needs-pms5003': 'Drag a **PMS5003 particle sensor** from the **Parts** drawer.',
      'pms5003-not-wired':
        'Wire the PMS5003’s **TX** to **D19 (RX1)**, its **RX** to **D18 (TX1)**, **VCC** to **5V** and **GND** to **GND**.',
      'no-pms':
        'No PMS5003 lines yet. Check its **TX** goes to **RX1** (not TX1), then press **Run** and wait a second.',
    },
    deeper: {
      'two-sensors':
        'The GP2Y1010 lights the dust with an infrared LED and measures how much light bounces off it: cheap, but it can’t tell big specks from small. The PMS5003 counts each speck as it crosses a laser and sorts them by size.',
      'second-port':
        'The Mega-style board has four serial ports. Serial goes to the computer; Serial1, on pins 18 and 19, is free for the sensor, so the Serial monitor still works.',
    },
  },
  {
    id: 'kettle-thermometer',
    topic: 'sensors',
    title: 'Kettle thermometer',
    summary:
      'A science class wants to see water boil at 100 °C. Read a PT100 probe through a MAX31865 amplifier, accurate to a fraction of a degree.',
    complete:
      'The class watched water boil at 100 °C. A PT100 is a thin platinum wire: its resistance rises in a steady, well-known way as it warms, so it makes a very accurate thermometer.',
    parts: [
      nano(KETTLE_C, { D10: 'cs', D11: 'sdi', D12: 'sdo', D13: 'clk' }),
      part('probe', 'max31865', {
        vin: 'v5',
        gnd: '-',
        clk: 'clk',
        sdo: 'sdo',
        sdi: 'sdi',
        cs: 'cs',
      }),
    ],
    steps: [
      {
        id: 'add-max31865',
        text: 'The board has a **C** Program loaded. Select the board to read it.\n\nAdd the **MAX31865 PT100 amplifier**. Wire **VIN** to **5V**, **GND** to **GND**, **CS** to **D10**, **SDI** to **D11**, **SDO** to **D12** and **CLK** to **D13**. Press **Run**: the Serial monitor shows the water’s temperature.',
        add: ['probe'],
        check: [
          exists('needs-max31865', 'max31865'),
          sameNet('max31865-not-wired', pin('max31865', 'cs'), N('D10')),
          sameNet('max31865-not-wired', pin('max31865', 'sdi'), N('D11')),
          sameNet('max31865-not-wired', pin('max31865', 'sdo'), N('D12')),
          sameNet('max31865-not-wired', pin('max31865', 'clk'), N('D13')),
          serialContains('no-water', 'Water: 2'),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'boil',
        text: 'Heat the kettle: keep it running, select the amplifier and raise its **Temperature** to **100 °C**. The Serial monitor says **Boiling!**',
        tip: 'Press **Run**, then set the amplifier’s **Temperature** to 100 °C.',
        check: [serialContains('not-boiling', 'Boiling!')],
        play: [{ stimulus: ['probe', 'temperature', 100] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-max31865': 'Drag a **MAX31865 PT100 amplifier** from the **Parts** drawer.',
      'max31865-not-wired':
        'The MAX31865 needs **CS** to **D10**, **SDI** to **D11**, **SDO** to **D12** and **CLK** to **D13**, and **VIN** to **5V**, **GND** to **GND**.',
      'no-water': 'Press **Run** and open the **Serial monitor**.',
      'not-boiling':
        'Not boiling yet. While it runs, set the amplifier’s **Temperature** to 100 °C.',
    },
    deeper: {
      platinum:
        'The PT100 is 100 Ω at 0 °C, and about 138.5 Ω at 100 °C. The MAX31865 compares it with an exact 430 Ω resistor on the board and sends the ratio as a 15-bit number. The library turns that into degrees.',
      wires:
        'The wires to the probe have resistance too, which would read as extra heat. With three or four wires, the MAX31865 measures the wires and takes them away.',
    },
  },
  {
    id: 'gas-leak-alarm',
    topic: 'sensors',
    title: 'Gas leak alarm',
    summary:
      'A caravan has a gas cooker. Build a leak alarm with a gas sensor module from the MQ family, chosen for the gas you want to catch.',
    complete:
      'Your alarm sniffs for gas. Each member of the MQ family has a sensing element tuned to different gases: the MQ-5 for LPG, the MQ-4 for methane, the MQ-2 for smoke, the MQ-8 for hydrogen and the MQ-9 for carbon monoxide.',
    parts: [
      nano(GAS_C, { A0: 'ao', D7: 'do', D13: 'warn' }),
      ...ledWithResistor('led', 'warn', '-', 'red', 330),
      part('gas', 'mq-5', { vcc: 'v5', gnd: '-', do: 'do', ao: 'ao' }),
    ],
    steps: [
      {
        id: 'add-gas-sensor',
        text: 'The board has a **C** Program and an alarm LED on D13. Select the board to read it.\n\nAdd a gas sensor module from the **MQ** family: the **MQ-5** is made for LPG, the cooker gas in caravans. Wire **VCC** to **5V**, **GND** to **GND**, **AO** to **A0** and **DO** to **D7**. Press **Run**: the Serial monitor shows the gas level. Its heater needs about 20 seconds to warm up.',
        add: ['gas'],
        check: [
          any(
            'needs-mq',
            MQ_KINDS.map((k) => exists('needs-mq', k)),
          ),
          any(
            'mq-not-wired',
            MQ_KINDS.map((k) => sameNet('mq-not-wired', pin(k, 'ao'), N('A0'))),
          ),
          any(
            'mq-not-wired',
            MQ_KINDS.map((k) => sameNet('mq-not-wired', pin(k, 'do'), N('D7'))),
          ),
          serialContains('no-gas-level', 'Gas level'),
        ],
        play: [{ run: 1.5 }],
      },
      {
        id: 'leak',
        text: 'Test the alarm. Keep it running for **20 seconds** while the heater warms, then select the gas sensor and raise its **Gas** to **5000 ppm**: the gas level climbs, DO goes low and the alarm LED lights.',
        tip: 'Press **Run**, wait 20 seconds, then set the gas sensor’s **Gas** to 5000 ppm.',
        check: [ledOn('no-alarm')],
        play: [{ stimulus: ['gas', 'gas', 5000] }, { run: 24 }],
      },
    ],
    hints: {
      'no-alarm':
        'The alarm LED is off. Let it run for more than 20 seconds so the heater warms up, then raise the sensor’s **Gas**.',
      'needs-mq':
        'Drag a gas sensor module from the **Parts** drawer: the **MQ-5** is made for LPG.',
      'mq-not-wired': 'Wire the gas sensor’s **AO** to **A0** and **DO** to **D7**.',
      'no-gas-level': 'Press **Run** and open the **Serial monitor**.',
    },
    deeper: {
      family:
        'The MQ sensors share a board, pins and heater; only the sensing element differs. Each gas lowers its resistance by a different amount, so the same AO voltage means a different number of ppm on each one.',
      'warm-up':
        'The element must be hot (about 300 °C) before gases change how well it conducts, so its readings mean nothing for the first 20 to 30 seconds.',
    },
  },
];
