/**
 * Missions: seven more Microcontroller boards (#279). Each uses the one thing
 * only that board has: the ESP-01's CH_PD Pin, the D1 mini's deep-sleep wake
 * wire, the ESP32-C3's BOOT button, the Pico 2's 5 V-tolerant GPIO, the
 * micro:bit's compass, the ESP32-CAM's camera and the Pi Zero's network from
 * boot. `scripts/templates/specs/boards-wireless.ts` makes a Template of each
 * finished build.
 */
import { button, ledWithResistor, part, res } from '../templates/specs/parts';
import type { PartSpec } from '../templates/layout';
import { pictureIndex } from '../../src/model/definitions/stimulus-picture';
import {
  exists,
  netVoltage,
  networkPosted,
  pin,
  sameNet,
  serialContains,
  type MissionSpec,
} from './types';

const topic = 'microcontroller-boards';

const board = (
  id: string,
  def: string,
  program: string,
  language: 'c' | 'python',
  pins: Readonly<Record<string, string>>,
): PartSpec => ({ ...part(id, def, { ...pins }), program, programLanguage: language });

// ---- ESP-01: CH_PD -------------------------------------------------------------------

export const ESP01_HELLO = `#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>

// The ESP-01 only runs with CH_PD pulled up to 3.3 V.
HTTPClient http;

void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
  WiFi.begin("Sparkbench", "password");
  while (WiFi.status() != WL_CONNECTED) {
    delay(250);
  }
}

void loop() {
  digitalWrite(LED_BUILTIN, LOW);   // LOW lights the blue LED
  http.begin("http://sparkbench.local/hello");
  http.POST("ESP-01 awake");
  http.end();
  digitalWrite(LED_BUILTIN, HIGH);
  delay(3000);
}
`;

export const ESP01_PARTS: readonly PartSpec[] = [
  board('esp', 'esp01-board', ESP01_HELLO, 'c', { GND: '-', VCC: 'v33', CH_PD: 'en' }),
  res('pullup', 'v33', 'en', 10_000),
];

// ---- D1 mini: deep sleep -------------------------------------------------------------

export const D1_SLEEPY = `#include <ESP8266WiFi.h>

// Wakes, says so, and sleeps for 1 second to save the battery.
// Only a wire from D0 to RST can wake it again.
void setup() {
  Serial.begin(115200);
  Serial.print("Wake ");
  ESP.deepSleep(1000000);   // microseconds
}

void loop() {}
`;

/** The Mission starts with D0 and RST apart; the learner joins them. */
export const D1_MINI_PARTS = (joined: boolean): readonly PartSpec[] => [
  board('d1', 'd1-mini-board', D1_SLEEPY, 'c', {
    GND: '-',
    D0: 'wake',
    RST: joined ? 'wake' : 'rst',
  }),
];

// ---- ESP32-C3: the BOOT button -------------------------------------------------------

export const C3_DOORBELL = `from machine import Pin
import network
import time
import urequests

# The BOOT button is on GPIO 9: it reads 0 while pressed.
boot = Pin(9, Pin.IN)
light = Pin(3, Pin.OUT)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")
while not wlan.isconnected():
    time.sleep(0.25)
print("Ready")

while True:
    if boot.value() == 0:
        light.on()
        r = urequests.post("http://sparkbench.local/doorbell", data="ding")
        print("Ding! answer", r.status_code)
        r.close()
        time.sleep(1)
        light.off()
    time.sleep(0.05)
`;

export const C3_PARTS: readonly PartSpec[] = [
  board('c3', 'esp32-c3-board', C3_DOORBELL, 'python', { GND: '-', GPIO3: 'light' }),
  ...ledWithResistor('led', 'light', '-', 'red', 100),
];

// ---- Pico 2: 5 V on a GPIO Pin -------------------------------------------------------

export const PICO2_SONAR = `from machine import Pin, time_pulse_us
import time

# The sensor runs at 5 V, so its echo is a 5 V pulse.
# The Pico 2's GPIO Pins can take it: no divider needed.
trig = Pin(14, Pin.OUT)
echo = Pin(15, Pin.IN)

while True:
    trig.value(1)
    time.sleep_us(10)
    trig.value(0)
    us = time_pulse_us(echo, 1, 30000)
    if us > 0:
        print("Distance", us // 58, "cm")
    time.sleep(0.5)
`;

