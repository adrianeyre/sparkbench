import type { TemplateSpec } from '../layout';
import { part, res } from './parts';

/**
 * Templates for the light parts and power control modules (#273, #244): a
 * photodiode light meter, a slot counter, a laser barrier gate, the laser
 * diode, varactor, neon lamp, grain-of-wheat bulb, flashing LED and star power
 * LED on their own, and a board switching loads through the relay module, the
 * solid-state relay, the IRF520 module and the electromagnet module.
 */

/** Reads the BPW34's current as a voltage across 10 kΩ on A0 and prints it in lux. */
export const PHOTODIODE_METER = `// The BPW34 is reverse biased from 5 V; its current flows through 10 kΩ to GND.
// About 70 µA at 1000 lux, so 0.7 V on A0 at 1000 lux.
void setup() {
  Serial.begin(9600);
}

void loop() {
  int reading = analogRead(A0);
  float volts = reading * 5.0 / 1023.0;
  long lux = volts / 0.7 * 1000;
  Serial.print("Light: ");
  Serial.print(lux);
  Serial.println(" lux");
  delay(250);
}
`;

/** Counts the slotted switch's beam breaks on D2 with an interrupt and prints the count. */
export const SLOT_COUNTER = `// The slotted switch's transistor pulls D2 LOW while the slot is clear.
// Something in the slot blocks the light and D2 goes HIGH: count each one.
volatile long slots = 0;
void countSlot() { slots++; }

void setup() {
  Serial.begin(9600);
  attachInterrupt(digitalPinToInterrupt(2), countSlot, RISING);
}

void loop() {
  noInterrupts();
  long n = slots;
  interrupts();
  Serial.print("Slots: ");
  Serial.println(n);
  delay(200);
}
`;

/** A barrier gate: the laser shines on the receiver; a broken beam lifts the servo's arm. */
export const BARRIER_GATE = `#include <Servo.h>

// The KY-008 laser on D7 shines across the road onto the receiver on D2.
// A car breaks the beam: the receiver's OUT goes LOW and the gate's arm lifts.
Servo gate;

void setup() {
  Serial.begin(9600);
  pinMode(7, OUTPUT);
  digitalWrite(7, HIGH);
  pinMode(2, INPUT);
  gate.attach(9);
  gate.write(0);
}

void loop() {
  if (digitalRead(2) == LOW) {
    Serial.println("Car! Gate up");
    gate.write(90);
    delay(1000);
  } else {
    gate.write(0);
  }
  delay(50);
}
`;

/** Clicks relay 1 of the relay module on and off; LOW on IN1 turns it on. */
export const RELAY_BLINK = `// The relay module's inputs are active low: LOW on IN1 turns relay 1 on.
void setup() {
  pinMode(7, OUTPUT);
  digitalWrite(7, HIGH);  // off to start with
}

void loop() {
  digitalWrite(7, LOW);   // relay on: the lamp lights
  delay(1000);
  digitalWrite(7, HIGH);  // relay off
  delay(1000);
}
`;

/** Turns the solid-state relay's input on and off every two seconds. */
export const SSR_TIMER = `// D7 drives the solid-state relay's input (3 +, 4 −): HIGH turns the mains lamp on.
void setup() {
  pinMode(7, OUTPUT);
}

void loop() {
  digitalWrite(7, HIGH);
  delay(2000);
  digitalWrite(7, LOW);
  delay(2000);
}
`;

/** Ramps the IRF520 module's motor speed up with PWM on D9. */
export const IRF520_RAMP = `// PWM on D9 drives the IRF520 module's SIG: the motor's speed follows the duty.
void setup() {
  Serial.begin(9600);
}

void loop() {
  for (int duty = 0; duty <= 255; duty += 51) {
    analogWrite(9, duty);
    Serial.print("Duty: ");
    Serial.println(duty);
    delay(500);
  }
}
`;

/** Holds the steel puck for two seconds, then lets it drop for one. */
export const MAGNET_PICKUP = `// D8 drives the electromagnet module's S: HIGH holds the puck, LOW lets it drop.
void setup() {
  Serial.begin(9600);
  pinMode(8, OUTPUT);
}

void loop() {
  digitalWrite(8, HIGH);
  Serial.println("Holding");
  delay(2000);
  digitalWrite(8, LOW);
  Serial.println("Dropped");
  delay(1000);
}
`;

