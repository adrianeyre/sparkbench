/** New Lessons: the 555 timer. */
import {
  button,
  cap,
  ceramic,
  diode,
  led,
  ledWithResistor,
  part,
  pot,
  res,
  toggle,
} from '../templates/specs/parts';
import type { PartSpec } from './types';
import type { Probe } from './probe';
import { LIT } from './probe';
import type { LessonSpec } from './types';

/** Times an LED (or any element) turned on after `from`. */
function turnOns(p: Probe, key: string, from = 0, above = LIT): number[] {
  const times: number[] = [];
  let on = false;
  for (const s of p.run.samples) {
    if (s.time < from) continue;
    const now = Math.abs(s.elements[key]?.current ?? 0) > above;
    if (now && !on) times.push(s.time);
    on = now;
  }
  return times;
}

/** Fraction of the time an LED was lit after `from`, weighted by sample time. */
function litFraction(p: Probe, key: string, from: number): number {
  let lit = 0;
  let total = 0;
  const samples = p.run.samples.filter((s) => s.time >= from);
  for (let i = 1; i < samples.length; i += 1) {
    const dt = samples[i]!.time - samples[i - 1]!.time;
    total += dt;
    if (Math.abs(samples[i - 1]!.elements[key]?.current ?? 0) > LIT) lit += dt;
  }
  return lit / total;
}

/** A 555 astable with Pin 5 left free: R1 from + to discharge, R2 on to the capacitor. */
const astable = (
  out: string,
  r1: number,
  r2: number,
  c: number,
  pins: Record<string, string> = {},
): PartSpec[] => [
  part('timer', 'timer-555', {
    '1': '-',
    '2': 'thr',
    '3': out,
    '4': '+',
    '6': 'thr',
    '7': 'dis',
    '8': '+',
    ...pins,
  }),
  res('r1', '+', 'dis', r1),
  res('r2', 'dis', 'thr', r2),
  cap('c1', 'thr', '-', c),
];

const blinkRate = (p: Probe, from: number, key = 'led/d') => {
  const on = turnOns(p, key, from);
  return (on.length - 1) / (on.at(-1)! - on[0]!);
};

