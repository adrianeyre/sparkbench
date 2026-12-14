/** Backfill Missions: #295 Power supplies and batteries (ADR-0099). */
import { ledWithResistor, part } from '../../templates/specs/parts';
import {
  current,
  exists,
  fam,
  netVoltage,
  noShort,
  pin,
  sameNet,
  sel,
  voltage,
  type MissionSpec,
} from '../types';

const topic = 'power-supplies-and-batteries';
const LED = sel('led');
const REGULATOR_PIN = (pinId: string) => pin(fam('regulators'), pinId);

export const POWER: MissionSpec[] = [
  {
    id: 'a-tiring-battery',
    topic,
    title: 'A tiring battery',
    summary:
      'A battery pack lights an LED. Watch what happens to the glow as the battery runs down.',
    complete:
      'The LED got dimmer as the voltage fell. Cells and batteries start at their full voltage and slowly sag as they are used. Any battery behaves like this: AA, AAA, 18650, LiPo or lead-acid. The pack is the red + and − pair that powers the board.',
    supply: { def: 'battery-pack-4aa' },
    parts: [...ledWithResistor('lamp', '+', '-', 'red', 470)],
    steps: [
      {
        id: 'add-lamp',
        text: 'A pack of four **AA** cells powers the board. Add a **resistor** and a **red LED**, one after the other, from the + rail to the − rail. Set the resistor to 470 Ω. Put the LED’s long leg by the resistor. Press **Run**.',
        add: ['lamp-resistor', 'lamp'],
        play: [{ set: ['lamp-resistor', 'resistance', 470] }, { run: 0.2 }],
        check: [
          exists('needs-resistor', 'resistor'),
          exists('needs-led', 'led'),
          noShort(),
          voltage('battery-voltage', fam('batteries'), { min: 5.5, max: 6.5 }),
          current(
            'led-current',
            LED,
            { min: 0.006, max: 0.02 },
            { tooLow: 'led-dark', tooHigh: 'led-too-bright' },
          ),
        ],
      },
      {
        id: 'run-down',
        text: 'Now let the battery run down. Select the battery and set its **Voltage** to 4.5 V, as if it is nearly flat. Press **Run**. The LED is dimmer. Any battery can run down like this, whether it is an **AA**, a **LiPo** or a **lead-acid** battery.',
        tip: 'Select the battery, set **Voltage** to 4.5 V and press **Run**.',
        play: [{ set: ['supply', 'voltage', 4.5] }, { run: 0.2 }],
        check: [
          voltage(
            'battery-sag',
            fam('batteries'),
            { min: 3.5, max: 5 },
            { tooHigh: 'battery-full' },
          ),
          current(
            'led-dimmer',
            LED,
            { min: 0.002, max: 0.01 },
            { tooLow: 'led-dark', tooHigh: 'led-still-bright' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer onto the board.',
      'needs-led': 'Drag an **LED** from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'battery-voltage':
        'The battery should give about 6 V. Select it and check its **Voltage** is back at its start value.',
      'led-current': 'The LED’s current isn’t right. Is the resistor set to 470 Ω?',
      'led-dark': 'The LED is dark. Is it the right way round, with the resistor in series?',
      'led-too-bright': 'Too much current flows through the LED. Is the resistor set to 470 Ω?',
      'battery-sag': 'Select the battery and set its **Voltage** to 4.5 V.',
      'battery-full': 'The battery is still full. Set its **Voltage** down to 4.5 V.',
      'led-dimmer': 'The LED’s current isn’t right. Is the resistor still 470 Ω?',
      'led-still-bright': 'The LED is still bright. Lower the battery’s **Voltage** to 4.5 V.',
    },
    deeper: {
      'voltage-and-size':
        'Cells add up when you join them in a row. Each AA gives 1.5 V, so four give 6 V and eight give 12 V. A bigger cell, such as a D, is still 1.5 V. It simply lasts longer, because it holds more energy.',
      'ohms-law':
        'The resistor gets the battery voltage minus the LED’s 2 V. On 6 V that is 4 V, so 4 ÷ 470 gives about 8.5 mA. On 4.5 V it is 2.5 ÷ 470, about 5 mA.',
    },
  },
  {
    id: 'plug-in-power',
    topic,
    title: 'Plug-in power',
    summary:
      'A bench supply gives a steady voltage that you choose. Light an LED, then turn the voltage up.',
    complete:
      'The supply held its voltage steady while you turned it up, and the LED got brighter. A USB supply gives 5 V, a wall adapter gives 6, 9 or 12 V, and the bench supply gives whatever you set. They do not run down like a battery.',
    supply: { def: 'dc-supply', settings: { voltage: 5 } },
    parts: [...ledWithResistor('lamp', '+', '-', 'red', 470)],
    steps: [
      {
        id: 'add-lamp',
        text: 'The **DC supply** powers the board with 5 V. Add a **resistor** and a **red LED**, one after the other, from the + rail to the − rail. Set the resistor to 470 Ω. Put the LED’s long leg by the resistor. Press **Run**.',
        add: ['lamp-resistor', 'lamp'],
        play: [{ set: ['lamp-resistor', 'resistance', 470] }, { run: 0.2 }],
        check: [
          exists('needs-resistor', 'resistor'),
          exists('needs-led', 'led'),
          noShort(),
          current(
            'led-current',
            LED,
            { min: 0.003, max: 0.012 },
            { tooLow: 'led-dark', tooHigh: 'led-too-bright' },
          ),
        ],
      },
      {
        id: 'turn-it-up',
        text: 'Select the **DC supply** and set its **Voltage** to 12 V. Press **Run**. The LED is brighter. A **USB supply** or a **6 V**, **9 V** or **12 V wall adapter** would give a fixed voltage instead, and the supply holds it steady.',
        tip: 'Select the **DC supply**, set **Voltage** to 12 V and press **Run**.',
        play: [{ set: ['supply', 'voltage', 12] }, { run: 0.2 }],
        check: [
          voltage(
            'supply-voltage',
            fam('dc-supplies'),
            { min: 11.5, max: 12.5 },
            { tooLow: 'supply-low' },
          ),
          current(
            'led-brighter',
            LED,
            { min: 0.015, max: 0.03 },
            { tooLow: 'led-not-brighter', tooHigh: 'led-too-bright' },
          ),
        ],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer onto the board.',
      'needs-led': 'Drag an **LED** from the **Parts** drawer onto the board.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'led-current': 'The LED’s current isn’t right. Is the resistor set to 470 Ω?',
      'led-dark': 'The LED is dark. Is it the right way round, with the resistor in series?',
      'led-too-bright':
        'Too much current flows through the LED. Is the resistor set to 470 Ω, and the supply no higher than 12 V?',
      'supply-voltage': 'Select the **DC supply** and set its **Voltage** to 12 V.',
      'supply-low': 'The supply is still low. Set its **Voltage** to 12 V.',
      'led-brighter': 'The LED’s current isn’t right. Is the resistor set to 470 Ω?',
      'led-not-brighter': 'The LED isn’t brighter yet. Set the supply’s **Voltage** to 12 V.',
    },
    deeper: {
      'ohms-law':
        'The resistor gets the supply voltage minus the LED’s 2 V. On 5 V that is 3 V, so 3 ÷ 470 gives about 6 mA. On 12 V it is 10 ÷ 470, about 21 mA, so the LED is brighter.',
    },
  },
  {
    id: 'a-steady-rail',
    topic,
    title: 'A steady rail',
    summary:
      'A regulator turns a high, wobbly voltage into a steady lower one. Build a rail from an 18 V supply.',
    complete:
      'The regulator dropped 18 V to a steady lower voltage, and the LED lit from it. A 7805 gives 5 V, a 7812 gives 12 V and an AMS1117 gives 3.3 V. The extra voltage turns into heat in the regulator. The two capacitors smooth out the bumps.',
    supply: { def: 'dc-supply', settings: { voltage: 18 } },
    parts: [
      part('regulator', 'regulator-7805', { input: '+', ground: '-', output: 'out' }),
      ...ledWithResistor('lamp', 'out', '-', 'red', 1000),
      part(
        'in-cap',
        'electrolytic-capacitor-63v',
        { positive: '+', negative: '-' },
        { capacitance: 100e-6 },
      ),
      part(
        'out-cap',
        'electrolytic-capacitor-63v',
        { positive: 'out', negative: '-' },
        { capacitance: 1e-6 },
      ),
    ],
    steps: [
      {
        id: 'add-regulator',
        text: 'The supply gives 18 V. Add a **regulator**. Any of them will do, such as the **7805**, the **7812** or the **AMS1117**. Wire its **IN** leg to the + rail and its **GND** leg to the − rail. Leave **OUT** free.',
        add: ['regulator'],
        check: [
          exists('needs-regulator', fam('regulators')),
          sameNet('input-not-wired', REGULATOR_PIN('input'), { supply: '+' }),
          sameNet('ground-not-wired', REGULATOR_PIN('ground'), { supply: '-' }),
          noShort(),
        ],
      },
      {
        id: 'add-lamp',
        text: 'Add a **resistor** and a **red LED** after the **OUT** leg. Set the resistor to 1 kΩ. Put the LED’s short leg on the − rail. Press **Run**. The LED lights, and the output sits well below 18 V.',
        add: ['lamp-resistor', 'lamp'],
        play: [{ set: ['lamp-resistor', 'resistance', 1000] }, { run: 0.3 }],
        check: [
          exists('needs-led', 'led'),
          netVoltage(
            'output-voltage',
            REGULATOR_PIN('output'),
            { min: 3, max: 16 },
            { tooLow: 'output-low', tooHigh: 'output-high' },
          ),
          current('led-current', LED, { min: 0.0005 }, { tooLow: 'led-dark' }),
        ],
      },
      {
        id: 'add-capacitors',
        text: 'Add two **63 V electrolytic capacitors** to smooth the rail. The 18 V would be too much for a small 16 V one. Put one across **IN** and **GND**, and one across **OUT** and **GND**. Their long legs go to the higher voltage. Set the one on **IN** to 100 µF and the one on **OUT** to 1 µF. Press **Run**.',
        add: ['in-cap', 'out-cap'],
        play: [
          { set: ['in-cap', 'capacitance', 100e-6] },
          { set: ['out-cap', 'capacitance', 1e-6] },
          { run: 0.5 },
        ],
        check: [
          exists('needs-capacitors', fam('polarised-capacitors'), 2),
          sameNet('cap-not-wired', pin(fam('polarised-capacitors'), 'negative'), { supply: '-' }),
          netVoltage(
            'output-voltage',
            REGULATOR_PIN('output'),
            { min: 3, max: 16 },
            { tooLow: 'output-low', tooHigh: 'output-high' },
          ),
        ],
      },
    ],
    hints: {
      'needs-regulator': 'Drag a **regulator** from the **Parts** drawer onto the board.',
      'input-not-wired': 'The regulator’s **IN** leg must go to the + rail.',
      'ground-not-wired': 'The regulator’s **GND** leg must go to the − rail.',
      'short-circuit': 'The + and − sides are joined directly. Remove the Wire that joins them.',
      'needs-led': 'Add an **LED** after the regulator’s **OUT** leg.',
      'output-voltage': 'The regulator’s output isn’t right. Check its three legs are wired.',
      'output-low':
        'Hardly any voltage comes out. Check **IN** is on the + rail and **GND** is on the − rail.',
      'output-high':
        'The output is as high as the supply. Check **OUT** is the leg that feeds the LED.',
      'led-current': 'The LED’s current isn’t right. Is the resistor set to 1 kΩ?',
      'led-dark': 'The LED is dark. Is it the right way round, and wired to the **OUT** leg?',
      'needs-capacitors': 'Add two **capacitors**, one on each side of the regulator.',
      'cap-not-wired': 'Each capacitor’s short leg goes to the − rail.',
    },
    deeper: {
      'wasted-heat':
        'A linear regulator burns off what it does not use. A 7805 on 18 V drops 13 V. With 100 mA flowing, that is 13 × 0.1 = 1.3 W of heat. That is why a big drop wastes energy and gets hot.',
      dropout:
        'A regulator needs its input a little above its output to work. A 7805 needs about 7 V in. Low-dropout regulators such as the LM2940, LP2950 and AMS1117 manage with much less.',
    },
  },
];
