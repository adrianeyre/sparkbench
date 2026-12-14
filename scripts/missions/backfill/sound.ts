/** Backfill Missions: #294 Sound and music (ADR-0099). */
import { astable555, button, part, res, toggle } from '../../templates/specs/parts';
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
  toggles,
  voltage,
  type MissionSpec,
} from '../types';

const topic = 'sound-and-music';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

const ACTIVE_BUZZER = fam('active-buzzers');
const PASSIVE_BUZZER = fam('passive-buzzers');
const SPEAKER = fam('speakers');
const PIEZO = fam('piezo-discs');
const EARPHONE = fam('earphones');
const SOUND_MODULE = fam('sound-modules');
const TRIGGERED_MODULE = fam('triggered-sound-modules');
const MELODY_CHIP = fam('melody-chips');

/** Readings that go up and down during a Run: a note being played. */
const SWING = { keepRunning: 'keep-running', neverOn: 'no-sound', neverOff: 'stuck-on' };
const KEEP_RUNNING = 'Keep the Circuit running a little longer.';
const SHORT = 'The + and − sides are joined directly. Remove the Wire that joins them.';

export const SOUND: MissionSpec[] = [
  {
    id: 'pick-an-active-buzzer',
    topic,
    title: 'Pick an active buzzer',
    summary:
      'An active buzzer makes its own note. Give it power and it buzzes. A 3 V one and a 12 V one work the same way.',
    complete:
      'Your buzzer sounds while you hold the button. An active buzzer has a tiny oscillator inside, so plain direct current is all it needs. The 3 V and 12 V versions differ in the voltage they like, and the 12 V one takes less current at the same voltage. You pick the one that matches your battery.',
    supply: { def: 'battery', settings: { voltage: 3 } },
    parts: [
      part('buzzer', 'active-buzzer-3v', { positive: 'feed', negative: '-' }),
      button('button', '+', 'feed'),
    ],
    steps: [
      {
        id: 'add-buzzer',
        text: 'Add an **active buzzer**. A **3 V active buzzer** is a good start. The plain one or the **12 V active buzzer** will do too. Its − leg goes by the black wire. Leave its + leg in a column of its own for now.',
        add: ['buzzer'],
        check: [
          exists('needs-buzzer', ACTIVE_BUZZER),
          noShort(),
          sameNet('buzzer-minus-not-to-minus', pin(ACTIVE_BUZZER, 'negative'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the buzzer’s + leg. Press **Run**, then select the button and use **Press and hold**.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          series('button-not-in-chain', ['push-button'], PLUS, pin(ACTIVE_BUZZER, 'positive')),
          current('buzzer-current', ACTIVE_BUZZER, { min: 0.003 }, { tooLow: 'buzzer-quiet' }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-buzzer': 'Drag an **active buzzer** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'buzzer-minus-not-to-minus': 'The buzzer’s − leg must share a column with the black wire.',
      'needs-button': 'Drag a **push button** from the **Parts** drawer.',
      'button-not-in-chain':
        'The button goes between the red wire and the buzzer’s + leg. One button leg shares a column with each.',
      'buzzer-current': 'The buzzer is not getting the right current yet.',
      'buzzer-quiet': 'No current flows. Hold the button down with **Press and hold**.',
    },
    deeper: {
      'why-active':
        'It is called active because the oscillator is inside. The plain active buzzer sounds at about 2.3 kHz. At its own voltage it takes a steady current. For example, a 3 V buzzer with about 80 Ω inside takes\n\n$$ I = 3 V / 80 Ω ≈ 38 mA $$\n\nA passive buzzer has no oscillator, so DC only gives a click.',
    },
  },
  {
    id: 'pick-a-passive-buzzer',
    topic,
    title: 'Pick a passive buzzer',
    summary:
      'A passive buzzer has no tune of its own. A 555 timer gives it a signal, and it plays at that pitch.',
    complete:
      'Your buzzer plays a note. The 555 flips its output on and off hundreds of times a second. A passive buzzer follows that signal, so the note is the one the timer sets. A magnetic buzzer and a mini piezo buzzer work the same way, with a different feel and a different current.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 100e-9, { ceramicCap: true }),
      part('buzzer', 'passive-buzzer', { positive: 'out', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'The 555 timer and its two resistors are ready. Add a **ceramic capacitor** from the timer’s pins 2 and 6 to the − rail. Its 100 nF is just right.',
        add: ['timer-c'],
        check: [
          exists('needs-capacitor', 'ceramic-capacitor'),
          noShort(),
          series('capacitor-not-on-timer', ['ceramic-capacitor'], pin('timer-555', '6'), MINUS),
        ],
      },
      {
        id: 'add-buzzer',
        text: 'Add a **passive buzzer** from the timer’s output (pin 3) to the − rail. A **magnetic buzzer** or a **mini piezo buzzer** will do too. Press **Run**.',
        add: ['buzzer'],
        check: [
          exists('needs-buzzer', PASSIVE_BUZZER),
          sameNet('buzzer-not-on-output', pin(PASSIVE_BUZZER, 'positive'), pin('timer-555', '3')),
          sameNet('buzzer-not-to-minus', pin(PASSIVE_BUZZER, 'negative'), MINUS),
          toggles(
            SWING,
            (band, reason, window) => voltage(reason, PASSIVE_BUZZER, band, { window }),
            0.5,
            3,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a **ceramic capacitor** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'capacitor-not-on-timer':
        'One leg of the capacitor must share a column with the Wire from pins 2 and 6. The other leg goes to the − rail.',
      'needs-buzzer': 'Drag a **passive buzzer** from the **Parts** drawer.',
      'buzzer-not-on-output': 'The buzzer’s + leg must share a column with the timer’s pin 3.',
      'buzzer-not-to-minus': 'The buzzer’s − leg must go to the − rail.',
      'keep-running': KEEP_RUNNING,
      'no-sound':
        'The buzzer never gets a high voltage. Check the capacitor, and that the buzzer is on pin 3.',
      'stuck-on':
        'The buzzer’s voltage never drops. The timer is not flipping. Check the capacitor.',
    },
    deeper: {
      'passive-or-active':
        'A passive buzzer is only a coil or a crystal that moves when the voltage changes. The pitch comes from the signal, so one buzzer can play many notes. An active buzzer has its own oscillator and always plays one note. A passive one costs less to make, and it needs a signal source such as a 555 or a board’s tone().',
    },
  },
  {
    id: 'pick-a-speaker',
    topic,
    title: 'Pick a speaker',
    summary:
      'A speaker is a coil of wire. A 4 Ω, 8 Ω or 16 Ω one needs a resistor so the 555 can drive it.',
    complete:
      'Your speaker plays a note. The 100 Ω resistor limits the current, so the timer can drive the coil. A 4 Ω speaker would take more current, and a 16 Ω one less, because the coil is the only thing that limits it. The speaker size changes how loud it is, not how high the note is.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 100e-9),
      res('series', 'out', 'speaker-a', 100),
      part('speaker', 'speaker-16ohm', { positive: 'speaker-a', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'The 555 timer is ready and makes a note. Add a **resistor** from the timer’s output (pin 3) to a free column. Select it and set **Resistance** to 100 Ω.',
        add: ['series'],
        check: [
          exists('needs-resistor', 'resistor', 1, { resistance: { min: 90, max: 110 } }),
          noShort(),
          sameNet(
            'resistor-not-on-output',
            pin('resistor', '1', { resistance: { min: 90, max: 110 } }),
            pin('timer-555', '3'),
          ),
        ],
        play: [{ set: ['series', 'resistance', 100] }],
      },
      {
        id: 'add-speaker',
        text: 'Add a **speaker** from the resistor’s free leg to the − rail. A **16 Ω speaker** is a good start. A **4 Ω speaker**, a **mini speaker** or the plain speaker will do too. Its + leg goes to the resistor. Press **Run**.',
        add: ['speaker'],
        check: [
          exists('needs-speaker', SPEAKER),
          series(
            'speaker-not-in-chain',
            [{ kind: 'resistor' }, SPEAKER],
            pin('timer-555', '3'),
            MINUS,
          ),
          toggles(
            SWING,
            (band, reason, window) => current(reason, SPEAKER, band, { window }),
            0.004,
            0.012,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer and set it to 100 Ω.',
      'short-circuit': SHORT,
      'resistor-not-on-output':
        'One leg of the resistor must share a column with the timer’s output, pin 3.',
      'needs-speaker': 'Drag a **speaker** from the **Parts** drawer.',
      'speaker-not-in-chain':
        'The chain must go: pin 3, the resistor, the speaker’s + leg, the speaker’s − leg, the − rail.',
      'keep-running': KEEP_RUNNING,
      'no-sound':
        'Hardly any current flows in the speaker. Check the speaker’s legs and the resistor.',
      'stuck-on': 'Current flows all the time. Check that the timer has its capacitor.',
    },
    deeper: {
      'coil-and-resistor':
        'At DC a speaker is just its coil. The 100 Ω resistor and the 16 Ω coil are in series, so when the output is high\n\n$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$\n\nA 4 Ω speaker would take about 41 mA here. The resistor does most of the limiting, so a small coil on its own would pull too much current from the timer.',
    },
  },
  {
    id: 'pick-a-piezo-disc',
    topic,
    title: 'Pick a piezo disc',
    summary:
      'A piezo disc needs almost no current. A 555 timer can drive a piezo tweeter or a large piezo disc with no transistor at all.',
    complete:
      'Both discs sound from the timer’s output. A piezo disc is a crystal that bends when the voltage changes, so it takes almost no current. The large disc has more crystal and gives a deeper, louder note than the tweeter.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 3300, 100e-9),
      part('piezo', 'piezo-tweeter', { positive: 'out', negative: '-' }),
      part('second', 'large-piezo-disc', { positive: 'out', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-piezo',
        text: 'The 555 timer is ready. Add a **piezo disc** from the timer’s output (pin 3) to the − rail. A **piezo tweeter** is a good start. Press **Run**.',
        add: ['piezo'],
        check: [
          exists('needs-piezo', PIEZO),
          noShort(),
          sameNet('piezo-not-on-output', pin(PIEZO, 'positive'), pin('timer-555', '3')),
          sameNet('piezo-not-to-minus', pin(PIEZO, 'negative'), MINUS),
          toggles(
            SWING,
            (band, reason, window) => voltage(reason, PIEZO, band, { window }),
            0.5,
            3,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
      {
        id: 'add-second',
        text: 'Add a **large piezo disc** beside the first, with its legs in the same two columns. Both discs share the timer’s signal. Press **Run**.',
        add: ['second'],
        check: [
          exists('needs-second', PIEZO, 2),
          parallel('discs-not-parallel', [PIEZO, PIEZO]),
          sameNet('second-not-to-minus', pin(PIEZO, 'negative'), MINUS),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-piezo': 'Drag a **piezo disc**, such as a piezo tweeter, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'piezo-not-on-output': 'The disc’s + leg must share a column with the timer’s pin 3.',
      'piezo-not-to-minus': 'The disc’s − leg must go to the − rail.',
      'keep-running': KEEP_RUNNING,
      'no-sound': 'The disc never gets a high voltage. Check that it is on pin 3.',
      'stuck-on': 'The disc’s voltage never drops. Check the timer’s capacitor.',
      'needs-second': 'Drag a second **piezo disc** from the **Parts** drawer.',
      'discs-not-parallel': 'The two discs must share the same two columns.',
      'second-not-to-minus': 'The second disc’s − leg must reach the − rail too.',
    },
    deeper: {
      'a-tiny-capacitor':
        'A piezo disc acts like a small capacitor that also bends. The large disc has about 60 nF and the tweeter less. The 555 charges and empties that capacitance, so only a tiny current flows. That is why no transistor is needed.',
    },
  },
  {
    id: 'listen-with-headphones',
    topic,
    title: 'Listen with headphones',
    summary:
      'Earphones and headphones are so sensitive that a weak signal is enough. A resistor keeps the 555 safe.',
    complete:
      'You can hear the note in your headphones. The 1 kΩ resistor keeps the current low, about 5 mA, which is plenty for a 16 Ω headphone coil. A buzzer would stay silent with so little. A coil that light makes sound even from a small push.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 15000, 100e-9),
      res('series', 'out', 'ear', 1000),
      part('phones', 'headphones', { positive: 'ear', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-resistor',
        text: 'The 555 timer is ready and makes a note. Add a **resistor** from the timer’s output (pin 3) to a free column. Its 1 kΩ value is just right.',
        add: ['series'],
        check: [
          exists('needs-resistor', 'resistor', 1, { resistance: { min: 900, max: 1100 } }),
          noShort(),
          sameNet(
            'resistor-not-on-output',
            pin('resistor', '1', { resistance: { min: 900, max: 1100 } }),
            pin('timer-555', '3'),
          ),
        ],
        play: [{ set: ['series', 'resistance', 1000] }],
      },
      {
        id: 'add-phones',
        text: 'Add **headphones** from the resistor’s free leg to the − rail. An **earphone** will do too. The + leg goes to the resistor. Press **Run**.',
        add: ['phones'],
        check: [
          exists('needs-phones', EARPHONE),
          series('phones-not-in-chain', ['resistor', EARPHONE], pin('timer-555', '3'), MINUS),
          toggles(
            SWING,
            (band, reason, window) => current(reason, EARPHONE, band, { window }),
            0.001,
            0.003,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-resistor': 'Drag a **resistor** from the **Parts** drawer. Its value is 1 kΩ.',
      'short-circuit': SHORT,
      'resistor-not-on-output':
        'One leg of the resistor must share a column with the timer’s output, pin 3.',
      'needs-phones': 'Drag **headphones** or an **earphone** from the **Parts** drawer.',
      'phones-not-in-chain':
        'The chain must go: pin 3, the resistor, the headphones’ + leg, the headphones’ − leg, the − rail.',
      'keep-running': KEEP_RUNNING,
      'no-sound': 'Hardly any current flows. Check the headphones’ legs and the resistor.',
      'stuck-on': 'Current flows all the time. Check that the timer has its capacitor.',
    },
    deeper: {
      'sensitive-coil':
        'Headphones are 16 Ω and an earphone is about 32 Ω. With the 1 kΩ resistor the current is\n\n$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$\n\nThe voltage across the headphones is only about 70 mV. A coil that light moves a tiny cone, which is all your ear needs.',
    },
  },
  {
    id: 'play-a-sound-module',
    topic,
    title: 'Play a sound module',
    summary:
      'A sound module plays all by itself when it has power. A music box, a siren or a bell only needs a supply and a switch.',
    complete:
      'The module plays while the switch is on. These modules have the tune or the sound built in. VCC gives them power, GND completes the loop, and the switch turns them on and off. Swap in a siren, a clock chime or a phone ringer and the Circuit stays the same.',
    supply: FIVE_VOLTS,
    parts: [
      toggle('switch', '+', 'on', true),
      part('module', 'music-box', { vcc: 'on', gnd: '-' }),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'Add a **sound module**. A **music box** is a good start. A **tone module**, a **siren module**, an **electric bell**, a **phone ringer** or a **clock chime module** will do too. Its GND leg goes by the black wire. Leave its VCC leg in a column of its own for now.',
        add: ['module'],
        check: [
          exists('needs-module', SOUND_MODULE),
          noShort(),
          sameNet('module-ground', pin(SOUND_MODULE, 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-switch',
        text: 'Add a **toggle switch** from the red wire to the module’s VCC leg. Press **Run**. Select the switch and turn it **on**. The module starts to play.',
        add: ['switch'],
        check: [
          exists('needs-switch', 'toggle-switch'),
          series('switch-not-in-chain', ['toggle-switch'], PLUS, pin(SOUND_MODULE, 'vcc')),
          current('module-current', SOUND_MODULE, { min: 0.005 }, { tooLow: 'module-silent' }),
        ],
        play: [{ set: ['switch', 'on', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **sound module**, such as a music box, from the **Parts** drawer.',
      'short-circuit': SHORT,
      'module-ground': 'The module’s GND leg must share a column with the black wire.',
      'needs-switch': 'Drag a **toggle switch** from the **Parts** drawer.',
      'switch-not-in-chain':
        'The switch goes between the red wire and the module’s VCC leg. One switch leg shares a column with each.',
      'module-current': 'The module is not getting the right current yet.',
      'module-silent': 'No current flows. Select the switch and turn it **on**.',
    },
    deeper: {
      'inside-the-module':
        'Each module is a tiny board with its own chip. It plays the same sound as long as it has power. Inside, a resistor-like load draws a steady current. At 5 V a module with a 250 Ω load takes about\n\n$$ I = 5 V / 250 Ω = 20 mA $$\n\nSo a switch and a small battery are all it needs.',
    },
  },
  {
    id: 'trigger-a-sound-module',
    topic,
    title: 'Trigger a sound module',
    summary:
      'Some modules wait for a trigger. A press of a button makes a sound effects module or a drum play once.',
    complete:
      'The module plays once when you press the button. While the button is up, a weak resistor inside the module holds TRIG at 0 V. Pressing the button joins TRIG to + so it goes high, and the module starts its sound. A doorbell chime, a drum, a kick drum pad or a laser module all work the same way.',
    supply: FIVE_VOLTS,
    parts: [
      part('effects', 'sound-effects-module', { vcc: '+', gnd: '-', trig: 'trig' }),
      button('button', '+', 'trig'),
    ],
    steps: [
      {
        id: 'add-module',
        text: 'Add a **triggered sound module**. A **sound effects module** is a good start. A **doorbell chime**, a **drum module**, a **kick drum pad** or a **laser sound module** will do too. Its VCC leg goes to the red wire and its GND leg to the black wire. Leave its TRIG leg in a column of its own for now.',
        add: ['effects'],
        check: [
          exists('needs-module', TRIGGERED_MODULE),
          noShort(),
          sameNet('module-power', pin(TRIGGERED_MODULE, 'vcc'), PLUS),
          sameNet('module-ground', pin(TRIGGERED_MODULE, 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the red wire to the module’s TRIG leg. Press **Run**, then select the button and use **Press and hold**.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          netVoltage('trigger-low', pin(TRIGGERED_MODULE, 'trig'), { min: 4 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
      },
    ],
    hints: {
      'needs-module': 'Drag a **triggered sound module** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'module-power': 'The module’s VCC leg must share a column with the red wire.',
      'module-ground': 'The module’s GND leg must share a column with the black wire.',
      'needs-button': 'Drag a **push button** from the **Parts** drawer.',
      'trigger-low':
        'The trigger is still low. Hold the button down with **Press and hold**, and check that it joins + to the TRIG leg.',
    },
    deeper: {
      'edge-trigger':
        'These modules start on the rising edge, the moment TRIG goes from low to high. Then they play to the end, even if you let go at once. The weak resistor inside holds TRIG at 0 V, so the input never floats and the module never plays by itself.',
    },
  },
  {
    id: 'pick-a-melody-chip',
    topic,
    title: 'Pick a melody chip',
    summary:
      'A melody chip stores a tune and plays it on its own. The UM66 plays Jingle Bells, and the UM3481 plays Ode to Joy.',
    complete:
      'Your chip plays its tune. It stores the song inside and sends each note to the piezo as a fast on and off signal. Both chips need only three legs, so they fit in a musical card. They run from 3 V: more than about 4.5 V would damage them.',
    supply: { def: 'battery', settings: { voltage: 3 } },
    parts: [
      part('melody', 'melody-ic-ode', { out: 'tune', vdd: '+', vss: '-' }),
      part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'The battery gives 3 V, like a coin cell in a card. Add a **melody chip**. The **melody IC (UM3481)** plays Ode to Joy. The **melody IC (UM66)** will do too. Its VDD leg goes to + and its VSS leg goes to −.',
        add: ['melody'],
        check: [
          exists('needs-chip', MELODY_CHIP),
          noShort(),
          sameNet('chip-power', pin(MELODY_CHIP, 'vdd'), PLUS),
          sameNet('chip-ground', pin(MELODY_CHIP, 'vss'), MINUS),
        ],
      },
      {
        id: 'add-piezo',
        text: 'Add a **piezo disc** from the chip’s OUT leg to the − rail. Press **Run** and turn on sound.',
        add: ['piezo'],
        check: [
          exists('needs-piezo', 'piezo-disc'),
          sameNet('piezo-not-on-out', pin('piezo-disc', 'positive'), pin(MELODY_CHIP, 'out')),
          toggles(
            SWING,
            (band, reason, window) => voltage(reason, 'piezo-disc', band, { window }),
            0.5,
            2.5,
            0.1,
          ),
        ],
        play: [{ run: 0.4 }],
      },
    ],
    hints: {
      'needs-chip': 'Drag a **melody IC** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'chip-power': 'The chip’s VDD leg must go to the + rail.',
      'chip-ground': 'The chip’s VSS leg must go to the − rail.',
      'needs-piezo': 'Drag a **piezo disc** from the **Parts** drawer.',
      'piezo-not-on-out': 'The piezo’s + leg must share a column with the chip’s OUT leg.',
      'keep-running': KEEP_RUNNING,
      'no-sound': 'The piezo gets no signal. Check the chip’s legs and the piezo’s + leg.',
      'stuck-on': 'The piezo’s voltage never drops. Check that its − leg goes to the − rail.',
    },
    deeper: {
      'same-chip-new-tune':
        'The two chips are the same design with a different tune burned in. The UM3481 plays a little faster, at about 180 beats a minute. Each takes about 0.1 mA, so a coin cell can run them for days.',
    },
  },
  {
    id: 'play-a-keyboard',
    topic,
    title: 'Play a keyboard',
    summary:
      'A keyboard module has eight keys. Wire a button from + to a key pin, and that key plays its note.',
    complete:
      'Pressing a button joins its key pin to +, and the module plays that note. K1 plays C and K3 plays E. A weak resistor inside each key holds it at 0 V until you press. Wire up all eight keys and you have a small piano.',
    supply: FIVE_VOLTS,
    parts: [
      part('keyboard', 'keyboard-module', { vcc: '+', gnd: '-', k1: 'key-c', k3: 'key-e' }),
      button('c-button', '+', 'key-c'),
      button('e-button', '+', 'key-e'),
    ],
    steps: [
      {
        id: 'add-keyboard',
        text: 'Add a **keyboard module**. Its VCC leg goes to the red wire and its GND leg to the black wire. Its key legs can go in columns of their own for now.',
        add: ['keyboard'],
        check: [
          exists('needs-keyboard', 'keyboard-module'),
          noShort(),
          sameNet('keyboard-power', pin('keyboard-module', 'vcc'), PLUS),
          sameNet('keyboard-ground', pin('keyboard-module', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-c-key',
        text: 'Add a **push button** from the red wire to the keyboard’s **K1** leg. Press **Run**, then select the button and use **Press and hold**. The module plays C.',
        add: ['c-button'],
        check: [
          exists('needs-c-button', 'push-button'),
          netVoltage('c-key-low', pin('keyboard-module', 'k1'), { min: 4 }),
        ],
        play: [{ stimulus: ['c-button', 'pressed', true] }, { run: 0.2 }],
      },
      {
        id: 'add-e-key',
        text: 'Add a second **push button** from the red wire to the **K3** leg. Press **Run** and hold this button: the module plays E.',
        add: ['e-button'],
        check: [
          exists('needs-e-button', 'push-button', 2),
          netVoltage('e-key-low', pin('keyboard-module', 'k3'), { min: 4 }),
        ],
        play: [{ stimulus: ['e-button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-keyboard': 'Drag a **keyboard module** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'keyboard-power': 'The module’s VCC leg must share a column with the red wire.',
      'keyboard-ground': 'The module’s GND leg must share a column with the black wire.',
      'needs-c-button': 'Drag a **push button** from the **Parts** drawer.',
      'c-key-low':
        'The K1 key is still low. Hold the button down with **Press and hold**, and check that it joins + to K1.',
      'needs-e-button': 'Drag a second **push button** from the **Parts** drawer.',
      'e-key-low':
        'The K3 key is still low. Hold the second button down, and check that it joins + to K3.',
    },
    deeper: {
      'eight-keys':
        'The eight keys play C, D, E, F, G, A, B and high C. Select the module and change **Octave** to play higher or lower. Press two keys at once and the module plays just one note, as a simple synth does.',
    },
  },
  {
    id: 'step-through-notes',
    topic,
    title: 'Step through notes',
    summary:
      'A step sequencer plays the next of eight notes on each tick of a clock. A slow 555 makes the ticks.',
    complete:
      'The sequencer plays a new note on every tick. Each rising edge on CLK moves it on one step, and after eight it starts again. The 555 sets the speed: a slower clock plays a slower tune. Change **Pattern** to hear a bassline.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('clock', 'tick', 10000, 68000, 2.2e-6),
      part('sequencer', 'step-sequencer', { vcc: '+', gnd: '-', clk: 'tick' }),
    ],
    steps: [
      {
        id: 'add-sequencer',
        text: 'A 555 clock is ready and ticks about four times a second. Add a **step sequencer**. Its VCC leg goes to the red wire and its GND leg to the black wire. Its CLK leg goes to the 555’s output, pin 3.',
        add: ['sequencer'],
        check: [
          exists('needs-sequencer', 'step-sequencer'),
          noShort(),
          sameNet('sequencer-power', pin('step-sequencer', 'vcc'), PLUS),
          sameNet('sequencer-ground', pin('step-sequencer', 'gnd'), MINUS),
          sameNet('clock-not-on-output', pin('step-sequencer', 'clk'), pin('timer-555', '3')),
        ],
      },
      {
        id: 'run-it',
        text: 'Press **Run**. Each tick plays the next note. Then select the sequencer and set **Pattern** to bassline.',
        check: [
          exists('needs-bassline', 'step-sequencer', 1, { pattern: { oneOf: ['bassline'] } }),
          toggles(
            SWING,
            (band, reason, window) =>
              netVoltage(reason, pin('step-sequencer', 'clk'), band, { window }),
            0.5,
            3,
            1,
          ),
        ],
        play: [{ set: ['sequencer', 'pattern', 'bassline'] }, { run: 1 }],
        tip: 'Press **Run**, then select the sequencer and set **Pattern** to bassline.',
      },
    ],
    hints: {
      'needs-sequencer': 'Drag a **step sequencer** from the **Parts** drawer.',
      'short-circuit': SHORT,
      'sequencer-power': 'The sequencer’s VCC leg must share a column with the red wire.',
      'sequencer-ground': 'The sequencer’s GND leg must share a column with the black wire.',
      'clock-not-on-output': 'The CLK leg must share a column with the 555’s output, pin 3.',
      'needs-bassline': 'Select the sequencer and set **Pattern** to bassline.',
      'keep-running': KEEP_RUNNING,
      'no-sound': 'The clock never goes high. Check the sequencer’s CLK leg is on pin 3.',
      'stuck-on': 'The clock never goes low. Keep the Circuit running a little longer.',
    },
    deeper: {
      'tempo-from-the-clock':
        'The 555 clock runs at about\n\n$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$\n\nSo the sequencer plays about four notes a second. Use a smaller capacitor for a faster tune.',
    },
  },
];
