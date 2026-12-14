/** Missions: Sound and music. */
import { astable555, button, cap, npn, part, pot, res } from '../templates/specs/parts';
import {
  current,
  exists,
  MINUS,
  netVoltage,
  noShort,
  pin,
  PLUS,
  sameNet,
  series,
  toggles,
  voltage,
  type MissionSpec,
} from './types';

const topic = 'sound-and-music';
const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;
const ONE_K = { resistance: { min: 900, max: 1100 } };

/** Readings that go up and down during a Run: a note being played. */
const SWING = { keepRunning: 'keep-running', neverOn: 'no-sound', neverOff: 'stuck-on' };
const KEEP_RUNNING = 'Keep the Circuit running a little longer.';

export const SOUND: MissionSpec[] = [
  {
    id: 'beep-with-a-piezo',
    topic,
    title: 'Beep with a piezo',
    summary:
      'A 555 timer flips its output on and off very fast. A piezo disc turns that into a beep.',
    complete:
      'Your piezo beeps. The 555 timer turns its output on and off about 1900 times a second. Each flip makes the piezo disc bend a tiny bit, and that pushes the air. Your ear hears the pushes as a high note.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 3300, 100e-9, { ceramicCap: true }),
      part('piezo', 'piezo-disc', { positive: 'out', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-capacitor',
        text: 'The 555 timer and its two resistors are ready. The timer still needs its timing part. Add a **ceramic capacitor** from the timer’s pins 2 and 6 to the − rail. Its 100 nF is just right.',
        add: ['timer-c'],
        check: [
          exists('needs-capacitor', 'ceramic-capacitor'),
          noShort(),
          series('capacitor-not-on-timer', ['ceramic-capacitor'], pin('timer-555', '6'), MINUS),
        ],
      },
      {
        id: 'add-piezo',
        text: 'Now add a **piezo disc** from the timer’s output (pin 3) to the − rail. Press **Run**, and turn on sound if you like.',
        add: ['piezo'],
        check: [
          exists('needs-piezo', 'piezo-disc'),
          sameNet('piezo-not-on-output', pin('piezo-disc', 'positive'), pin('timer-555', '3')),
          sameNet('piezo-not-to-minus', pin('piezo-disc', 'negative'), MINUS),
          toggles(
            SWING,
            (band, reason, window) => voltage(reason, 'piezo-disc', band, { window }),
            0.5,
            4,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-capacitor': 'Drag a ceramic capacitor from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'capacitor-not-on-timer':
        'One leg of the capacitor must share a column with the Wire from pins 2 and 6. The other leg goes to the − rail.',
      'needs-piezo': 'Drag a piezo disc from the **Parts** drawer.',
      'piezo-not-on-output':
        'The piezo’s + leg must share a column with the timer’s output, pin 3.',
      'piezo-not-to-minus': 'The piezo’s − leg must go to the − rail.',
      'keep-running': KEEP_RUNNING,
      'no-sound':
        'The piezo never gets a high voltage. Check the capacitor, and that the piezo is on pin 3.',
      'stuck-on':
        'The piezo’s voltage never drops. The timer is not flipping. Check the capacitor on pins 2 and 6.',
    },
    deeper: {
      'the-note':
        'The 555 makes a square wave. Its frequency is about\n\n$$ f = 1.44 / ((R1 + 2 × R2) × C) $$\n\nWith 1 kΩ, 3.3 kΩ and 100 nF that is about 1900 Hz. A piezo disc is a thin crystal on a metal plate. A voltage makes the crystal bend, so it can turn a fast square wave into sound with almost no current.',
    },
  },
  {
    id: 'drive-a-speaker',
    topic,
    title: 'Drive a speaker',
    summary:
      'A speaker needs far more current than a 555 timer should give. Let a transistor do the heavy lifting.',
    complete:
      'Your speaker plays a note. The 555 timer only sends a small current into the transistor’s base. The transistor switches a much bigger current through the speaker, hundreds of times a second.',
    supply: FIVE_VOLTS,
    parts: [
      ...astable555('timer', 'out', 1000, 10000, 100e-9),
      res('base-resistor', 'out', 'base', 1000),
      npn('transistor', 'cone', 'base'),
      res('speaker-resistor', '+', 'speaker-a', 47),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: 'cone' }),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'The 555 timer is already set up to make a note. Add an **NPN transistor**. Its base goes to the 1 kΩ resistor from the timer’s output. Its emitter goes to the − rail.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'npn-transistor'),
          noShort(),
          series(
            'base-not-to-timer',
            [{ kind: 'resistor', settings: ONE_K }, 'npn-transistor'],
            pin('timer-555', '3'),
            MINUS,
          ),
          sameNet('emitter-not-to-minus', pin('npn-transistor', 'emitter'), MINUS),
        ],
      },
      {
        id: 'add-speaker',
        text: 'Add the **speaker** between the 47 Ω resistor and the transistor’s collector. Its + leg goes to the resistor. Press **Run** and turn on sound.',
        add: ['speaker'],
        check: [
          exists('needs-speaker', 'speaker'),
          series(
            'speaker-not-in-chain',
            [{ kind: 'resistor', settings: { resistance: { max: 100 } } }, 'speaker'],
            PLUS,
            pin('npn-transistor', 'collector'),
          ),
          toggles(
            SWING,
            (band, reason, window) => current(reason, 'speaker', band, { window }),
            0.005,
            0.04,
            0.1,
          ),
        ],
        play: [{ run: 0.3 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag an NPN transistor from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'base-not-to-timer':
        'The transistor’s base (the middle leg) must share a column with the free end of the 1 kΩ resistor from pin 3.',
      'emitter-not-to-minus': 'The transistor’s emitter (E) must go to the − rail.',
      'needs-speaker': 'Drag a speaker from the **Parts** drawer.',
      'speaker-not-in-chain':
        'The chain must go: + rail, 47 Ω resistor, speaker + leg, speaker − leg, transistor collector. Check the speaker is the right way round.',
      'keep-running': KEEP_RUNNING,
      'no-sound':
        'Hardly any current flows in the speaker. Check the transistor’s legs: emitter to −, collector to the speaker.',
      'stuck-on':
        'Current flows all the time, so the speaker only clicks. Check that the base gets its signal from the timer.',
    },
    deeper: {
      'why-a-transistor':
        'An 8 Ω speaker on 5 V would want over half an amp. A 555 output can give about 200 mA at most, and it gets hot doing it. Here the timer gives only about 4 mA into the base:\n\n$$ I_B ≈ (5 − 0.7) / 1000 ≈ 4 mA $$\n\nThe transistor multiplies that, and the 47 Ω resistor caps the speaker current at about 90 mA.',
    },
  },
  {
    id: 'amplify-a-whisper',
    topic,
    title: 'Amplify a whisper',
    summary: 'An LM386 amplifier chip makes a tiny signal big enough to drive a speaker.',
    complete:
      'Your amplifier works. The divider makes the 555 signal tiny, about 0.1 V. The LM386 makes it about 20 times bigger. The capacitor lets the sound through but blocks the steady voltage, so the speaker only gets the note.',
    parts: [
      ...astable555('timer', 'out', 1000, 15000, 100e-9),
      res('divider-top', 'out', 'signal', 47000),
      res('divider-bottom', 'signal', '-', 1000),
      part('amplifier', 'audio-amplifier', {
        '2': '-',
        '3': 'signal',
        '4': '-',
        '5': 'amp-out',
        '6': '+',
      }),
      cap('coupling', 'amp-out', 'speaker-a', 220e-6),
      part('speaker', 'speaker', { positive: 'speaker-a', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-amplifier',
        text: 'The 555 makes a note, and two resistors shrink it to a whisper. Add the **audio amplifier (LM386)**. Pin 3 is its input: it goes to the middle of the two resistors. Pin 6 goes to + and pins 2 and 4 to −.',
        add: ['amplifier'],
        check: [
          exists('needs-amplifier', 'audio-amplifier'),
          noShort(),
          sameNet('amp-power', pin('audio-amplifier', '6'), PLUS),
          sameNet('amp-ground', pin('audio-amplifier', '4'), MINUS),
          sameNet(
            'amp-input',
            pin('audio-amplifier', '3'),
            pin('resistor', '1', { resistance: { min: 900, max: 1100 } }),
          ),
        ],
      },
      {
        id: 'add-capacitor',
        text: 'Add a **capacitor** with its + leg on the amplifier’s output, pin 5. Select it and set its **Capacitance** to 220 µF.',
        add: ['coupling'],
        check: [
          exists('needs-capacitor', 'capacitor', 1, { capacitance: { min: 100e-6 } }),
          sameNet(
            'capacitor-not-on-output',
            pin('capacitor', 'positive', { capacitance: { min: 100e-6 } }),
            pin('audio-amplifier', '5'),
          ),
        ],
        play: [{ set: ['coupling', 'capacitance', 220e-6] }],
      },
      {
        id: 'add-speaker',
        text: 'Add the **speaker** from the capacitor’s − leg to the − rail. Press **Run** and turn on sound.',
        add: ['speaker'],
        check: [
          exists('needs-speaker', 'speaker'),
          series(
            'speaker-not-after-capacitor',
            ['capacitor', 'speaker'],
            pin('audio-amplifier', '5'),
            MINUS,
          ),
          toggles(
            SWING,
            (band, reason, window) =>
              netVoltage(reason, pin('speaker', 'positive'), band, { window }),
            -0.2,
            0.2,
            0.1,
          ),
        ],
        play: [{ run: 0.4 }],
      },
    ],
    hints: {
      'needs-amplifier': 'Drag an audio amplifier (LM386) from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'amp-power': 'Pin 6 of the amplifier must go to the + rail.',
      'amp-ground': 'Pin 4 of the amplifier must go to the − rail.',
      'amp-input':
        'Pin 3, the input, must share a column with the middle of the 47 kΩ and 1 kΩ resistors.',
      'needs-capacitor':
        'Add a capacitor and set its **Capacitance** to 220 µF. A small one would block the low notes.',
      'capacitor-not-on-output':
        'The capacitor’s + leg must share a column with pin 5, the output.',
      'needs-speaker': 'Drag a speaker from the **Parts** drawer.',
      'speaker-not-after-capacitor':
        'The speaker goes from the capacitor’s − leg to the − rail, with its + leg on the capacitor.',
      'keep-running': KEEP_RUNNING,
      'no-sound':
        'The speaker gets hardly any signal. Check the amplifier’s input and output pins.',
      'stuck-on': 'The speaker’s voltage never falls. Check the timer and the capacitor.',
    },
    deeper: {
      gain: 'The divider passes only 1 part in 48 of the 555 signal:\n\n$$ 5 V × 1 / (47 + 1) ≈ 0.1 V $$\n\nWith pins 1 and 8 left open, the LM386 has a gain of 20, so about 2 V reaches the speaker. Its output sits at half the supply, about 4.5 V. The capacitor blocks that steady part, which would only heat the speaker.',
    },
  },
  {
    id: 'musical-card',
    topic,
    title: 'Musical card',
    summary: 'A tiny melody chip and a piezo disc play a tune, like a birthday card.',
    complete:
      'Your card plays a tune. The chip stores the song. It sends each note to the piezo as a fast on and off signal, and changes the speed for each new note.',
    supply: { def: 'battery', settings: { voltage: 3 } },
    parts: [
      part('melody', 'melody-ic', { out: 'tune', vdd: '+', vss: '-' }),
      part('piezo', 'piezo-disc', { positive: 'tune', negative: '-' }),
    ],
    steps: [
      {
        id: 'add-chip',
        text: 'The battery gives 3 V, like a coin cell in a card. Add a **melody IC (UM66)**. Its VDD leg goes to + and its VSS leg goes to −.',
        add: ['melody'],
        check: [
          exists('needs-chip', 'melody-ic'),
          noShort(),
          sameNet('chip-power', pin('melody-ic', 'vdd'), PLUS),
          sameNet('chip-ground', pin('melody-ic', 'vss'), MINUS),
        ],
      },
      {
        id: 'add-piezo',
        text: 'Add a **piezo disc** from the chip’s OUT leg to the − rail. Press **Run** and turn on sound.',
        add: ['piezo'],
        check: [
          exists('needs-piezo', 'piezo-disc'),
          sameNet('piezo-not-on-out', pin('piezo-disc', 'positive'), pin('melody-ic', 'out')),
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
      'needs-chip': 'Drag a melody IC (UM66) from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'chip-power': 'The chip’s VDD leg must go to the + rail.',
      'chip-ground': 'The chip’s VSS leg must go to the − rail.',
      'needs-piezo': 'Drag a piezo disc from the **Parts** drawer.',
      'piezo-not-on-out': 'The piezo’s + leg must share a column with the chip’s OUT leg.',
      'keep-running': KEEP_RUNNING,
      'no-sound': 'The piezo gets no signal. Check the chip’s legs and the piezo’s + leg.',
      'stuck-on': 'The piezo’s voltage never drops. Check the piezo’s − leg goes to the − rail.',
    },
    deeper: {
      'low-power':
        'The UM66 draws only about 0.1 mA, so a coin cell can play it for days. It must run from about 1.5 V to 4.5 V: more than that would damage it. That is why this Circuit uses 3 V and no resistor at all.',
    },
  },
  {
    id: 'press-for-ding-dong',
    topic,
    title: 'Press for ding-dong',
    summary: 'A doorbell chime plays when its trigger input goes high. A push button does the job.',
    complete:
      'Your doorbell works. While the button is up, a resistor inside the chime holds its trigger low. Pressing the button joins the trigger to + so it goes high, and the chime plays ding-dong.',
    supply: FIVE_VOLTS,
    parts: [
      part('chime', 'doorbell-chime', { vcc: '+', gnd: '-', trig: 'trig' }),
      button('button', '+', 'trig'),
    ],
    steps: [
      {
        id: 'add-chime',
        text: 'Add a **doorbell chime**. Its VCC leg goes to + and its GND leg goes to −. Its TRIG leg can go in a column of its own for now.',
        add: ['chime'],
        check: [
          exists('needs-chime', 'doorbell-chime'),
          noShort(),
          sameNet('chime-power', pin('doorbell-chime', 'vcc'), PLUS),
          sameNet('chime-ground', pin('doorbell-chime', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-button',
        text: 'Add a **push button** from the + rail to the chime’s TRIG leg. Press **Run**, then select the button and use **Press and hold**.',
        add: ['button'],
        check: [
          exists('needs-button', 'push-button'),
          netVoltage('trigger-low', pin('doorbell-chime', 'trig'), { min: 4 }),
        ],
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.2 }],
      },
    ],
    hints: {
      'needs-chime': 'Drag a doorbell chime from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'chime-power': 'The chime’s VCC leg must go to the + rail.',
      'chime-ground': 'The chime’s GND leg must go to the − rail.',
      'needs-button': 'Drag a push button from the **Parts** drawer.',
      'trigger-low':
        'The trigger is still low. Hold the button down with **Press and hold**, and check that it joins + to the TRIG leg.',
    },
    deeper: {
      'one-press':
        'The chime starts on the rising edge, the moment TRIG goes from low to high. After that it plays to the end, even if you let go at once. Inside, a weak resistor pulls TRIG down to 0 V, so the input never floats and plays by itself.',
    },
  },
  {
    id: 'one-volt-an-octave',
    topic,
    title: 'One volt, one octave',
    summary: 'A VCO plays a note set by the voltage on its CV pin. A knob sets the voltage.',
    complete:
      'You played a note with a voltage. At 0 V the VCO plays a low C. Each extra volt on CV makes the note one octave higher, so 1 V plays the next C up.',
    supply: FIVE_VOLTS,
    parts: [
      part('vco', 'vco-module', { vcc: '+', gnd: '-', cv: 'cv' }),
      { ...pot('knob', '+', 'cv', '-', 10000), settings: { resistance: 10000, wiper: 0.8 } },
    ],
    steps: [
      {
        id: 'add-vco',
        text: 'Add a **VCO module**. VCC goes to + and GND goes to −. CV is the control input: leave it in a column of its own for now.',
        add: ['vco'],
        check: [
          exists('needs-vco', 'vco-module'),
          noShort(),
          sameNet('vco-power', pin('vco-module', 'vcc'), PLUS),
          sameNet('vco-ground', pin('vco-module', 'gnd'), MINUS),
        ],
      },
      {
        id: 'add-knob',
        text: 'Add a **potentiometer**: one end to +, the other end to −, and the middle leg to CV. Press **Run**. Select the knob and set **Knob position** to 0.8 for about 1 V.',
        add: ['knob'],
        check: [
          exists('needs-knob', 'potentiometer'),
          sameNet('wiper-not-to-cv', pin('potentiometer', 'wiper'), pin('vco-module', 'cv')),
          netVoltage(
            'cv-volts',
            pin('vco-module', 'cv'),
            { min: 0.7, max: 1.3 },
            {
              tooLow: 'cv-too-low',
              tooHigh: 'cv-too-high',
            },
          ),
        ],
        play: [{ run: 0.1 }, { set: ['knob', 'wiper', 0.8] }, { run: 0.1 }],
      },
    ],
    hints: {
      'needs-vco': 'Drag a VCO module from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'vco-power': 'The VCO’s VCC leg must go to the + rail.',
      'vco-ground': 'The VCO’s GND leg must go to the − rail.',
      'needs-knob': 'Drag a potentiometer from the **Parts** drawer.',
      'wiper-not-to-cv': 'The knob’s middle leg (the wiper) must share a column with CV.',
      'cv-volts': 'The CV voltage is not about 1 V yet.',
      'cv-too-low': 'CV is below 1 V. Move **Knob position** the other way a little.',
      'cv-too-high': 'CV is above 1 V. Move **Knob position** towards the end that gives less.',
    },
    deeper: {
      'volts-per-octave':
        'One volt per octave is how many music synthesisers talk to each other. An octave up doubles the frequency, so\n\n$$ f = f_0 × 2^V $$\n\nwhere f₀ is the note at 0 V. A twelfth of a volt, about 83 mV, is one semitone. The knob is a voltage divider, so it can give any voltage from 0 V to 5 V.',
    },
  },
  {
    id: 'door-alarm-mission',
    topic,
    title: 'Door alarm',
    summary: 'A magnet on a door keeps a reed switch closed. Open the door and an alarm sounds.',
    complete:
      'Your door alarm works. With the magnet close, the reed switch pulls the transistor’s base to 0 V, so the alarm is quiet. Open the door and the switch opens. The resistor lifts the base, and the transistor turns the alarm on.',
    supply: { def: 'battery', settings: { voltage: 12 } },
    parts: [
      res('pull-up', '+', 'base', 10000),
      part('reed', 'reed-switch', { '1': 'base', '2': '-' }),
      npn('transistor', 'sounder-low', 'base'),
      part('sounder', 'alarm-sounder', { vcc: '+', gnd: 'sounder-low' }),
    ],
    steps: [
      {
        id: 'add-transistor',
        text: 'The alarm sounder and a 10 kΩ resistor are ready. Add an **NPN transistor**. Its collector goes to the sounder’s GND leg, its base to the resistor, and its emitter to −. Press **Run**: with no switch yet, the alarm sounds.',
        add: ['transistor'],
        check: [
          exists('needs-transistor', 'npn-transistor'),
          noShort(),
          sameNet(
            'collector-not-to-sounder',
            pin('npn-transistor', 'collector'),
            pin('alarm-sounder', 'gnd'),
          ),
          sameNet('emitter-not-to-minus', pin('npn-transistor', 'emitter'), MINUS),
          series('base-not-to-resistor', ['resistor'], PLUS, pin('npn-transistor', 'base')),
          current('alarm-on', 'alarm-sounder', { min: 0.01 }),
        ],
        play: [{ run: 0.1 }],
      },
      {
        id: 'add-reed',
        text: 'Add a **reed switch** from the transistor’s base to the − rail. Press **Run**. Then select the reed switch and set **Magnet distance** to 5 mm, as if the door were shut. The alarm should go quiet.',
        add: ['reed'],
        check: [
          exists('needs-reed', 'reed-switch'),
          series('reed-not-on-base', ['reed-switch'], pin('npn-transistor', 'base'), MINUS),
          current('alarm-quiet', 'alarm-sounder', { max: 0.001 }),
        ],
        play: [{ run: 0.1 }, { stimulus: ['reed', 'magnetDistance', 5] }, { run: 0.1 }],
      },
    ],
    hints: {
      'needs-transistor': 'Drag an NPN transistor from the **Parts** drawer.',
      'short-circuit': 'The + and − rails are joined directly. Remove the Wire that joins them.',
      'collector-not-to-sounder':
        'The transistor’s collector (C) must share a column with the sounder’s GND leg.',
      'emitter-not-to-minus': 'The transistor’s emitter (E) must go to the − rail.',
      'base-not-to-resistor':
        'The transistor’s base (the middle leg) must share a column with the 10 kΩ resistor’s free end.',
      'alarm-on': 'The alarm is not sounding. Check the transistor’s three legs.',
      'needs-reed': 'Drag a reed switch from the **Parts** drawer.',
      'reed-not-on-base':
        'The reed switch goes from the transistor’s base to the − rail, so it can pull the base down.',
      'alarm-quiet':
        'The alarm still sounds. Bring the magnet close: set **Magnet distance** below 10 mm.',
    },
    deeper: {
      'fail-safe':
        'This alarm sounds when the switch is open, not when it closes. So a cut wire also sets it off. That is called **fail-safe**. The closed switch takes about 1.2 mA through the 10 kΩ resistor all the time:\n\n$$ I = 12 V / 10 kΩ = 1.2 mA $$',
    },
  },
];