export const PICO2_PARTS: readonly PartSpec[] = [
  board('pico', 'pico2-board', PICO2_SONAR, 'python', {
    GND: '-',
    VBUS: 'v5',
    GP14: 'trig',
    GP15: 'echo',
  }),
  part('sonar', 'ultrasonic-sensor', { vcc: 'v5', gnd: '-', trig: 'trig', echo: 'echo' }),
];

// ---- micro:bit: the compass ----------------------------------------------------------

export const MICROBIT_COMPASS = `from microbit import *

# Shows which way the board faces: N, E, S or W.
# Ring 0 lights an LED while it faces north.
last = ''
while True:
    heading = compass.heading()
    letter = 'NESW'[((heading + 45) % 360) // 90]
    if letter != last:
        print('Facing', letter)
        display.show(letter)
        last = letter
    pin0.write_digital(1 if letter == 'N' else 0)
    sleep(100)
`;

export const MICROBIT_PARTS: readonly PartSpec[] = [
  board('mb', 'microbit-board', MICROBIT_COMPASS, 'python', { GND: '-', P0: 'north' }),
  ...ledWithResistor('led', 'north', '-', 'red', 100),
];

// ---- ESP32-CAM: the camera -----------------------------------------------------------

export const CAM_NIGHT_WATCH = `from machine import Pin
import camera
import network
import time
import urequests

# Watches the light: in the dark it switches the flash on and tells the server.
camera.init(0, format=camera.GRAYSCALE, framesize=camera.FRAME_96X96)
flash = Pin(4, Pin.OUT)
alarm = Pin(13, Pin.OUT)

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("Sparkbench", "password")
while not wlan.isconnected():
    time.sleep(0.25)

while True:
    frame = camera.capture()
    level = sum(frame) // len(frame)
    dark = level < 40
    flash.value(dark)
    alarm.value(dark)
    print("Dark" if dark else "Light", level)
    r = urequests.post("http://sparkbench.local/camera", data="level=" + str(level))
    r.close()
    time.sleep(1)
`;

export const CAM_PARTS: readonly PartSpec[] = [
  board('cam', 'esp32-cam-board', CAM_NIGHT_WATCH, 'python', { GND: '-', IO13: 'alarm' }),
  ...ledWithResistor('led', 'alarm', '-', 'red', 100),
];

// ---- Pi Zero: online from boot -------------------------------------------------------

export const PI_ZERO_DOOR = `from gpiozero import Button
import requests

# The Pi Zero joined Wi-Fi when it booted: requests just works.
door = Button(17)

while True:
    door.wait_for_press()
    r = requests.post("http://sparkbench.local/door", data="open")
    print("Door opened, answer", r.status_code)
    door.wait_for_release()
`;

export const PI_ZERO_PARTS: readonly PartSpec[] = [
  board('pi', 'pi-zero-board', PI_ZERO_DOOR, 'python', { GND: '-', GPIO17: 'door' }),
  button('door', 'door', '-'),
];

