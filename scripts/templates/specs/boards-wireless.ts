/**
 * Templates: seven more Microcontroller boards (#279), one of each finished
 * Mission build in `scripts/missions/boards-wireless.ts`. They follow the
 * Microcontroller boards Templates of `scripts/generate-board-content.ts`.
 */
import {
  C3_PARTS,
  CAM_PARTS,
  D1_MINI_PARTS,
  ESP01_PARTS,
  MICROBIT_PARTS,
  PI_ZERO_PARTS,
  PICO2_PARTS,
} from '../../missions/boards-wireless';
import type { TemplateSpec } from '../layout';

const topic = 'microcontroller-boards';

export const WIRELESS_BOARD_TEMPLATES: readonly TemplateSpec[] = [
  {
    id: 'esp01-wifi-hello',
    topic,
    title: 'ESP-01 says hello',
    summary:
      'An ESP-01-style module, its CH_PD Pin pulled up to 3.3 V by a 10 kΩ resistor, joins the pretend network and posts to /hello every 3 seconds. Nothing leaves your browser.',
    run: 'Press **Run** and open the **Network monitor**. Take the resistor out: the module stays off.',
    parts: ESP01_PARTS,
  },
  {
    id: 'd1-mini-deep-sleep',
    topic,
    title: 'D1 mini deep sleep',
    summary:
      'A D1 mini-style board wakes, prints Wake, and deep-sleeps for a second. The wire from D0 to RST wakes it each time.',
    run: 'Press **Run** and open the **Serial monitor**. Delete the wire from D0 to RST: it wakes only once.',
    parts: D1_MINI_PARTS(true),
  },
  {
    id: 'esp32-c3-boot-doorbell',
    topic,
    title: 'ESP32-C3 BOOT doorbell',
    summary:
      'An ESP32-C3-style board reads its own BOOT button on GPIO 9 with MicroPython. Each press lights the LED and posts to /doorbell on the pretend network.',
    run: 'Press **Run** and wait for **Ready**. Select the board and hold the **BOOT button**: the **Network monitor** shows the post.',
    parts: C3_PARTS,
  },
  {
    id: 'pico2-five-volt-sonar',
    topic,
    title: 'Pico 2 with a 5 V sonar',
    summary:
      'An ultrasonic sensor runs from VBUS (5 V) and its 5 V echo goes straight to GP15. The Pico 2-style board’s GPIO Pins take 5 V, so there is no divider.',
    run: 'Press **Run** and open the **Serial monitor**. Change the sensor’s **Obstacle distance**: the reading follows.',
    parts: PICO2_PARTS,
  },
  {
    id: 'microbit-compass',
    topic,
    title: 'micro:bit compass',
    summary:
      'A micro:bit-style board shows N, E, S or W on its 5×5 LEDs from its compass, and lights an LED on ring 0 while it faces north.',
    run: 'Press **Run**. Select the board and change its **Compass heading**: the letter follows.',
    parts: MICROBIT_PARTS,
  },
  {
    id: 'esp32-cam-night-watch',
    topic,
    title: 'ESP32-CAM night watch',
    summary:
      'An ESP32-CAM-style board measures how bright its camera picture is. In the dark it switches on its flash and the LED on IO13, and it posts each reading to /camera.',
    run: 'Press **Run**. Select the board and change its **Picture in front of the camera**: **Dark night** switches the flash on.',
    parts: CAM_PARTS,
  },
  {
    id: 'pi-zero-door-alert',
    topic,
    title: 'Pi Zero door alert',
    summary:
      'A Pi Zero-style board waits for a push button on GPIO 17 and posts to /door with requests. It joined the pretend network when it booted.',
    run: 'Press **Run** and wait for the board to boot. Hold the button: the **Network monitor** shows the post.',
    parts: PI_ZERO_PARTS,
  },
];
