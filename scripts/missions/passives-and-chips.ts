/**
 * Missions: more passives (#274) and the Microcontroller chips (#269).
 * Every new part is named in a Step's check.
 */
import { atmega, attiny, loadedCrystal } from '../templates/specs/passives-and-chips';
import { ceramic, diode, hex, led, part, res } from '../templates/specs/parts';
import {
  any,
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  sel,
  series,
  serialContains,
  toggles,
  type MissionSpec,
} from './types';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const NINE_VOLTS = { def: 'battery', settings: { voltage: 9 } } as const;

const SHORT = {
  'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
};

const blink = { keepRunning: 'keep-running', neverOn: 'never-on', neverOff: 'never-off' };
const BLINK_HINTS = {
  'keep-running': 'Keep it running for a second or two to see the LED flash.',
  'never-on': 'The LED never comes on. Check its long leg goes to the resistor.',
  'never-off': 'The LED stays on without flashing. The chip isn’t running its Program yet.',
};

/** An LED that flashes on and off over `window` seconds. */
const ledBlinks = (window: number) =>
  toggles(
    blink,
    (band, reason, w) => current(reason, 'led', band, { window: w }),
    0.0005,
    0.002,
    window,
  );

/** Says hello on the Serial monitor, then blinks D13 (chip Pin 19). */
const UNO_HELLO_C = `void setup() {
  Serial.begin(9600);
  Serial.println("Hello from a bare chip");
  pinMode(13, OUTPUT);
}

void loop() {
  digitalWrite(13, HIGH);
  delay(250);
  digitalWrite(13, LOW);
  delay(250);
}
`;

const UNO_HELLO_PYTHON = `from machine import Pin
import time

print("Hello from a bare chip")
led = Pin(13, Pin.OUT)
while True:
    led.toggle()
    time.sleep(0.25)
`;

/** Waits a moment, then closes the reed relay on Pin 0 (chip Pin 5) for good. */
const TINY_RELAY_ON_C = `void setup() {
  pinMode(0, OUTPUT);
  delay(100);
  digitalWrite(0, HIGH);
}

void loop() {
}
`;

const TINY_RELAY_ON_PYTHON = `from machine import Pin
import time

coil = Pin(0, Pin.OUT)
time.sleep(0.1)
coil.value(1)
`;