export const WIRELESS_BOARD_MISSIONS: MissionSpec[] = [
  {
    id: 'wake-the-esp01',
    topic,
    title: 'Wake the ESP-01',
    summary:
      'The tiny ESP-01 module has Wi-Fi but no helpers on board. It won’t even start until you pull its CH_PD Pin up to 3.3 V.',
    complete:
      'The ESP-01 is awake and on the pretend network. CH_PD is “chip power down”: LOW keeps the chip off, so the bare module needs a pull-up that bigger boards have built in.',
    parts: ESP01_PARTS,
    programs: { esp: { c: ESP01_HELLO } },
    steps: [
      {
        id: 'add-pullup',
        text: 'The **ESP-01-style module** has a **C** Program that posts to the pretend network. Select it to read it.\n\nAdd a **10 kΩ resistor** from **VCC** to **CH_PD**.',
        add: ['pullup'],
        play: [{ set: ['pullup', 'resistance', 10_000] }, { run: 0.05 }],
        check: [
          exists('needs-resistor', 'resistor'),
          netVoltage('chip-off', pin('esp01-board', 'CH_PD'), { min: 3 }),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Network monitor**. After a few seconds the module posts to **/hello**, and its blue LED flashes.',
        tip: 'Press **Run** and wait for the module to join the network.',
        check: [networkPosted('no-post', '/hello')],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer and set it to **10 kΩ**.',
      'chip-off':
        '**CH_PD** is not at 3.3 V yet. Wire the resistor from the module’s **VCC** Pin to its **CH_PD** Pin.',
      'no-post':
        'Nothing reached the server. Is **CH_PD** pulled up? Wait for a few seconds of the Run: joining Wi-Fi takes 2 s.',
    },
    deeper: {
      'two-by-four':
        'The ESP-01 has 8 Pins in two rows of four. The rows are too close for a breadboard, so it sits on the Bench and wires reach it. Only four Pins are GPIO: 0, 1 (TX), 2 and 3 (RX).',
      'no-regulator':
        'There is no regulator and no USB socket. Give it 3.3 V only: 5 V on **VCC** damages it.',
    },
  },
  {
    id: 'd1-mini-deep-sleep',
    topic,
    title: 'Wake the D1 mini from deep sleep',
    summary:
      'A D1 mini on a battery sleeps most of the time to save power. Deep sleep stops it completely, and only one wire can wake it.',
    complete:
      'It sleeps and wakes again and again. When the sleep is over, the ESP8266 pulses GPIO 16 (D0) LOW. Wired to RST, that pulse restarts the Program from the top.',
    parts: D1_MINI_PARTS(false),
    programs: { d1: { c: D1_SLEEPY } },
    steps: [
      {
        id: 'add-wake-wire',
        text: 'The **D1 mini-style board** has a **C** Program that prints **Wake** and then sleeps for a second. Select it to read it.\n\nWire **D0** to **RST**.',
        link: [['wake', 'rst']],
        check: [sameNet('no-wake-wire', pin('d1-mini-board', 'D0'), pin('d1-mini-board', 'RST'))],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Serial monitor**. **Wake** appears once a second.',
        tip: 'Press **Run** and watch the Serial monitor.',
        check: [serialContains('wakes-once', 'Wake Wake')],
        play: [{ run: 3 }],
      },
    ],
    hints: {
      'no-wake-wire':
        'Join the board’s **D0** Pin to its **RST** Pin with one Wire, through the breadboard.',
      'wakes-once':
        'It woke only once. The wake pulse comes out of **D0**, so **D0** must be wired to **RST**.',
    },
    deeper: {
      'deep-sleep':
        'In deep sleep the chip turns almost everything off and draws about 20 µA instead of 70 mA. Only a tiny timer keeps running.',
      'why-reset':
        'Waking from deep sleep is a reset. Variables start again, so a real sensor saves its count in the clock’s small memory first.',
    },
  },
  {
    id: 'esp32-c3-boot-doorbell',
    topic,
    title: 'A doorbell on the ESP32-C3’s BOOT button',
    summary:
      'The ESP32-C3 board has a BOOT button you can read from a Program. Make it a Wi-Fi doorbell that tells the server when someone presses it.',
    complete:
      'Ding! The BOOT button is wired to GPIO 9. It picks the boot mode at power-up, then it is a free button for your Program.',
    parts: C3_PARTS,
    programs: { c3: { python: C3_DOORBELL } },
    steps: [
      {
        id: 'add-led',
        text: 'The **ESP32-C3-style board** has a **Python** Program. Select it to read it.\n\nAdd an **LED** and a **100 Ω resistor** on **GPIO3**, the LED’s short leg to **GND**.',
        add: ['led', 'led-resistor'],
        play: [{ set: ['led-resistor', 'resistance', 100] }],
        check: [
          exists('needs-led', 'led'),
          sameNet('led-not-grounded', pin('led', 'cathode'), pin('esp32-c3-board', 'GND')),
        ],
      },
      {
        id: 'press-boot',
        text: 'Press **Run**. Wait for **Ready** in the Serial monitor, then select the board and hold its **BOOT button**.',
        tip: 'Hold the board’s **BOOT button** during the Run.',
        check: [networkPosted('no-ding', '/doorbell')],
        play: [{ run: 2.6 }, { stimulus: ['c3', 'boot', true] }, { run: 3.5 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'led-not-grounded': 'The LED’s short leg (the cathode) goes to **GND**.',
      'no-ding':
        'No doorbell post yet. Wait for **Ready**, then hold the **BOOT button** in the board’s Stimuli.',
    },
    deeper: {
      'risc-v':
        'The ESP32-C3 has one RISC-V core, where the ESP32 has two Xtensa cores. RISC-V is an open design anyone may build.',
      strapping:
        'Held at power-up, BOOT puts the chip in download mode. After that the Program can read it like any button.',
    },
  },
  {
    id: 'pico2-five-volt-sonar',
    topic,
    title: 'A 5 V sonar straight onto the Pico 2',
    summary:
      'The ultrasonic sensor needs 5 V, so its echo is a 5 V pulse. The Pico 2’s GPIO Pins can take that, so no divider is needed.',
    complete:
      'It measures distance with no divider. The RP2350’s GPIO Pins are 5 V tolerant. On the first Pico, 5 V on a Pin would damage it.',
    parts: PICO2_PARTS,
    programs: { pico: { python: PICO2_SONAR } },
    steps: [
      {
        id: 'add-sonar',
        text: 'The **Pico 2-style board** has a **Python** Program. Select it to read it.\n\nAdd the **ultrasonic sensor**. Wire **VCC** to **VBUS** (5 V), **GND** to **GND**, **Trig** to **GP14** and **Echo** straight to **GP15**.',
        add: ['sonar'],
        check: [
          exists('needs-sonar', 'ultrasonic-sensor'),
          sameNet('sonar-not-powered', pin('ultrasonic-sensor', 'vcc'), pin('pico2-board', 'VBUS')),
          sameNet('sonar-not-wired', pin('ultrasonic-sensor', 'trig'), pin('pico2-board', 'GP14')),
          sameNet('sonar-not-wired', pin('ultrasonic-sensor', 'echo'), pin('pico2-board', 'GP15')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run** and open the **Serial monitor**. Change the sensor’s **Obstacle distance**: the reading follows.',
        tip: 'Press **Run** and watch the Serial monitor.',
        check: [serialContains('no-echo', 'cm')],
        play: [{ run: 1.2 }],
      },
    ],
    hints: {
      'needs-sonar': 'Drag an **ultrasonic sensor** from the **Parts** drawer.',
      'sonar-not-powered':
        'The sensor needs 5 V: wire its **VCC** to **VBUS** and its **GND** to **GND**.',
      'sonar-not-wired': '**Trig** goes to **GP14** and **Echo** to **GP15**.',
      'no-echo':
        'No distance yet. Check that **Trig** and **Echo** are not swapped, and that **GND** is wired.',
    },
    deeper: {
      tolerant:
        '5 V tolerant means a Pin can take 5 V without harm. It still reads it as HIGH and still drives only 3.3 V out. GP26–GP28, the ADC Pins, are not tolerant.',
      rp2350:
        'The RP2350 runs at 150 MHz, has twice the memory of the RP2040, and can use Arm or RISC-V cores.',
    },
  },
  {
    id: 'microbit-compass',
    topic,
    title: 'A micro:bit compass',
    summary:
      'The micro:bit has a compass on board. Show which way it faces on its 5×5 LEDs, and light an LED on ring 0 when it faces north.',
    complete:
      'Your compass works. The magnetometer feels the Earth’s magnetic field, and `compass.heading()` turns it into degrees from north.',
    parts: MICROBIT_PARTS,
    programs: { mb: { python: MICROBIT_COMPASS } },
    steps: [
      {
        id: 'add-led',
        text: 'The **micro:bit-style board** has a **Python** Program. Select it to read it.\n\nAdd an **LED** and a **100 Ω resistor** on the big ring **0**, the LED’s short leg to **GND**.',
        add: ['led', 'led-resistor'],
        play: [{ set: ['led-resistor', 'resistance', 100] }],
        check: [
          exists('needs-led', 'led'),
          sameNet('led-not-grounded', pin('led', 'cathode'), pin('microbit-board', 'GND')),
        ],
      },
      {
        id: 'turn-it',
        text: 'Press **Run**: it faces north, so the LED is lit and the display shows **N**. Select the board and set its **Compass heading** to **90°**: it shows **E**.',
        tip: 'Change the board’s **Compass heading** during the Run.',
        check: [serialContains('still-north', 'Facing E')],
        play: [{ run: 0.5 }, { stimulus: ['mb', 'compass', 90] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'led-not-grounded': 'The LED’s short leg (the cathode) goes to **GND**.',
      'still-north':
        'It still faces north. Select the board during the Run and set **Compass heading** to **90°**.',
    },
    deeper: {
      'two-sensors':
        'One chip holds both the accelerometer and the magnetometer. A real micro:bit asks you to tilt it round to calibrate the compass first.',
      rings: 'The big rings 0, 1 and 2 take crocodile clips. 3V and GND power what you clip on.',
    },
  },
  {
    id: 'esp32-cam-night-watch',
    topic,
    title: 'ESP32-CAM night watch',
    summary:
      'The ESP32-CAM has a camera. Use how bright its picture is to switch on the flash and an alarm LED in the dark, and report to the server.',
    complete:
      'The camera keeps watch. Each frame is a grid of numbers, one per pixel, so the average tells the Program how bright the scene is.',
    parts: CAM_PARTS,
    programs: { cam: { python: CAM_NIGHT_WATCH } },
    steps: [
      {
        id: 'add-led',
        text: 'The **ESP32-CAM-style board** has a **Python** Program. Select it to read it.\n\nAdd an **LED** and a **100 Ω resistor** on **IO13**, the LED’s short leg to **GND**.',
        add: ['led', 'led-resistor'],
        play: [{ set: ['led-resistor', 'resistance', 100] }],
        check: [
          exists('needs-led', 'led'),
          sameNet('led-not-grounded', pin('led', 'cathode'), pin('esp32-cam-board', 'GND')),
        ],
      },
      {
        id: 'make-it-dark',
        text: 'Press **Run**. Select the board and set its **Picture in front of the camera** to **Dark night**: the flash and the LED switch on, and the **Network monitor** shows each post.',
        tip: 'Set the board’s **Picture in front of the camera** to **Dark night** during the Run.',
        check: [serialContains('still-light', 'Dark'), networkPosted('no-post', '/camera')],
        play: [{ run: 2.5 }, { stimulus: ['cam', 'picture', pictureIndex('night')] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'led-not-grounded': 'The LED’s short leg (the cathode) goes to **GND**.',
      'still-light':
        'The camera still sees light. Set the board’s **Picture in front of the camera** to **Dark night**.',
      'no-post': 'Nothing reached the server yet. Joining Wi-Fi takes 2 s: let the Run go on.',
    },
    deeper: {
      pixels:
        'At 96 × 96 the frame has 9216 pixels, each 0 (black) to 255 (white). A bigger frame has more detail and takes longer to send.',
      'shared-pins':
        'The microSD slot uses GPIO 2, 4 and 12–15 too, so a Program using the card has few Pins left.',
    },
  },
  {
    id: 'pi-zero-door-alert',
    topic,
    title: 'A Pi Zero door alert',
    summary:
      'The Pi Zero is a tiny computer that joins Wi-Fi as it boots. Make a door switch send an alert with just `requests`.',
    complete:
      'The door alert works. Its operating system joined the network at boot, so the Program never set up Wi-Fi itself.',
    parts: PI_ZERO_PARTS,
    programs: { pi: { python: PI_ZERO_DOOR } },
    steps: [
      {
        id: 'add-button',
        text: 'The **Pi Zero-style board** has a **Python** Program. Select it to read it.\n\nAdd a **push button** between **GPIO17** and **GND**.',
        add: ['door'],
        check: [
          exists('needs-button', 'push-button'),
          sameNet('button-not-wired', pin('push-button', '1'), pin('pi-zero-board', 'GPIO17')),
          sameNet('button-not-wired', pin('push-button', '2'), pin('pi-zero-board', 'GND')),
        ],
      },
      {
        id: 'open-the-door',
        text: 'Press **Run** and wait for the board to boot. Then hold the button: the **Network monitor** shows a post to **/door**.',
        tip: 'Hold the push button after the board has booted.',
        check: [networkPosted('no-alert', '/door')],
        play: [{ run: 2.5 }, { stimulus: ['door', 'pressed', true] }, { run: 3 }],
      },
    ],
    hints: {
      'needs-button': 'Drag a **push button** from the **Parts** drawer.',
      'button-not-wired': 'One side of the button goes to **GPIO17**, the other to **GND**.',
      'no-alert': 'No alert yet. It boots for 2 s first: hold the button after that.',
    },
    deeper: {
      'single-board':
        'A Single-board computer runs a whole operating system. It keeps Wi-Fi, files and the clock going while your Program runs.',
      'pull-up':
        '`Button(17)` turns on the Pin’s pull-up, so it reads HIGH until the button joins it to GND.',
    },
  },
];
