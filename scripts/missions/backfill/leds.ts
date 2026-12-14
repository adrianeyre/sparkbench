/** Backfill Missions: #296 LEDs and diodes (ADR-0099). */
import { diode, led, part, res } from '../../templates/specs/parts';
import {
  all,
  any,
  current,
  exists,
  fam,
  MINUS,
  netVoltage,
  noShort,
  not,
  pin,
  PLUS,
  sameNet,
  series,
  voltage,
  type MissionSpec,
} from '../types';

const LEDS_FAMILY = fam('leds');
const DIODES = fam('diodes');
const ZENERS = fam('zener-diodes');
const POLARISED = fam('polarised-capacitors');
const BRIDGES = fam('bridge-rectifiers');
const ANODE_DISPLAYS = fam('common-anode-displays');
const CATHODE_DISPLAYS = fam('common-cathode-displays');

const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const LEDS: MissionSpec[] = [
  {
    id: 'any-led-will-do',
    topic: 'leds-and-diodes',
    title: 'Any LED will do',
    summary:
      'LEDs come in many sizes and kinds. They all light the same way: through a resistor, the right way round.',
    complete:
      'Your LED lit. A 3 mm LED, a 10 mm LED, a super-bright LED, an infrared LED, an ultraviolet LED and a two-colour LED all work in this loop. They differ in size, in colour and in the voltage they use, but the resistor still keeps the current safe.',
    parts: [res('resistor', '+', 'a', 470), part('lamp', 'led-3mm', { anode: 'a', cathode: '-' })],
    steps: [
      {
        id: 'add-resistor',
        text: 'Add a **resistor** from the red wire to an empty column. Select it and set its **Resistance** to 470 Ω. This keeps the LED safe.',
        add: ['resistor'],
        play: [{ set: ['resistor', 'resistance', 470] }],
        check: [
          exists('needs-resistor', 'resistor'),
          noShort(),
          series('resistor-not-fed', ['resistor'], PLUS, pin('resistor', '2')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add any **LED** after the resistor, with its long leg by the resistor and its short leg to −. A small **3 mm LED** is a good start. A **10 mm LED**, **super-bright LED**, **infrared LED**, **UV LED** or **bicolour LED** will do too. Press **Run**.',
        add: ['lamp'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', LEDS_FAMILY),
          series('led-not-in-place', ['resistor', LEDS_FAMILY], PLUS, MINUS),
          current(
            'led-current',
            LEDS_FAMILY,
            { min: 0.004, max: 0.025 },
            { tooLow: 'led-dark', tooHigh: 'led-too-bright' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a resistor from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'resistor-not-fed': 'One end of the resistor must share a column with the red wire.',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board. Any kind will do.',
      'led-not-in-place':
        'The LED goes from the resistor to −. Its long leg is the anode: put it by the resistor.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'No current flows. Is the LED the right way round?',
      'led-too-bright': 'Too much current flows. Is the resistor set to 470 Ω?',
    },
    deeper: {
      'led-kinds':
        'Every LED is a diode that glows. Its colour and its forward voltage come from its material: infrared uses about 1.2 V, red about 1.8 V, blue about 3 V, and ultraviolet about 3.3 V. An infrared LED makes light your eyes can’t see, and a UV LED makes very little you can see. A bicolour LED has two LEDs back to back: it glows one colour one way round and the other colour the other way.',
    },
  },
  {
    id: 'pick-a-diode',
    topic: 'leds-and-diodes',
    title: 'Pick a diode',
    summary: 'Many diodes pass current one way. Fit one in front of an LED and see what it costs.',
    complete:
      'The diode let the LED light, and it used up a little of the battery’s voltage. Silicon diodes such as the 1N4004, 1N4007 and 1N914 use about 0.7 V. Schottky diodes and the germanium diode use less. If the battery went in backwards, any of them would block it.',
    parts: [
      diode('guard', '+', 'safe', 'diode-1n4007'),
      res('resistor', 'safe', 'a', 470),
      led('lamp', 'a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-diode',
        text: 'A 470 Ω resistor and an LED are on the board. Add a **diode** from the red wire to the resistor, with its stripe facing the resistor. A **1N4007** is a good start. A **1N4004**, **1N914**, **UF4007**, **Schottky diode** or **germanium diode** will do too.',
        add: ['guard'],
        check: [
          exists('needs-diode', DIODES),
          noShort(),
          series('diode-not-in-place', [DIODES], PLUS, pin('resistor', '1')),
        ],
      },
      {
        id: 'light-led',
        text: 'Add the **LED** after the resistor, with its long leg by the resistor and its short leg to −. Press **Run**. The LED lights, and the diode uses up a little of the voltage.',
        add: ['lamp'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', [DIODES, 'resistor', 'led']),
          current('led-current', 'led', { min: 0.004, max: 0.025 }, { tooLow: 'led-dark' }),
          voltage(
            'diode-drop',
            DIODES,
            { min: 0.1, max: 0.9 },
            { tooLow: 'diode-backwards', tooHigh: 'diode-too-much' },
          ),
        ],
      },
    ],
    hints: {
      'needs-diode': 'Drag a diode from the **Parts** drawer onto the board. Any kind will do.',
      'short-circuit': SHORT,
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'diode-not-in-place':
        'The diode must point from + towards the resistor: its stripe (the cathode) by the resistor.',
      'led-not-in-place':
        'The diode, resistor and LED must make one loop: +, diode, resistor, LED, −.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Check the diode and the LED are the right way round.',
      'diode-drop': 'The diode’s voltage isn’t what we expect.',
      'diode-backwards':
        'The diode isn’t conducting. Its stripe (the cathode) must face the resistor, away from the battery.',
      'diode-too-much': 'The diode uses far too much voltage. Is it the right way round?',
    },
    deeper: {
      'diode-families':
        'A silicon rectifier diode (1N4004, 1N4007) takes about 0.7 V and is made for power. A small signal diode (1N914) takes about the same, but switches faster. A fast diode (UF4007) switches faster still. A Schottky diode (1N5822, BAT85) wastes only about 0.2 to 0.4 V, so it suits low voltages. A germanium diode takes about 0.3 V. They all block current the wrong way round.',
    },
  },
  {
    id: 'zener-reference',
    topic: 'leds-and-diodes',
    title: 'A Zener reference',
    summary:
      'A Zener diode holds a steady voltage. Each Zener has its own value, such as 3.3 V, 5.1 V or 12 V.',
    complete:
      'The Zener held a steady voltage across itself, and the resistor took the rest of the 18 V. Each Zener holds its own number: a 3.3 V one holds about 3.3 V, a 12 V one about 12 V. A TVS diode is a tough Zener that guards a circuit from voltage spikes.',
    supply: { def: 'dc-supply', settings: { voltage: 18 } },
    parts: [
      res('feed', '+', 'ref', 470),
      part('zener', 'zener-5v1', { anode: '-', cathode: 'ref' }),
      res('led-resistor', 'ref', 'led-a', 1000),
      led('lamp', 'led-a', '-', 'red'),
    ],
    steps: [
      {
        id: 'add-zener',
        text: 'The supply is a **DC supply** set to 18 V. A 470 Ω resistor leads to an empty column. Add a **Zener diode** from that column to −, backwards: its stripe goes to the resistor. A **5.1 V Zener** is a good start. A **3.3 V**, **4.7 V**, **6.2 V**, **9.1 V**, **12 V** Zener or a **TVS diode** will do too. Press **Run**.',
        add: ['zener'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-zener', ZENERS),
          noShort(),
          sameNet('zener-not-to-minus', pin(ZENERS, 'anode'), MINUS),
          sameNet('zener-not-to-resistor', pin(ZENERS, 'cathode'), pin('resistor', '2')),
          current('zener-current', ZENERS, { min: 0.002 }, { tooLow: 'zener-not-holding' }),
          netVoltage(
            'zener-voltage',
            pin(ZENERS, 'cathode'),
            { min: 3, max: 15.5 },
            { tooLow: 'zener-not-holding', tooHigh: 'zener-high' },
          ),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** after the 1 kΩ resistor. Its long leg goes by the resistor. Press **Run**. The LED glows from the steady voltage the Zener makes.',
        add: ['lamp'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-led', 'led'),
          series('led-not-in-place', ['resistor', 'led'], pin(ZENERS, 'cathode'), MINUS),
          current('led-current', 'led', { min: 0.0005 }, { tooLow: 'led-dark' }),
          netVoltage('supply-not-18', PLUS, { min: 17.5 }),
        ],
      },
    ],
    hints: {
      'needs-zener': 'Drag a Zener diode from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'zener-not-to-minus': 'The Zener’s plain end (the anode) must join the − rail.',
      'zener-not-to-resistor':
        'The Zener’s stripe (the cathode) must share a column with the 470 Ω resistor.',
      'zener-current': 'The Zener’s current isn’t right yet.',
      'zener-not-holding':
        'The Zener isn’t conducting backwards. Its stripe must face the resistor, and the supply must be 18 V.',
      'zener-voltage': 'The voltage at the Zener isn’t right yet.',
      'zener-high': 'The voltage is too high. Is the Zener the right way round?',
      'needs-led': 'Drag an LED from the **Parts** drawer onto the board.',
      'led-not-in-place':
        'The LED goes from the 1 kΩ resistor to −, with its long leg by the resistor.',
      'led-current': 'The LED current isn’t right yet.',
      'led-dark': 'The LED is dark. Is it the right way round?',
      'supply-not-18': 'Select the supply and set its **Voltage** to 18 V.',
    },
    deeper: {
      'zener-share':
        'Wrong way round, a Zener acts like any diode: it conducts at about 0.7 V. The right way round, it blocks until the voltage across it reaches its rated value, then it conducts hard and holds that voltage. The resistor takes the difference: for a 5.1 V Zener on 18 V, the 470 Ω resistor has 12.9 V across it, so about 27 mA flows.',
    },
  },
  {
    id: 'show-a-one-common-anode',
    topic: 'leds-and-diodes',
    title: 'Common anode display',
    summary:
      'A common-anode display shares its + leg. Join a segment to − through a resistor and it lights.',
    complete:
      'The display shows a 7. On a common anode display, the shared leg goes to + and a segment lights when current leaves it towards −. The green display works the same way, but glows green.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('display', 'seven-segment-ca', { com1: '+', a: 'a', b: 'b', c: 'c' }),
      res('rb', 'b', '-', 220),
      res('rc', 'c', '-', 220),
      res('ra', 'a', '-', 220),
    ],
    steps: [
      {
        id: 'add-display',
        text: 'Add a **seven-segment display** across the middle of the board. Its shared leg (**com**) goes to the red wire, **+**. A **green** common-anode display will do too. Nothing lights yet.',
        add: ['display'],
        check: [
          exists('needs-display', ANODE_DISPLAYS),
          noShort(),
          sameNet('common-not-to-plus', pin(ANODE_DISPLAYS, 'com1'), PLUS),
        ],
      },
      {
        id: 'draw-a-one',
        text: 'Add two **resistors** from segment **b** and segment **c** to −, the black wire. Press **Run**. The two right-hand segments light and show a 1.',
        add: ['rb', 'rc'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-resistors', 'resistor', 2),
          series('b-not-to-minus', [ANODE_DISPLAYS, 'resistor'], PLUS, MINUS),
          sameNet('b-not-joined', pin(ANODE_DISPLAYS, 'b'), pin('resistor', '1')),
          sameNet('c-not-joined', pin(ANODE_DISPLAYS, 'c'), pin('resistor', '1')),
          current('segment-current', 'resistor', { min: 0.005, max: 0.025 }, { tooLow: 'dark' }),
        ],
      },
      {
        id: 'draw-a-seven',
        text: 'Add one more **resistor** from segment **a**, at the top, to −. Press **Run**. Now it reads 7.',
        add: ['ra'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-third', 'resistor', 3),
          sameNet('a-not-joined', pin(ANODE_DISPLAYS, 'a'), pin('resistor', '1')),
          current('a-current', 'resistor', { min: 0.005, max: 0.025 }, { tooLow: 'a-dark' }),
        ],
      },
    ],
    hints: {
      'needs-display': 'Drag a seven-segment display from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'common-not-to-plus':
        'On a common-anode display, the shared leg must go to the red wire, +. Hover over the legs to see their names.',
      'needs-resistors': 'You need two resistors. Drag them from the **Parts** drawer.',
      'b-not-to-minus': 'Each resistor must join a segment leg to the black wire, −.',
      'b-not-joined': 'A resistor must share a column with the leg for segment b.',
      'c-not-joined': 'A resistor must share a column with the leg for segment c.',
      'segment-current': 'The segments aren’t getting a safe current yet.',
      dark: 'No current flows. Is the shared leg on +, and does each resistor reach −?',
      'needs-third': 'You need three resistors in all. Add one for segment a.',
      'a-not-joined': 'A resistor must share a column with the leg for segment a.',
      'a-current': 'The top segment isn’t getting a safe current.',
      'a-dark': 'Segment a is dark. Check its resistor reaches −.',
    },
    deeper: {
      'common-anode':
        'A common-anode display has its seven LED anodes joined to one leg. Join that leg to + and pull a segment’s own leg down to − through a resistor to light it. This is the opposite of a common-cathode display, where the shared leg goes to − and each segment is fed from +. Microcontrollers often drive common-anode displays by pulling a pin low.',
    },
  },
  {
    id: 'green-digit',
    topic: 'leds-and-diodes',
    title: 'A green digit',
    summary: 'A common-cathode display shares its − leg. Feed a segment from + and it lights.',
    complete:
      'The green display shows a 7. On a common-cathode display, the shared leg goes to − and each segment is fed from + through a resistor. A red common-cathode display works the same way.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('display', 'seven-segment-green-cc', { com1: '-', a: 'a', b: 'b', c: 'c' }),
      res('ra', '+', 'a', 220),
      res('rb', '+', 'b', 220),
      res('rc', '+', 'c', 220),
    ],
    steps: [
      {
        id: 'add-display',
        text: 'Add a **green seven-segment display** across the middle of the board. Its shared leg (**com**) goes to the black wire, **−**. A red common-cathode display will do too.',
        add: ['display'],
        check: [
          exists('needs-display', CATHODE_DISPLAYS),
          noShort(),
          sameNet('common-not-to-minus', pin(CATHODE_DISPLAYS, 'com1'), MINUS),
        ],
      },
      {
        id: 'draw-a-seven',
        text: 'Add three **resistors** from the red wire to segments **a**, **b** and **c**. Press **Run**. The display shows a green 7.',
        add: ['ra', 'rb', 'rc'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-resistors', 'resistor', 3),
          sameNet('a-not-joined', pin(CATHODE_DISPLAYS, 'a'), pin('resistor', '2')),
          sameNet('b-not-joined', pin(CATHODE_DISPLAYS, 'b'), pin('resistor', '2')),
          sameNet('c-not-joined', pin(CATHODE_DISPLAYS, 'c'), pin('resistor', '2')),
          current('segment-current', 'resistor', { min: 0.005, max: 0.025 }, { tooLow: 'dark' }),
        ],
      },
    ],
    hints: {
      'needs-display': 'Drag a seven-segment display from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'common-not-to-minus':
        'On a common-cathode display, the shared leg must go to the black wire, −.',
      'needs-resistors': 'You need three resistors. Drag them from the **Parts** drawer.',
      'a-not-joined': 'A resistor must share a column with the leg for segment a.',
      'b-not-joined': 'A resistor must share a column with the leg for segment b.',
      'c-not-joined': 'A resistor must share a column with the leg for segment c.',
      'segment-current': 'The segments aren’t getting a safe current yet.',
      dark: 'No current flows. Does each resistor join + to a segment leg?',
    },
    deeper: {
      'two-colours':
        'The red and the green displays are made the same way: seven LEDs sharing one leg. Only the LED material, and so its colour and forward voltage, is different.',
    },
  },
  {
    id: 'mix-a-colour-anode',
    topic: 'leds-and-diodes',
    title: 'Mix on a common anode',
    summary: 'A common-anode RGB LED shares its + leg. Pull a colour down to − and it lights.',
    complete:
      'Red and green together made yellow, and adding blue made white. On a common-anode RGB LED each colour lights when its leg is joined to − through a resistor, the opposite of a common-cathode one.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('rgb', 'rgb-led-ca', { common: '+', red: 'r', green: 'g', blue: 'b' }),
      res('red-resistor', 'r', '-', 220),
      res('green-resistor', 'g', '-', 220),
      res('blue-resistor', 'b', '-', 220),
    ],
    steps: [
      {
        id: 'add-rgb',
        text: 'Add the **RGB LED**. Its long shared leg goes to the red wire, **+**. Nothing lights yet.',
        add: ['rgb'],
        check: [
          exists('needs-rgb', 'rgb-led-ca'),
          noShort(),
          sameNet('common-not-to-plus', pin('rgb-led-ca', 'common'), PLUS),
        ],
      },
      {
        id: 'add-red-green',
        text: 'Add a **resistor** from the **red** leg to −, and one from the **green** leg to −. Press **Run**. Red and green mix to yellow.',
        add: ['red-resistor', 'green-resistor'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-resistors', 'resistor', 2),
          sameNet('red-not-joined', pin('rgb-led-ca', 'red'), pin('resistor', '1')),
          sameNet('green-not-joined', pin('rgb-led-ca', 'green'), pin('resistor', '1')),
          current(
            'colour-current',
            'resistor',
            { min: 0.004, max: 0.025 },
            { tooLow: 'colour-dark' },
          ),
        ],
      },
      {
        id: 'add-blue',
        text: 'Add a third **resistor** from the **blue** leg to −. Press **Run**. All three colours together look white.',
        add: ['blue-resistor'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-third', 'resistor', 3),
          sameNet('blue-not-joined', pin('rgb-led-ca', 'blue'), pin('resistor', '1')),
          current('blue-current', 'resistor', { min: 0.002, max: 0.025 }, { tooLow: 'blue-dark' }),
        ],
      },
    ],
    hints: {
      'needs-rgb': 'Drag an RGB LED from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'common-not-to-plus':
        'On a common-anode RGB LED, the shared leg must go to the red wire, +. Hover over the legs to see their names.',
      'needs-resistors': 'You need two resistors. Drag them from the **Parts** drawer.',
      'red-not-joined': 'A resistor must share a column with the red leg.',
      'green-not-joined': 'A resistor must share a column with the green leg.',
      'colour-current': 'The colours aren’t getting a safe current yet.',
      'colour-dark': 'Hardly any current flows. Check each resistor reaches −.',
      'needs-third': 'You need three resistors in all.',
      'blue-not-joined': 'A resistor must share a column with the blue leg.',
      'blue-current': 'The blue current isn’t right yet.',
      'blue-dark': 'The blue colour is dark. Check its resistor reaches −.',
    },
    deeper: {
      'anode-versus-cathode':
        'The RGB LED has three LEDs in one case. In a common-cathode one the cathodes are joined, and you feed each colour from +. In a common-anode one the anodes are joined, and you pull each colour down to −. Blue needs more voltage than red, so it gets a little less current from the same resistor.',
    },
  },
  {
    id: 'bar-graph-lights',
    topic: 'leds-and-diodes',
    title: 'Light a bar graph',
    summary: 'An LED bar graph is ten LEDs in one case. Light some to make a level meter.',
    complete:
      'Four of the ten segments glow like a meter at 40%. Each segment is its own LED with its own resistor. A microcontroller or a comparator chain can light more or fewer as a signal rises.',
    supply: { def: 'battery', settings: { voltage: 5 } },
    parts: [
      part('bar', 'led-bar-graph', {
        '1': 'a1',
        '2': 'a2',
        '3': 'a3',
        '4': 'a4',
        '20': '-',
        '19': '-',
        '18': '-',
        '17': '-',
        '16': '-',
        '15': '-',
        '14': '-',
        '13': '-',
        '12': '-',
        '11': '-',
      }),
      res('r1', '+', 'a1', 220),
      res('r2', '+', 'a2', 220),
      res('r3', '+', 'a3', 220),
      res('r4', '+', 'a4', 220),
    ],
    steps: [
      {
        id: 'add-bar',
        text: 'Add the **LED bar graph** across the middle of the board. Join all ten legs on the **−** side (pins 11 to 20) to the black wire. These are the cathodes. Nothing lights yet.',
        add: ['bar'],
        check: [
          exists('needs-bar', 'led-bar-graph'),
          noShort(),
          sameNet('cathode-not-to-minus', pin('led-bar-graph', '20'), MINUS),
          sameNet('cathode-not-to-minus', pin('led-bar-graph', '17'), MINUS),
        ],
      },
      {
        id: 'light-two',
        text: 'Add two **resistors** from the red wire to the legs for segments **1** and **2** (pins 1 and 2). Press **Run**. Two segments light.',
        add: ['r1', 'r2'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-resistors', 'resistor', 2),
          sameNet('one-not-joined', pin('led-bar-graph', '1'), pin('resistor', '2')),
          sameNet('two-not-joined', pin('led-bar-graph', '2'), pin('resistor', '2')),
          current(
            'segment-current',
            'led-bar-graph',
            { min: 0.004, max: 0.06 },
            { tooLow: 'dark' },
          ),
        ],
      },
      {
        id: 'light-four',
        text: 'Add two more **resistors** for segments **3** and **4**. Press **Run**. Four segments light, like a meter at 40%.',
        add: ['r3', 'r4'],
        play: [{ run: 0.1 }],
        check: [
          exists('needs-four', 'resistor', 4),
          sameNet('three-not-joined', pin('led-bar-graph', '3'), pin('resistor', '2')),
          sameNet('four-not-joined', pin('led-bar-graph', '4'), pin('resistor', '2')),
          current(
            'more-current',
            'led-bar-graph',
            { min: 0.004, max: 0.08 },
            { tooLow: 'more-dark' },
          ),
        ],
      },
    ],
    hints: {
      'needs-bar': 'Drag the LED bar graph from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'cathode-not-to-minus':
        'Wire the cathode legs on the − side (pins 11 to 20) to the black wire.',
      'needs-resistors': 'You need two resistors. Drag them from the **Parts** drawer.',
      'one-not-joined': 'A resistor must share a column with the leg for segment 1.',
      'two-not-joined': 'A resistor must share a column with the leg for segment 2.',
      'segment-current': 'The segments aren’t getting a safe current yet.',
      dark: 'No current flows. Does each resistor join + to a segment leg?',
      'needs-four': 'You need four resistors in all.',
      'three-not-joined': 'A resistor must share a column with the leg for segment 3.',
      'four-not-joined': 'A resistor must share a column with the leg for segment 4.',
      'more-current': 'The new segments aren’t getting a safe current.',
      'more-dark': 'A new segment is dark. Does each resistor join + to its leg?',
    },
    deeper: {
      'ten-leds':
        'Segment n has its anode on pin n and its cathode on pin 21 − n, so the pins run in a ring. Each segment is a separate LED, so each needs its own resistor. 5 V minus about 2 V leaves 3 V, and 3 V ÷ 220 Ω is about 14 mA per segment.',
    },
  },
  {
    id: 'rectify-from-a-generator',
    topic: 'leds-and-diodes',
    title: 'Rectify and smooth',
    summary:
      'A function generator swings both ways. A bridge rectifier and a capacitor turn it into a steady voltage.',
    complete:
      'The bridge made the generator’s swing flow one way, and the capacitor filled the gaps between the bumps. Only a small ripple is left, so the LED glows steadily.',
    supply: {
      def: 'function-generator',
      settings: { waveform: 'sine', frequency: 50, amplitude: 9, offset: 0 },
    },
    parts: [
      part('bridge', 'bridge-rectifier-4a', {
        ac1: '+',
        ac2: '-',
        positive: 'dc',
        negative: 'gnd',
      }),
      res('led-resistor', 'dc', 'led-a', 1000),
      led('lamp', 'led-a', 'gnd', 'red'),
      part(
        'smoothing',
        'electrolytic-capacitor-63v',
        { positive: 'dc', negative: 'gnd' },
        { capacitance: 470e-6 },
      ),
    ],
    steps: [
      {
        id: 'add-bridge',
        text: 'The supply is a **function generator**. Its voltage swings + and − 50 times a second. Add a **bridge rectifier**. Its two **~** legs go to the red and black wires. Its **+** leg goes to the resistor.',
        add: ['bridge'],
        check: [
          exists('needs-generator', 'function-generator'),
          exists('needs-bridge', BRIDGES),
          noShort(),
          any('ac-not-joined', [
            all([
              sameNet('ac-not-joined', pin(BRIDGES, 'ac1'), PLUS),
              sameNet('ac-not-joined', pin(BRIDGES, 'ac2'), MINUS),
            ]),
            all([
              sameNet('ac-not-joined', pin(BRIDGES, 'ac2'), PLUS),
              sameNet('ac-not-joined', pin(BRIDGES, 'ac1'), MINUS),
            ]),
          ]),
          sameNet('dc-not-to-resistor', pin(BRIDGES, 'positive'), pin('resistor', '1')),
        ],
      },
      {
        id: 'add-led',
        text: 'Add the **LED** from the resistor to the bridge’s **−** leg, long leg by the resistor. Press **Run**. It lights, but it flickers a little, 100 times a second.',
        add: ['lamp'],
        play: [{ run: 0.3 }],
        check: [
          series(
            'led-not-in-place',
            ['resistor', 'led'],
            pin(BRIDGES, 'positive'),
            pin(BRIDGES, 'negative'),
          ),
          current('keep-running', 'led', { min: 0 }, { window: 0.2 }),
          not('led-dark', current('led-dark', 'led', { max: 0.0005 }, { window: 0.2 })),
        ],
      },
      {
        id: 'add-capacitor',
        text: 'Add an **electrolytic capacitor** across the bridge’s **+** and **−** legs. Its long leg, marked **+**, goes to the bridge’s **+** leg. Set its **Capacitance** to 470 µF. Press **Run**. The voltage now stays up between the bumps.',
        add: ['smoothing'],
        play: [{ set: ['smoothing', 'capacitance', 470e-6] }, { run: 0.4 }],
        check: [
          exists('needs-capacitor', POLARISED),
          series(
            'capacitor-not-in-place',
            [POLARISED],
            pin(BRIDGES, 'positive'),
            pin(BRIDGES, 'negative'),
          ),
          voltage('not-smooth', POLARISED, { min: 5 }, { window: 0.1, tooLow: 'not-smooth' }),
        ],
      },
    ],
    hints: {
      'needs-generator': 'The supply should be a function generator. Leave it as it is.',
      'needs-bridge': 'Drag a bridge rectifier from the **Parts** drawer onto the board.',
      'short-circuit': SHORT,
      'ac-not-joined':
        'The two legs marked ~ take the swinging voltage: one to the red wire, one to the black wire.',
      'dc-not-to-resistor': 'The bridge’s + leg must share a column with the resistor.',
      'led-not-in-place':
        'The LED goes from the resistor to the bridge’s − leg: long leg by the resistor.',
      'keep-running': 'Keep the Run going for a moment.',
      'led-dark': 'The LED stays dark. Is it the right way round?',
      'needs-capacitor': 'Drag an electrolytic capacitor from the **Parts** drawer onto the board.',
      'capacitor-not-in-place':
        'The capacitor goes across the bridge’s + and − legs, with its + leg by the bridge’s + leg.',
      'not-smooth': 'The voltage still drops low between the bumps. Is the capacitor in place?',
    },
    deeper: {
      ripple:
        'Without the capacitor, the bridge’s output falls to nothing 100 times a second. The capacitor stores charge on each peak and gives it back in the gaps. A bigger capacitor gives a smaller ripple. A bridge loses about 1.4 V, because two diodes conduct each time.',
    },
  },
];
