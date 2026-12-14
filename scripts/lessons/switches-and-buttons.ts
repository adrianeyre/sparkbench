/** New Lessons: switches and buttons. Phase 1 Components only. */
import { button, cap, led, ledWithResistor, res, toggle } from '../templates/specs/parts';
import type { LessonSpec } from './types';

export const SWITCHES_AND_BUTTONS: LessonSpec[] = [
  {
    id: 'pull-down-resistors',
    topic: 'switches-and-buttons',
    related: ['missions/add-a-switch'],
    parts: [button('button', '+', 'signal'), res('pull-down', 'signal', '-', 10000)],
    check(p) {
      p.at(0.05);
      p.expect(Math.abs(p.voltage('pull-down')) < 0.01, 'the signal rests at 0 V');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.near(p.voltage('pull-down'), 9, 0.01, 'the pressed signal');
      p.near(p.current('pull-down'), 9e-4, 0.02, 'the pressed current');
    },
    words: `
## title

Pull-down resistors

## summary

A resistor to − holds a signal at 0 V until a button pulls it up to the battery's voltage.

## overview

Chips such as logic gates read a wire as **high** (near the battery's voltage) or **low** (near 0 V). A button can make the wire high. But when the button is let go, the wire is joined to nothing. It is **floating**. A floating wire can read high or low by chance.

The fix is a **pull-down resistor** from the wire to −. When the button is up, the resistor gently holds the wire at 0 V. When the button is pressed, it joins the wire straight to +. The button wins, and the wire goes high.

The resistor is big, such as 10 kΩ. So only a tiny current flows while the button is pressed.

## components

- **Battery**: 9 V.
- **Push button**: from + to the signal wire.
- **Resistor**: 10 kΩ, the pull-down, from the signal wire to −.

## circuit

Press **Run**. Open the **Multimeter** and touch its probes across the resistor. It reads 0 V. That is a clean low.

Select the button and hold **Press and hold**. The meter jumps to 9 V. Let go and it falls back to 0 V.

## maths

With the button pressed, the whole battery is across the resistor. The current is small:

$$ I = V / R = 9 / 10000 = 0.9 mA $$

Right now the signal is at {{ V(pull-down) }}, and {{ I(pull-down) }} flows through the resistor.

## deeper:choosing-the-value

A pull-down must be small enough to beat leakage and stray pick-up on the input (CMOS inputs leak well under 1 µA, so even 100 kΩ works on a quiet bench) but large enough not to waste current while the button is held. 10 kΩ is the usual compromise. A smaller value also makes the line less sensitive to noise coupled from nearby wires, because it lowers the input's impedance.
`,
  },
  {
    id: 'pull-up-resistors',
    topic: 'switches-and-buttons',
    parts: [res('pull-up', '+', 'signal', 10000), button('button', 'signal', '-')],
    check(p) {
      p.at(0.05);
      p.near(p.live('9 - V(pull-up)'), 9, 0.01, 'the resting signal');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(Math.abs(p.live('9 - V(pull-up)')) < 0.01, 'the pressed signal is 0 V');
    },
    words: `
## title

Pull-up resistors

## summary

A resistor to + holds a signal high, and a button pulls it down to 0 V.

## overview

A **pull-up resistor** is a pull-down turned upside down. It goes from the signal wire to +. The button goes from the wire to −.

When the button is up, the resistor holds the wire high, near the battery's voltage. When the button is pressed, it joins the wire to −. The wire goes low.

So with a pull-up, pressed means **low**. That may sound back to front. But it is very common. Many chips have pull-up resistors built in, so you only need to add a button to −.

## components

- **Battery**: 9 V.
- **Resistor**: 10 kΩ, the pull-up, from + to the signal wire.
- **Push button**: from the signal wire to −.

## circuit

Press **Run**. Open the **Multimeter** and touch its probes across the button. It reads 9 V. The signal is high.

Select the button and hold **Press and hold**. The meter falls to 0 V. Now all 9 V is across the resistor instead.

## maths

The signal's voltage is the battery's voltage less the drop across the resistor:

$$ V_signal = 9 − V_R $$

Right now that is:

$$ V_signal = 9 − {{ V(pull-up) }} = {{ 9 - V(pull-up) : V }} $$

With the button pressed, the current is 9 V / 10 kΩ = 0.9 mA. Right now it is {{ I(pull-up) }}.

## deeper:open-collector

Pull-ups are everywhere because many outputs can only pull down: open-collector and open-drain outputs (like the comparator's) and buses such as I²C, where several chips share one wire. Any device can pull the shared line low, and the single pull-up brings it high again when all let go. The pull-up value then trades speed (the line's capacitance charges through it) against current when a device holds it low.
`,
  },
  {
    id: 'button-turns-light-off',
    topic: 'switches-and-buttons',
    parts: [
      res('resistor', '+', 'a', 470),
      led('led', 'a', '-', 'yellow'),
      button('button', 'a', '-'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'lit at rest');
      p.stim('button', 'pressed', true);
      p.wait(0.05);
      p.expect(p.dark(), 'pressing the button puts the LED out');
      p.near(p.current('resistor'), 9 / 470, 0.02, 'the current through the resistor');
    },
    words: `
## title

A button that turns a light off

## summary

A button across an LED gives the current an easy way round it, so pressing it puts the light out.

## overview

Most buttons turn something **on**. This one turns a light **off**. It does it by giving the current a short cut.

The button sits across the LED, from its long leg to its short leg. When the button is up, the current has to go through the LED, so it lights.

When you press the button, the current has a new path with no resistance at all. Current takes the easy path. Almost none goes through the LED, so it goes out. The resistor is still in the loop, so the current stays safe.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω. It limits the current, with or without the short cut.
- **LED**: yellow.
- **Push button**: across the LED.

## circuit

Press **Run**. The LED is lit.

Select the button and hold **Press and hold**. The LED goes out. Select the resistor: its current went up a little, not down. The current did not stop. It just went round the LED.

## maths

With the button up, the LED takes about 2 V:

$$ I = (9 − 2) / 470 ≈ 15 mA $$

With the button pressed, the resistor gets all 9 V:

$$ I = 9 / 470 ≈ 19 mA $$

Right now the resistor has {{ I(resistor) }} and the LED has {{ I(led) }}.

## deeper:shorting-safely

Shorting out a load like this is safe only because something else in the loop limits the current. Here it's the resistor. Pressing a button straight across a battery, or across a part with no resistor in series, is a dead short: the battery dumps as much current as its internal resistance allows, the wires and battery heat up, and lithium cells can catch fire. This "crowbar" idea is used on purpose in protection circuits, but always with a fuse to blow.
`,
  },
  {
    id: 'switch-on-the-minus-side',
    topic: 'switches-and-buttons',
    parts: [...ledWithResistor('led', '+', 'low', 'green', 470), toggle('switch', 'low', '-')],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'off');
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(p.lit(), 'the switch on the − side lights the LED');
    },
    words: `
## title

The switch can go anywhere

## summary

A switch on the − side of an LED works just as well as one on the + side.

## overview

A switch works by opening or closing the loop. When the loop is open, no current can flow anywhere in it. When it is closed, current flows all the way round.

So a switch does not have to be next to the + side of the battery. Here it sits between the LED and −. When it opens, the loop is broken, and the LED goes off.

A switch on the + side is called a **high-side** switch. One on the − side is a **low-side** switch. Transistors often switch on the low side, as you will see later.

## components

- **Battery**: 9 V.
- **Resistor**: 470 Ω.
- **LED**: green.
- **Toggle switch**: between the LED and −.

## circuit

Press **Run**. The LED is off.

Select the switch and tick **Switch on**. The LED lights, just as if the switch were on the + side. Untick it and the LED goes off.

## maths

With the switch on, the loop is complete:

$$ I = (9 − 2.1) / 470 ≈ 15 mA $$

With it off, the loop is open, so the current is 0. Right now the LED has {{ I(led) }}.

## deeper:high-or-low-side

Electrically both positions stop the current, but they leave different voltages behind. With a low-side switch open, the LED and resistor float up to the + rail, so the load is still "live" relative to −; touching it, or a fault from it to the chassis, can still pass current. That's why mains switches and fuses always go in the live (high-side) wire, and why car wiring, which uses the body as −, switches many loads on the + side.
`,
  },
  {
    id: 'latching-and-momentary',
    topic: 'switches-and-buttons',
    parts: [
      toggle('switch', '+', 'a'),
      ...ledWithResistor('switch-led', 'a', '-', 'green', 470),
      button('button', '+', 'b'),
      ...ledWithResistor('button-led', 'b', '-', 'red', 470),
    ],
    check(p) {
      p.at(0.05);
      p.set('switch', 'on', true);
      p.press('button');
      p.expect(p.lit('switch-led'), 'the toggle stays on');
      p.expect(p.dark('button-led'), 'the button LED goes off when let go');
    },
    words: `
## title

Latching or momentary?

## summary

A toggle switch stays where you put it. A push button springs back when you let go.

## overview

Switches come in two main kinds.

A **latching** switch stays where you leave it. Flick a light switch on, and it stays on. You don't have to hold it. A toggle switch is like this.

A **momentary** switch only works while you hold it. Let go and a spring pushes it back. A doorbell and a keyboard key are like this. A push button is momentary.

You pick the kind that suits the job. A lamp needs a latching switch. A doorbell needs a momentary one, or it would ring all day.

## components

- **Battery**: 9 V.
- **Toggle switch**: latching. It lights the green LED.
- **Push button**: momentary. It lights the red LED.
- **Two resistors**: 470 Ω each.
- **Green LED** and **red LED**.

## circuit

Press **Run**. Select the toggle switch and tick **Switch on**. The green LED lights, and stays lit.

Now select the button and hold **Press and hold**. The red LED lights. Let go, and it goes out at once.

## maths

Each LED is on its own branch, with the full battery across it:

$$ I = (9 − 2) / 470 ≈ 15 mA $$

Right now the green LED has {{ I(switch-led) }} and the red one has {{ I(button-led) }}.

## deeper:soft-latching

Many modern gadgets use a momentary button even for power, and latch electronically: a press wakes a microcontroller or flips a flip-flop, which then holds a transistor on. This "soft latch" lets the device turn itself off when idle, ask before shutting down, or treat a long press differently from a short one. A purely mechanical latching switch can't do any of that, but it does guarantee the power is truly off.
`,
  },
  {
    id: 'smoothing-a-button',
    topic: 'switches-and-buttons',
    parts: [
      button('button', '+', 'in'),
      res('resistor', 'in', 'out', 1000),
      cap('capacitor', 'out', '-', 10e-6),
      res('pull-down', 'out', '-', 10000),
    ],
    check(p) {
      p.at(0.05);
      p.stim('button', 'pressed', true);
      p.wait(0.004);
      p.expect(p.voltage('capacitor') < 5, 'the voltage climbs, not jumps');
      p.wait(0.1);
      p.near(p.voltage('capacitor'), (9 * 10000) / 11000, 0.02, 'the settled voltage');
    },
    words: `
## title

Smoothing a button

## summary

A resistor and a capacitor turn a button's jumpy press into a smooth rise and fall.

## overview

When you press a button, its metal contacts don't close cleanly. They bounce, like a ball dropped on the floor. For a few thousandths of a second, the button goes on, off, on, off. You can't see it, but a fast chip can. It might count one press as five.

One fix is a **capacitor**. It fills up through a resistor, so its voltage can't jump. It rises smoothly, and short bounces barely move it. When you let go, it empties through the pull-down resistor, so the voltage falls smoothly too.

This is called **debouncing**.

## components

- **Battery**: 9 V.
- **Push button**: from + to the resistor.
- **Resistor**: 1 kΩ. It fills the capacitor.
- **Capacitor**: 10 µF. Its long leg goes to the resistor.
- **Resistor**: 10 kΩ, the pull-down. It empties the capacitor.

## circuit

Press **Run**. Put the **Oscilloscope** on the capacitor. Then select the button and hold **Press and hold**.

The voltage does not jump to the top. It curves up in about a twentieth of a second. Let go, and it curves back down more slowly.

Try a bigger capacitor. The curves get slower.

## maths

How fast the capacitor fills is set by the time constant:

$$ τ = R × C = {{ resistor.resistance }} × {{ capacitor.capacitance }} = {{ resistor.resistance * capacitor.capacitance : s }} $$

The bounces last only about 1 ms, much less than τ. So they can't move the voltage much. Right now the capacitor has {{ V(capacitor) }} across it.

## deeper:schmitt

The RC filter only slows the edge down; a slow edge wandering through a logic input's threshold can itself cause multiple counts, as noise rides on it. So RC debouncing is paired with a Schmitt-trigger input (such as a 74HC14), whose hysteresis turns the slow curve back into one clean edge. Many designs skip the hardware entirely and debounce in software, ignoring changes for 10–50 ms after the first edge.
`,
  },
  {
    id: 'reset-button',
    topic: 'switches-and-buttons',
    parts: [
      res('fill', '+', 'store', 10000),
      cap('capacitor', 'store', '-', 100e-6),
      button('button', 'store', 'drain'),
      res('drain-resistor', 'drain', '-', 330),
    ],
    check(p) {
      p.at(6);
      p.expect(p.voltage('capacitor') > 5, 'the capacitor fills up');
      p.stim('button', 'pressed', true);
      p.wait(0.2);
      p.expect(p.voltage('capacitor') < 0.4, 'the button empties it');
      p.stim('button', 'pressed', false);
      p.wait(1);
      p.near(p.voltage('capacitor'), 9 * (1 - Math.exp(-1)), 0.1, 'refilled for one time constant');
    },
    words: `
## title

A reset button

## summary

A button across a capacitor empties it in a flash. Let go and it starts to fill again.

## overview

A capacitor stores charge. Here it fills slowly through a 10 kΩ resistor. It takes a few seconds to get full.

The button sits across the capacitor, with a small 330 Ω resistor. Press it and the charge rushes out through that easy path. The capacitor is empty in a moment. Let go and it starts to fill all over again.

This is how many timers are **reset**. The capacitor's voltage tells how much time has passed. The button sets the clock back to zero.

The 330 Ω resistor matters. Without it, the charge would rush out with a huge current, and could spark the contacts. Try a 100 Ω resistor instead: it gets too hot.

## components

- **Battery**: 9 V.
- **Resistor**: 10 kΩ. It fills the capacitor slowly.
- **Capacitor**: 100 µF. Its long leg goes to the resistor.
- **Push button**: across the capacitor.
- **Resistor**: 330 Ω, in series with the button.

## circuit

Press **Run** and put the **Oscilloscope** on the capacitor. Its voltage climbs towards 9 V.

Select the button and hold **Press and hold** for a moment. The voltage drops almost to 0 V. Let go, and watch it climb again from the bottom.

## maths

It fills with this time constant:

$$ τ_fill = {{ fill.resistance }} × {{ capacitor.capacitance }} = {{ fill.resistance * capacitor.capacitance : s }} $$

It empties about thirty times faster:

$$ τ_empty = {{ drain-resistor.resistance }} × {{ capacitor.capacitance }} = {{ drain-resistor.resistance * capacitor.capacitance : s }} $$

The biggest current when you press is 9 V / 330 Ω, about 27 mA. Right now the capacitor has {{ V(capacitor) }}.

## deeper:contact-ratings

Switch contacts are rated for the current they can make and break, and capacitive loads are hard on them: the inrush when contacts close onto a charged capacitor can weld them or pit their plating. A series resistor sets the peak (here about 27 mA) and the energy dumped in it is the capacitor's stored ½CV², about 4 mJ. Power-on reset circuits for microcontrollers use exactly this capacitor-and-button arrangement on the reset pin.
`,
  },
  {
    id: 'current-through-a-switch',
    topic: 'switches-and-buttons',
    parts: [
      toggle('switch', '+', 'on'),
      ...ledWithResistor('led1', 'on', '-', 'red', 470),
      ...ledWithResistor('led2', 'on', '-', 'yellow', 470),
      ...ledWithResistor('led3', 'on', '-', 'green', 470),
    ],
    check(p) {
      p.at(0.05);
      p.set('switch', 'on', true);
      p.wait(0.05);
      const sum = p.current('led1') + p.current('led2') + p.current('led3');
      p.near(p.current('switch', 's'), sum, 0.01, 'the switch current');
      p.expect(sum > 0.04, 'three LEDs draw over 40 mA');
    },
    words: `
## title

How much current can a switch carry?

## summary

One switch feeding three LEDs carries all three currents added up.

## overview

A switch is a small part. Its metal contacts touch to let current through. If too much current flows, the contacts get hot and wear out. So every switch has a **rating**: the most current it can safely carry.

When one switch feeds several things, it carries all their currents at once. Here one switch feeds three LEDs. Each LED takes about 15 mA, so the switch carries about 45 mA.

A tiny button might be rated for 50 mA. A light switch at home can carry several amps. Always check that the switch can take the total.

## components

- **Battery**: 9 V.
- **Toggle switch**: turns on all three LEDs.
- **Three resistors**: 470 Ω each.
- **Red, yellow and green LEDs**: each on its own branch after the switch.

## circuit

Press **Run**. Select the switch and tick **Switch on**. All three LEDs light.

Select the switch to see its current, then each LED in turn. Add up the three LED currents. They make the switch's current.

## maths

Each branch takes:

$$ I ≈ (9 − 2) / 470 ≈ 15 mA $$

The switch carries the sum:

$$ I_switch = I_1 + I_2 + I_3 = {{ I(led1) + I(led2) + I(led3) : A }} $$

## deeper:ac-and-dc-ratings

Switch ratings are often printed as two figures, such as 3 A 250 V AC and 1 A 30 V DC. DC is harder to break: an AC arc goes out by itself each time the current passes through zero, 100 times a second, while a DC arc can keep burning across opening contacts. Inductive loads such as motors and relays make it worse, because they push back a voltage spike when the current is interrupted, so ratings for those loads are lower still.
`,
  },
  {
    id: 'voltage-across-a-switch',
    topic: 'switches-and-buttons',
    parts: [toggle('switch', '+', 'a'), ...ledWithResistor('led', 'a', '-', 'red', 470)],
    check(p) {
      p.at(0.05);
      p.expect(
        Math.abs(p.live('V(switch)')) > 6,
        'an open switch has most of the battery across it',
      );
      p.set('switch', 'on', true);
      p.wait(0.05);
      p.expect(Math.abs(p.live('V(switch)')) < 0.01, 'a closed switch has almost no voltage');
    },
    words: `
## title

The voltage across a switch

## summary

An open switch has the battery's voltage across it. A closed switch has almost none.

## overview

What does a meter read across a switch? It depends on whether it is open or closed.

A **closed** switch is like a piece of wire. It has almost no resistance. So it takes almost no voltage. The LED and resistor share the battery's voltage between them.

An **open** switch has a gap. No current flows, so the resistor and LED take no voltage. The whole push of the battery ends up across the gap.

This is a handy fault-finding trick. If you find the full battery voltage across a part, the loop is broken at that part.

## components

- **Battery**: 9 V.
- **Toggle switch**: starts off.
- **Resistor**: 470 Ω.
- **LED**: red.

## circuit

Press **Run**. Open the **Multimeter** and touch its probes on the two sides of the switch. It reads close to the battery's voltage.

Select the switch and tick **Switch on**. The LED lights, and the meter falls to 0 V.

## maths

Round the loop, the voltages add up to the battery's:

$$ V_battery = V_switch + V_R + V_LED $$

Right now the switch has {{ V(switch) }} across it, the resistor has {{ V(led-resistor) }} and the LED has {{ V(led) }}.

## deeper:why-not-quite-nine

With the switch open, the reading is a little under 9 V: a real meter draws a tiny current through the LED and resistor to make its measurement (a typical digital meter has 10 MΩ of input resistance), and at that nanoamp level the LED still drops over a volt. In the simulation, the open switch's very high resistance plays the same role. Either way, it's the open gap that takes nearly all of the voltage.
`,
  },
];
