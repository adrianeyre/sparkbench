/** Backfill Missions: #293 Sensors (ADR-0099). */
import type { PartSpec, TemplateSpec } from '../../templates/layout';
import { FORCE_SENSORS } from '../../templates/specs/force-sensors';
import { LIGHT_SENSORS } from '../../templates/specs/light-sensors';
import { INPUT_PARTS } from '../../templates/specs/input-parts';
import { LINE_SENSOR_TEMPLATES } from '../../templates/specs/line-sensors';
import { ledWithResistor, part, res } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  series,
  sel,
  serialContains,
  type MissionSpec,
} from '../types';

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

const LDR = fam('ldrs');
const NTC = fam('ntc-thermistors');
const FLEX = fam('flex-sensors');
const FORCE = fam('force-sensors');
const WATER_STRIP = fam('water-strips');
const MOTION = fam('motion-sensor-modules');
const SOUND = fam('sound-sensor-modules');
const DETECTOR = fam('detector-modules');
const REED = fam('reed-switches');
const DHT = fam('dht-sensors');

/** An LED of one colour, for a Circuit with more than one. */
const ledOf = (colour: string) => sel('led', { colour: { oneOf: [colour] } });

/** The voltage sensor module on A0, divided by five: the LED warns below 7.5 V. */
const LOW_BATTERY_C = `// The voltage sensor module on A0 divides the battery's voltage by 5.
void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
}

void loop() {
  float volts = analogRead(A0) * 5.0 / 1023.0 * 5.0;
  Serial.print(volts, 1);
  Serial.println(" V");
  // A low-battery warning: the LED comes on below 7.5 V.
  digitalWrite(13, volts < 7.5 ? HIGH : LOW);
  delay(500);
}
`;

/** A DHT on pin 2: prints the temperature and humidity, and lights an LED above 28 degrees. */
const DHT_C = `#include <DHT.h>

// The DHT22's DATA wire is on pin 2. A DHT11 needs DHT11 here instead.
DHT dht(2, DHT22);

void setup() {
  Serial.begin(9600);
  pinMode(13, OUTPUT);
  dht.begin();
}

void loop() {
  delay(2000);
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (isnan(t)) {
    Serial.println("No answer: check the DATA wire.");
    return;
  }
  Serial.print("Temperature: ");
  Serial.print(t, 1);
  Serial.print(" C  Humidity: ");
  Serial.print(h, 0);
  Serial.println(" %");
  digitalWrite(13, t > 28 ? HIGH : LOW);
}
`;

/** The parts of a Template, to start a Mission from its working build. */
const template = (list: readonly TemplateSpec[], id: string): readonly PartSpec[] =>
  list.find((t) => t.id === id)!.parts;

/** A Template's LED and its resistor with default Settings (red, 220 Ω), for the learner to add. */
const withDefaultLed = (parts: readonly PartSpec[]): PartSpec[] =>
  parts.map((p) =>
    p.id === 'led' || p.id === 'led-resistor' ? { id: p.id, def: p.def, pins: p.pins } : p,
  );

