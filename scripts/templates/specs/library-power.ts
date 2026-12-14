/**
 * Templates for the parts library (ADR-0059): cells, adapters, supplies and
 * regulators, so each power part appears in a working Circuit.
 */
import type { TemplateSpec } from '../layout';
import { button, diode, ledWithResistor, part, res, toggle } from './parts';

const topic = 'basics';

/** An LED of any LED-like definition, with its series resistor. */
const lit = (
  id: string,
  def: string,
  from: string,
  to: string,
  resistance: number,
  colour?: string,
) => [
  res(`${id}-resistor`, from, `${id}-a`, resistance),
  part(id, def, { anode: `${id}-a`, cathode: to }, colour ? { colour } : undefined),
];

/** A three-legged regulator from `input` to `output`. */
const regulator = (id: string, def: string, output: string, input = '+') =>
  part(id, def, { input, ground: '-', output });

export const LIBRARY_POWER: TemplateSpec[] = [
  {
    id: 'desk-fan',
    topic: 'motors-and-movement',
    title: 'Desk fan',
    summary: 'One big D cell runs a mini fan through a rocker switch.',
    run: 'Press **Run**, select the rocker switch and tick **Switch on**: the fan spins up. A D cell is the same 1.5 V as a small AA, but it holds far more energy, so it runs the fan for much longer.',
    supply: { def: 'd-cell' },
    parts: [
      part('rocker', 'rocker-switch', { '1': '+', '2': 'feed' }),
      part('fan', 'mini-fan', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'key-pump',
    topic: 'motors-and-movement',
    title: 'Garden pump',
    summary: 'A C cell runs a little water pump, but only once the key switch is turned.',
    run: 'Press **Run**: the pump is still. Select the key switch and tick **Switch on**, as if you turned the key: the pump starts. Key switches stop just anyone from starting a machine.',
    supply: { def: 'c-cell' },
    parts: [
      part('key', 'key-switch', { '1': '+', '2': 'feed' }),
      part('pump', 'water-pump', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'pager-buzz',
    topic,
    title: 'Pager buzz',
    summary: 'A tiny AAA cell and a big tactile button shake a cylinder vibration motor.',
    run: 'Press **Run**, then select the button and hold **Press and hold**: the motor spins its off-centre weight and buzzes. Let go and it stops.',
    supply: { def: 'aaa-battery' },
    parts: [
      part('button', 'tactile-button-12mm', { '1': '+', '2': 'feed' }),
      part('motor', 'vibration-motor-cylinder', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'rechargeable-gear-motor',
    topic: 'motors-and-movement',
    title: 'Rechargeable gear motor',
    summary: 'A NiMH cell gives only 1.2 V, but that is plenty for a slow, strong gear motor.',
    run: 'Press **Run**, select the mini toggle switch and tick **Switch on**: the gear motor turns. Select the cell: a rechargeable NiMH cell gives 1.2 V, a little less than a 1.5 V AA.',
    supply: { def: 'nimh-cell' },
    parts: [
      part('switch', 'mini-toggle-switch', { '1': '+', '2': 'feed' }),
      part('motor', 'gear-motor', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'button-cell-shaker',
    topic: 'power-supplies-and-batteries',
    title: 'Button cell shaker',
    summary: 'A tiny LR44 button cell runs a vibration motor while you hold the button.',
    run: 'Press **Run** and hold the button: the motor buzzes. Select the motor to see its current. The button cell has a lot of resistance inside, which keeps the current small.',
    supply: { def: 'button-cell-lr44' },
    parts: [
      button('button', '+', 'feed'),
      part('motor', 'vibration-motor', { positive: 'feed', negative: '-' }),
    ],
  },
  {
    id: 'three-led-torch',
    topic,
    title: 'Three-LED torch',
    summary: 'A latching button switches a 10 mm LED, a superbright LED and an ultraviolet LED.',
    run: 'Press **Run**, select the latching button and tick **Switch on**: all three light, and stay on when you let go. The ultraviolet LED looks dim to us, but it makes some inks glow.',
    supply: { def: 'battery-pack-3aa' },
    parts: [
      part('button', 'latching-push-button', { '1': '+', '2': 'on' }, { on: false }),
      ...lit('big', 'led-10mm', 'on', '-', 100, 'white'),
      ...lit('bright', 'led-superbright', 'on', '-', 100, 'white'),
      ...lit('ultraviolet', 'uv-led', 'on', '-', 68),
    ],
  },
  {
    id: 'tv-remote',
    topic: 'communication-and-wireless',
    title: 'TV remote',
    summary: 'An arcade button lights an infrared LED, like the one in a TV remote.',
    run: 'Press **Run** and hold the button. The small red LED shows it is working, but the infrared LED gives no light you can see. Select it: about 18 mA flows, so it is shining brightly in infrared.',
    supply: { def: 'battery-pack-2aa' },
    parts: [
      part('button', 'arcade-button', { '1': '+', '2': 'press' }),
      ...lit('infrared', 'infrared-led', 'press', '-', 100),
      ...lit('indicator', 'led-3mm', 'press', '-', 330, 'red'),
    ],
  },
  {
    id: 'twelve-volt-relay-alarm',
    topic: 'thyristors-and-power-switching',
    title: '12 V relay alarm',
    summary:
      'Eight AA cells make 12 V for a 12 V relay, which swaps a green "all clear" light for a loud buzzer.',
    run: 'Press **Run**: the green LED is lit. Select the switch and tick **Switch on**: the relay clicks over, green goes out and the 12 V buzzer sounds. The diode soaks up the coil’s kick when it turns off.',
    supply: { def: 'battery-pack-8aa' },
    parts: [
      part('relay', 'relay-12v', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      toggle('switch', 'coil-low', '-'),
      diode('flyback', 'coil-low', '+', 'diode-1n4004'),
      part('buzzer', 'active-buzzer-12v', { positive: 'no', negative: '-' }),
      ...ledWithResistor('clear', 'nc', '-', 'green', 1000),
    ],
  },
  {
    id: 'door-lock',
    topic,
    title: 'Electric door lock',
    summary:
      'A car battery, a Darlington transistor and a 12 V solenoid pull back a lock while a button is held.',
    run: 'Press **Run** and hold the button: a tiny base current turns on the TIP122, and the solenoid pulls in. Select the solenoid to see its current. The diode protects the transistor when you let go.',
    supply: { def: 'lead-acid-battery' },
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 4700),
      part('darlington', 'tip122-transistor', { base: 'base', collector: 'low', emitter: '-' }),
      part('solenoid', 'solenoid-12v', { '1': '+', '2': 'low' }),
      diode('flyback', 'low', '+', 'diode-1n4007'),
    ],
  },
  {
    id: 'three-volt-relay',
    topic: 'thyristors-and-power-switching',
    title: '3 V relay',
    summary: 'An 18650 lithium cell works a 3 V relay that switches an LED on.',
    run: 'Press **Run** and hold the button: the relay pulls in and the LED lights through its contacts. The 10 Ω resistor drops the cell’s 3.7 V to suit the 3 V coil.',
    supply: { def: 'cell-18650' },
    parts: [
      button('button', '+', 'press'),
      res('coil-resistor', 'press', 'coil-top', 10),
      part('relay', 'relay-3v', { coil1: 'coil-top', coil2: '-', com: '+', no: 'no' }),
      diode('flyback', '-', 'coil-top', 'schottky-diode-bat85'),
      ...ledWithResistor('led', 'no', '-', 'red', 100),
    ],
  },
  {
    id: 'lipo-power-rails',
    topic: 'power-supplies-and-batteries',
    title: 'LiPo power rails',
    summary: 'A two-cell LiPo pack feeds three small regulators: one 5 V rail and two 3.3 V rails.',
    run: 'Press **Run** and measure each regulator’s output with the **Multimeter**: 5 V from the 78L05 and 3.3 V from the AMS1117 and the LP2950. Each lights its own LED.',
    supply: { def: 'lipo-2s-battery' },
    parts: [
      regulator('five', 'regulator-78l05', 'five-out'),
      ...ledWithResistor('five-led', 'five-out', '-', 'red', 330),
      regulator('ams', 'regulator-ams1117', 'ams-out'),
      ...ledWithResistor('ams-led', 'ams-out', '-', 'green', 100),
      regulator('lp', 'regulator-lp2950', 'lp-out'),
      ...ledWithResistor('lp-led', 'lp-out', '-', 'yellow', 100),
    ],
  },
  {
    id: 'regulator-line-up',
    topic: 'power-supplies-and-batteries',
    title: 'Regulator line-up',
    summary: 'A 12 V adapter feeds four 78-series regulators, giving 5, 6, 8 and 9 V.',
    run: 'Press **Run** and measure each regulator’s output with the **Multimeter**: the last digits of its name are its voltage. The higher the voltage, the brighter its LED. The capacitor on the 12 V side stores charge for sudden demands. The ground symbol marks − as 0 V.',
    supply: { def: 'wall-adapter-12v' },
    parts: [
      regulator('r7805', 'regulator-7805', 'v5'),
      part('ground', 'ground', { gnd: '-' }),
      part(
        'reservoir',
        'low-esr-capacitor',
        { positive: '+', negative: '-' },
        { capacitance: 100e-6 },
      ),
      ...ledWithResistor('v5-led', 'v5', '-', 'red', 1000),
      regulator('r7806', 'regulator-7806', 'v6'),
      ...ledWithResistor('v6-led', 'v6', '-', 'yellow', 1000),
      regulator('r7808', 'regulator-7808', 'v8'),
      ...ledWithResistor('v8-led', 'v8', '-', 'green', 1000),
      regulator('r7809', 'regulator-7809', 'v9'),
      ...ledWithResistor('v9-led', 'v9', '-', 'blue', 1000),
    ],
  },
  {
    id: 'bench-supply-regulators',
    topic: 'power-supplies-and-batteries',
    title: 'High-voltage regulators',
    summary: 'A bench power supply set to 20 V feeds a 7812 and a 7815 through a resettable fuse.',
    run: 'Press **Run** and measure the two outputs with the **Multimeter**: 12 V and 15 V. Select the power supply and lower **Voltage** below 15 V: the 7815 can no longer keep up and its output drops.',
    supply: { def: 'dc-supply', settings: { voltage: 20 } },
    parts: [
      part('fuse', 'resettable-fuse', { '1': '+', '2': 'in' }),
      regulator('r7812', 'regulator-7812', 'v12', 'in'),
      ...ledWithResistor('v12-led', 'v12', '-', 'green', 1500),
      regulator('r7815', 'regulator-7815', 'v15', 'in'),
      ...ledWithResistor('v15-led', 'v15', '-', 'red', 1500),
    ],
  },
  {
    id: 'adapter-regulators',
    topic: 'power-supplies-and-batteries',
    title: '9 V adapter regulators',
    summary: 'A 9 V wall adapter feeds a 3.3 V regulator and a low-dropout 5 V LM2940.',
    run: 'Press **Run** and measure each output with the **Multimeter**: 3.3 V and 5 V. A small MLCC capacitor sits on each output to keep it steady.',
    supply: { def: 'wall-adapter-9v' },
    parts: [
      regulator('r3v3', 'regulator-3v3', 'v3'),
      part('v3-cap', 'mlcc-capacitor', { '1': 'v3', '2': '-' }),
      ...ledWithResistor('v3-led', 'v3', '-', 'green', 220),
      regulator('lm2940', 'regulator-lm2940', 'v5'),
      part('v5-cap', 'mlcc-capacitor', { '1': 'v5', '2': '-' }),
      ...ledWithResistor('v5-led', 'v5', '-', 'red', 330),
    ],
  },
];