export const TIMER_555: LessonSpec[] = [
  {
    id: '555-thresholds',
    topic: '555-timer',
    related: ['missions/555-blinker'],
    parts: [...astable('out', 1000, 10000, 22e-6), ...ledWithResistor('led', 'out', '-', 'red')],
    check(p) {
      p.at(0.5);
      let low = Infinity;
      let high = -Infinity;
      p.at(2);
      for (const s of p.run.samples) {
        if (s.time < 0.5) continue;
        const v = s.elements['c1/c']!.voltage;
        low = Math.min(low, v);
        high = Math.max(high, v);
      }
      p.near(low, 3, 0.08, 'lowest capacitor voltage');
      p.near(high, 6, 0.08, 'highest capacitor voltage');
    },
    words: `
## title

The 555's thirds

## summary

The 555 keeps its capacitor between one third and two thirds of the supply.

## overview

A 555 timer has eight pins. Two of them watch the timing capacitor. **Threshold** (pin 6) checks if the capacitor is too full. **Trigger** (pin 2) checks if it is too empty.

Inside the chip, three equal resistors split the supply into thirds. With 9 V, the marks are at 3 V and 6 V.

When the capacitor climbs to 6 V, the chip turns the output off. It also opens **Discharge** (pin 7), which drains the capacitor. When the capacitor falls to 3 V, the chip turns the output on again and shuts Discharge. So the voltage on the capacitor swings up and down between the two marks, again and again.

## components

- **Battery**: 9 V.
- **555 timer**: across the gap in the middle of the breadboard.
- **Resistor R1**: 1 kΩ, from + to Discharge.
- **Resistor R2**: 10 kΩ, from Discharge to the capacitor.
- **Capacitor C1**: 22 µF, the timing capacitor.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output, pin 3.

## circuit

Press **Run**. The LED blinks about three times a second.

Put the **Oscilloscope** on the capacitor. Its voltage looks like a row of shark fins. It never drops below 3 V, and never climbs above 6 V. The LED is on while it climbs, and off while it falls.

Now change the battery's **Voltage** to 6 V. The marks move to 2 V and 4 V, but the blink rate stays the same. The thirds grow and shrink with the supply.

## maths

The two marks are a third and two thirds of the supply:

$$ V_low = V / 3 = {{ battery.voltage / 3 : V }} $$

$$ V_high = 2 V / 3 = {{ 2 * battery.voltage / 3 : V }} $$

Right now the capacitor has {{ V(c1) }} across it.

## deeper:why-thirds

Because both thresholds are fixed fractions of the supply, the 555's timing does not depend on the supply voltage: a capacitor charging towards V crosses V/3 and 2V/3 at the same moments whatever V is. Charging from V/3 towards V, reaching 2V/3 means closing half the remaining gap, which takes RC ln 2 ≈ 0.693 RC. Discharging from 2V/3 towards 0 to reach V/3 is again halfway, so it also takes 0.693 RC. That is where the 0.693 in the 555's timing formulas comes from.
`,
  },
  {
    id: '555-duty-cycle',
    topic: '555-timer',
    parts: [
      ...astable('out', 4700, 10000, 47e-6),
      diode('steering', 'dis', 'thr'),
      ...ledWithResistor('led', 'out', '-', 'green'),
    ],
    check(p) {
      p.at(3);
      const duty = litFraction(p, 'led/d', 1);
      p.expect(duty > 0.2 && duty < 0.45, `duty cycle ${duty.toFixed(2)} should be under half`);
    },
    words: `
## title

Duty cycle

## summary

A diode lets a 555 make flashes that are shorter than the gaps between them.

## overview

The **duty cycle** is how much of each cycle the output is on. Half on and half off is a duty cycle of 50 %.

In a plain 555 blinker, the capacitor fills through R1 and R2, but empties through R2 alone. So the on time is always longer than the off time. The duty cycle is always more than 50 %.

A **diode** fixes this. It goes across R2. When the capacitor fills, the current takes the short cut through the diode and skips R2. When it empties, the diode blocks, so the current has to go back through R2. Now R1 sets the on time and R2 sets the off time, each on its own.

## components

- **Battery**: 9 V.
- **555 timer**: wired to blink.
- **Resistor R1**: 4.7 kΩ. It sets the on time.
- **Resistor R2**: 10 kΩ. It sets the off time.
- **Diode**: across R2. Its band points to the capacitor.
- **Capacitor C1**: 47 µF.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED gives short flashes with longer gaps. It is on for about a third of the time.

Make R1 bigger, say 10 kΩ. The flashes get longer, but the gaps stay the same. Make R2 smaller, say 2.2 kΩ. Now the gaps are short, and the LED is on most of the time.

## maths

The capacitor fills through R1 and the diode, and empties through R2:

$$ t_on ≈ 0.693 × R_1 × C = {{ 0.693 * r1.resistance * c1.capacitance : s }} $$

$$ t_off = 0.693 × R_2 × C = {{ 0.693 * r2.resistance * c1.capacitance : s }} $$

The duty cycle is the on time over the whole cycle:

$$ D = t_on / (t_on + t_off) = {{ r1.resistance / (r1.resistance + r2.resistance) }} $$

Times 100, that is the duty cycle as a percentage.

The real on time is a little longer, as the diode uses about 0.7 V.

## deeper:pwm

Duty cycle is the basis of pulse-width modulation (PWM). Run a 555 fast enough, say a few kilohertz, and an LED or motor responds to the average: an LED at 25 % duty looks about a quarter as bright. With a potentiometer whose wiper feeds the capacitor through two steering diodes, one end to the charge path and the other to the discharge path, you can vary the duty cycle from a few percent to nearly 100 % while the frequency stays almost constant, a classic 555 motor-speed or dimmer circuit.
`,
  },
  {
    id: '555-reset-pin',
    topic: '555-timer',
    related: ['missions/555-blinker'],
    parts: [
      ...astable('out', 1000, 10000, 22e-6, { '4': 'enable' }),
      toggle('switch', '+', 'enable'),
      res('pull-down', 'enable', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'yellow'),
    ],
    check(p) {
      p.at(1);
      p.expect(turnOns(p, 'led/d').length === 0, 'the LED stays dark while reset is low');
      p.set('switch', 'on', true);
      p.at(2.5);
      p.expect(turnOns(p, 'led/d', 1).length >= 3, 'the LED blinks once reset is high');
      p.set('switch', 'on', false);
      p.wait(0.05);
      p.at(3.5);
      p.expect(turnOns(p, 'led/d', 2.6).length === 0, 'it stops again when the switch is off');
    },
    words: `
## title

The 555 reset pin

## summary

Pin 4 of the 555 can stop it. Pull it low and the timer halts.

## overview

**Reset** is pin 4 of the 555. While it is high, the chip runs as normal. When it is pulled low, the chip stops at once. The output goes low and the capacitor is drained.

This makes reset an on and off control. You can use it to start and stop a blinker or a beeper with a switch, or even with another chip.

Here a toggle switch feeds reset. A 10 kΩ **pull-down** resistor holds reset low while the switch is off. Without it, reset would be left floating, and the chip's own weak pull-up would let it run.

## components

- **Battery**: 9 V.
- **555 timer**: wired to blink.
- **Resistors R1 and R2**: 1 kΩ and 10 kΩ.
- **Capacitor C1**: 22 µF.
- **Toggle switch**: from + to reset. It starts off.
- **Pull-down resistor**: 10 kΩ, from reset to −.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED stays dark: reset is held low.

Select the switch and tick **Switch on**. Reset goes high and the LED starts to blink. Untick it and the LED stops at once, even in the middle of a flash.

## maths

With the switch off, the pull-down holds reset near 0 V. With it on, reset sits at the battery's {{ battery.voltage }}.

The blink rate does not change. It is set by R1, R2 and C1, just as before:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) = {{ 1.44 / ((r1.resistance + 2 * r2.resistance) * c1.capacitance) : Hz }} $$

## deeper:reset-threshold

On a bipolar NE555 the reset input switches at about 0.7 V and has an internal pull-up only on some versions, so datasheets say to tie it to VCC when unused. Reset overrides everything: it forces the output low and turns the discharge transistor on, so the timing capacitor starts from empty each time the timer is re-enabled. That makes the first cycle after release longer than the rest, because the capacitor must charge from 0 V to 2/3 V rather than from 1/3 V.
`,
  },
  {
    id: '555-sink-and-source',
    topic: '555-timer',
    parts: [
      ...astable('out', 1000, 33000, 22e-6),
      ...ledWithResistor('red', 'out', '-', 'red'),
      res('blue-resistor', '+', 'blue-a', 470),
      led('blue', 'blue-a', 'out', 'blue'),
    ],
    check(p) {
      p.at(3);
      let redOnly = 0;
      let blueOnly = 0;
      let both = 0;
      for (const s of p.run.samples) {
        const r = Math.abs(s.elements['red/d']!.current) > LIT;
        const b = Math.abs(s.elements['blue/d']!.current) > LIT;
        if (r && b) both += 1;
        else if (r) redOnly += 1;
        else if (b) blueOnly += 1;
      }
      p.expect(
        both < p.run.samples.length * 0.02,
        `the two LEDs are almost never lit together (${both})`,
      );
      p.expect(redOnly > 0 && blueOnly > 0, 'both LEDs take turns');
      p.expect(turnOns(p, 'blue/d', 0.5).length >= 2, 'blue flashes again and again');
    },
    words: `
## title

Sourcing and sinking

## summary

The 555's output can push current out or pull it in, so it can flash two LEDs in turn.

## overview

When the 555's output is high, it is close to +. It can push current **out** into a part that goes to −. This is called **sourcing** current.

When the output is low, it is close to −. Now it can pull current **in** from a part that goes to +. This is called **sinking** current.

So one output can drive two LEDs. The red LED goes from the output to −. It lights when the output is high. The blue LED goes from + to the output. It lights when the output is low. They take turns, like the lights on a police car.

## components

- **Battery**: 9 V.
- **555 timer**: wired to blink.
- **Resistors R1 and R2**: 1 kΩ and 33 kΩ.
- **Capacitor C1**: 22 µF.
- **Red LED**: with a 470 Ω resistor, from the output to −.
- **Blue LED**: with a 470 Ω resistor, from + to the output.

## circuit

Press **Run**. The red and blue LEDs take turns. They are never on at the same time.

Make C1 smaller, such as 4.7 µF. They swap much faster. Try a bigger R2 to slow them down.

## maths

When the output is high, the red LED's current flows out of the chip:

$$ I_red = (V_out − V_LED) / R $$

When it is low, the blue LED's current flows into the chip:

$$ I_blue = (V − V_LED − V_out) / R $$

Each takes turns at about {{ (battery.voltage - 3) / blue-resistor.resistance : A }} for blue, as a blue LED uses about 3 V. The pair swap this many times a second:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) = {{ 1.44 / ((r1.resistance + 2 * r2.resistance) * c1.capacitance) : Hz }} $$

## deeper:output-stage

The NE555's output is a totem-pole stage that can source or sink up to about 200 mA, far more than most logic chips, which is why it drives relays and small speakers directly. It isn't rail-to-rail: high sits about 1.7 V below VCC and low a few hundred millivolts above ground at moderate current. CMOS versions such as the TLC555 and 7555 swing closer to the rails but source and sink much less current.
`,
  },
  {
    id: '555-making-sound',
    topic: '555-timer',
    parts: [
      part('timer', 'timer-555', {
        '1': '-',
        '2': 'thr',
        '3': 'out',
        '4': '+',
        '6': 'thr',
        '7': 'dis',
        '8': '+',
      }),
      res('r1', '+', 'dis', 1000),
      res('r2', 'dis', 'thr', 10000),
      ceramic('c1', 'thr', '-', 100e-9),
      res('buzzer-resistor', 'out', 'buzz', 100),
      part('buzzer', 'passive-buzzer', { positive: 'buzz', negative: '-' }),
    ],
    check(p) {
      // Samples come every 1 ms, so count a lower note: 470 nF gives about 146 Hz.
      p.set('c1', 'capacitance', 470e-9);
      p.at(0.21);
      let rises = 0;
      let high = false;
      for (const s of p.run.samples) {
        if (s.time < 0.01) continue;
        const now = Math.abs(s.elements['buzzer-resistor/r']!.current) > 1e-3;
        if (now && !high) rises += 1;
        high = now;
      }
      const expected = (1.44 / (21000 * 470e-9)) * 0.2;
      p.near(rises, expected, 0.15, 'tone cycles in 0.2 s');
    },
    words: `
## title

Making sound with a 555

## summary

Make a 555 flash hundreds of times a second and a buzzer turns it into a note.

## overview

A sound is air shaking to and fro. If it shakes a few hundred times a second, we hear a note. The number of shakes each second is the **frequency**. We measure it in hertz (Hz).

A 555 blinker can go much faster than an LED blink. With a tiny capacitor it switches hundreds of times a second. A **passive buzzer** has a thin disc inside. Each pulse from the 555 pulls the disc, and it springs back between pulses. So the disc shakes, and you hear a tone.

A higher frequency gives a higher note. A lower frequency gives a lower note.

## components

- **Battery**: 9 V.
- **555 timer**: wired to blink, very fast.
- **Resistors R1 and R2**: 1 kΩ and 10 kΩ.
- **Capacitor C1**: a small 100 nF ceramic capacitor.
- **Resistor**: 100 Ω, to limit the buzzer's current.
- **Passive buzzer**: on the output.

## circuit

Turn on sound, then press **Run**. You hear a steady note.

Select C1 and raise its **Capacitance** to 220 nF. The note drops, because the 555 runs at half the speed. Try 47 nF and it goes up. Change R2 to tune it too.

## maths

The frequency is the same as for a blinker:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) = {{ 1.44 / ((r1.resistance + 2 * r2.resistance) * c1.capacitance) : Hz }} $$

Each cycle lasts one over the frequency:

$$ T = 1 / f = {{ (r1.resistance + 2 * r2.resistance) * c1.capacitance / 1.44 : s }} $$

The note A above middle C is 440 Hz. Can you find a C1 and R2 that give it?

## deeper:passive-vs-active

An active buzzer has its own oscillator inside and only needs DC; a passive one is just a transducer and needs an AC or pulsed drive, so its pitch follows whatever frequency you feed it. Piezo transducers are most efficient near their mechanical resonance, typically 2–4 kHz, which is why alarms sit there. The 555's square wave is rich in odd harmonics, so the tone sounds buzzy rather than pure; a sine wave at the same frequency would sound much softer.
`,
  },
  {
    id: '555-control-voltage',
    topic: '555-timer',
    parts: [
      ...astable('out', 1000, 10000, 22e-6, { '5': 'ctrl' }),
      pot('pot', '+', 'ctrl', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'blue', 330),
    ],
    check(p) {
      p.set('pot', 'wiper', 0.7);
      p.at(3);
      const lowPin5 = blinkRate(p, 0.7);
      p.set('pot', 'wiper', 0.2);
      p.at(3.2);
      p.at(6);
      const highPin5 = blinkRate(p, 3.5);
      // Wiper 0.2 puts Pin 5 nearer +, so the marks rise and the blink slows.
      p.expect(
        highPin5 < lowPin5 * 0.8,
        `rate ${highPin5.toFixed(2)} Hz at 0.2 vs ${lowPin5.toFixed(2)} Hz at 0.7`,
      );
    },
    words: `
## title

The 555 control pin

## summary

Pin 5 sets the 555's two marks, so a knob on it changes how fast it blinks.

## overview

Inside the 555, three resistors set two marks: one third and two thirds of the supply. The capacitor swings between them.

**Control** (pin 5) is the point at the two-thirds mark. Most of the time it is left alone. But if you push it to a new voltage, both marks move. The top mark becomes the control voltage. The bottom mark becomes half of it.

Raise the marks and the capacitor has further to climb, so each cycle takes longer. Lower them and it blinks faster. A voltage that sets a speed like this is called a **control voltage**.

## components

- **Battery**: 9 V.
- **555 timer**: wired to blink.
- **Resistors R1 and R2**: 1 kΩ and 10 kΩ.
- **Capacitor C1**: 22 µF.
- **Potentiometer**: a 10 kΩ knob. Its wiper goes to pin 5.
- **Resistor**: 330 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED blinks a few times a second.

Select the knob and lower its **Knob position**. Pin 5 moves towards +, and the blinks slow down. Raise it and pin 5 drops, so the blinks speed up. Put the **Oscilloscope** on C1 to see the swing grow and shrink.

## maths

The top mark is the control voltage. The bottom mark is half of it:

$$ V_high = V_ctrl $$

$$ V_low = V_ctrl / 2 $$

With nothing on pin 5, the chip's own resistors would hold it at:

$$ V_ctrl = 2 V / 3 = {{ 2 * battery.voltage / 3 : V }} $$

The knob pulls it up or down from there. The LED has {{ I(led) }} through it.

## deeper:vco

Driving pin 5 turns the 555 into a voltage-controlled oscillator. The knob here forms a Thévenin source that fights the internal 5 kΩ / 10 kΩ divider, so pin 5 settles between the two. Feed pin 5 from a slow triangle wave, such as a second 555's capacitor through a buffer, and you get the classic rising and falling siren. In monostable mode the same trick gives pulse-width modulation: the pulse ends when the capacitor reaches V_ctrl, so the width follows the control voltage.
`,
  },
  {
    id: '555-bistable',
    topic: '555-timer',
    parts: [
      part('timer', 'timer-555', {
        '1': '-',
        '2': 'trig',
        '3': 'out',
        '4': 'rst',
        '6': '-',
        '8': '+',
      }),
      res('trigger-pull-up', '+', 'trig', 10000),
      button('set', 'trig', '-'),
      res('reset-pull-up', '+', 'rst', 10000),
      button('reset', 'rst', '-'),
      ...ledWithResistor('led', 'out', '-', 'green'),
    ],
    check(p) {
      p.at(0.2);
      p.expect(p.dark(), 'the LED starts off');
      p.press('set');
      p.wait(0.2);
      p.expect(p.lit(), 'set turns it on, and it stays on');
      p.press('reset');
      p.wait(0.2);
      p.expect(p.dark(), 'reset turns it off, and it stays off');
    },
    words: `
## title

The 555 as a memory

## summary

With no capacitor, two buttons make a 555 remember on or off.

## overview

Inside every 555 is a tiny memory, called a **flip-flop**. Trigger sets it, which turns the output on. Reset clears it, which turns the output off.

In a blinker, the capacitor works these for you. Here we take the capacitor away. Instead, two buttons do the job.

The **set** button pulls trigger (pin 2) low. The output turns on, and it stays on after you let go. The **reset** button pulls reset (pin 4) low. The output turns off, and stays off. A circuit with two steady states like this is called **bistable**.

## components

- **Battery**: 9 V.
- **555 timer**: threshold (pin 6) goes to −, so it never acts.
- **Set button**: from trigger to −, with a 10 kΩ pull-up resistor.
- **Reset button**: from reset to −, with a 10 kΩ pull-up resistor.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output.

## circuit

Press **Run**. The LED is off.

Select the set button and use **Press and hold**, then let go. The LED lights, and stays lit. Now press the reset button. The LED goes out, and stays out.

What if you hold both at once? Reset wins, so the LED stays off.

## maths

Each pull-up holds its pin high until you press. Then the pin drops to 0 V. Trigger acts when it falls below a third of the supply:

$$ V_trig = V / 3 = {{ battery.voltage / 3 : V }} $$

The LED has {{ I(led) }} through it right now.

## deeper:sr-latch

This is the 555's internal SR latch with the timing removed. The trigger comparator drives S, the threshold comparator drives R, and the reset pin overrides both. Real 555s differ on what happens with trigger and reset both active; reset dominates on the NE555. A bistable 555 is a handy debounced toggle for driving a relay, because its output can sink or source far more current than a CMOS gate latch.
`,
  },
  {
    id: '556-dual-timer',
    topic: '555-timer',
    parts: [
      part('timers', 'dual-timer-556', {
        '14': '+',
        '7': '-',
        '4': '+',
        '1': 'dis1',
        '2': 'thr1',
        '6': 'thr1',
        '5': 'out1',
        '10': 'out1',
        '13': 'dis2',
        '12': 'thr2',
        '8': 'thr2',
        '9': 'out2',
      }),
      res('r1', '+', 'dis1', 1000),
      res('r2', 'dis1', 'thr1', 22000),
      cap('c1', 'thr1', '-', 22e-6),
      res('r3', '+', 'dis2', 1000),
      res('r4', 'dis2', 'thr2', 10000),
      ceramic('c2', 'thr2', '-', 100e-9),
      ...ledWithResistor('led', 'out1', '-', 'red'),
      res('buzzer-resistor', 'out2', 'buzz', 100),
      part('buzzer', 'passive-buzzer', { positive: 'buzz', negative: '-' }),
    ],
    check(p) {
      p.at(2.5);
      // While the slow timer's LED is off, the fast timer is held in reset: no tone.
      let toneWhileOff = 0;
      let toneWhileOn = 0;
      let prev = false;
      for (const s of p.run.samples) {
        if (s.time < 0.3) continue;
        const lit = Math.abs(s.elements['led/d']!.current) > LIT;
        const tone = Math.abs(s.elements['buzzer-resistor/r']!.current) > 1e-3;
        if (tone && !prev) {
          if (lit) toneWhileOn += 1;
          else toneWhileOff += 1;
        }
        prev = tone;
      }
      p.expect(toneWhileOn > 50, `the buzzer sounds while the LED is lit (${toneWhileOn})`);
      p.expect(toneWhileOff <= 2, `and is quiet while it is dark (${toneWhileOff})`);
    },
    words: `
## title

Two timers in one: the 556

## summary

A 556 holds two 555s. One slow timer switches a fast one on and off to make a beeper.

## overview

The **556** is two 555 timers in one chip. Each has its own trigger, threshold, discharge, reset and output pins. They share + and −.

Here the two timers work as a team. Timer A is slow. It blinks the LED about once a second. Timer B is fast. It makes a note on the buzzer.

Timer A's output also goes to timer B's **reset** pin. When A's output is high, B is free to run, so you hear a beep. When A's output is low, B is held in reset, so it goes quiet. The result is beep, gap, beep, gap, like an alarm.

## components

- **Battery**: 9 V.
- **556 dual timer**: 14 pins, across the middle gap.
- **R1, R2 and C1**: 1 kΩ, 22 kΩ and 22 µF. They time the slow timer A.
- **R3, R4 and C2**: 1 kΩ, 10 kΩ and 100 nF. They time the fast timer B.
- **LED**: with a 470 Ω resistor, on timer A's output.
- **Passive buzzer**: with a 100 Ω resistor, on timer B's output.

## circuit

Turn on sound, then press **Run**. The LED blinks, and the buzzer beeps each time the LED is lit.

Make C1 smaller to beep faster. Change C2 to change the note. The two timers do not upset each other.

## maths

Each timer has its own frequency. The slow one sets the beeps:

$$ f_A = 1.44 / ((R_1 + 2 R_2) × C_1) = {{ 1.44 / ((r1.resistance + 2 * r2.resistance) * c1.capacitance) : Hz }} $$

The fast one sets the note:

$$ f_B = 1.44 / ((R_3 + 2 R_4) × C_2) = {{ 1.44 / ((r3.resistance + 2 * r4.resistance) * c2.capacitance) : Hz }} $$

## deeper:gating

Gating one oscillator with another through its reset input is the simplest form of on–off keying, the same idea as Morse code transmitters. Feeding the slow timer's capacitor voltage into the fast timer's control pin instead gives frequency modulation: a warbling siren rather than a beeping one. Because the 556's two halves share one die and one supply pin, a decoupling capacitor near pin 14 matters more than with a single 555: the fast half's switching edges can couple into the slow half's thresholds.
`,
  },
  {
    id: '555-schmitt-trigger',
    topic: '555-timer',
    parts: [
      part('timer', 'timer-555', {
        '1': '-',
        '2': 'sense',
        '3': 'out',
        '4': '+',
        '6': 'sense',
        '8': '+',
      }),
      part('ldr', 'ldr', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 10000),
      ...ledWithResistor('led', 'out', '-', 'white', 470),
    ],
    check(p) {
      p.at(0.1);
      p.expect(p.dark(), 'off in a bright room');
      p.stim('ldr', 'light', 20);
      p.wait(0.1);
      p.expect(p.dark(), 'still off at 20 lux, coming from bright');
      p.stim('ldr', 'light', 1);
      p.wait(0.1);
      p.expect(p.lit(), 'on in the dark');
      p.stim('ldr', 'light', 20);
      p.wait(0.1);
      p.expect(p.lit(), 'still on at 20 lux, coming from dark');
      p.stim('ldr', 'light', 300);
      p.wait(0.1);
      p.expect(p.dark(), 'off again in bright light');
    },
    words: `
## title

The 555 as a Schmitt trigger

## summary

Join pins 2 and 6 and the 555 switches cleanly, with a gap between on and off.

## overview

Here the 555 has no capacitor. Instead, trigger (pin 2) and threshold (pin 6) are joined. They both watch one input voltage.

If the input falls below a third of the supply, trigger turns the output **on**. If it rises above two thirds, threshold turns it **off**. In between, nothing changes. The output stays as it was.

That gap in the middle is called **hysteresis**. It stops the output from flickering when the input sits near the switching point. A circuit that works like this is called a **Schmitt trigger**.

Here the input comes from a light sensor (LDR) and a resistor. In the dark, the LDR's resistance is high, so the input drops and the light comes on.

## components

- **Battery**: 9 V.
- **555 timer**: pins 2 and 6 joined, as the input.
- **Light sensor (LDR)**: from + to the input.
- **Resistor**: 10 kΩ, from the input to −.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the output, the night light.

## circuit

Press **Run**. The room is bright, so the LED is off.

Select the LDR and lower its **Light level** to 20 lux. The LED stays off. Now go down to 1 lux: the LED comes on. Go back up to 20 lux. The LED stays on! At the same light level, it can be on or off. It depends on where it came from. Go up to 300 lux and it turns off.

## maths

The input is a voltage divider:

$$ V_in = V × R / (R_LDR + R) $$

The LED turns on below one mark, and off above the other:

$$ V_on = V / 3 = {{ battery.voltage / 3 : V }} $$

$$ V_off = 2 V / 3 = {{ 2 * battery.voltage / 3 : V }} $$

Right now the input is at {{ V(bottom) }}.

## deeper:why-hysteresis

Without hysteresis, an input that crosses a single threshold slowly, or carries a little noise, makes the output chatter many times as it passes. With a lower and an upper threshold, noise smaller than the gap (here V/3) can't cause a second switch. Thermostats use the same idea so the boiler doesn't cycle every few seconds. The width of the gap is a trade-off: wider rejects more noise but makes the switch points further apart.
`,
  },
];
