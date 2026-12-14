/** Backfill Missions: #302 Resistors and capacitors (ADR-0099). */
import { led, part, pot, res } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  parallel,
  pin,
  PLUS,
  sameNet,
  series,
  timeToReach,
  voltage,
  type MissionSpec,
} from '../types';

const RESISTORS = fam('resistors');
const KNOBS = fam('potentiometers');
const POLARISED = fam('polarised-capacitors');
const FILM = fam('non-polarised-capacitors');
const COILS = fam('inductors');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const PASSIVES: MissionSpec[] = [
  {
    id: 'any-resistor-will-do',
    topic: 'resistors',
    title: 'Any resistor will do',
    summary: 'Resistors come in many kinds. They all do the same job here: they keep an LED safe.',
    complete:
      'The LED lit with a precision resistor. A plain resistor, a 5 W power resistor, a wirewound resistor or a current-sense resistor would work the same way. They differ in how exact they are and how much heat they can take. At 470 Ω they all pass the same current.',
    parts: [
      part('resistor', 'precision-resistor', { '1': '+', '2': 'a' }, { resistance: 470 }),
      led('led', 'a', '-'),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'Add any **resistor** from the red wire to an empty column. A **precision resistor** is a good start. A plain **resistor**, **power resistor 5 W**, **wirewound resistor** or **current-sense resistor** will do too. Select it and set its **Resistance** to 470 Ω.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 470] }],
        check: [
          exists('needs-resistor', RESISTORS),
          noShort(),
          series('resistor-not-fed', [RESISTORS], PLUS, pin(RESISTORS, '2')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the resistor, with its long leg by the resistor and its short leg to −. Press **Run**. The LED lights.',
        add: ['led'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', [RESISTORS, 'led'], PLUS, MINUS),
          current(
            'led-current',
            'led',
            { min: 0.01, max: 0.025 },
            { tooLow: 'led-dark', tooHigh: 'led-too-bright' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor':
        'Drag a resistor from the **Parts** drawer onto the board. Any kind will do.',
      'short-circuit': SHORT,
      'resistor-not-fed': 'One end of the resistor must share a column with the red wire.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'led-not-in-place':
        'The LED goes from the resistor to −. Its long leg is the anode: put it by the resistor.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Is it the right way round, and is the resistor in line?',
      'led-too-bright': 'Too much current flows. Is the resistor set to 470 Ω?',
    },
    deeper: {
      'resistor-kinds':
        'A **precision resistor** is within 1% of its value, where a plain one may be 5% out. A **power resistor** and a **wirewound resistor** have big bodies to shed heat: 5 W and 10 W, not ¼ W. A **current-sense resistor** is tiny, often 1 Ω or less, and is there to be measured, not to limit current.',
    },
  },
  {
    id: 'close-the-gap',
    topic: 'resistors',
    title: 'Close the gap',
    summary: 'A zero-ohm link is a resistor with no resistance. It is a tidy jumper.',
    complete:
      'The link joined the resistor to the LED, and almost no voltage was lost across it. A zero-ohm link is a jumper that looks like a resistor. Makers use one to cross another track, or to make a connection they can cut later.',
    parts: [
      res('resistor', '+', 'a', 470),
      part('link', 'zero-ohm-link', { '1': 'a', '2': 'b' }),
      led('led', 'b', '-'),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'Add a **resistor** from the red wire to an empty column. Select it and set its **Resistance** to 470 Ω.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 470] }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          series('resistor-not-fed', ['resistor'], PLUS, pin('resistor', '2')),
        ],
      },
      {
        id: 'add-link',
        text: 'The LED is on the board, but a gap lies between it and the resistor. Add a **zero-ohm link** across the gap. One leg goes in the resistor’s free column. The other goes in the LED’s long-leg column. Press **Run**. The LED lights.',
        add: ['link'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-link', 'zero-ohm-link'),
          series('link-not-in-place', ['resistor', 'zero-ohm-link', 'led'], PLUS, MINUS),
          current('led-current', 'led', { min: 0.01, max: 0.025 }, { tooLow: 'led-dark' }),
          voltage('link-drop', 'zero-ohm-link', { max: 0.01 }),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'resistor-not-fed': 'One end of the resistor must share a column with the red wire.',
      'needs-link': 'Drag a **zero-ohm link** from the **Parts** drawer onto the board.',
      'link-not-in-place':
        'The link must join the resistor’s free column to the LED’s long-leg column.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Does the link reach both the resistor and the LED?',
      'link-drop': 'The link should use almost no voltage. Is something else in the way?',
    },
    deeper: {
      'zero-ohm':
        'A zero-ohm link is not quite zero. It has about 0.01 Ω. At 15 mA that is 0.15 mV, too small to matter. It can carry about 2 A before it fails.',
    },
  },
  {
    id: 'big-resistors-and-a-sense-resistor',
    topic: 'resistors',
    title: 'Big resistors and a sense resistor',
    summary:
      'Two heavy-duty resistors take a lot of current. A 1 Ω resistor then tells you how much.',
    complete:
      'The big resistors took about half an amp between them and turned it into heat. The 1 Ω current-sense resistor showed it: each volt across it means one amp. That is Ohm’s law, V = I × R, with R = 1.',
    parts: [
      part('wirewound', 'wirewound-resistor', { '1': '+', '2': 'return' }, { resistance: 22 }),
      part('power', 'power-resistor-5w', { '1': '+', '2': 'return' }, { resistance: 47 }),
      part('sense', 'current-sense-resistor', { '1': 'return', '2': '-' }, { resistance: 1 }),
    ],
    steps: [
      {
        id: 'add-wirewound',
        text: 'Add a **wirewound resistor** from the red wire to an empty column. Select it and set its **Resistance** to 22 Ω.',
        add: ['wirewound'],
        play: [{ set: ['wirewound', 'resistance', 22] }],
        check: [
          exists('needs-wirewound', 'wirewound-resistor'),
          noShort(),
          series('wirewound-not-fed', ['wirewound-resistor'], PLUS, pin('wirewound-resistor', '2')),
        ],
      },
      {
        id: 'add-power',
        text: 'Add a **power resistor 5 W** side by side with it: one leg in the red wire’s column and one in the wirewound resistor’s free column. Set its **Resistance** to 47 Ω.',
        add: ['power'],
        play: [{ set: ['power', 'resistance', 47] }],
        check: [
          exists('needs-power', 'power-resistor-5w'),
          noShort(),
          parallel('not-side-by-side', ['wirewound-resistor', 'power-resistor-5w']),
        ],
      },
      {
        id: 'add-sense',
        text: 'Add a **current-sense resistor** from the two big resistors’ free column to −. Set its **Resistance** to 1 Ω. Press **Run**. About half a volt appears across it, so about half an amp flows.',
        add: ['sense'],
        play: [{ set: ['sense', 'resistance', 1] }, { run: 0.2 }],
        check: [
          exists('needs-sense', 'current-sense-resistor'),
          series(
            'sense-not-in-place',
            ['current-sense-resistor'],
            pin('power-resistor-5w', '2'),
            MINUS,
          ),
          voltage('sense-voltage', 'current-sense-resistor', { min: 0.3, max: 0.7 }),
        ],
      },
    ],
    hints: {
      'needs-wirewound': 'Drag a **wirewound resistor** from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'wirewound-not-fed':
        'One end of the wirewound resistor must share a column with the red wire.',
      'needs-power': 'Drag a **power resistor 5 W** from the **Parts** drawer onto the board.',
      'not-side-by-side':
        'The two big resistors must sit side by side: both legs of one share columns with both legs of the other.',
      'needs-sense': 'Drag a **current-sense resistor** from the **Parts** drawer onto the board.',
      'sense-not-in-place':
        'The current-sense resistor goes from the big resistors’ free column to the black wire (−).',
      'sense-voltage':
        'The reading isn’t right. Check the Resistance of all three: 22 Ω, 47 Ω and 1 Ω.',
    },
    deeper: {
      sums: 'The two big resistors in parallel make about 15 Ω. Add the 1 Ω sense resistor and the total is about 16 Ω. So 9 V ÷ 16 Ω is about 0.56 A. The wirewound resistor turns about 3 W into heat. That is why it is so big.',
    },
  },
  {
    id: 'any-knob-will-do',
    topic: 'resistors',
    title: 'Any knob will do',
    summary: 'Knobs come in many shapes. Any of them can dim an LED.',
    complete:
      'The knob changed the resistance, and the LED got brighter. A panel knob, a trimmer, a slide, a thumbwheel and a multiturn trimmer all work the same way inside. They differ in how you turn them and how finely.',
    parts: [
      {
        ...pot('knob', '+', 'wiper', 'wiper', 1000, 'panel-potentiometer'),
        settings: { resistance: 1000, wiper: 0 },
      },
      res('safety', 'wiper', 'led-a', 330),
      led('led', 'led-a', '-', 'yellow'),
    ],
    steps: [
      {
        id: 'add-safety',
        text: 'Add a **resistor** with one leg in an empty column and one in the LED’s long-leg column. Set its **Resistance** to 330 Ω. It keeps the LED safe.',
        add: ['safety'],
        play: [{ set: ['safety', 'resistance', 330] }],
        check: [
          exists('needs-safety', 'resistor'),
          noShort(),
          sameNet('safety-not-in-place', pin('resistor', '2'), pin('led', 'anode')),
        ],
      },
      {
        id: 'add-knob',
        text: 'Add any **potentiometer**. A **panel potentiometer** is a good start. A **trimmer**, **slide**, **multiturn trimmer** or **thumbwheel** will do too. Put its first leg in the red wire’s column. Put its middle leg (the wiper) and its last leg in the resistor’s free column. Set its **Resistance** to 1 kΩ. Press **Run**. Then set **Knob position** to 0 for full brightness.',
        add: ['knob'],
        play: [
          { set: ['knob', 'resistance', 1000] },
          { run: 0.1 },
          { set: ['knob', 'wiper', 0] },
          { run: 0.2 },
        ],
        check: [
          exists('needs-knob', KNOBS),
          noShort(),
          series('knob-not-in-chain', [KNOBS, 'resistor', 'led'], PLUS, MINUS),
          current('bright-current', 'led', { min: 0.012, max: 0.025 }, { tooLow: 'still-dim' }),
        ],
      },
    ],
    hints: {
      'needs-safety': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'safety-not-in-place': 'The resistor must have one leg in the LED’s long-leg column.',
      'needs-knob':
        'Drag a **potentiometer** from the **Parts** drawer onto the board. Any kind will do.',
      'knob-not-in-chain':
        'The chain must go + rail, knob, resistor, LED, − rail. Put the knob’s middle and last legs together in the resistor’s column.',
      'bright-current': 'The LED isn’t at full brightness yet.',
      'still-dim':
        'The LED is still dim. Set **Knob position** to 0. If it gets dimmer, check the knob’s first leg is in the red wire’s column.',
    },
    deeper: {
      'knob-kinds':
        'A **trimmer** is set once with a screwdriver. A **multiturn trimmer** takes many turns, so you can set it very finely. A **slide potentiometer** is a fader. A **thumbwheel** is a small wheel on a panel. Inside, every one is a strip of resistance with a sliding contact.',
    },
  },
  {
    id: 'fine-tune-a-voltage',
    topic: 'resistors',
    title: 'Fine-tune a voltage',
    summary: 'Set a knob very carefully to get exactly the voltage you want.',
    complete:
      'The middle leg gave about 2.7 V, which is 0.3 of the battery. With both ends on the rails, a potentiometer is a voltage divider. A multiturn trimmer makes the setting fine and steady, so engineers use it to tune a circuit once.',
    parts: [
      {
        ...pot('trimmer', '-', 'tap', '+', 10000, 'multiturn-trimmer'),
        settings: { resistance: 10000, wiper: 0.3 },
      },
    ],
    steps: [
      {
        id: 'add-trimmer',
        text: 'Add a **multiturn trimmer**. A **trimmer potentiometer**, **panel potentiometer**, **slide potentiometer** or **thumbwheel** will do too. Put one end leg in the black wire’s column and the other in the red wire’s column. Press **Run**. The middle leg (the wiper) reads about half the battery voltage.',
        add: ['trimmer'],
        play: [{ set: ['trimmer', 'wiper', 0.5] }, { run: 0.1 }],
        check: [
          exists('needs-knob', KNOBS),
          noShort(),
          sameNet('knob-ends', pin(KNOBS, '1'), MINUS),
          sameNet('knob-ends', pin(KNOBS, '2'), PLUS),
          netVoltage('tap-half', pin(KNOBS, 'wiper'), { min: 3.5, max: 5.5 }),
        ],
      },
      {
        id: 'set-the-voltage',
        text: 'Now set **Knob position** to 0.3. The middle leg should read about 2.7 V.',
        tip: 'Select the potentiometer you added and set **Knob position** to 0.3.',
        play: [{ set: ['trimmer', 'wiper', 0.3] }, { run: 0.1 }],
        check: [netVoltage('tap-voltage', pin(KNOBS, 'wiper'), { min: 2.4, max: 3.0 })],
      },
    ],
    hints: {
      'needs-knob': 'Drag a **potentiometer** from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'knob-ends':
        'The two end legs go to the rails: one to the red wire (+), the other to the black wire (−). The middle leg is the wiper.',
      'tap-half': 'The middle leg should read about half the battery voltage. Check both end legs.',
      'tap-voltage':
        'The middle leg isn’t at 2.7 V. Set **Knob position** to 0.3. If the voltage is 6.3 V, swap the end legs round.',
    },
    deeper: {
      divider:
        'The wiper splits the track in two. With the knob at 0.3, 30% of the track is on the − side. The wiper sits 0.3 of the way up, so it reads 0.3 × 9 V = 2.7 V.',
    },
  },
  {
    id: 'any-big-capacitor-will-do',
    topic: 'capacitors',
    title: 'Any big capacitor will do',
    summary: 'Fill a big capacitor with a button, then let go. It keeps an LED lit for a while.',
    complete:
      'The LED stayed lit after you let go. Any polarised capacitor can hold charge like this: a plain one, a 63 V or 6.3 V electrolytic, a low-ESR one, a tantalum or even a supercapacitor. Check the voltage rating first. A 6.3 V one would be damaged by 9 V, so this Circuit runs on 5 V.',
    supply: { def: 'dc-supply', settings: { voltage: 5 } },
    parts: [
      { id: 'button', def: 'push-button', pins: { '1': '+', '2': 'charge' } },
      res('charge-resistor', 'charge', 'store', 470),
      part(
        'store',
        'electrolytic-capacitor-63v',
        { positive: 'store', negative: '-' },
        { capacitance: 1000e-6 },
      ),
      res('led-resistor', 'store', 'led-a', 470),
      led('led', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'Add any **polarised capacitor** where the two resistors meet. An **electrolytic capacitor 63 V** is a good start. A **capacitor**, **6.3 V electrolytic**, **low-ESR capacitor**, **tantalum capacitor** or **supercapacitor** will do too. Its + leg goes by the resistors. Its − leg (the stripe) goes to −. Set its **Capacitance** to 1000 µF.',
        add: ['store'],
        play: [{ set: ['store', 'capacitance', 1000e-6] }],
        check: [
          exists('needs-capacitor', POLARISED),
          noShort(),
          sameNet('capacitor-plus', pin(POLARISED, 'positive'), pin('resistor', '2')),
          sameNet('capacitor-minus', pin(POLARISED, 'negative'), MINUS),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the second resistor, with its long leg by the resistor and its short leg to −. Press **Run**. Select the button and hold **Press and hold** for a few seconds. Then let go. The LED stays lit and slowly fades.',
        add: ['led'],
        play: [
          { run: 0.1 },
          { stimulus: ['button', 'pressed', true] },
          { run: 3 },
          { stimulus: ['button', 'pressed', false] },
          { run: 0.5 },
        ],
        check: [
          series('led-not-in-place', ['resistor', 'led'], pin(POLARISED, 'positive'), MINUS),
          current('led-dark', 'led', { min: 0.0005 }),
        ],
      },
    ],
    hints: {
      'needs-capacitor':
        'Drag a polarised capacitor from the **Parts** drawer onto the board. Any kind will do.',
      'short-circuit': SHORT,
      'capacitor-plus':
        'The capacitor’s + leg (the long one) must share a column with the end of the first resistor.',
      'capacitor-minus': 'The capacitor’s − leg (by the stripe) must join the − rail.',
      'led-not-in-place': 'The LED goes from the second resistor to −: long leg by the resistor.',
      'led-dark':
        'The LED is dark. Hold the button for longer to fill the capacitor, then let go. Is the **Capacitance** 1000 µF?',
    },
    deeper: {
      ratings:
        'Every capacitor has a voltage rating. Go over it and the capacitor fails. A 6.3 V electrolytic is fine on 5 V, but not on 9 V. A 63 V one is safe on both, but it is bigger. Polarised capacitors also have a + leg, which must face the higher voltage.',
    },
  },
  {
    id: 'a-time-with-any-film-capacitor',
    topic: 'capacitors',
    title: 'A time with any film capacitor',
    summary:
      'A resistor and a capacitor set a time. Any capacitor that goes in either way round will do.',
    complete:
      'The capacitor reached about two thirds of the battery voltage after about 0.1 s. That is R × C = 100 kΩ × 1 µF. A polyester, polypropylene or MLCC capacitor gives the same time. Bipolar, ceramic, mica and X2 capacitors work too, if you give them a size they come in. They go in either way round.',
    parts: [
      res('timing', '+', 'out', 100000),
      part('cap', 'polyester-capacitor', { '1': 'out', '2': '-' }, { capacitance: 1e-6 }),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'Add a **resistor** from the red wire to an empty column. Select it and set its **Resistance** to 100 kΩ.',
        add: ['timing'],
        play: [{ set: ['timing', 'resistance', 100000] }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          series('resistor-not-fed', ['resistor'], PLUS, pin('resistor', '2')),
        ],
      },
      {
        id: 'add-capacitor',
        text: 'Add a **polyester capacitor** from the resistor’s free column to −. It goes in either way round. A **polypropylene capacitor** or **MLCC capacitor** will do too. Set its **Capacitance** to 1 µF. Press **Run**. The capacitor fills in about a tenth of a second.',
        add: ['cap'],
        play: [{ set: ['cap', 'capacitance', 1e-6] }, { run: 0.6 }],
        check: [
          exists('needs-capacitor', FILM),
          noShort(),
          series('capacitor-not-in-place', ['resistor', FILM], PLUS, MINUS),
          timeToReach(
            'fill-time',
            'voltage',
            FILM,
            5.7,
            { min: 0.06, max: 0.16 },
            { tooLow: 'too-soon', tooHigh: 'too-late' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'resistor-not-fed': 'One end of the resistor must share a column with the red wire.',
      'needs-capacitor':
        'Drag a capacitor that goes in either way round from the **Parts** drawer. A polyester one is fine.',
      'capacitor-not-in-place': 'The capacitor goes from the resistor’s free column to −.',
      'fill-time': 'The capacitor isn’t filling in the time we expect.',
      'too-soon': 'It filled too fast. Is the **Capacitance** 1 µF and the resistor 100 kΩ?',
      'too-late': 'It filled too slowly. Is the **Capacitance** 1 µF and the resistor 100 kΩ?',
    },
    deeper: {
      'time-constant':
        'The **time constant** is R × C = 100 000 Ω × 0.000001 F = 0.1 s. After one time constant, a capacitor reaches 63% of the supply: 0.63 × 9 V ≈ 5.7 V. A film capacitor keeps its value well, so the time stays steady.',
    },
  },
  {
    id: 'a-coil-in-line',
    topic: 'capacitors',
    title: 'A coil in line',
    summary: 'A coil does not mind a steady current. Put one in line with an LED and see.',
    complete:
      'The LED lit as if the coil were a plain wire, and almost no voltage fell across it. An inductor only fights changes in current, not a steady flow. Power, toroidal and axial inductors, and a ferrite bead, all behave this way.',
    parts: [
      part('coil', 'axial-inductor', { '1': '+', '2': 'a' }, { inductance: 1e-3 }),
      res('resistor', 'a', 'b', 470),
      led('led', 'b', '-'),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'An LED is on the board. Add a **resistor** from an empty column to the LED’s long-leg column. Set its **Resistance** to 470 Ω.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 470] }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          sameNet('resistor-not-in-place', pin('resistor', '2'), pin('led', 'anode')),
        ],
      },
      {
        id: 'add-coil',
        text: 'Add any **inductor** from the red wire to the resistor’s free leg. An **axial inductor** is a good start. An **inductor**, **power inductor**, **toroidal inductor** or **ferrite bead** will do too. Set its **Inductance** to 1 mH if it has one. Press **Run**.',
        add: ['coil'],
        play: [{ set: ['coil', 'inductance', 1e-3] }, { run: 0.2 }],
        check: [
          exists('needs-coil', COILS),
          series('coil-not-in-place', [COILS, 'resistor', 'led'], PLUS, MINUS),
          current('led-current', 'led', { min: 0.01, max: 0.025 }, { tooLow: 'led-dark' }),
          voltage('coil-drop', COILS, { max: 0.2 }),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'resistor-not-in-place': 'The resistor must have one leg in the LED’s long-leg column.',
      'needs-coil': 'Drag an inductor from the **Parts** drawer onto the board. Any kind will do.',
      'short-circuit': SHORT,
      'coil-not-in-place':
        'The coil goes from the red wire to the resistor, so the loop is +, coil, resistor, LED, −.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Does the coil reach both the red wire and the resistor?',
      'coil-drop': 'The coil should use almost no voltage. Is something else in the way?',
    },
    deeper: {
      'coil-job':
        'A coil stores energy in a magnetic field. When the current tries to change, the coil pushes back. In a steady flow the current is not changing, so the coil does nothing. That is why coils are used to block fast ripples and let slow, steady current through.',
    },
  },
];
