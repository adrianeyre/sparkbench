/**
 * Missions: motion sensors (#239). A spirit level on a screen: an MPU6050
 * feels which way gravity pulls, and an OLED shows the tilt as a bubble and
 * a number. It runs on the Nano-style board, whose A4 and A5 carry the I2C
 * bus both parts share; the Python Templates show the sensor on the Pico.
 */
import { part } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { exists, pin, sameNet, screenShows, type MissionSpec } from './types';

const topic = 'screens-and-displays';

/** The Nano-style board on its own USB: GND on `-`, its 5 V on `+`. */
const nano = (program: string, pins: Readonly<Record<string, string>>): PartSpec => ({
  ...part('board', 'microcontroller', { GND: '-', '5V': '+', ...pins }),
  program,
});

const B = (id: string) => pin('microcontroller', id);

const LEVEL_C = `#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// A spirit level: the MPU6050 feels gravity, the OLED shows the bubble.
Adafruit_MPU6050 mpu;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

// asin by its series: close enough to 1 degree up to about 60 degrees.
float arcsin(float s) {
  float s3 = s * s * s;
  return s + s3 / 6 + 3 * s3 * s * s / 40;
}

void setup() {
  mpu.begin();
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  // How far the right side has dropped: gravity's share along Y.
  float s = constrain(a.acceleration.y / 9.80665, -1, 1);
  float degrees = arcsin(s) * 180 / 3.14159;
  // Rounded to the nearest whole degree, either way from level.
  int roll = degrees >= 0 ? degrees + 0.5 : degrees - 0.5;
  oled.clearDisplay();
  oled.setCursor(0, 0);
  oled.print("Roll ");
  oled.print(roll);
  if (abs(roll) <= 1) {
    oled.setCursor(44, 16);
    oled.print("LEVEL");
  }
  // The tube, and the bubble that runs to the high side.
  oled.drawRect(4, 36, 120, 20, SSD1306_WHITE);
  int x = constrain(64 - roll * 3, 12, 116);
  oled.fillRect(x - 8, 40, 16, 12, SSD1306_WHITE);
  oled.drawFastVLine(64, 32, 28, SSD1306_WHITE);
  oled.display();
  delay(200);
}
`;

export const MOTION_MISSIONS: readonly MissionSpec[] = [
  {
    id: 'spirit-level-on-a-screen',
    topic,
    title: 'Spirit level on a screen',
    summary:
      'A carpenter wants a spirit level that shows the angle as a number. Read the tilt from a motion sensor and draw the bubble on an OLED.',
    complete:
      'Your spirit level works. Phones do the same: a tiny accelerometer feels which way gravity pulls, and the angle comes from how gravity is shared between its axes.',
    // The board's 5 V feeds the red rail, for the sensor and the screen.
    supply: null,
    parts: [
      nano(LEVEL_C, { A4: 'sda', A5: 'scl' }),
      part('oled', 'oled-screen', { gnd: '-', vcc: '+', scl: 'scl', sda: 'sda' }),
      part('imu', 'mpu6050-module', { vcc: '+', gnd: '-', scl: 'scl', sda: 'sda' }),
    ],
    steps: [
      {
        id: 'add-imu',
        text: 'The board’s Program reads a motion sensor and draws a spirit level. Select the board to read it.\n\nAdd the **MPU6050 motion sensor**. Wire **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
        add: ['imu'],
        check: [
          exists('needs-imu', 'mpu6050-module'),
          sameNet('imu-not-wired', pin('mpu6050-module', 'vcc'), B('5V')),
          sameNet('imu-not-wired', pin('mpu6050-module', 'gnd'), B('GND')),
          sameNet('imu-not-wired', pin('mpu6050-module', 'scl'), B('A5')),
          sameNet('imu-not-wired', pin('mpu6050-module', 'sda'), B('A4')),
        ],
      },
      {
        id: 'add-screen',
        text: 'Now add the **OLED screen** on the same two bus wires: an I2C bus can carry many parts, each at its own address. Wire **GND** to **GND**, **VCC** to **5V**, **SCL** to **A5** and **SDA** to **A4**.',
        add: ['oled'],
        check: [
          sameNet('screen-not-wired', pin('oled-screen', 'gnd'), B('GND')),
          sameNet('screen-not-wired', pin('oled-screen', 'vcc'), B('5V')),
          sameNet('screen-not-wired', pin('oled-screen', 'scl'), B('A5')),
          sameNet('screen-not-wired', pin('oled-screen', 'sda'), B('A4')),
        ],
      },
      {
        id: 'level',
        text: 'Press **Run**. The sensor lies flat, so the screen says **LEVEL** with the bubble in the middle.',
        tip: 'Press **Run** and watch the OLED.',
        check: [screenShows('not-level', 'LEVEL', 'oled-screen')],
        play: [{ run: 0.8 }],
      },
      {
        id: 'tilt',
        text: 'Now tip the shelf: select the motion sensor and set its **Roll (side tilt)** to **10°**. The screen shows **Roll 10** and the bubble runs to the high side.',
        tip: 'Press **Run**, then select the motion sensor and set **Roll (side tilt)** to 10.',
        check: [screenShows('not-tilted', 'Roll 10', 'oled-screen')],
        play: [{ run: 0.6 }, { stimulus: ['imu', 'roll', 10] }, { run: 0.6 }],
      },
    ],
    hints: {
      'needs-imu': 'Drag an **MPU6050 motion sensor** from the **Parts** drawer.',
      'imu-not-wired':
        'The motion sensor needs four wires: **VCC** to **5V**, **GND** to **GND**, **SCL** to **A5** and **SDA** to **A4**.',
      'screen-not-wired':
        'The screen needs four wires: **GND** to **GND**, **VCC** to **5V**, **SCL** to **A5** and **SDA** to **A4**.',
      'not-level':
        'The screen doesn’t say LEVEL yet. Check that **SDA** and **SCL** go to the same Pins on both parts, and that the sensor’s **Roll** and **Pitch** are 0.',
      'not-tilted':
        'The screen doesn’t show Roll 10 yet. Keep it running, select the motion sensor and set **Roll (side tilt)** to 10.',
    },
    deeper: {
      gravity:
        'Lying flat, the accelerometer feels all of gravity on its Z axis. Tip it by an angle and gravity is shared: Y gets the sine of the angle and Z the cosine. So Y divided by g (9.81 m/s²) is the sine of the angle, and the Program turns that back into degrees with an arcsine.',
      'two-addresses':
        'The MPU6050 answers at 0x68 and the OLED at 0x3C, so both share SDA and SCL. A second MPU6050 would need its **AD0** pin tied high, to answer at 0x69 instead.',
    },
  },
];
