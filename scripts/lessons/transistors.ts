/** New Lessons: transistors. */
import {
  button,
  diode,
  led,
  ledWithResistor,
  npn,
  part,
  pot,
  res,
  toggle,
} from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const TRANSISTORS: LessonSpec[] = [
  {
    id: 'choosing-a-base-resistor',
    topic: 'transistors',
    parts: [
      res('rb', '+', 'base', 10000),
      npn('transistor', 'collector', 'base'),
      res('resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'green'),
    ],
    check(p) {
      p.at(0.05);
      const on = p.current('led');
      p.expect(on > 0.013, `LED current with 10 kΩ is ${on}, expected fully on`);
      p.set('rb', 'resistance', 100000);
      p.wait(0.05);
      p.expect(p.current('led') > on * 0.9, 'with 100 kΩ the LED is still bright');
      p.set('rb', 'resistance', 1000000);
      p.wait(0.05);
      p.expect(p.current('led') < on / 3, 'with 1 MΩ the LED is much dimmer');
    },
    words: `
## title

Choosing a base resistor

## summary

Give the base enough current, and the transistor switches fully on.

## overview

A transistor lets through about 200 times its base current. But it can never let through more than the rest of the circuit allows. Here the LED's resistor sets the most the LED can get, about 15 mA.

If the base gets plenty of current, the transistor opens as far as it can. It acts like a closed switch. We say it is **saturated**, or fully on. The LED gets its full 15 mA.

If the base gets too little current, the transistor is only part way on. The LED is dim, and the transistor gets warm. So when a transistor is used as a switch, we pick a base resistor that gives plenty of base current.

## components

- **Battery**: 9 V.
- **Base resistor**: 10 kΩ, from + to the base.
- **NPN transistor**: switches the LED.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the collector side.

## circuit

Press **Run**. The LED is bright. The transistor is fully on.

Select the base resistor and raise its **Resistance**. At 47 kΩ and 100 kΩ the LED stays bright. At 470 kΩ it starts to dim. At 1 MΩ it is dim. Now the base current is too small to turn the transistor fully on.

## maths

The LED needs about 15 mA. The base needs at least that over the gain of 200:

$$ I_B = I_C / 200 = 15 mA / 200 = 0.075 mA $$

A good rule is to give it ten times more than that, to be safe. The base resistor drops the battery's voltage less the 0.7 V the base uses:

$$ R_B = (V − 0.7) / I_B $$

Right now {{ I(rb) }} flows into the base and {{ I(led) }} flows through the LED. That is {{ I(led) / I(rb) }} times as much.

## deeper:overdrive

The ratio I_C / I_B at the edge of saturation is the current gain h_FE, but h_FE varies widely between parts of the same type (a BC547 may be anywhere from about 110 to 800) and falls at high current and low temperature. Designing for a "forced beta" of 10 to 20 makes a switch work with any part off the shelf. Overdriving the base has a cost too: the extra stored charge slows the transistor when it turns off, which matters in fast switching circuits.
`,
  },
  {
    id: 'darlington-pairs',
    topic: 'transistors',
    parts: [
      toggle('switch', '+', 'touch'),
      res('finger', 'touch', 'b1', 1000000),
      part('first', 'bc547-transistor', { collector: 'c', base: 'b1', emitter: 'b2' }),
      part('second', 'bc547-transistor', { collector: 'c', base: 'b2', emitter: '-' }),
      res('pull-down', 'b2', '-', 100000),
      res('resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'c', 'blue'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'the LED is off with the switch off');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.current('led') > 0.009, 'a 1 MΩ base resistor turns the pair fully on');
    },
    words: `
## title

The Darlington pair

## summary

Two transistors, one feeding the other, multiply their gains.

## overview

One transistor lets through about 200 times its base current. What if that is not enough?

Use two. The first transistor's emitter feeds the second one's base. The first one boosts the tiny input current 200 times. The second boosts that 200 times again. In all, the gain is about 200 × 200, which is 40 000.

This pair is called a **Darlington pair**. It can switch an LED, or even a motor, from a current so small that it could come through your skin. Touch switches work this way.

## components

- **Battery**: 9 V.
- **Toggle switch**: stands in for a finger. It starts off.
- **Resistor**: 1 MΩ. That is a million ohms, about as much as a fingertip.
- **Two NPN transistors**: BC547s, joined as a Darlington pair.
- **Resistor**: 100 kΩ. It keeps the second base off when there is no input.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: on the shared collectors.

## circuit

Press **Run**, then tick the switch's **Switch on**. The LED lights brightly, even through a million ohms.

Look at the current through the 1 MΩ resistor. It is only a few µA. A single transistor would turn that into less than 2 mA: a dim glow. The pair turns it into full brightness.

## maths

The total gain is the two gains multiplied:

$$ β = β_1 × β_2 ≈ 200 × 200 = 40000 $$

The input current is:

$$ I_B = (V − 1.4) / R = {{ (battery.voltage - 1.4) / finger.resistance : A }} $$

The base of a Darlington pair needs about 1.4 V, two lots of 0.7 V. Right now {{ I(finger) }} goes in, and {{ I(led) }} flows through the LED.

## deeper:drawbacks

A Darlington cannot saturate as hard as a single transistor: the output transistor's collector can't fall below the input transistor's V_CE(sat) plus a V_BE, so the pair drops at least about 0.7–1 V when on, and dissipates more power at high current. It is also slower to turn off, which is why the pull-down resistor on the second base helps. Power Darlingtons such as the TIP120 and arrays such as the ULN2003 package the pair, with those resistors, in one part.
`,
  },
  {
    id: 'emitter-followers',
    topic: 'transistors',
    parts: [
      pot('pot', '-', 'in', '+', 10000),
      npn('transistor', '+', 'in', 'out'),
      ...ledWithResistor('led', 'out', '-', 'yellow', 470),
    ],
    check(p) {
      const out = () => p.voltage('led-resistor') + p.voltage('led');
      p.at(0.05);
      p.near(out(), 4.5 - 0.65, 0.08, 'emitter voltage at the middle of the knob');
      p.set('pot', 'wiper', 0.8);
      p.wait(0.05);
      p.near(out(), 7.2 - 0.7, 0.08, 'emitter voltage with the knob at 0.8');
    },
    words: `
## title

The emitter follower

## summary

The emitter copies the base voltage, less 0.7 V, but with far more current.

## overview

So far the transistor has been a switch. It can do other jobs too.

Here the collector goes straight to +, and the load hangs off the **emitter**. The emitter's voltage always sits about 0.7 V below the base. Turn the base up and the emitter follows. Turn it down and it follows again. So this is called an **emitter follower**.

What is the point? The knob can only give a tiny current. The transistor gives the LED all the current it needs, and takes only a tiny bit from the knob. So a weak signal can drive a heavy load.

## components

- **Battery**: 9 V.
- **Potentiometer**: 10 kΩ. Its middle leg sets the base voltage.
- **NPN transistor**: its collector goes to +.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: the load, on the emitter.

## circuit

Press **Run**. The knob is in the middle, so the base is at 4.5 V. The LED glows.

Select the potentiometer and slide its **Knob position** up and down. The LED gets brighter and dimmer. Use the multimeter to check the emitter: it is always about 0.7 V below the base.

## maths

The emitter sits one base drop below the base:

$$ V_E ≈ V_B − 0.7 $$

The LED current is set by what is left after the LED's own drop:

$$ I ≈ (V_E − V_LED) / R $$

Right now the resistor has {{ V(led-resistor) }} across it, and {{ I(led) }} flows through the LED. The knob gives the base only a small part of that.

## deeper:buffer

An emitter follower has a voltage gain just under 1, but a current gain of β + 1, so it multiplies the load's resistance by about β as seen from the input. That makes it a buffer: a high-impedance source can drive a low-impedance load without its voltage collapsing. Its output can source current well but can only sink what the load allows, and it loses the ~0.7 V V_BE, which drifts by about −2 mV per °C. Op-amp voltage followers fix both problems with feedback.
`,
  },
  {
    id: 'driving-a-motor',
    topic: 'transistors',
    related: ['missions/motor-and-flyback-diode'],
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 2200),
      part('driver', 'darlington-npn', { base: 'base', collector: 'motor-low', emitter: '-' }),
      part('motor', 'dc-motor', { positive: '+', negative: 'motor-low' }),
      diode('flyback', 'motor-low', '+', 'rectifier-diode-3a'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.current('motor', 'armature') < 1e-3, 'the motor is still');
      p.stim('button', 'pressed', true);
      p.wait(0.5);
      p.expect(p.current('motor', 'armature') > 0.02, 'the motor runs while the button is held');
      p.stim('button', 'pressed', false);
      p.wait(0.5);
      p.expect(p.current('motor', 'armature') < 2e-3, 'the motor stops when let go');
    },
    words: `
## title

Driving a motor

## summary

A transistor switches a motor, and a diode keeps the transistor safe.

## overview

A motor needs far more current than a button on a chip can give. So a transistor does the heavy lifting. Here it is a **Darlington power transistor**: two transistors in one strong case.

A motor is made of coils of wire. A coil hates sudden changes in current. When the transistor turns off, the coil tries to keep the current going. It makes a big spike of voltage to do it, which could harm the transistor.

The **flyback diode** gives that current a safe path. It sits across the motor, the wrong way round for the battery. Normally no current flows through it. But when the spike comes, the current loops round through the diode and dies away.

## components

- **Battery**: 9 V.
- **Push button**: the input.
- **Base resistor**: 2.2 kΩ.
- **Darlington transistor**: a TIP120, switching the motor's − side.
- **DC motor**: between + and the transistor.
- **Diode**: a 1N5408, across the motor. Its stripe points to +.

## circuit

Press **Run**. Select the button and use **Hold to press**. The motor spins up. Let go and it slows to a stop.

Watch the diode as you let go. For a moment, current flows through it. That is the coil's stored energy, which would otherwise make a spike.

## maths

The base current is small:

$$ I_B = (V − 1.4) / R_B = {{ (battery.voltage - 1.4) / base-resistor.resistance : A }} $$

The Darlington's gain is about 1000 or more, so that is plenty to switch the motor fully on. Right now {{ I(base-resistor) }} flows into the base.

## deeper:back-emf

An inductor obeys V = L × dI/dt, so trying to stop its current instantly would need an infinite voltage; in practice the voltage rises until something breaks down, often the transistor's collector–base junction. The flyback diode clamps the spike to about one diode drop above the supply. A spinning motor is also a generator: its back-EMF rises with speed, which is why the current is largest at start-up (the stall current) and falls as the motor speeds up.
`,
  },
  {
    id: 'relay-drivers',
    topic: 'transistors',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 4700),
      npn('transistor', 'coil-low', 'base'),
      part('relay', 'relay', { coil1: '+', coil2: 'coil-low', com: '+', no: 'no', nc: 'nc' }),
      diode('flyback', 'coil-low', '+'),
      ...ledWithResistor('green', 'no', '-', 'green'),
      ...ledWithResistor('red', 'nc', '-', 'red'),
    ],
    check(p) {
      p.at(0.1);
      p.expect(p.lit('red') && p.dark('green'), 'red is lit and green is off at rest');
      p.stim('button', 'pressed', true);
      p.wait(0.2);
      p.expect(p.lit('green') && p.dark('red'), 'green lights and red goes out while pressed');
      p.stim('button', 'pressed', false);
      p.wait(0.2);
      p.expect(p.lit('red') && p.dark('green'), 'red comes back when let go');
    },
    words: `
## title

Driving a relay

## summary

A transistor works a relay, and the relay's own switch runs the load.

## overview

A **relay** is a switch worked by a magnet. Inside is a coil of wire. When current flows through the coil, it becomes a magnet. It pulls a metal arm across, from one contact to another.

The coil needs more current than a small signal can give. So a transistor drives it, just as it would an LED.

The relay's contacts are a separate switch. They can run a load from a different supply, even mains power, kept apart from the small circuit. Here they swap between a red light and a green one. Like a motor, the coil needs a **flyback diode** across it.

## components

- **Battery**: 9 V.
- **Push button**: the input.
- **Base resistor**: 4.7 kΩ.
- **NPN transistor**: switches the coil.
- **Relay**: a coil and a changeover switch.
- **Diode**: across the coil, to catch the spike when it turns off.
- **Two resistors**: 470 Ω each.
- **Red and green LEDs**: on the two contacts.

## circuit

Press **Run**. The relay is at rest, so its arm touches the **normally closed** contact. The red LED is lit.

Select the button and use **Hold to press**. The coil pulls the arm across to the **normally open** contact. Red goes out and green lights. Let go and it springs back.

## maths

The base current is:

$$ I_B = (V − 0.7) / R_B = {{ (battery.voltage - 0.7) / base-resistor.resistance : A }} $$

That is enough to turn the transistor fully on for the coil. Right now the green LED has {{ I(green) }} and the red one has {{ I(red) }}.

## deeper:pull-in

A relay has a pull-in current (the coil current needed to move the armature) and a lower drop-out current (where it lets go), which gives it built-in hysteresis. Contacts are rated separately for voltage and current, and DC loads are harder to break than AC because the arc doesn't self-extinguish at a zero crossing. Switching is slow (milliseconds) and the contacts bounce, so relays suit on/off loads, not fast signals; solid-state relays use an optocoupler and a triac or MOSFET instead.
`,
  },
  {
    id: 'transistor-not-gates',
    topic: 'transistors',
    parts: [
      button('button', '+', 'press'),
      res('base-resistor', 'press', 'base', 10000),
      res('pull-down', 'base', '-', 47000),
      part('transistor', '2n2222-transistor', { collector: 'out', base: 'base', emitter: '-' }),
      res('collector-resistor', '+', 'out', 1000),
      ...ledWithResistor('led', 'out', '-', 'red', 470),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'the LED is lit with the button up');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(p.dark(), 'pressing the button turns the LED off');
    },
    words: `
## title

A transistor NOT gate

## summary

A transistor can turn an input upside down: on becomes off.

## overview

Most of the time we put the load between + and the collector. Here we do something else. We take our output from the collector itself, between a resistor and the transistor.

When the transistor is off, no current flows through it. The resistor pulls the collector up near +. The output is **high**.

When the transistor is on, it joins the collector to −. The output falls to nearly 0 V. It is **low**.

So a high input gives a low output, and a low input gives a high output. This is a **NOT gate**, or **inverter**. Every computer chip is built from switches like this.

## components

- **Battery**: 9 V.
- **Push button**: the input.
- **Base resistor**: 10 kΩ.
- **Pull-down resistor**: 47 kΩ. It holds the base low when the button is up.
- **NPN transistor**: a 2N2222.
- **Collector resistor**: 1 kΩ. It pulls the output up.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: shows the output.

## circuit

Press **Run**. The button is up, so the input is low. The output is high, and the LED is lit.

Select the button and use **Hold to press**. The input goes high, the transistor turns on, and the LED goes out.

## maths

The truth table for NOT has just two rows:

- Input 0 gives output 1
- Input 1 gives output 0

With 0 and 1, NOT is the same as taking the input away from 1:

$$ Y = 1 − A $$

Right now {{ I(led) }} flows through the LED.

## deeper:rtl

This is resistor–transistor logic (RTL), the family used in the Apollo Guidance Computer. Its weakness shows here: the output's "high" level sags as soon as it drives a load, because the 1 kΩ pull-up and the LED form a divider, and the pull-up wastes current whenever the output is low. CMOS logic replaces the resistor with a second, complementary transistor, so one of the pair is always off and almost no current flows except while switching.
`,
  },
  {
    id: 'power-transistors',
    topic: 'transistors',
    parts: [
      toggle('switch', '+', 'on'),
      res('base-resistor', 'on', 'base', 2200),
      part('transistor', 'bd139-transistor', { base: 'base', collector: 'c', emitter: '-' }),
      res('r1', '+', 'a1', 470),
      led('led1', 'a1', 'c', 'white'),
      res('r2', '+', 'a2', 470),
      led('led2', 'a2', 'c', 'white'),
      res('r3', '+', 'a3', 470),
      led('led3', 'a3', 'c', 'white'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark('led1'), 'all off at first');
      p.set('switch', 'on', true);
      p.wait(0.05);
      const total = p.current('led1') + p.current('led2') + p.current('led3');
      p.expect(total > 0.03, `the transistor carries ${total} A, expected over 30 mA`);
    },
    words: `
## title

Power transistors

## summary

A big transistor carries big currents without getting too hot.

## overview

A small transistor like the BC547 can only carry about 100 mA. It also gets hot quickly, because it is tiny. For bigger loads, we use a **power transistor**.

This one is a BD139. It can carry over 1 A. It has a flat metal back with a hole. You can bolt it to a **heat sink**, a block of metal with fins, to carry the heat away.

Heat matters. When a transistor is fully on, only a small voltage is left across it, so it stays cool. When it is half on, it has both a big voltage and a big current. Then it gets hot.

## components

- **Battery**: 9 V.
- **Toggle switch**: the input. It starts off.
- **Base resistor**: 2.2 kΩ.
- **Power transistor**: a BD139.
- **Three resistors**: 470 Ω each.
- **Three white LEDs**: they all share the one transistor.

## circuit

Press **Run** and tick the switch's **Switch on**. All three LEDs light.

Select the transistor to see how much current it carries. It is the three LED currents added up. Each LED has its own resistor, so each gets its fair share.

## maths

The transistor carries all three currents:

$$ I_C = I_1 + I_2 + I_3 $$

$$ I_C = {{ I(led1) + I(led2) + I(led3) : A }} $$

The heat in a transistor is the voltage across it times the current through it:

$$ P = V_CE × I_C $$

Fully on, V_CE is only about 0.2 V, so P is small.

## deeper:thermal

Each transistor has a maximum junction temperature, typically 150 °C, and a thermal resistance from junction to air (about 100 °C/W for a TO-126 or TO-220 with no heat sink). The temperature rise is P × θ, so 1 W in free air would cook it, while a heat sink and thermal paste cut θ to a few °C/W. Linear regulators and audio amplifiers, which keep transistors half on, need heat sinks; switches that are either fully on or fully off often don't.
`,
  },
  {
    id: 'optocouplers',
    topic: 'transistors',
    parts: [
      button('button', '+', 'press'),
      res('input-resistor', 'press', 'opto-a', 1000),
      part('opto', 'optocoupler', { '1': 'opto-a', '2': '-', '4': 'out', '3': '-' }),
      res('resistor', '+', 'led-a', 1000),
      led('led', 'led-a', 'out', 'green'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'the LED is off with the button up');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(p.lit(), 'the LED lights while the button is held');
    },
    words: `
## title

Optocouplers

## summary

Light carries a signal across a gap, with no wire joining the two sides.

## overview

Sometimes two circuits must not touch. One might run from mains power. The other might be something you hold in your hand. A fault on one side must not reach the other.

An **optocoupler** solves this. Inside its small case is an LED and a light-sensing transistor, facing each other across a clear gap. When current flows through the LED, it shines on the transistor and turns it on.

So a signal crosses from one side to the other as light. There is no wire between them. Phone chargers use one to send news from the safe side back to the mains side.

## components

- **Battery**: 9 V.
- **Push button**: the input side.
- **Resistor**: 1 kΩ, to keep the LED inside the chip safe.
- **Optocoupler**: a 4-leg chip. Legs 1 and 2 are the LED. Legs 3 and 4 are the transistor.
- **Resistor**: 1 kΩ, to keep the output LED safe.
- **LED**: on the output side.

## circuit

Press **Run**. Select the button and use **Hold to press**. The LED inside the chip lights, and the green LED on the other side lights too.

Here both sides share one battery, to keep things simple. In real use, each side would have its own supply.

## maths

The **current transfer ratio** (CTR) tells you how much output current you get for each bit of input:

$$ CTR = I_out / I_in $$

Right now {{ I(input-resistor) }} flows into the chip's LED, and {{ I(led) }} flows out through the green LED.

## deeper:isolation

Optocouplers are rated by isolation voltage (several kilovolts for a typical 4N35 or PC817) and by CTR, which falls as the internal LED ages and varies with temperature, so designs drive them with margin. The phototransistor is slow, with rise and fall times of microseconds, which limits them to tens of kHz; faster digital isolators use photodiodes with logic outputs, or capacitive and magnetic coupling instead of light.
`,
  },
  {
    id: 'transistor-amplifiers',
    topic: 'transistors',
    parts: [
      { ...pot('pot', '-', 'in', '+', 10000), settings: { resistance: 10000, wiper: 0.17 } },
      npn('transistor', 'collector', 'in', 'emitter'),
      res('rc', '+', 'collector', 4700),
      res('re', 'emitter', '-', 1000),
    ],
    check(p) {
      p.at(0.05);
      const inA = Math.abs(p.voltage('pot', 'r1'));
      const outA = 9 - p.voltage('rc');
      p.near(outA, 9 - 4.7 * (inA - 0.65), 0.15, 'collector voltage');
      p.set('pot', 'wiper', 0.19);
      p.wait(0.05);
      const gain = (9 - p.voltage('rc') - outA) / (Math.abs(p.voltage('pot', 'r1')) - inA);
      p.near(-gain, 4.7, 0.15, 'voltage gain');
    },
    words: `
## title

The transistor as an amplifier

## summary

A small change at the base makes a bigger change at the collector.

## overview

A transistor does not have to be fully on or fully off. It can sit in between. Then it can **amplify**: make a small signal bigger.

Here the base voltage sets the current through the emitter resistor. That same current flows through the collector resistor. The collector resistor is bigger, so it drops a bigger voltage.

Nudge the base up a little. The current goes up a little. The collector resistor drops a lot more, so the collector voltage falls a lot. A small change in has made a big change out. The output goes down when the input goes up, so it is turned upside down too.

## components

- **Battery**: 9 V.
- **Potentiometer**: 10 kΩ. It sets the base voltage, about 1.5 V to start.
- **NPN transistor**: the amplifier.
- **Collector resistor**: 4.7 kΩ.
- **Emitter resistor**: 1 kΩ.

## circuit

Press **Run**. Use the multimeter to read the base and the collector.

Select the potentiometer and move its **Knob position** from 0.17 to 0.19. The base moves up by less than 0.2 V. The collector moves down by nearly 1 V. That is about 4.7 times as much.

Do not turn the knob too far. Past about 0.25, the transistor is fully on and stops amplifying.

## maths

The emitter sits 0.7 V below the base, so the current is:

$$ I ≈ (V_B − 0.7) / R_E $$

The same current flows through the collector resistor. So the **gain** is the ratio of the two resistors:

$$ A = R_C / R_E = {{ rc.resistance / re.resistance }} $$

Right now the emitter resistor has {{ V(re) }} across it and the collector resistor has {{ V(rc) }}.

## deeper:bias

This is a common-emitter stage with emitter degeneration. Without R_E, the gain would be g_m × R_C (about 40 × I_C × R_C, so very large) but it would depend on temperature and on the particular transistor; R_E trades gain for stability, which is negative feedback. For audio, the base is held at a fixed bias point by a resistor divider and the signal is coupled in through a capacitor; the bias is chosen so the collector sits near half the supply, leaving room to swing both ways without clipping.
`,
  },
];