export const PASSIVE_CHIP_MISSIONS: MissionSpec[] = [
  {
    id: 'pierce-oscillator-74hc04',
    topic: 'logic-and-digital',
    title: 'Pierce oscillator with a 74HC04',
    summary:
      'A watch needs a beat that never drifts. Build the crystal oscillator inside every quartz watch from one inverter, a crystal, a resistor and two capacitors.',
    complete:
      'Your oscillator rings at exactly 32,768 times a second. The crystal only lets that one frequency through from the inverter’s output back to its input, so the circuit can only ring at that note. The resistor and capacitor smooth its square wave to about half the supply.',
    supply: FIVE_VOLTS,
    parts: [
      part('inverter', 'not-gate', {
        '14': '+',
        '7': '-',
        '1': 'x-in',
        '2': 'x-out',
        '3': 'x-out',
        '4': 'clock',
      }),
      ...loadedCrystal('crystal', 'watch-crystal', 'x-in', 'x-out'),
      res('feedback', 'x-in', 'x-out', 10e6),
      res('smooth-resistor', 'clock', 'average', 10_000),
      ceramic('smooth-capacitor', 'average', '-', 100e-9),
    ],
    steps: [
      {
        id: 'add-crystal',
        text: 'The 74HC04 is powered, and its second inverter feeds a resistor and capacitor that smooth its output. Add the **Watch crystal** from the first inverter’s input (Pin 1) to its output (Pin 2).',
        add: ['crystal'],
        check: [
          noShort(),
          exists('needs-crystal', 'watch-crystal'),
          sameNet('crystal-not-on-in', pin('watch-crystal', '1'), pin('not-gate', '1')),
          sameNet('crystal-not-on-out', pin('watch-crystal', '2'), pin('not-gate', '2')),
        ],
      },
      {
        id: 'add-feedback',
        text: 'An inverter only amplifies when its input sits halfway. Add a **10 MΩ resistor** across the crystal, from Pin 1 to Pin 2: it holds the input there.',
        add: ['feedback'],
        play: [{ set: ['feedback', 'resistance', 10e6] }],
        check: [
          exists('needs-feedback', 'resistor', 2),
          sameNet('feedback-not-across', pin('resistor', '1'), pin('not-gate', '1')),
        ],
      },
      {
        id: 'add-load-capacitors',
        text: 'Add a **22 pF ceramic capacitor** from each end of the crystal to the − rail. Press **Run**: the smoothed output settles near 2.5 V, half way, because the inverter now switches up and down 32,768 times a second.',
        add: ['crystal-c1', 'crystal-c2'],
        check: [
          exists('needs-load-capacitors', 'ceramic-capacitor', 3),
          netVoltage(
            'not-ringing',
            { part: sel('ceramic-capacitor', { capacitance: { min: 50e-9 } }), pin: '1' },
            { min: 1.5, max: 3.5 },
            { settle: 0.05 },
          ),
        ],
        play: [
          { set: ['crystal-c1', 'capacitance', 22e-12] },
          { set: ['crystal-c2', 'capacitance', 22e-12] },
          { run: 0.1 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-crystal': 'Drag a **Watch crystal** from the **Parts** drawer onto the breadboard.',
      'crystal-not-on-in': 'One leg of the crystal must share a strip with the chip’s Pin 1.',
      'crystal-not-on-out': 'The crystal’s other leg must share a strip with the chip’s Pin 2.',
      'needs-feedback': 'Drag a **Resistor** from the **Parts** drawer and set it to 10 MΩ.',
      'feedback-not-across': 'The 10 MΩ resistor goes from Pin 1 to Pin 2, beside the crystal.',
      'needs-load-capacitors':
        'Add two **Ceramic capacitors**, one from each end of the crystal to −.',
      'not-ringing':
        'The output isn’t switching yet. Check the crystal, the 10 MΩ resistor and both 22 pF capacitors, then **Run** again. The Diagnosis panel says what is missing.',
    },
    deeper: {
      'why-32768':
        '32,768 is 2 multiplied by itself 15 times. A chain of 15 flip-flops, each halving the beat, turns it into exactly one tick a second, which is what a watch needs.',
      'why-a-crystal':
        'Quartz bends a tiny bit when a voltage is put across it, and makes a voltage when it bends. Cut to the right shape, it rings like a bell at one frequency and hardly any other, and that frequency barely changes with heat or age.',
    },
  },
  {
    id: 'full-wave-centre-tap',
    topic: 'power-supplies-and-batteries',
    title: 'Full-wave rectifier from a centre tap',
    summary:
      'Old radios made DC from the mains with a transformer and two diodes. Build their power supply from a centre-tapped transformer.',
    complete:
      'Each diode passes one half of the wave from its end of the secondary, and the centre tap brings both halves back. The capacitor is topped up twice every cycle, so the LED gets a steady supply.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 8.5, offset: 0 },
    },
    parts: [
      part(
        'transformer',
        'centre-tap-transformer',
        { P1: '+', P2: '-', S1: 'half-a', CT: '-', S2: 'half-b' },
        { primaryVoltage: 6, secondaryVoltage: 6 },
      ),
      diode('diode-a', 'half-a', 'dc'),
      diode('diode-b', 'half-b', 'dc'),
      part('smoothing', 'capacitor', { positive: 'dc', negative: '-' }, { capacitance: 470e-6 }),
      res('led-resistor', 'dc', 'led-a', 470),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-transformer',
        text: 'The generator makes 50 Hz AC, like the mains but safe. Add the **Centre-tapped transformer** with its primary, P1 and P2, across the generator, and its centre tap, CT, on −.',
        add: ['transformer'],
        play: [
          { set: ['transformer', 'primaryVoltage', 6] },
          { set: ['transformer', 'secondaryVoltage', 6] },
        ],
        check: [
          exists('needs-transformer', 'centre-tap-transformer'),
          sameNet('primary-not-on-generator', pin('centre-tap-transformer', 'P1'), PLUS),
          sameNet('centre-tap-not-on-minus', pin('centre-tap-transformer', 'CT'), MINUS),
        ],
      },
      {
        id: 'add-diodes',
        text: 'Add a **Diode** from each end of the secondary, S1 and S2, to the capacitor’s + leg. Their stripes face the capacitor.',
        add: ['diode-a', 'diode-b'],
        check: [
          exists('needs-diodes', 'diode', 2),
          sameNet('diode-not-on-s1', pin('diode', 'anode'), pin('centre-tap-transformer', 'S1')),
          sameNet('diode-not-on-s2', pin('diode', 'anode'), pin('centre-tap-transformer', 'S2')),
          sameNet('diodes-not-joined', pin('diode', 'cathode'), pin('capacitor', 'positive')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: the LED glows steadily, and the capacitor holds about 7 V.',
        tip: 'Press **Run** and select the capacitor to see its voltage.',
        check: [netVoltage('no-dc', pin('capacitor', 'positive'), { min: 5 }, { settle: 0.2 })],
        play: [{ run: 0.4 }],
      },
    ],
    hints: {
      'needs-transformer': 'Drag a **Centre-tapped transformer** from the **Parts** drawer.',
      'primary-not-on-generator': 'The transformer’s P1 must reach the generator’s red + lead.',
      'centre-tap-not-on-minus': 'Join the transformer’s centre tap, CT, to −.',
      'needs-diodes': 'Drag two **Diodes** from the **Parts** drawer.',
      'diode-not-on-s1': 'One diode’s plain end goes to S1.',
      'diode-not-on-s2': 'The other diode’s plain end goes to S2.',
      'diodes-not-joined': 'Both diodes’ striped ends go to the capacitor’s + leg.',
      'no-dc':
        'The capacitor isn’t charged yet. Check the diodes face the right way, then **Run** for a moment.',
    },
    deeper: {
      'two-versus-four':
        'A bridge rectifier uses four diodes and the whole secondary. A centre tap needs only two, but each half of the winding works only half the time, so it needs twice the turns.',
    },
  },
  {
    id: 'build-an-uno',
    topic: 'logic-and-digital',
    title: 'Build an Uno on a breadboard',
    summary:
      'An Uno board is mostly one chip. Pull the chip out, give it a reset pull-up and a 16 MHz clock, and it runs on its own.',
    complete:
      'Your bare ATmega328P runs just like an Uno: same Program, same Pin numbers. A finished project can now use a chip that costs much less than a board.',
    supply: FIVE_VOLTS,
    parts: [
      ...atmega(
        'chip',
        { '9': 'xtal1', '10': 'xtal2', '19': 'd13' },
        { clock: 'crystal', program: UNO_HELLO_C },
      ),
      ...loadedCrystal('crystal', 'quartz-crystal', 'xtal1', 'xtal2'),
      res('led-resistor', 'd13', 'led-a', 330),
      led('led', 'led-a', '-', 'green'),
    ],
    programs: { chip: { c: UNO_HELLO_C, python: UNO_HELLO_PYTHON } },
    steps: [
      {
        id: 'add-pull-up',
        text: 'The chip has power on VCC and AVCC, and an LED on D13 (chip Pin 19). An Uno keeps its RESET Pin high with a resistor. Add a **10 kΩ resistor** from RESET (Pin 1) to +.',
        add: ['chip-pull-up'],
        play: [{ set: ['chip-pull-up', 'resistance', 10_000] }],
        check: [
          noShort(),
          exists('needs-chip', 'atmega328p-chip'),
          sameNet('pull-up-not-on-reset', pin('resistor', '1'), pin('atmega328p-chip', '1')),
          sameNet('pull-up-not-on-plus', pin('resistor', '2'), PLUS),
        ],
      },
      {
        id: 'add-clock',
        text: 'The chip’s **Clock** is set to **External crystal**. Add a **Quartz crystal** across XTAL1 and XTAL2 (Pins 9 and 10). A ceramic resonator or an oscillator can would work too.',
        add: ['crystal'],
        check: [
          any('needs-clock', [
            exists('needs-clock', 'quartz-crystal'),
            exists('needs-clock', 'ceramic-resonator'),
            exists('needs-clock', 'crystal-oscillator'),
          ]),
          any('clock-not-on-xtal1', [
            sameNet('clock-not-on-xtal1', pin('quartz-crystal', '1'), pin('atmega328p-chip', '9')),
            sameNet('clock-not-on-xtal1', pin('quartz-crystal', '2'), pin('atmega328p-chip', '9')),
            sameNet(
              'clock-not-on-xtal1',
              pin('ceramic-resonator', '1'),
              pin('atmega328p-chip', '9'),
            ),
            sameNet(
              'clock-not-on-xtal1',
              pin('crystal-oscillator', '8'),
              pin('atmega328p-chip', '9'),
            ),
          ]),
        ],
      },
      {
        id: 'add-load-capacitors',
        text: 'A crystal needs a **22 pF ceramic capacitor** from each of its legs to −. Add both, then press **Run** and open the **Serial monitor**: the chip says hello and the LED blinks.',
        add: ['crystal-c1', 'crystal-c2'],
        check: [
          exists('needs-load-capacitors', 'ceramic-capacitor', 2),
          serialContains('chip-not-running', 'Hello from a bare chip', 'atmega328p-chip'),
          ledBlinks(1),
        ],
        play: [
          { set: ['crystal-c1', 'capacitance', 22e-12] },
          { set: ['crystal-c2', 'capacitance', 22e-12] },
          { run: 1.2 },
        ],
      },
    ],
    hints: {
      ...SHORT,
      ...BLINK_HINTS,
      'needs-chip': 'The ATmega328P chip should be on the breadboard. Undo back to it.',
      'pull-up-not-on-reset':
        'One end of the 10 kΩ resistor must share a strip with the chip’s Pin 1, RESET.',
      'pull-up-not-on-plus': 'The resistor’s other end goes to the red + rail.',
      'needs-clock': 'Drag a **Quartz crystal** from the **Parts** drawer.',
      'clock-not-on-xtal1': 'The crystal’s legs go to the chip’s Pins 9 and 10, XTAL1 and XTAL2.',
      'needs-load-capacitors': 'Add two **Ceramic capacitors**, one from each crystal leg to −.',
      'chip-not-running':
        'The chip hasn’t said hello. Check the crystal and both capacitors, and **Run** again. The Diagnosis panel says what the chip is missing.',
    },
    deeper: {
      'what-else':
        'An Uno board also has a voltage regulator, a USB-to-serial chip for loading Programs and a power LED. A finished project often needs none of them, so a bare chip on a small board is cheaper and smaller.',
      'internal-clock':
        'Set the chip’s **Clock** to **Internal 8 MHz** and it runs with no crystal at all. The internal clock is less exact, which matters for things like Serial at high speeds.',
    },
  },
  {
    id: 'tiny-relay-switch',
    topic: 'logic-and-digital',
    title: 'A tiny chip switches a relay',
    summary:
      'An ATtiny85 is cheap and tiny. Let it switch a separate circuit through a reed relay, which needs so little current that a chip Pin can drive it.',
    complete:
      'The chip’s Pin powers only the relay’s coil, about 10 mA. The LED’s current flows through the relay’s contacts, which are kept apart from the chip, so it could even be a different supply.',
    supply: FIVE_VOLTS,
    parts: [
      ...attiny('tiny', { '5': 'coil' }, { program: TINY_RELAY_ON_C }),
      part('relay', 'reed-relay', { '1': 'coil', '8': '-', '4': '+', '5': 'switched' }),
      res('led-resistor', 'switched', 'led-a', 470),
      led('led', 'led-a', '-', 'green'),
    ],
    programs: { tiny: { c: TINY_RELAY_ON_C, python: TINY_RELAY_ON_PYTHON } },
    steps: [
      {
        id: 'add-relay',
        text: 'The ATtiny85 is powered, with a RESET pull-up, and its Program turns on Pin 0 (chip Pin 5). Add the **Reed relay** with COIL+ (Pin 1) on chip Pin 5, COIL− (Pin 8) on −, and its switch Pins 4 and 5 between + and the LED.',
        add: ['relay'],
        check: [
          noShort(),
          exists('needs-chip', 'attiny85-chip'),
          exists('needs-relay', 'reed-relay'),
          sameNet('coil-not-on-pin', pin('reed-relay', '1'), pin('attiny85-chip', '5')),
          sameNet('coil-not-on-minus', pin('reed-relay', '8'), MINUS),
          series('contacts-not-to-led', ['reed-relay', 'resistor', 'led'], PLUS, MINUS),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**: after a moment the relay closes and the LED lights.',
        tip: 'Press **Run** and wait half a second for the Program to close the relay.',
        check: [current('led-off', 'led', { min: 0.003 }, { settle: 0.3 })],
        play: [{ run: 0.5 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-chip': 'The ATtiny85 chip should be on the breadboard. Undo back to it.',
      'needs-relay': 'Drag a **Reed relay** from the **Parts** drawer.',
      'coil-not-on-pin': 'The relay’s Pin 1, COIL+, must share a strip with the chip’s Pin 5.',
      'coil-not-on-minus': 'The relay’s Pin 8, COIL−, goes to −.',
      'contacts-not-to-led': 'The relay’s Pins 4 and 5 go between + and the LED’s resistor.',
      'led-off': 'The LED is off. Check the relay’s coil Pins, then **Run** for half a second.',
    },
    deeper: {
      'why-reed':
        'A reed switch is two thin metal strips sealed in glass. A magnetic field makes them touch. A small coil is enough, so a reed relay needs much less current than a big relay with a moving arm.',
    },
  },
  {
    id: 'surge-guard',
    topic: 'power-supplies-and-batteries',
    title: 'Guard a power supply',
    summary:
      'A big capacitor gulps current when it is switched on, and a spike can arrive down the line. Add three guards: one for each problem.',
    complete:
      'The thermistor kept the capacitor’s first gulp down and then warmed up out of the way. The varistor clamped the surge, and the gas tube waits for something bigger, like lightning.',
    supply: NINE_VOLTS,
    parts: [
      part('ntc', 'inrush-ntc', { '1': '+', '2': 'line' }),
      part('reservoir', 'capacitor', { positive: 'line', negative: '-' }, { capacitance: 1000e-6 }),
      part('mov', 'varistor', { '1': 'line', '2': '-' }),
      part('gdt', 'gas-discharge-tube', { '1': 'line', '2': '-' }),
      res('led-resistor', 'line', 'led-a', 1000),
      led('led', 'led-a', '-', 'green'),
    ],
    steps: [
      {
        id: 'add-ntc',
        text: 'A big capacitor and an LED hang off the line. Add the **Inrush current limiter** from + to the line, so the capacitor charges through it.',
        add: ['ntc'],
        check: [
          noShort(),
          exists('needs-ntc', 'inrush-ntc'),
          sameNet('ntc-not-in-line', pin('inrush-ntc', '1'), PLUS),
          sameNet('ntc-not-in-line', pin('inrush-ntc', '2'), pin('capacitor', 'positive')),
        ],
      },
      {
        id: 'add-varistor',
        text: 'Add a **Varistor** across the line, from the capacitor’s + leg to −. Press **Run**, select the varistor and drag its **Surge** to 1 A: the line stays well under 30 V.',
        add: ['mov'],
        check: [
          exists('needs-varistor', 'varistor'),
          sameNet('varistor-not-across', pin('varistor', '1'), pin('capacitor', 'positive')),
          netVoltage('not-clamped', pin('capacitor', 'positive'), { max: 30 }),
        ],
        play: [
          { run: 0.1 },
          { stimulus: ['mov', 'surge', 1] },
          { run: 0.02 },
          { stimulus: ['mov', 'surge', 0] },
          { run: 0.05 },
        ],
      },
      {
        id: 'add-gdt',
        text: 'Add a **Gas discharge tube** across the line too, for bigger surges. It stays open at 9 V, so the LED is unchanged.',
        add: ['gdt'],
        check: [
          exists('needs-gdt', 'gas-discharge-tube'),
          sameNet('gdt-not-across', pin('gas-discharge-tube', '1'), pin('capacitor', 'positive')),
          current('led-off', 'led', { min: 0.003 }),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-ntc': 'Drag an **Inrush current limiter** from the **Parts** drawer.',
      'ntc-not-in-line': 'The thermistor goes between + and the capacitor’s + leg.',
      'needs-varistor': 'Drag a **Varistor** from the **Parts** drawer.',
      'varistor-not-across': 'The varistor goes from the capacitor’s + leg to −.',
      'not-clamped': 'The line went too high. Check the varistor is across the line.',
      'needs-gdt': 'Drag a **Gas discharge tube** from the **Parts** drawer.',
      'gdt-not-across': 'The tube goes from the capacitor’s + leg to −, like the varistor.',
      'led-off': 'The LED should be on. **Run** again and check nothing shorts the line.',
    },
    deeper: {
      'why-both':
        'A varistor reacts fast but wears out a little with every big surge. A gas tube is slower but takes huge currents. Phone lines and aerials often use both.',
    },
  },
  {
    id: 'tidy-resistors',
    topic: 'resistors',
    title: 'Tidy resistors',
    summary:
      'Eight LEDs need eight resistors, which take up lots of room. Put them in one part: a resistor network.',
    complete:
      'One network gave every LED its own resistor. The DIP network has separate resistors; the SIP array shares one end, which suits pull-ups.',
    supply: FIVE_VOLTS,
    parts: [
      part('network', 'dip-resistor-network', {
        '1': 'l1',
        '2': 'l2',
        '3': '+',
        '4': '+',
        '5': '+',
        '6': '+',
        '7': '+',
        '8': '+',
        '9': '+',
        '10': '+',
        '11': '+',
        '12': '+',
        '13': '+',
        '14': '+',
        '15': '+',
        '16': '+',
      }),
      led('led1', 'l1', '-', 'red'),
      led('led2', 'l2', '-', 'yellow'),
      part('array', 'sip-resistor-array', {
        '1': '+',
        '2': 'l3',
        '3': 'l4',
        '4': '+',
        '5': '+',
        '6': '+',
        '7': '+',
        '8': '+',
        '9': '+',
      }),
      led('led3', 'l3', '-', 'green'),
      led('led4', 'l4', '-', 'blue'),
    ],
    steps: [
      {
        id: 'add-network',
        text: 'Two LEDs wait for resistors. Add the **Resistor network (DIP-16)** across the middle gap, like a chip. Its Pins 15 and 16 are on +, so its first two resistors feed the LEDs.',
        add: ['network'],
        play: [{ set: ['network', 'resistance', 330] }, { run: 0.05 }],
        check: [
          noShort(),
          exists('needs-network', 'dip-resistor-network'),
          current('network-leds-off', sel('led', { colour: { oneOf: ['red'] } }), { min: 0.003 }),
        ],
      },
      {
        id: 'add-array',
        text: 'Two more LEDs. Add the **Resistor array (SIP-9)** with its dotted Pin 1, the common Pin, on +. Its next two Pins feed the LEDs.',
        add: ['array'],
        play: [{ set: ['array', 'resistance', 1000] }, { run: 0.05 }],
        check: [
          exists('needs-array', 'sip-resistor-array'),
          sameNet('array-common-not-on-plus', pin('sip-resistor-array', '1'), PLUS),
          current('array-leds-off', sel('led', { colour: { oneOf: ['blue'] } }), { min: 0.001 }),
        ],
      },
    ],
    hints: {
      ...SHORT,
      'needs-network': 'Drag a **Resistor network (DIP-16)** from the **Parts** drawer.',
      'network-leds-off':
        'The red LED is off. Select the network and set **Resistance** to 330 Ω, then **Run**.',
      'needs-array': 'Drag a **Resistor array (SIP-9)** from the **Parts** drawer.',
      'array-common-not-on-plus': 'The array’s Pin 1, marked with a dot, must reach +.',
      'array-leds-off': 'The blue LED is off. Set the array’s **Resistance** to 1 kΩ and **Run**.',
    },
    deeper: {
      'why-networks':
        'A network’s resistors are made together, so they match closely. That helps when several LEDs must glow equally, or when a circuit needs resistors in an exact ratio.',
    },
  },
  {
    id: 'tune-a-tone',
    topic: 'sound-and-music',
    title: 'Tune a tone',
    summary:
      'Old radios were tuned by turning a capacitor. Use one to set the pitch of a tone from a Schmitt inverter.',
    complete:
      'More capacitance takes longer to charge through the resistor, so each beat is slower and the note is lower. A trimmer does the same in a smaller range, set once.',
    supply: FIVE_VOLTS,
    parts: [
      hex('osc', 'schmitt-inverter', [['osc-a', 'tone']]),
      res('osc-r', 'tone', 'osc-a', 10e6),
      {
        ...part('tuner', 'tuning-capacitor', { '1': 'osc-a', '2': '-' }),
        rotations: [0, 90, 180, 270],
      },
      part('trimmer', 'trimmer-capacitor', { '1': 'osc-a', '2': '-' }),
      res('speaker-resistor', 'tone', 'spk', 470),
      part('speaker', 'speaker', { positive: 'spk', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-tuner',
        text: 'A Schmitt inverter with a 10 MΩ resistor from its output back to its input drives a speaker. Add the **Air-spaced tuning capacitor** from the inverter’s input (Pin 1) to −. Press **Run** to hear a tone.',
        add: ['tuner'],
        check: [
          noShort(),
          exists('needs-tuner', 'tuning-capacitor'),
          sameNet('tuner-not-on-input', pin('tuning-capacitor', '1'), pin('schmitt-inverter', '1')),
          sameNet('tuner-not-on-minus', pin('tuning-capacitor', '2'), MINUS),
        ],
        play: [{ run: 0.05 }],
      },
      {
        id: 'add-trimmer',
        text: 'Add a **Trimmer capacitor** beside it, from Pin 1 to − as well. Its few picofarads add to the tuner’s, pulling the note a little lower.',
        add: ['trimmer'],
        check: [
          exists('needs-trimmer', 'trimmer-capacitor'),
          sameNet(
            'trimmer-not-across',
            pin('trimmer-capacitor', '1'),
            pin('schmitt-inverter', '1'),
          ),
        ],
        play: [{ run: 0.05 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-tuner': 'Drag an **Air-spaced tuning capacitor** from the **Parts** drawer.',
      'tuner-not-on-input': 'One leg of the tuning capacitor must reach the chip’s Pin 1.',
      'tuner-not-on-minus': 'The tuning capacitor’s other leg goes to −.',
      'needs-trimmer': 'Drag a **Trimmer capacitor** from the **Parts** drawer.',
      'trimmer-not-across':
        'The trimmer goes from the chip’s Pin 1 to −, like the tuning capacitor.',
    },
    deeper: {
      'radio-tuning':
        'In a radio, the tuning capacitor and a coil ring together at one frequency, picking out one station. Turning the plates further in adds capacitance and tunes to a lower frequency.',
    },
  },
  {
    id: 'speaker-and-lead',
    topic: 'sound-and-music',
    title: 'Speaker and lead',
    summary:
      'A speaker needs a big current at a low voltage. Match it with an audio transformer, then guard its lead with a common-mode choke.',
    complete:
      'The transformer steps the voltage down about 11 times and the current up as much, to suit the 8 Ω speaker. The choke passes the speaker’s current, out on one wire and back on the other, but would block noise on both at once.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 440, amplitude: 5, offset: 0 },
    },
    parts: [
      part('transformer', 'audio-output-transformer', {
        P1: '+',
        CT: 'tap',
        P2: '-',
        S1: 's1',
        S2: 's2',
      }),
      res('tap-load', 'tap', '-', 100e3),
      part('choke', 'common-mode-choke', { '1': 's1', '2': 'spk', '4': 'spk-return', '3': 's2' }),
      part('speaker', 'speaker', { positive: 'spk', negative: 'spk-return' }),
    ],
    steps: [
      {
        id: 'add-transformer',
        text: 'The generator plays 440 Hz. Add the **Audio output transformer** with its primary, P1 and P2, across the generator.',
        add: ['transformer'],
        check: [
          noShort(),
          exists('needs-transformer', 'audio-output-transformer'),
          sameNet('primary-not-on-generator', pin('audio-output-transformer', 'P1'), PLUS),
        ],
      },
      {
        id: 'add-choke',
        text: 'Add the **Common-mode choke** between the transformer’s secondary, S1 and S2, and the speaker’s wires. Press **Run** to hear the tone.',
        add: ['choke'],
        check: [
          exists('needs-choke', 'common-mode-choke'),
          sameNet(
            'choke-not-on-s1',
            pin('common-mode-choke', '1'),
            pin('audio-output-transformer', 'S1'),
          ),
          sameNet(
            'choke-not-on-speaker',
            pin('common-mode-choke', '2'),
            pin('speaker', 'positive'),
          ),
        ],
        play: [{ run: 0.05 }],
      },
    ],
    hints: {
      ...SHORT,
      'needs-transformer': 'Drag an **Audio output transformer** from the **Parts** drawer.',
      'primary-not-on-generator': 'The transformer’s P1 must reach the generator’s red + lead.',
      'needs-choke': 'Drag a **Common-mode choke** from the **Parts** drawer.',
      'choke-not-on-s1': 'The choke’s Pin 1 goes to the transformer’s S1.',
      'choke-not-on-speaker': 'The choke’s Pin 2 goes to the speaker’s + terminal.',
    },
    deeper: {
      matching:
        'A source gives the most power to a load that matches it. The transformer makes the 8 Ω speaker look like about 1000 Ω to whatever drives its primary.',
    },
  },
];