export const LIGHT_POWER: TemplateSpec[] = [
  {
    id: 'photodiode-light-meter',
    topic: 'sensors',
    title: 'Photodiode light meter',
    summary:
      'A BPW34 photodiode, reverse biased from 5 V, passes a current that grows with the light. A 10 kΩ resistor turns it into a voltage on A0, and the board prints it in lux.',
    run: 'Press **Run** and open the **Serial monitor**. Drag up or down on the photodiode to change the light: the reading follows it, about 1000 lux for 0.7 V on A0.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', A0: 'a0' }),
        program: PHOTODIODE_METER,
      },
      part('photodiode', 'bpw34-photodiode', { cathode: 'v5', anode: 'a0' }),
      res('load', 'a0', '-', 10000),
    ],
  },
  {
    id: 'slot-counter',
    topic: 'sensors',
    title: 'Slot counter',
    summary:
      'A slotted optical switch pulls D2 LOW while its slot is clear. Each time something blocks the slot, D2 goes HIGH and an interrupt counts it.',
    run: 'Press **Run** and open the **Serial monitor**. Select the slotted switch and turn **Beam blocked** on and off: each block adds one to the count.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D2: 'd2' }),
        program: SLOT_COUNTER,
      },
      res('led-resistor', 'v5', 'ir-a', 220),
      part('slot', 'slotted-optical-switch', { a: 'ir-a', k: '-', c: 'd2', e: '-' }),
      res('pull-up', 'v5', 'd2', 10000),
    ],
  },
  {
    id: 'laser-barrier-gate',
    topic: 'sensors',
    title: 'Laser barrier gate',
    summary:
      'A KY-008 laser shines on a laser receiver across the road. When a car breaks the beam, the receiver’s OUT goes LOW and the board lifts a servo’s arm.',
    run: 'Press **Run** and open the **Serial monitor**. The laser’s beam shines while it runs. Select the receiver and turn **Beam blocked** on, as a car would: the gate’s arm lifts.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'd2',
          D7: 'd7',
          D9: 'd9',
        }),
        program: BARRIER_GATE,
      },
      part('laser', 'ky008-laser-module', { s: 'd7', gnd: '-' }),
      part('receiver', 'laser-receiver-module', { out: 'd2', vcc: 'v5', gnd: '-' }),
      part('gate', 'servo', { gnd: '-', vplus: 'v5', signal: 'd9' }),
    ],
  },
  {
    id: 'laser-diode-driver',
    topic: 'leds-and-diodes',
    title: 'Laser diode and its resistor',
    summary:
      'A 650 nm laser diode lases above about 20 mA. A 220 Ω resistor from 9 V gives it about 30 mA: enough for a beam, and well under the 40 mA that burns it out.',
    run: 'Press **Run**: the laser diode’s beam shines up from its window. Change the resistor to 470 Ω and the current falls below its threshold: it only glows.',
    parts: [
      res('limit', '+', 'ld-a', 220),
      part('laser', 'laser-diode', { common: 'ld-a', ld: '-' }),
    ],
  },
  {
    id: 'varactor-tuning',
    topic: 'capacitors',
    title: 'Tuning a varactor',
    summary:
      'A potentiometer sets the reverse voltage on a BB910 varactor through 100 kΩ. More volts across it means less capacitance: this is how a radio tunes with a voltage.',
    run: 'Press **Run** and measure the voltage across the varactor. Turn the potentiometer: from 1 V it is about 38 pF, and near 9 V about 10 pF.',
    parts: [
      part(
        'pot',
        'potentiometer',
        { '1': '+', wiper: 'tune', '2': '-' },
        { resistance: 10000, wiper: 0.5 },
      ),
      res('feed', 'tune', 'k', 100000),
      part('varactor', 'bb910-varactor', { anode: '-', cathode: 'k' }),
    ],
  },
  {
    id: 'neon-mains-indicator',
    topic: 'leds-and-diodes',
    title: 'Neon mains indicator',
    summary:
      'An NE-2 neon lamp with a 220 kΩ resistor in series glows across the mains. It takes only about 0.5 mA, and on mains both its electrodes glow.',
    run: 'Press **Run**: the neon glows orange. Its electrodes take turns, 100 times a second, so both look lit.',
    supply: null,
    parts: [
      part('mains', 'mains-supply', { L: 'live', N: 'neutral' }),
      res('ballast', 'live', 'neon-a', 220000),
      part('neon', 'ne2-neon-lamp', { a: 'neon-a', b: 'neutral' }),
    ],
  },
  {
    id: 'grain-of-wheat-lamp',
    topic: 'leds-and-diodes',
    title: 'Grain-of-wheat lamp',
    summary:
      'A tiny 12 V filament bulb on a 12 V battery, switched by a push button. Its cold filament draws a surge as it lights, then settles at 60 mA.',
    run: 'Press **Run** and hold the push button: the bulb glows warm white as its filament heats up.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      part('button', 'push-button', { '1': '+', '2': 'bulb' }),
      part('bulb', 'grain-of-wheat-bulb', { '1': 'bulb', '2': '-' }),
    ],
  },
  {
    id: 'flashing-led-on-its-own',
    topic: 'leds-and-diodes',
    title: 'Flashing LED',
    summary:
      'A flashing LED has a tiny chip inside that blinks it about twice a second. Wired like any LED, with a 330 Ω resistor from 9 V, it needs no board and no code.',
    run: 'Press **Run**: the LED flashes on its own, about twice a second.',
    parts: [
      res('limit', '+', 'flash-a', 330),
      part('flasher', 'flashing-led', { anode: 'flash-a', cathode: '-' }, { colour: 'red' }),
    ],
  },
  {
    id: 'star-power-led',
    topic: 'leds-and-diodes',
    title: 'Power LED',
    summary:
      'A 1 W LED on an aluminium star runs at 350 mA. An 18 Ω, 5 W power resistor from 9 V sets its current: a normal 0.25 W resistor would burn.',
    run: 'Press **Run**: the star LED shines bright white. Measure the current: about 300 mA.',
    parts: [
      part('limit', 'power-resistor-5w', { '1': '+', '2': 'star-a' }, { resistance: 18 }),
      part(
        'star',
        'star-power-led',
        { anode: 'star-a', cathode: '-' },
        { power: '1W', colour: 'white' },
      ),
    ],
  },
  {
    id: 'relay-module-blink',
    topic: 'thyristors-and-power-switching',
    title: 'Relay module',
    summary:
      'A board clicks relay 1 of a 4-channel relay module on and off. Its inputs are active low, so LOW on IN1 turns the relay on and lights the lamp on NO1.',
    run: 'Press **Run**: every second relay 1 clicks over and the LED on its NO terminal lights. Its own red LED shows when IN1 is LOW.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D7: 'd7' }),
        program: RELAY_BLINK,
      },
      part('relays', 'relay-module-4ch', {
        gnd: '-',
        vcc: 'v5',
        in1: 'd7',
        com1: '+',
        no1: 'lamp',
      }),
      res('lamp-resistor', 'lamp', 'lamp-a', 470),
      part('lamp-led', 'led', { anode: 'lamp-a', cathode: '-' }, { colour: 'yellow' }),
    ],
  },
  {
    id: 'ssr-mains-lamp',
    topic: 'thyristors-and-power-switching',
    title: 'Solid-state relay',
    summary:
      'A board turns a mains lamp on and off through a solid-state relay: 5 V on its input switches the live wire. It only switches on as the mains crosses zero.',
    run: 'Press **Run**: every two seconds the lamp turns on and off. Watch the current: it starts at a zero crossing, never in the middle of a cycle.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D7: 'd7' }),
        program: SSR_TIMER,
      },
      part('ssr', 'solid-state-relay', { plus: 'd7', minus: '-', load1: 'live', load2: 'lamp-l' }),
      part('mains', 'mains-supply', { L: 'live', N: 'neutral' }),
      part('lamp', 'lamp-holder', { L: 'lamp-l', N: 'neutral' }, { wattage: 60 }),
    ],
  },
  {
    id: 'irf520-motor',
    topic: 'thyristors-and-power-switching',
    title: 'MOSFET module and a motor',
    summary:
      'An IRF520 module switches a DC motor from the 9 V battery, and PWM on its SIG sets the speed. From a 5 V board it turns fully on; from 3.3 V it would barely conduct.',
    run: 'Press **Run** and open the **Serial monitor**: the duty climbs every half second and the motor speeds up.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', D9: 'd9' }),
        program: IRF520_RAMP,
      },
      part('mosfet', 'irf520-module', {
        sig: 'd9',
        gnd: '-',
        vin: '+',
        gndIn: '-',
        vplus: '+',
        vminus: 'motor-',
      }),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-' }),
      part('flyback', 'diode', { anode: 'motor-', cathode: '+' }, { model: '1N4001' }),
    ],
  },
  {
    id: 'electromagnet-pickup',
    topic: 'motors-and-movement',
    title: 'Electromagnet pickup',
    summary:
      'A board switches an electromagnet module on to hold a steel puck, then off to drop it. The module has its own transistor and flyback diode, so the board is safe.',
    run: 'Press **Run** and open the **Serial monitor**: the magnet holds the puck for two seconds, then lets it drop for one.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', '5V': 'v5', D8: 'd8' }),
        program: MAGNET_PICKUP,
      },
      part('magnet', 'electromagnet-module', { s: 'd8', vcc: 'v5', gnd: '-' }),
    ],
  },
];