export const SENSORS: MissionSpec[] = [
  {
    id: 'pick-a-light-sensor',
    topic: 'sensors',
    title: 'Pick a light sensor',
    summary:
      'An LDR lets more current through the brighter the light. Use any LDR to make an LED glow in daylight.',
    complete:
      'Your LDR works as a light switch. In the dark it has a very high resistance, so hardly any current reaches the LED. In bright light its resistance drops to a few hundred ohms, and the LED glows. A GL5516 and a GL5539 do the same job, but the GL5539 starts at a higher resistance.',
    parts: [
      part('ldr', 'ldr-gl5516', { '1': '+', '2': 'lit' }),
      ...ledWithResistor('led', 'lit', '-', 'yellow', 330),
    ],
    steps: [
      {
        id: 'add-ldr',
        text: 'Add an **LDR**. Any of them will do: the **Light sensor (LDR)**, the **LDR (GL5516)** or the **LDR (GL5539)**. One leg goes by the red wire and the other by the 330 Ω resistor. Press **Run**, then select the LDR and set its **Light level** to 1 lx, as if it were night. The LED stays dark.',
        add: ['ldr'],
        check: [
          exists('needs-ldr', LDR),
          noShort(),
          series('ldr-not-in-loop', [LDR, 'resistor', 'led']),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'too-bright' }),
        ],
        play: [{ stimulus: ['ldr', 'light', 1] }, { run: 0.2 }],
      },
      {
        id: 'shine-light',
        text: 'Now it is day. Select the LDR and raise its **Light level** to 1000 lx. The LED glows.',
        tip: 'Select the LDR, then slide **Light level** up while the Circuit runs.',
        check: [current('led-lit', 'led', { min: 0.004, max: 0.03 }, { tooLow: 'still-dark' })],
        play: [{ stimulus: ['ldr', 'light', 1000] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-ldr': 'Drag an **LDR** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'ldr-not-in-loop':
        'The LDR, the resistor and the LED must make one loop from the red wire to the black wire. Put one LDR leg by the red wire and the other by the resistor.',
      'led-dark':
        'The LED is lit, but it should be dark. Select the LDR and set **Light level** to 1 lx.',
      'too-bright':
        'The LED is lit, but it should be dark. Select the LDR and set **Light level** to 1 lx.',
      'led-lit': 'The LED current is not right yet.',
      'still-dark':
        'The LED is still dark. Select the LDR and raise **Light level** while the Circuit runs.',
    },
    deeper: {
      'ldr-curve':
        'An LDR is a slice of material whose resistance falls as light frees more charge carriers. The fall is steep: ten times more light cuts the resistance by about three to four times. A GL5516 is about 7 kΩ at 10 lx. A GL5539 is about 50 kΩ at 10 lx, so it needs more light before the LED glows.',
    },
  },
  {
    id: 'pick-a-thermistor',
    topic: 'sensors',
    title: 'Pick a thermistor',
    summary:
      'An NTC thermistor’s resistance falls as it warms. Put one in a divider and watch its voltage drop.',
    complete:
      'Your thermometer works. At 25 °C the 4.7 kΩ thermistor equals the resistor above it, so each takes half of 5 V. As it warms to 80 °C its resistance falls to about 600 Ω, so it takes only a small share of the voltage. A 10 kΩ thermistor would do the same job with a different resistor.',
    supply: FIVE_VOLTS,
    parts: [
      res('top', '+', 'mid', 4700),
      part('thermistor', 'ntc-thermistor-4k7', { '1': 'mid', '2': '-' }),
    ],
    steps: [
      {
        id: 'add-thermistor',
        text: 'Add an **NTC thermistor** under the 4.7 kΩ resistor. Any of them will do: the **Thermistor**, the **NTC thermistor (100 kΩ)** or the **NTC thermistor (4.7 kΩ)**. One leg goes by the resistor and the other by the black wire. Press **Run**. At 25 °C it is as big as the resistor, so the middle is about 2.5 V.',
        add: ['thermistor'],
        check: [
          exists('needs-thermistor', NTC),
          noShort(),
          sameNet('thermistor-not-at-top', pin(NTC, '1'), pin('resistor', '2')),
          sameNet('thermistor-not-to-minus', pin(NTC, '2'), MINUS),
          netVoltage('mid-voltage', pin(NTC, '1'), { min: 0.3, max: 4.8 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'warm-up',
        text: 'Select the thermistor and raise **Temperature** to 80 °C. Its resistance falls, so the middle voltage drops below 1 V.',
        tip: 'Select the thermistor, then slide **Temperature** up while the Circuit runs.',
        check: [netVoltage('mid-warm', pin(NTC, '1'), { max: 0.9 }, { tooHigh: 'still-cool' })],
        play: [{ stimulus: ['thermistor', 'temperature', 80] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-thermistor': 'Drag an **NTC thermistor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'thermistor-not-at-top':
        'One thermistor leg must share a column with the free end of the 4.7 kΩ resistor.',
      'thermistor-not-to-minus':
        'The other thermistor leg must share a column with the black wire.',
      'mid-voltage': 'The middle voltage is not right yet. Check both thermistor legs.',
      'mid-warm': 'The middle voltage is not low enough yet.',
      'still-cool':
        'The middle voltage is still high. Select the thermistor and raise **Temperature** to 80 °C.',
    },
    deeper: {
      'beta-value':
        'A thermistor’s resistance follows a curve set by its **beta** value. For the 4.7 kΩ one, beta is about 3950 K. The 100 kΩ one has a beta of about 4250 K. Warm it up and the resistance falls fast at first, then more slowly.',
    },
  },
  {
    id: 'ptc-cuts-the-current',
    topic: 'sensors',
    title: 'A PTC cuts the current',
    summary:
      'A PTC thermistor does the opposite of an NTC: it gets more resistant as it warms. Use it to guard an LED.',
    complete:
      'Your guard works. A cool PTC is only 1 kΩ, so the LED takes about 5 mA. As the PTC heats to 100 °C its resistance climbs to over 5 kΩ, and the current falls to about 1 mA. This is how a PTC protects a circuit: more heat means less current, so it cools down again.',
    parts: [
      part('ptc', 'ptc-thermistor', { '1': '+', '2': 'feed' }),
      ...ledWithResistor('led', 'feed', '-', 'red', 470),
    ],
    steps: [
      {
        id: 'add-ptc',
        text: 'Add a **PTC thermistor**. One leg goes by the red wire and the other by the 470 Ω resistor. Press **Run**. It is cool, so the LED glows.',
        add: ['ptc'],
        check: [
          exists('needs-ptc', 'ptc-thermistor'),
          noShort(),
          series('ptc-not-in-loop', ['ptc-thermistor', 'resistor', 'led']),
          current('led-glow', 'led', { min: 0.003, max: 0.008 }, { tooLow: 'led-dim' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'heat-it',
        text: 'Select the PTC and raise **Temperature** to 100 °C. Its resistance climbs, so the LED current falls below 2 mA.',
        tip: 'Select the PTC thermistor, then slide **Temperature** up while the Circuit runs.',
        check: [current('led-weak', 'led', { max: 0.002 }, { tooHigh: 'ptc-still-cool' })],
        play: [{ stimulus: ['ptc', 'temperature', 100] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-ptc': 'Drag a **PTC thermistor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'ptc-not-in-loop':
        'The PTC, the resistor and the LED must make one loop from the red wire to the black wire.',
      'led-glow': 'The LED current is not right yet.',
      'led-dim': 'The LED is dim or dark. Check that the PTC is in the loop and not a Wire.',
      'led-weak': 'The LED current is not low enough yet.',
      'ptc-still-cool':
        'The current is still high. Select the PTC and raise **Temperature** to 100 °C.',
    },
    deeper: {
      'ptc-fuse':
        'Many PTC parts are resettable fuses. Too much current heats them, their resistance jumps, and the current falls to a trickle. When the fault goes away and the part cools, it works again. The simulated PTC here rises from 1 kΩ at 25 °C to about 5 kΩ at 100 °C.',
    },
  },
  {
    id: 'pick-a-flex-sensor',
    topic: 'sensors',
    title: 'Pick a flex sensor',
    summary:
      'A flex sensor’s resistance rises when it bends. Build a divider that shows how far it is bent.',
    complete:
      'Your bend meter works. Flat, the sensor is a modest resistance and the middle sits near the middle of the supply. Bent to 90°, its resistance rises, so the sensor takes more of the voltage and the middle falls to about 1 V. A short flex sensor and a long one both do this, with different numbers.',
    supply: FIVE_VOLTS,
    parts: [
      part('flex', 'flex-sensor-short', { '1': '+', '2': 'mid' }),
      res('bottom', 'mid', '-', 10000),
    ],
    steps: [
      {
        id: 'add-flex',
        text: 'Add a **flex sensor** above the 10 kΩ resistor. Either the **Flex sensor** or the **Short flex sensor** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. Lying flat, the middle is between 1 V and 3 V.',
        add: ['flex'],
        check: [
          exists('needs-flex', FLEX),
          noShort(),
          sameNet('flex-not-to-plus', pin(FLEX, '1'), PLUS),
          sameNet('flex-not-at-mid', pin(FLEX, '2'), pin('resistor', '1')),
          netVoltage('flat-voltage', pin(FLEX, '2'), { min: 1, max: 3 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'bend-it',
        text: 'Select the flex sensor and raise **Bend** to 90°. Its resistance rises, so the middle voltage falls below 1.2 V.',
        tip: 'Select the flex sensor, then slide **Bend** up while the Circuit runs.',
        check: [
          netVoltage('bent-voltage', pin(FLEX, '2'), { max: 1.2 }, { tooHigh: 'still-flat' }),
        ],
        play: [{ stimulus: ['flex', 'bend', 90] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-flex': 'Drag a **flex sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'flex-not-to-plus': 'One flex sensor leg must share a column with the red wire.',
      'flex-not-at-mid': 'The other leg must share a column with the 10 kΩ resistor.',
      'flat-voltage': 'The middle voltage is not right yet. Check both flex sensor legs.',
      'bent-voltage': 'The middle voltage is not low enough yet.',
      'still-flat':
        'The middle voltage is still high. Select the flex sensor and raise **Bend** to 90°.',
    },
    deeper: {
      'why-it-bends':
        'A flex sensor is a strip with a layer of carbon. Bending it spreads the carbon apart, so there are fewer paths for current. Bending it the other way does not help: it only works one way. The long sensor reads about 25 kΩ flat, and the short one about 10 kΩ.',
    },
  },
  {
    id: 'pick-a-force-sensor',
    topic: 'sensors',
    title: 'Pick a force sensor',
    summary:
      'A force sensor’s resistance falls when you press it. Build a divider that shows how hard it is pressed.',
    complete:
      'Your pressure meter works. Untouched, the sensor is a few hundred kilohms and the middle voltage is close to 0 V. Pressed with 20 N, it falls to about 500 Ω, so it takes almost no voltage and the middle jumps to nearly 5 V. A small pad and a large pad both work this way.',
    supply: FIVE_VOLTS,
    parts: [
      part('pad', 'force-sensor-large', { '1': '+', '2': 'mid' }),
      res('bottom', 'mid', '-', 10000),
    ],
    steps: [
      {
        id: 'add-pad',
        text: 'Add a **force sensor** above the 10 kΩ resistor. Either the **Force sensor (FSR)** or the **Large force sensor** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. Nobody presses it, so the middle stays below 0.5 V.',
        add: ['pad'],
        check: [
          exists('needs-pad', FORCE),
          noShort(),
          sameNet('pad-not-to-plus', pin(FORCE, '1'), PLUS),
          sameNet('pad-not-at-mid', pin(FORCE, '2'), pin('resistor', '1')),
          netVoltage('rest-voltage', pin(FORCE, '2'), { max: 0.5 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'press-it',
        text: 'Select the force sensor and raise **Force** to 20 N, as if you stood on it. The middle voltage jumps above 4 V.',
        tip: 'Select the force sensor, then slide **Force** up while the Circuit runs.',
        check: [
          netVoltage('pressed-voltage', pin(FORCE, '2'), { min: 4 }, { tooLow: 'not-pressed' }),
        ],
        play: [{ stimulus: ['pad', 'force', 20] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-pad': 'Drag a **force sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'pad-not-to-plus': 'One force sensor leg must share a column with the red wire.',
      'pad-not-at-mid': 'The other leg must share a column with the 10 kΩ resistor.',
      'rest-voltage':
        'The middle voltage is too high with nobody on the pad. Check both force sensor legs.',
      'pressed-voltage': 'The middle voltage is not high enough yet.',
      'not-pressed':
        'The middle voltage is still low. Select the force sensor and raise **Force** to 20 N.',
    },
    deeper: {
      'not-a-scale':
        'A force sensor tells you how hard, but not how much, in grams. Its resistance changes in a curve, not a straight line, and it drifts with time. It is good for “is someone there?” and “harder or softer?”. For weighing, use a load cell.',
    },
  },
  {
    id: 'pick-a-water-strip',
    topic: 'sensors',
    title: 'Pick a water strip',
    summary:
      'Rain, soil and water-level strips are bare tracks that water joins together. Read how wet one is.',
    complete:
      'Your wetness meter works. Dry, the strip is a very high resistance, so the middle voltage is low. Wet, water bridges its tracks, the resistance falls to a few kilohms, and the middle voltage rises above 3 V. The soil probe, the water level sensor and the rain sensor all work this way.',
    supply: FIVE_VOLTS,
    parts: [
      part('strip', 'water-level-sensor', { '1': '+', '2': 'mid' }),
      res('bottom', 'mid', '-', 10000),
    ],
    steps: [
      {
        id: 'add-strip',
        text: 'Add a **water strip** above the 10 kΩ resistor. The **Soil moisture probe**, the **Water level sensor** or the **Rain sensor pad** will do. One leg goes by the red wire and the other by the resistor. Press **Run**. It is dry, so the middle stays below 3 V.',
        add: ['strip'],
        check: [
          exists('needs-strip', WATER_STRIP),
          noShort(),
          sameNet('strip-not-to-plus', pin(WATER_STRIP, '1'), PLUS),
          sameNet('strip-not-at-mid', pin(WATER_STRIP, '2'), pin('resistor', '1')),
          netVoltage('dry-voltage', pin(WATER_STRIP, '2'), { max: 3 }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'make-it-wet',
        text: 'Select the strip and raise **Moisture** to 80 %. Water bridges its tracks, and the middle voltage rises above 3.3 V.',
        tip: 'Select the strip, then slide **Moisture** up while the Circuit runs.',
        check: [
          netVoltage('wet-voltage', pin(WATER_STRIP, '2'), { min: 3.3 }, { tooLow: 'still-dry' }),
        ],
        play: [{ stimulus: ['strip', 'moisture', 80] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-strip': 'Drag a **water strip**, such as a rain sensor, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'strip-not-to-plus': 'One strip leg must share a column with the red wire.',
      'strip-not-at-mid': 'The other leg must share a column with the 10 kΩ resistor.',
      'dry-voltage': 'The middle voltage is too high for a dry strip. Check both strip legs.',
      'wet-voltage': 'The middle voltage is not high enough yet.',
      'still-dry':
        'The middle voltage is still low. Select the strip and raise **Moisture** to 80 %.',
    },
    deeper: {
      'rusting-tracks':
        'Current through wet bare tracks slowly rots the metal. Real strips last longer if you power them only while you take a reading. A capacitive soil sensor has no bare metal in the soil, so it lasts much longer.',
    },
  },
  {
    id: 'pick-a-motion-sensor',
    topic: 'sensors',
    title: 'Pick a motion sensor',
    summary:
      'A PIR or a mini PIR module raises its output when something warm moves close by. Light an LED with it.',
    complete:
      'Your motion light works. When nothing moves, the module’s OUT pin stays low. When someone comes within range, OUT goes high and the LED lights. A PIR senses body heat as it moves.',
    supply: FIVE_VOLTS,
    parts: [
      part('motion', 'mini-pir-sensor', { vcc: '+', gnd: '-', out: 'out' }),
      ...ledWithResistor('led', 'out', '-', 'white', 330),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'Add a **motion sensor** module. The **PIR motion sensor** or the **Mini PIR sensor** will do. Its VCC goes by the red wire, its GND by the black wire and its OUT by the 330 Ω resistor. Press **Run**. Nobody is near, so the LED stays dark.',
        add: ['motion'],
        check: [
          exists('needs-module', MOTION),
          noShort(),
          sameNet('vcc-not-to-plus', pin(MOTION, 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin(MOTION, 'gnd'), MINUS),
          sameNet('out-not-to-led', pin(MOTION, 'out'), pin('resistor', '1')),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'someone-comes',
        text: 'Select the module and bring **Obstacle distance** down to 100 cm, as if someone walked up. The LED lights.',
        tip: 'Select the module, then slide **Obstacle distance** down while the Circuit runs.',
        check: [current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'nobody-near' })],
        play: [{ stimulus: ['motion', 'distance', 100] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **motion sensor** module from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-plus': 'The module’s VCC must share a column with the red wire.',
      'gnd-not-to-minus': 'The module’s GND must share a column with the black wire.',
      'out-not-to-led': 'The module’s OUT must share a column with the 330 Ω resistor.',
      'led-dark':
        'The LED is lit, but nobody is near. Check that OUT is not joined to the red wire.',
      'led-lit-early':
        'The LED is lit, but nobody is near. Check that OUT is not joined to the red wire.',
      'led-lit': 'The LED current is not right yet.',
      'nobody-near':
        'The LED is still dark. Select the module and bring **Obstacle distance** down to 100 cm.',
    },
    deeper: {
      'three-kinds':
        'A PIR (passive infrared) sensor watches for a warm body that moves across its view. The mini PIR does the same in a smaller case. The RCWL-0516 radar module is different: it sends out radio waves and listens for movement in what bounces back, so it sees through thin walls and plastic, which a PIR cannot.',
    },
  },
  {
    id: 'pick-a-sound-sensor',
    topic: 'sensors',
    title: 'Pick a sound sensor',
    summary:
      'A sound sensor module raises its output when it hears a loud noise. Use it to flash an LED on a clap.',
    complete:
      'Your clap light works. The module’s microphone listens, and OUT goes high when the sound passes its level. The LED lights while OUT is high. A knock sensor is built to hear a knock on a surface and pulls its output low instead, so its LED would go the other way round.',
    supply: FIVE_VOLTS,
    parts: [
      part('mic', 'big-sound-sensor', { vcc: '+', gnd: '-', out: 'out' }),
      ...ledWithResistor('led', 'out', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'Add a **sound sensor** module. The **Sound sensor** or the **Big sound sensor module** will do. Its VCC goes by the red wire, its GND by the black wire and its OUT by the 330 Ω resistor. Press **Run**. The room is quiet, so the LED stays dark.',
        add: ['mic'],
        check: [
          exists('needs-module', SOUND),
          noShort(),
          sameNet('vcc-not-to-plus', pin(SOUND, 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin(SOUND, 'gnd'), MINUS),
          sameNet('out-not-to-led', pin(SOUND, 'out'), pin('resistor', '1')),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'clap',
        text: 'Select the module and lower **Quietness** to 10 %, as if someone clapped. The LED lights.',
        tip: 'Select the module, then slide **Quietness** down while the Circuit runs.',
        check: [current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'too-quiet' })],
        play: [{ stimulus: ['mic', 'quietness', 10] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **sound sensor** module from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-plus': 'The module’s VCC must share a column with the red wire.',
      'gnd-not-to-minus': 'The module’s GND must share a column with the black wire.',
      'out-not-to-led': 'The module’s OUT must share a column with the 330 Ω resistor.',
      'led-dark':
        'The LED is lit, but the room is quiet. Check that OUT is not joined to the red wire.',
      'led-lit-early':
        'The LED is lit, but the room is quiet. Check that OUT is not joined to the red wire.',
      'led-lit': 'The LED current is not right yet.',
      'too-quiet': 'The LED is still dark. Select the module and lower **Quietness** to 10 %.',
    },
    deeper: {
      'sensitivity-dial':
        'A real sound module has a small dial that sets how loud a sound must be. Here the **Quietness** Stimulus stands for the sound level: low quietness means a loud noise. The sound sensor switches at 40 %, the big one at 60 %, and the knock sensor at 20 %.',
    },
  },
  {
    id: 'pick-a-detector-module',
    topic: 'sensors',
    title: 'Pick a detector module',
    summary:
      'A flame, line, IR obstacle or reed module pulls its OUT pin low when it senses something. Light an LED with it.',
    complete:
      'Your detector works. The module keeps OUT high while it senses nothing, so the LED has no current. When it senses something, it pulls OUT low. That lets the current flow from the red wire through the resistor and the LED into the module. A flame sensor, a line tracking sensor, an IR obstacle sensor and a reed switch module all work this way. The gas, heat, water, light and touch modules work the other way up.',
    supply: FIVE_VOLTS,
    parts: [
      part('detector', 'flame-sensor', { vcc: '+', gnd: '-', out: 'out' }),
      ...ledWithResistor('led', '+', 'out', 'red', 330),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'Add a **detector module**. A **Flame sensor module** is a good choice. A **Line tracking sensor**, an **IR obstacle sensor** or a **Reed switch module** works the same way. Its VCC goes by the red wire, its GND by the black wire and its OUT by the LED’s short leg. Press **Run**. It senses nothing, so the LED stays dark.',
        add: ['detector'],
        check: [
          exists('needs-module', DETECTOR),
          noShort(),
          sameNet('vcc-not-to-plus', pin(DETECTOR, 'vcc'), PLUS),
          sameNet('gnd-not-to-minus', pin(DETECTOR, 'gnd'), MINUS),
          sameNet('out-not-to-led', pin(DETECTOR, 'out'), pin('led', 'cathode')),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'sense-something',
        text: 'Select the module and bring **Obstacle distance** down to 10 cm, as if a flame were close. The module pulls OUT low and the LED lights.',
        tip: 'Select the module, then change its Stimulus while the Circuit runs. For a flame sensor, slide **Obstacle distance** down.',
        check: [current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'senses-nothing' })],
        play: [{ stimulus: ['detector', 'distance', 10] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **detector module** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-plus': 'The module’s VCC must share a column with the red wire.',
      'gnd-not-to-minus': 'The module’s GND must share a column with the black wire.',
      'out-not-to-led': 'The module’s OUT must share a column with the LED’s short leg.',
      'led-dark':
        'The LED is lit, but the module senses nothing. Check that the LED’s short leg is on OUT, not on the black wire.',
      'led-lit-early':
        'The LED is lit, but the module senses nothing. Check that the LED’s short leg is on OUT, not on the black wire.',
      'led-lit': 'The LED current is not right yet.',
      'senses-nothing':
        'The LED is still dark. Select the module and bring **Obstacle distance** down to 10 cm.',
    },
    deeper: {
      'open-collector-style':
        'Each module has a small resistor that holds OUT high, and a switch that joins OUT to ground when it senses something. The LED sits between the red wire and OUT, so it lights only when the switch pulls OUT down. The gas, heat, water, light and touch modules do the opposite. They hold OUT low at rest and push it high when they sense something. For those, the LED goes between OUT and the black wire.',
    },
  },
  {
    id: 'pick-a-reed-switch',
    topic: 'sensors',
    title: 'Pick a reed switch',
    summary:
      'A reed switch closes when a magnet comes near. Use one to light an LED, like a door sensor.',
    complete:
      'Your magnet switch works. Two thin metal reeds sit in a glass tube. A magnet makes them touch, which closes the circuit and lights the LED. Take the magnet away and they spring apart. The magnetic door switch is a reed switch in a plastic case, with a magnet in the door.',
    supply: FIVE_VOLTS,
    parts: [
      part('reed', 'magnetic-door-switch', { '1': '+', '2': 'feed' }),
      ...ledWithResistor('led', 'feed', '-', 'green', 330),
    ],
    steps: [
      {
        id: 'add-reed',
        text: 'Add a **reed switch** between the red wire and the 330 Ω resistor. The **Reed switch** or the **Magnetic door switch** will do. Press **Run**. No magnet is near, so the LED stays dark.',
        add: ['reed'],
        check: [
          exists('needs-reed', REED),
          noShort(),
          series('reed-not-in-loop', [REED, 'resistor', 'led']),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'close-the-door',
        text: 'Select the switch and bring **Magnet distance** down to 2 mm. The reeds touch and the LED lights.',
        tip: 'Select the switch, then slide **Magnet distance** down while the Circuit runs.',
        check: [current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'magnet-far' })],
        play: [{ stimulus: ['reed', 'magnetDistance', 2] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-reed': 'Drag a **reed switch** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'reed-not-in-loop':
        'The switch, the resistor and the LED must make one loop from the red wire to the black wire.',
      'led-dark':
        'The LED is lit, but no magnet is near. Check that the switch is not bypassed by a Wire.',
      'led-lit-early':
        'The LED is lit, but no magnet is near. Check that the switch is not bypassed by a Wire.',
      'led-lit': 'The LED current is not right yet.',
      'magnet-far':
        'The LED is still dark. Select the switch and bring **Magnet distance** below 10 mm.',
    },
    deeper: {
      'door-alarms':
        'A door alarm fits the magnet to the door and the reed switch to the frame. A closed door keeps the switch closed. When the door opens, the magnet moves away and the switch opens. The alarm board notices the break in the circuit.',
    },
  },
  {
    id: 'read-a-light-meter',
    topic: 'sensors',
    title: 'Read a light meter',
    summary:
      'A BH1750 light meter tells a board how bright it is, in lux, over two wires. Make a night light with it.',
    complete:
      'Your light meter works. The BH1750 measures the light and sends a number to the board over I2C, using the SDA and SCL Pins. The board prints the lux. When the light falls below 50 lx, the board’s Program lights the LED, like a night light.',
    parts: [...template(LIGHT_SENSORS, 'bh1750-light-meter')],
    steps: [
      {
        id: 'add-meter',
        text: 'Add a **BH1750** light meter. Its VCC Pin goes to the board’s **5V** Pin and its GND Pin by the black wire. Its SDA goes to the board’s **A4** and its SCL to **A5**. The board is already running its Program.',
        add: ['meter'],
        check: [
          exists('needs-meter', 'bh1750'),
          noShort(),
          sameNet('vcc-not-to-5v', pin('bh1750', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('bh1750', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('bh1750', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-a5', pin('bh1750', 'scl'), pin('microcontroller', 'A5')),
        ],
      },
      {
        id: 'read-light',
        text: 'Press **Run**. The board prints the light level. Then select the meter and lower **Light level** to 20 lx. The LED comes on.',
        tip: 'Press **Run**, then select the meter and slide **Light level** down.',
        check: [
          serialContains('no-reading', 'Light: '),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'light-still-bright' }),
        ],
        play: [{ run: 1 }, { stimulus: ['meter', 'light', 20] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-meter': 'Drag a **BH1750** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-5v': 'The meter’s VCC must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The meter’s GND must share a column with the black wire.',
      'sda-not-on-a4': 'The meter’s SDA must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The meter’s SCL must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no light reading. Press **Run** and check the four wires from the meter.',
      'led-lit': 'The LED current is not right yet.',
      'light-still-bright':
        'The LED is dark. Select the meter and lower **Light level** below 50 lx while the Circuit runs.',
    },
    deeper: {
      'lux-scale':
        'Lux measures how much light lands on a surface. A dark room is about 1 lx, a living room about 100 lx, an office about 500 lx and bright sun over 50 000 lx. An LDR gives only a changing resistance, but the BH1750 gives a number in real units, set up in the chip.',
    },
  },
  {
    id: 'count-colours-with-a-tcs3200',
    topic: 'sensors',
    title: 'Count colours with a TCS3200',
    summary:
      'A TCS3200 turns each colour of light into a stream of pulses. A board times them and lights the LED of the strongest colour.',
    complete:
      'Your colour sensor works. The TCS3200 has four colour filters. The board picks one with the S2 and S3 Pins and times how long OUT stays low. A shorter pulse means more of that colour. The board lights the red, green or blue LED for the strongest one.',
    parts: [...template(LIGHT_SENSORS, 'tcs3200-colour-sensor')],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **TCS3200 colour sensor**. Its S0, S1, S2 and S3 Pins go to the board’s pins **D4**, **D5**, **D6** and **D7**. Its OUT goes to **D8**. Its VCC goes to the board’s **5V** Pin and its GND by the black wire.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'tcs3200'),
          noShort(),
          sameNet('vcc-not-to-5v', pin('tcs3200', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('tcs3200', 'gnd'), MINUS),
          sameNet('s0-not-on-d4', pin('tcs3200', 's0'), pin('microcontroller', 'D4')),
          sameNet('s3-not-on-d7', pin('tcs3200', 's3'), pin('microcontroller', 'D7')),
          sameNet('out-not-on-d8', pin('tcs3200', 'out'), pin('microcontroller', 'D8')),
        ],
      },
      {
        id: 'show-red',
        text: 'Press **Run**. The board prints a pulse length for each colour. Then select the sensor and pick the **Ripe tomato** preset for its **Colour**. The red LED lights.',
        tip: 'Press **Run**, then select the sensor and pick the **Ripe tomato** preset for **Colour**.',
        check: [
          serialContains('no-reading', 'R = '),
          current('red-lit', ledOf('red'), { min: 0.003, max: 0.03 }, { tooLow: 'colour-not-red' }),
        ],
        play: [
          { stimulus: ['sensor', 'colour', { r: 216, g: 52, b: 31, brightness: 1 }] },
          { run: 2 },
        ],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **TCS3200 colour sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-5v': 'The sensor’s VCC must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The sensor’s GND must share a column with the black wire.',
      's0-not-on-d4': 'The sensor’s S0 must share a column with the board’s **D4** Pin.',
      's3-not-on-d7': 'The sensor’s S3 must share a column with the board’s **D7** Pin.',
      'out-not-on-d8': 'The sensor’s OUT must share a column with the board’s **D8** Pin.',
      'no-reading':
        'The board has printed no colour reading. Press **Run** and check the wires from the sensor.',
      'red-lit': 'The red LED current is not right yet.',
      'colour-not-red':
        'The red LED is dark. Select the sensor and pick the **Ripe tomato** preset for **Colour** while the Circuit runs.',
    },
    deeper: {
      'pulse-timing':
        'The TCS3200 turns light into a square wave. The more light of the chosen colour, the faster the wave. The S0 and S1 Pins scale the wave down, so a board can follow it. The board measures how long OUT stays low: a short pulse is a fast wave, and a fast wave is a strong colour.',
    },
  },
  {
    id: 'swipe-a-gesture-sensor',
    topic: 'sensors',
    title: 'Swipe a gesture sensor',
    summary: 'An APDS-9960 sees a hand swipe past it. A board turns each swipe into a lit LED.',
    complete:
      'Your gesture sensor works. The APDS-9960 has four tiny light sensors that see a hand pass. The board asks it over I2C which way the hand went, prints the answer and lights that LED. It runs on 3.3 V, so its VCC joins the board’s 3V3 Pin.',
    parts: [...template(LIGHT_SENSORS, 'apds9960-gestures')],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add an **APDS-9960 gesture sensor**. Its VCC goes to the board’s **3V3** Pin, **not** the 5V Pin, which could damage it. Its GND goes by the black wire, its SDA to **A4** and its SCL to **A5**.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'apds9960'),
          noShort(),
          sameNet('vcc-not-to-3v3', pin('apds9960', 'vcc'), pin('microcontroller', '3V3')),
          sameNet('gnd-not-to-minus', pin('apds9960', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('apds9960', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-a5', pin('apds9960', 'scl'), pin('microcontroller', 'A5')),
        ],
      },
      {
        id: 'swipe-left',
        text: 'Press **Run**. Select the sensor and press **Swipe left**. The board prints Left and the yellow LED lights.',
        tip: 'Press **Run**, then select the sensor and press **Swipe left**.',
        check: [
          serialContains('no-swipe', 'Left'),
          current(
            'left-lit',
            ledOf('yellow'),
            { min: 0.003, max: 0.03 },
            { tooLow: 'no-swipe-seen' },
          ),
        ],
        play: [{ run: 0.5 }, { stimulus: ['sensor', 'swipeLeft', true] }, { run: 1 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag an **APDS-9960 gesture sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-3v3': 'The sensor’s VCC must share a column with the board’s **3V3** Pin.',
      'gnd-not-to-minus': 'The sensor’s GND must share a column with the black wire.',
      'sda-not-on-a4': 'The sensor’s SDA must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The sensor’s SCL must share a column with the board’s **A5** Pin.',
      'no-swipe': 'The board has not seen a swipe. Press **Run**, then press **Swipe left**.',
      'left-lit': 'The yellow LED current is not right yet.',
      'no-swipe-seen':
        'The yellow LED is dark. Press **Run**, select the sensor and press **Swipe left**.',
    },
    deeper: {
      'more-than-gestures':
        'The APDS-9960 does four jobs. It reads gestures, how close a hand is, the colour in front of it, and the room light. Each is a separate Stimulus on the part. This Mission only uses the gestures.',
    },
  },
  {
    id: 'measure-uv-light',
    topic: 'sensors',
    title: 'Measure UV light',
    summary:
      'A VEML6070 measures ultraviolet light, the kind that burns skin. A board reads it over I2C.',
    complete:
      'Your UV meter works. The VEML6070 sends a number to the board over I2C. The bigger the UV index, the bigger the number. The module has no pull-up resistors of its own, so two 4.7 kΩ resistors hold SDA and SCL high.',
    parts: [...template(LINE_SENSOR_TEMPLATES, 'uv-meter')],
    steps: [
      {
        id: 'add-uv',
        text: 'Add a **UV sensor (VEML6070)**. Its VIN goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**, by the two 4.7 kΩ resistors.',
        add: ['uv'],
        check: [
          exists('needs-uv', 'veml6070-uv-sensor'),
          noShort(),
          sameNet('vin-not-to-5v', pin('veml6070-uv-sensor', 'vin'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('veml6070-uv-sensor', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('veml6070-uv-sensor', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-a5', pin('veml6070-uv-sensor', 'scl'), pin('microcontroller', 'A5')),
        ],
      },
      {
        id: 'read-uv',
        text: 'Press **Run** and open the **Serial monitor**. The board prints the UV light level. Then select the sensor and raise **UV index** to 11. The level climbs.',
        tip: 'Press **Run**, then select the sensor and raise **UV index**.',
        check: [
          serialContains('no-reading', 'UV light level: '),
          serialContains('uv-not-raised', 'UV light level: 2057'),
        ],
        play: [{ run: 2 }, { stimulus: ['uv', 'uvIndex', 11] }, { run: 2 }],
      },
    ],
    hints: {
      'needs-uv': 'Drag a **UV sensor (VEML6070)** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vin-not-to-5v': 'The sensor’s VIN must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The sensor’s GND must share a column with the black wire.',
      'sda-not-on-a4': 'The sensor’s SDA must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The sensor’s SCL must share a column with the board’s **A5** Pin.',
      'no-reading':
        'The board has printed no UV reading. Press **Run** and check the wires from the sensor.',
      'uv-not-raised':
        'The level has not climbed. Select the sensor and raise **UV index** to 11 while the Circuit runs.',
    },
    deeper: {
      'uv-index':
        'The UV index runs from 0 to 11 or more. Up to 2 is low. From 3 to 5 is moderate: wear sun cream. From 8 to 10 is very high. The sensor sees only UV light, so a window that blocks UV hides the sun from it.',
    },
  },
  {
    id: 'touch-pads-on-a-keypad',
    topic: 'sensors',
    title: 'Touch pads on a keypad',
    summary:
      'An MPR121 senses a finger near any of twelve pads with no moving parts. A board lists the pads you touch.',
    complete:
      'Your touch keypad works. The MPR121 chip senses the tiny change in each pad when a finger comes near. The board asks it over I2C which pads are touched, prints each pad’s number and lights the LED while any pad is touched.',
    parts: withDefaultLed(template(INPUT_PARTS, 'touch-keypad-serial')),
    steps: [
      {
        id: 'add-led',
        text: 'The **touch keypad (MPR121)** is already on the Bench, wired to the board: VCC to **3V3**, SDA to **A4** and SCL to **A5**. Add a red **LED** and a 220 Ω resistor to show a touch. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire.',
        add: ['led-resistor', 'led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          sameNet(
            'keypad-sda-not-on-a4',
            pin('touch-keypad-mpr121', 'sda'),
            pin('microcontroller', 'A4'),
          ),
          series('led-not-on-d13', ['resistor', 'led'], pin('microcontroller', 'D13'), MINUS),
        ],
      },
      {
        id: 'touch-a-pad',
        text: 'Press **Run**. Select the keypad and press **Touch pad 5**. The board prints that the pad was touched, and the LED lights.',
        tip: 'Press **Run**, then select the keypad and press **Touch pad 5**.',
        check: [
          serialContains('no-touch', '5 touched'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'no-touch-seen' }),
        ],
        play: [{ run: 0.5 }, { stimulus: ['touch', 'touch5', true] }, { run: 0.5 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'keypad-sda-not-on-a4':
        'The keypad’s SDA Wire must reach the board’s **A4** Pin. It is already wired: do not move it.',
      'led-not-on-d13':
        'The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.',
      'no-touch': 'The board has not seen a touch. Press **Run**, then press **Touch pad 5**.',
      'led-lit': 'The LED current is not right yet.',
      'no-touch-seen':
        'The LED is dark. Press **Run**, select the keypad and press **Touch pad 5**.',
    },
    deeper: {
      'capacitive-touch':
        'A finger near a pad adds a tiny bit of capacitance to it. The MPR121 charges and discharges each pad many times a second and notices the change. Nothing needs to press down, and the pad can sit behind a thin layer of plastic.',
    },
  },
  {
    id: 'meter-an-led-with-an-ina219',
    topic: 'sensors',
    title: 'Meter an LED with an INA219',
    summary:
      'An INA219 sits in the supply path and reports the voltage, current and power to a board. Meter an LED with it.',
    complete:
      'Your power meter works. All of the LED’s current flows through a tiny shunt resistor inside the INA219. The chip measures the small voltage across it and works out the current. It tells the board the volts, milliamps and milliwatts over I2C.',
    parts: [...template(FORCE_SENSORS, 'ina219-power-meter')],
    steps: [
      {
        id: 'add-meter',
        text: 'Add an **INA219 current and voltage sensor**. Its VCC goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**. Its VIN+ goes by the red wire and its VIN− to the resistor, so the LED’s current flows through it.',
        add: ['meter'],
        check: [
          exists('needs-meter', 'ina219-module'),
          noShort(),
          sameNet('vcc-not-to-5v', pin('ina219-module', 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('ina219-module', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('ina219-module', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-a5', pin('ina219-module', 'scl'), pin('microcontroller', 'A5')),
          sameNet('vinp-not-to-plus', pin('ina219-module', 'vinp'), PLUS),
          sameNet('vinm-not-to-load', pin('ina219-module', 'vinm'), pin('resistor', '1')),
        ],
      },
      {
        id: 'read-power',
        text: 'Press **Run** and open the **Serial monitor**. The board prints the volts, the milliamps and the milliwatts. The LED takes about 20 mA.',
        tip: 'Press **Run** and open the **Serial monitor**.',
        check: [
          serialContains('no-reading', ' mA'),
          current('led-lit', 'led', { min: 0.01, max: 0.03 }, { tooLow: 'led-not-fed' }),
        ],
        play: [{ run: 2 }],
      },
    ],
    hints: {
      'needs-meter': 'Drag an **INA219 current and voltage sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-5v': 'The meter’s VCC must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The meter’s GND must share a column with the black wire.',
      'sda-not-on-a4': 'The meter’s SDA must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The meter’s SCL must share a column with the board’s **A5** Pin.',
      'vinp-not-to-plus': 'The meter’s VIN+ must share a column with the red wire.',
      'vinm-not-to-load': 'The meter’s VIN− must share a column with the 330 Ω resistor.',
      'no-reading':
        'The board has printed no reading. Press **Run** and check the wires from the meter.',
      'led-lit': 'The LED current is not right yet.',
      'led-not-fed':
        'No current reaches the LED. The meter must sit between the red wire and the resistor.',
    },
    deeper: {
      'shunt-resistor':
        'The INA219 has a 0.1 Ω shunt resistor. 20 mA through 0.1 Ω drops only 2 mV. The chip’s amplifier is sensitive enough to read that, and it sends the answer as a number over I2C. Because the meter sits in the supply path, it must carry all of the load’s current.',
    },
  },
  {
    id: 'read-motor-current-with-an-acs712',
    topic: 'sensors',
    title: 'Read motor current with an ACS712',
    summary:
      'An ACS712 carries a load’s current and gives a voltage that follows it. A board reads that voltage and works out the current.',
    complete:
      'Your current meter works. The motor’s whole current flows through the ACS712. Its OUT Pin rests at half the supply, 2.5 V, and moves by 185 mV for each amp. The board reads OUT on its A0 Pin and works out the milliamps.',
    parts: [...template(FORCE_SENSORS, 'acs712-motor-current')],
    steps: [
      {
        id: 'add-motor',
        text: 'The **ACS712 current sensor** is already on the Bench, wired to the board. Its IP+ is on the red wire and its IP− waits for a load. Add a **DC motor**. Its + leg goes in the column where the ACS712’s IP− Wire ends. Its − leg goes by the black wire.',
        add: ['motor'],
        check: [
          exists('needs-motor', 'dc-motor'),
          noShort(),
          sameNet('motor-not-on-ipm', pin('dc-motor', 'positive'), pin('acs712-module', 'ipm')),
          sameNet('motor-not-to-minus', pin('dc-motor', 'negative'), MINUS),
          sameNet('out-not-on-a0', pin('acs712-module', 'out'), pin('microcontroller', 'A0')),
        ],
      },
      {
        id: 'run-motor',
        text: 'Press **Run** and open the **Serial monitor**. The motor starts and the board prints its current in milliamps.',
        tip: 'Press **Run** and open the **Serial monitor**.',
        check: [
          serialContains('no-reading', ' mA'),
          current('motor-turns', 'dc-motor', { min: 0.005 }, { tooLow: 'motor-not-fed' }),
        ],
        play: [{ run: 1 }],
      },
    ],
    hints: {
      'needs-motor': 'Drag a **DC motor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'motor-not-on-ipm':
        'The motor’s + leg must share a column with the end of the ACS712’s IP− Wire.',
      'motor-not-to-minus': 'The motor’s − leg must share a column with the black wire.',
      'out-not-on-a0':
        'The ACS712’s OUT Wire must reach the board’s **A0** Pin. It is already wired: do not move it.',
      'no-reading':
        'The board has printed no reading. Press **Run** and check the motor is in place.',
      'motor-turns': 'The motor current is not right yet.',
      'motor-not-fed':
        'No current reaches the motor. Check both of its legs are in the right columns.',
    },
    deeper: {
      'half-supply':
        'The sensor can measure current both ways, so zero current sits in the middle of its range: 2.5 V. A 5 A part moves by 185 mV for each amp, from about 1.6 V at −5 A to 3.4 V at +5 A. A board with a 10-bit reader sees steps of about 26 mA.',
    },
  },
  {
    id: 'read-a-battery-voltage',
    topic: 'sensors',
    title: 'Read a battery voltage',
    summary:
      'A voltage sensor module shrinks a battery’s voltage so a 5 V board can read it. Add a low-battery warning.',
    complete:
      'Your battery watch works. Inside the module, two resistors divide the battery’s voltage by five, so 9 V becomes 1.8 V at the S Pin, which the board can read on A0. The Program multiplies by five to print the real voltage, and lights the LED when it drops below 7.5 V.',
    parts: [
      {
        ...part('board', 'microcontroller', { VIN: '+', GND: '-', A0: 'volts', D13: 'low' }),
        program: LOW_BATTERY_C,
      },
      part('voltage', 'voltage-sensor-module', { s: 'volts', vin: '+', gnd: '-' }),
      ...ledWithResistor('led', 'low', '-', 'red', 220),
    ],
    steps: [
      {
        id: 'add-led',
        text: 'The **voltage sensor module** is already on the Bench, wired to the battery and to the board’s **A0** Pin. Add a red **LED** and a 220 Ω resistor for the warning. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire. Press **Run**. The battery is fresh, so the LED stays dark.',
        add: ['led-resistor', 'led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          sameNet('s-not-on-a0', pin('voltage-sensor-module', 's'), pin('microcontroller', 'A0')),
          series('led-not-on-d13', ['resistor', 'led'], pin('microcontroller', 'D13'), MINUS),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 1 }],
      },
      {
        id: 'flatten-the-battery',
        text: 'Select the battery and lower its **Voltage** to 6 V, as if it were running flat. The board prints the new voltage and the LED lights.',
        tip: 'Select the battery, then lower its **Voltage** Setting while the Circuit runs.',
        check: [
          serialContains('no-reading', ' V'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'battery-still-good' }),
        ],
        play: [{ set: ['supply', 'voltage', 6] }, { run: 1.5 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'short-circuit': SHORT,
      's-not-on-a0':
        'The module’s S Wire must reach the board’s **A0** Pin. It is already wired: do not move it.',
      'led-not-on-d13':
        'The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.',
      'led-dark': 'The LED is lit, but the battery is fresh. Check the LED’s legs.',
      'led-lit-early': 'The LED is lit, but the battery is fresh. Check the LED’s legs.',
      'no-reading': 'The board has printed no voltage. Press **Run** and wait a moment.',
      'led-lit': 'The LED current is not right yet.',
      'battery-still-good':
        'The LED is dark. Select the battery and lower its **Voltage** below 7.5 V.',
    },
    deeper: {
      'divide-by-five':
        'The module’s two resistors are 30 kΩ and 7.5 kΩ. The small one takes one fifth of the voltage. Up to 25 V gives up to 5 V at S, so the module reads up to 25 V on a 5 V board. Never join a battery’s + straight to a board’s Pin.',
    },
  },
  {
    id: 'count-water-flow',
    topic: 'sensors',
    title: 'Count water flow',
    summary:
      'A water-flow sensor’s little wheel makes a pulse for each turn. A board counts the pulses to find the flow.',
    complete:
      'Your flow meter works. Water spins a wheel in the YF-S201, and a sensor inside makes one pulse for each turn. The board counts the pulses with an interrupt on pin 2. It makes 7.5 pulses a second for each litre a minute, so the board divides to print the flow.',
    parts: withDefaultLed(template(FORCE_SENSORS, 'water-flow-meter')),
    steps: [
      {
        id: 'add-led',
        text: 'The **water-flow sensor (YF-S201)** is already on the Bench, wired to the board: OUT to **D2**. Add a red **LED** and a 220 Ω resistor to show flowing water. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire.',
        add: ['led-resistor', 'led'],
        check: [
          exists('needs-led', 'led'),
          noShort(),
          sameNet('out-not-on-d2', pin('water-flow-sensor', 'out'), pin('microcontroller', 'D2')),
          series('led-not-on-d13', ['resistor', 'led'], pin('microcontroller', 'D13'), MINUS),
        ],
      },
      {
        id: 'turn-on-the-tap',
        text: 'Press **Run** and open the **Serial monitor**. Select the sensor and raise **Water flow** to 6 L/min. The board prints the flow and the LED lights while water runs.',
        tip: 'Press **Run**, then select the sensor and raise **Water flow**.',
        check: [
          serialContains('no-flow', '6.0 L/min'),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'tap-closed' }),
        ],
        play: [{ run: 1.5 }, { stimulus: ['flow', 'flow', 6] }, { run: 3 }],
      },
    ],
    hints: {
      'needs-led': 'Drag an **LED** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'out-not-on-d2':
        'The sensor’s OUT Wire must reach the board’s **D2** Pin. It is already wired: do not move it.',
      'led-not-on-d13':
        'The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.',
      'no-flow': 'The board has not counted 6 L/min yet. Press **Run** and wait a few seconds.',
      'led-lit': 'The LED current is not right yet.',
      'tap-closed':
        'The LED is dark. Select the sensor and raise **Water flow** while the Circuit runs.',
    },
    deeper: {
      'hall-wheel':
        'A magnet sits on the wheel inside the sensor. A Hall-effect chip feels it pass once for each turn and makes a pulse. Counting pulses is a job for an interrupt: the board stops what it is doing for a moment to add one.',
    },
  },
  {
    id: 'find-a-heartbeat',
    topic: 'sensors',
    title: 'Find a heartbeat',
    summary:
      'A MAX30102 shines light into a fingertip and watches it dim with every heartbeat. A board counts the beats.',
    complete:
      'Your heart-rate monitor works. Blood absorbs more light each time the heart pushes it through your finger. The MAX30102 sends the light readings to the board over I2C. The board finds the dips, times the gap between them and prints the beats per minute.',
    parts: [...template(FORCE_SENSORS, 'heart-rate-monitor')],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **MAX30102 heart-rate sensor**. Its VIN goes to the board’s **5V** Pin and its GND by the black wire. Its SDA goes to **A4** and its SCL to **A5**.',
        add: ['pulse'],
        check: [
          exists('needs-sensor', 'max30102-module'),
          noShort(),
          sameNet('vin-not-to-5v', pin('max30102-module', 'vin'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin('max30102-module', 'gnd'), MINUS),
          sameNet('sda-not-on-a4', pin('max30102-module', 'sda'), pin('microcontroller', 'A4')),
          sameNet('scl-not-on-a5', pin('max30102-module', 'scl'), pin('microcontroller', 'A5')),
        ],
      },
      {
        id: 'put-a-finger-on',
        text: 'Press **Run** and open the **Serial monitor**. Select the sensor and turn on **Finger on the sensor**. After a few beats the board prints the beats per minute.',
        tip: 'Press **Run**, then select the sensor and turn on **Finger on the sensor**.',
        check: [serialContains('no-beats', 'BPM: ')],
        play: [{ run: 1 }, { stimulus: ['pulse', 'finger', true] }, { run: 8 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **MAX30102 heart-rate sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vin-not-to-5v': 'The sensor’s VIN must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The sensor’s GND must share a column with the black wire.',
      'sda-not-on-a4': 'The sensor’s SDA must share a column with the board’s **A4** Pin.',
      'scl-not-on-a5': 'The sensor’s SCL must share a column with the board’s **A5** Pin.',
      'no-beats':
        'The board has not found a beat yet. Press **Run**, turn on **Finger on the sensor** and wait a few seconds.',
    },
    deeper: {
      'red-and-infrared':
        'The MAX30102 has a red LED and an infrared LED. Blood that carries oxygen absorbs them differently. Comparing the two readings can show how much oxygen the blood carries. This Mission only counts beats from the infrared light.',
    },
  },
  {
    id: 'sense-ir-light-with-a-phototransistor',
    topic: 'sensors',
    title: 'Sense IR light with a phototransistor',
    summary:
      'An IR phototransistor lets current flow when infrared light hits it. Use one to light an LED when the IR goes dark.',
    complete:
      'Your IR detector works. Infrared light on the phototransistor lets current pass from its C leg to its E leg, so C stays low. Cut the infrared and it stops conducting. C rises, and the NPN transistor turns on the LED.',
    parts: [...template(LINE_SENSOR_TEMPLATES, 'ir-dark-detector')],
    steps: [
      {
        id: 'add-photo',
        text: 'Add an **IR phototransistor**. Its C leg goes to the column where the two 10 kΩ resistors meet. Its E leg goes by the black wire. Press **Run**. The IR light is bright, so the LED stays dark.',
        add: ['photo'],
        check: [
          exists('needs-photo', 'ir-phototransistor'),
          noShort(),
          current('photo-not-in-loop', 'ir-phototransistor', { min: 0.0002 }),
          sameNet('e-not-to-minus', pin('ir-phototransistor', 'e'), MINUS),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'cut-the-ir',
        text: 'Select the phototransistor and slide **IR light** down to 0.01 mW/cm². The LED comes on.',
        tip: 'Select the phototransistor, then slide **IR light** down while the Circuit runs.',
        check: [
          current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'ir-still-bright' }),
        ],
        play: [{ stimulus: ['photo', 'ir', 0.01] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-photo': 'Drag an **IR phototransistor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'photo-not-in-loop':
        'No current flows through the phototransistor. Its C leg must share a column with the two 10 kΩ resistors, and its E leg with the black wire.',
      'e-not-to-minus': 'The phototransistor’s E leg must share a column with the black wire.',
      'led-dark': 'The LED is lit, but the IR light is bright. Check the phototransistor’s legs.',
      'led-lit-early':
        'The LED is lit, but the IR light is bright. Check the phototransistor’s legs.',
      'led-lit': 'The LED current is not right yet.',
      'ir-still-bright':
        'The LED is still dark. Select the phototransistor and slide **IR light** down to 0.01 mW/cm².',
    },
    deeper: {
      'invisible-light':
        'Your eyes cannot see infrared light, but a phototransistor can. Light on its base region makes a current, which is amplified like the current into a transistor’s base. It is used in remote controls, line sensors and break-beam alarms.',
    },
  },
  {
    id: 'spot-a-black-line-with-a-tcrt5000',
    topic: 'sensors',
    title: 'Spot a black line with a TCRT5000',
    summary:
      'A TCRT5000 shines infrared at the ground and watches what bounces back. A black line sends less back.',
    complete:
      'Your line detector works. The TCRT5000 has an infrared LED and a phototransistor side by side. White ground bounces a lot of light back, so the phototransistor conducts and the LED stays off. A black line bounces little back, the phototransistor stops, and the NPN transistor lights the LED.',
    supply: FIVE_VOLTS,
    parts: [...template(LINE_SENSOR_TEMPLATES, 'tcrt5000-line-detector')],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **TCRT5000 reflective sensor**. Its A leg goes to the 220 Ω resistor and its K leg by the black wire. Its C leg goes to the 10 kΩ pull-up resistor and its E leg by the black wire. Press **Run**. The ground is white, so the LED stays dark.',
        add: ['sensor'],
        check: [
          exists('needs-sensor', 'tcrt5000'),
          noShort(),
          sameNet('k-not-to-minus', pin('tcrt5000', 'k'), MINUS),
          sameNet('e-not-to-minus', pin('tcrt5000', 'e'), MINUS),
          series('sensor-not-in-loop', ['resistor', 'tcrt5000'], PLUS, MINUS),
          current('led-dark', 'led', { max: 0.0005 }, { tooHigh: 'led-lit-early' }),
        ],
        play: [{ run: 0.2 }],
      },
      {
        id: 'cross-the-line',
        text: 'Select the sensor and slide **Surface below** down to 5, almost black. Little light bounces back, and the LED comes on.',
        tip: 'Select the sensor, then slide **Surface below** down while the Circuit runs.',
        check: [
          current('led-lit', 'led', { min: 0.005, max: 0.03 }, { tooLow: 'surface-still-white' }),
        ],
        play: [{ stimulus: ['sensor', 'reflectance', 5] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **TCRT5000 reflective sensor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'k-not-to-minus': 'The sensor’s K leg must share a column with the black wire.',
      'e-not-to-minus': 'The sensor’s E leg must share a column with the black wire.',
      'sensor-not-in-loop':
        'The sensor’s legs must meet the resistors: A goes to the 220 Ω resistor and C to the 10 kΩ one.',
      'led-dark': 'The LED is lit, but the ground is white. Check the sensor’s legs.',
      'led-lit-early': 'The LED is lit, but the ground is white. Check the sensor’s legs.',
      'led-lit': 'The LED current is not right yet.',
      'surface-still-white':
        'The LED is still dark. Select the sensor and slide **Surface below** down towards black.',
    },
    deeper: {
      'distance-matters':
        'The sensor works best about 2 or 3 mm from the surface. Lift it higher and less light comes back, even from white paper. That is why line-following robots fix the sensors low, just above the ground.',
    },
  },
  {
    id: 'read-a-weather-sensor',
    topic: 'sensors',
    title: 'Read a weather sensor',
    summary:
      'A DHT11 or DHT22 measures temperature and humidity and sends them to a board on a single wire.',
    complete:
      'Your weather sensor works. The DHT sends the board a short burst of pulses on its DATA wire, which holds the temperature and the humidity. The board prints them every two seconds. When the temperature passes 28 °C, the Program lights the LED. A DHT22 is more exact than a DHT11.',
    parts: [
      {
        ...part('board', 'microcontroller', {
          VIN: '+',
          GND: '-',
          '5V': 'v5',
          D2: 'data',
          D13: 'hot',
        }),
        program: DHT_C,
      },
      part('weather', 'dht22', { vcc: 'v5', data: 'data', gnd: '-' }),
      ...ledWithResistor('led', 'hot', '-', 'red', 330),
    ],
    steps: [
      {
        id: 'add-sensor',
        text: 'Add a **DHT22** sensor. A **DHT11** will do the same job. Its VCC goes to the board’s **5V** Pin and its GND by the black wire. Its DATA goes to the board’s **D2** Pin.',
        add: ['weather'],
        check: [
          exists('needs-sensor', DHT),
          noShort(),
          sameNet('vcc-not-to-5v', pin(DHT, 'vcc'), pin('microcontroller', '5V')),
          sameNet('gnd-not-to-minus', pin(DHT, 'gnd'), MINUS),
          sameNet('data-not-on-d2', pin(DHT, 'data'), pin('microcontroller', 'D2')),
        ],
      },
      {
        id: 'warm-the-air',
        text: 'Press **Run** and open the **Serial monitor**. The board prints the temperature and the humidity. Select the sensor and raise **Temperature** to 30 °C. The LED lights.',
        tip: 'Press **Run**, then select the sensor and raise **Temperature**.',
        check: [
          serialContains('no-reading', 'Temperature: '),
          current('led-lit', 'led', { min: 0.003, max: 0.03 }, { tooLow: 'air-still-cool' }),
        ],
        play: [{ run: 3 }, { stimulus: ['weather', 'temperature', 30] }, { run: 3 }],
      },
    ],
    hints: {
      'needs-sensor': 'Drag a **DHT22** or **DHT11** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'vcc-not-to-5v': 'The sensor’s VCC must share a column with the board’s **5V** Pin.',
      'gnd-not-to-minus': 'The sensor’s GND must share a column with the black wire.',
      'data-not-on-d2': 'The sensor’s DATA must share a column with the board’s **D2** Pin.',
      'no-reading':
        'The board has printed no reading. Press **Run**, wait a few seconds and check the three wires.',
      'led-lit': 'The LED current is not right yet.',
      'air-still-cool':
        'The LED is dark. Select the sensor and raise **Temperature** above 28 °C while the Circuit runs.',
    },
    deeper: {
      'dht11-or-dht22':
        'The DHT11 gives whole degrees, from 0 to 50 °C, and humidity from 20 to 90 %. The DHT22 gives tenths of a degree, from −40 to 80 °C, and humidity from 0 to 100 %. Both need two seconds between readings. Their Programs use the same library, but you tell it which one you have.',
    },
  },
];
