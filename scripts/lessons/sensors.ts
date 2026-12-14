/** New Lessons: sensors. */
import { led, ledWithResistor, npn, part, res } from '../templates/specs/parts';
import type { LessonSpec } from './types';

const FIVE_VOLTS = { def: 'battery', settings: { voltage: 5 } } as const;

export const SENSORS: LessonSpec[] = [
  {
    id: 'sensor-dividers',
    topic: 'sensors',
    related: ['missions/build-a-night-light'],
    parts: [
      part('flex', 'flex-sensor', { '1': '+', '2': 'sense' }),
      res('bottom', 'sense', '-', 47000),
    ],
    check(p) {
      p.at(0.05);
      const flat = p.voltage('bottom');
      p.near(flat, (9 * 47000) / (25000 + 47000), 0.05, 'middle voltage when flat');
      p.stim('flex', 'bend', 90);
      p.wait(0.05);
      p.expect(p.voltage('bottom') < flat - 1, 'bending the strip lowers the middle voltage');
    },
    words: `
## title

Reading a sensor as a voltage

## summary

Put a sensor in a voltage divider, and its change in resistance becomes a change in voltage.

## overview

Many sensors are just resistors that change. A **flex sensor** is a thin strip. Bend it, and its resistance goes up.

But most circuits do not read resistance. They read **voltage**. So we turn one into the other with a **voltage divider**. The sensor sits on top. A fixed resistor sits below it. The point in the middle has a voltage that moves when the sensor changes.

When the sensor's resistance goes up, it takes a bigger share of the battery's voltage. So the middle point falls. This trick works for light, heat, force and bend sensors alike.

## components

- **Battery**: 9 V.
- **Flex sensor**: about 25 kΩ when flat. It is the top half of the divider.
- **Resistor**: 47 kΩ, the bottom half of the divider.

## circuit

Press **Run**. Look at the Maths tab, or use the **Multimeter** across the 47 kΩ resistor. The strip is flat, so the middle sits at about 5.9 V.

Select the flex sensor and raise **Bend**. The middle voltage drops. Bend it all the way and it falls to about 2.9 V. Let it go flat again and the voltage comes back.

## maths

The voltage in the middle of the divider is:

$$ V_mid = V × R_bottom / (R_flex + R_bottom) $$

Right now the flex sensor has this much resistance:

$$ R_flex = {{ V(flex) / I(flex) : Ω }} $$

So the middle point is at:

$$ V_mid = {{ V(bottom) }} $$

## deeper:choosing-the-fixed-resistor

The divider is most sensitive when the fixed resistor is near the geometric mean of the sensor's extremes. Here the flex sensor spans roughly 25 kΩ to 100 kΩ, and √(25 k × 100 k) = 50 kΩ, so 47 kΩ gives close to the largest swing in V_mid. A microcontroller's analogue input or a comparator then reads that voltage. If the next stage draws current, buffer the middle point with a voltage follower so the load does not upset the divider.
`,
  },
  {
    id: 'force-sensors',
    topic: 'sensors',
    parts: [
      part('pad', 'force-sensor', { '1': '+', '2': 'pressed' }),
      ...ledWithResistor('led', 'pressed', '-', 'yellow', 220),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'untouched, the LED is dark');
      p.stim('pad', 'force', 1);
      p.wait(0.05);
      const light = p.current('led');
      p.expect(light > 1e-4, 'a light press lets some current through');
      p.stim('pad', 'force', 100);
      p.wait(0.05);
      p.expect(p.current('led') > 0.01 && p.current('led') > light * 5, 'a hard press is brighter');
    },
    words: `
## title

Force sensors

## summary

A force sensor lets more current through the harder you press it.

## overview

A **force sensor** is a flat, round pad. Inside are two thin layers with a special ink. Press on the pad and the layers squash together. More paths open up for the current, so its resistance falls.

When nothing presses on it, its resistance is huge, many hundreds of kilohms. Almost no current can flow. Press hard and it falls to a few hundred ohms.

Force sensors are used in smart scales, drum pads and robot hands. Some game pads use them to tell a soft press from a hard one.

## components

- **Battery**: 9 V.
- **Force sensor**: a pad whose resistance falls when pressed.
- **Resistor**: 220 Ω. It keeps the LED safe when the pad is pressed hard.
- **LED**: shows how much current flows.

## circuit

Press **Run**. No one is pressing the pad, so the LED is dark.

Select the force sensor and raise **Force**. At about 1 N, like a light tap, the LED glows dimly. Push it up to 100 N, a firm press, and the LED shines brightly. Bring it back down and the LED fades.

## maths

The pad and the resistor are in series, so the current is:

$$ I = (V − V_LED) / (R_pad + R) $$

Right now the pad has this much resistance:

$$ R_pad = {{ V(pad) / I(pad) : Ω }} $$

and {{ I(led) }} flows through the LED.

## deeper:power-law

A force-sensitive resistor (FSR) follows a rough power law, R ∝ F^(−0.9) here: ten times the force gives about an eighth of the resistance. So the conductance (1/R) is close to proportional to force, which is why FSR circuits often use a transimpedance amplifier: an op-amp turns the sensor's current, not its voltage, into an output that rises almost in a straight line with force. FSRs are cheap and thin but drift and vary by ±10 % or more, so they suit "how hard, roughly" rather than real weighing; a scale uses a strain-gauge load cell in a Wheatstone bridge instead.
`,
  },
  {
    id: 'soil-moisture-sensors',
    topic: 'sensors',
    parts: [
      res('pull-up', '+', 'base', 47000),
      part('probe', 'soil-moisture-sensor', { '1': 'base', '2': '-' }),
      npn('transistor', 'collector', 'base'),
      res('resistor', '+', 'led-a', 470),
      led('led', 'led-a', 'collector', 'red'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'dry soil lights the warning LED');
      p.stim('probe', 'moisture', 50);
      p.wait(0.05);
      p.expect(p.dark(), 'at 50 % the LED is out');
      p.stim('probe', 'moisture', 100);
      p.wait(0.05);
      p.expect(p.dark(), 'wet soil turns the LED off');
    },
    words: `
## title

Soil moisture sensors

## summary

Water lets current flow through soil, so a probe can tell when a plant needs a drink.

## overview

Pure water hardly conducts at all. But the water in soil has salts in it, and that water **does** conduct. So wet soil has a low resistance, and dry soil has a high one.

A **soil probe** is just two metal prongs. You push them into the soil. The soil between them acts as a resistor.

Here the probe pulls the base of a transistor down to −. In wet soil it pulls hard, and the transistor stays off. When the soil dries out, the probe lets go. The 47 kΩ resistor then lifts the base, and the transistor lights a warning LED.

## components

- **Battery**: 9 V.
- **Resistor**: 47 kΩ, from + to the base. It pulls the base up.
- **Soil probe**: from the base to −. It pulls the base down when the soil is wet.
- **NPN transistor**: switches the LED.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: the "water me" light.

## circuit

Press **Run**. The soil starts at 10 % **Moisture**, quite dry. The red LED is lit.

Select the probe and raise **Moisture**, as if you watered the plant. The probe's resistance falls and the LED fades. By 50 % it is out. Let the soil dry out again and the LED comes back on.

## maths

The probe's resistance falls as the soil gets wetter. Right now it is:

$$ R_probe = {{ V(probe) / I(probe) : Ω }} $$

The base sees a voltage divider. The transistor turns on once the base gets above about 0.7 V:

$$ V_base = V × R_probe / (R_pull-up + R_probe) $$

Right now {{ I(led) }} flows through the LED.

## deeper:corrosion

A probe with DC flowing through it corrodes fast: one prong is an anode and slowly dissolves (electrolysis), and the reading drifts within weeks. Better designs power the probe only for a moment when they take a reading, drive it with AC, or use a capacitive sensor that measures the soil's permittivity through an insulating coating and never passes current through the soil at all.
`,
  },
  {
    id: 'ptc-thermistors',
    topic: 'sensors',
    parts: [
      part('ptc', 'ptc-thermistor', { '1': '+', '2': 'feed' }),
      ...ledWithResistor('led', 'feed', '-', 'red', 470),
    ],
    check(p) {
      p.at(0.05);
      const warm = p.current('led');
      p.expect(warm > 3e-3, 'at room temperature the LED is lit');
      p.stim('ptc', 'temperature', 100);
      p.wait(0.05);
      p.expect(p.current('led') < warm / 2, 'heating the PTC dims the LED');
    },
    words: `
## title

PTC thermistors

## summary

A PTC thermistor's resistance goes up as it gets hotter, the opposite of the usual kind.

## overview

A **thermistor** is a resistor that changes with heat. The usual kind is **NTC**, which stands for negative temperature coefficient. That is a long way to say its resistance goes **down** as it warms up.

A **PTC** thermistor does the opposite. Its resistance goes **up** as it warms up. PTC stands for positive temperature coefficient.

This makes a PTC part handy for safety. If too much current flows, the part heats up. Its resistance rises and cuts the current back down. Some fuses that reset themselves work this way.

## components

- **Battery**: 9 V.
- **PTC thermistor**: 1 kΩ at 25 °C, rising as it warms.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: shows how much current gets through.

## circuit

Press **Run**. At 25 °C the LED is lit.

Select the PTC thermistor and raise **Temperature**. Its resistance rises, so the LED gets dimmer. At 100 °C it is very dim. Cool it down below 0 °C and the LED gets brighter than before.

Compare this with the **Thermistors** Lesson. That one uses an NTC part, which goes the other way.

## maths

The current through the loop is:

$$ I = (V − V_LED) / (R_PTC + R) $$

Right now the PTC thermistor has this much resistance:

$$ R_PTC = {{ V(ptc) / I(ptc) : Ω }} $$

and {{ I(led) }} flows through the LED.

## deeper:polyfuses

Ceramic PTC thermistors (doped barium titanate) and polymer PTCs ("polyfuses") have a sharp switching temperature: below it the resistance barely changes, above it it can rise by several orders of magnitude. A polyfuse in series with a USB port sits at a fraction of an ohm until a short makes it self-heat past its trip point; it then latches into a high-resistance state, passing just enough current to stay hot, until the fault is removed and it cools. The simulated part uses a smooth exponential curve instead, so you can see the trend without the cliff.
`,
  },
  {
    id: 'hall-effect-sensors',
    topic: 'sensors',
    supply: FIVE_VOLTS,
    parts: [
      part('hall', 'hall-sensor', { vcc: '+', gnd: '-', out: 'field' }),
      ...ledWithResistor('led', 'field', '-', 'green', 220),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'no magnet: dark');
      p.stim('hall', 'magnetDistance', 5);
      p.wait(0.05);
      p.expect(p.lit(), 'magnet close: lit');
      p.stim('hall', 'magnetDistance', 12);
      p.wait(0.05);
      p.expect(p.lit(), 'at 12 mm it stays lit (hysteresis)');
      p.stim('hall', 'magnetDistance', 20);
      p.wait(0.05);
      p.expect(p.dark(), 'beyond 15 mm: dark again');
    },
    words: `
## title

Hall-effect sensors

## summary

A Hall sensor feels a magnet with no moving parts and switches its output on.

## overview

A **reed switch** uses two thin metal strips that snap together near a magnet. A **Hall-effect sensor** does the same job with no moving parts at all. It is a tiny chip.

Inside the chip, a current flows through a thin slice of material. A magnet pushes the moving charges to one side. That makes a small voltage across the slice. The chip sees this voltage and switches its output **high**.

This sensor has three legs: + supply, − supply and the output. Hall sensors count the turns of bike wheels and motors. They tell a phone when its cover is shut.

## components

- **Battery**: 5 V.
- **Hall-effect sensor**: its output goes high when a magnet is close.
- **Resistor**: 220 Ω, to keep the LED safe.
- **LED**: lights when the output is high.

## circuit

Press **Run**. The magnet is 50 mm away and the LED is dark.

Select the Hall sensor and slide **Magnet distance** down. At 10 mm the LED lights. Now move it slowly back out. At 12 mm the LED is **still** on. It only goes off past 15 mm.

The gap between "on at 10 mm" and "off at 15 mm" stops the output from flicking on and off when the magnet sits right at the edge.

## maths

When the output is high, the LED and its resistor share the 5 V:

$$ I = (V − V_LED) / R = (5 − 2) / 220 ≈ 0.014 A $$

Right now {{ I(led) }} flows through the LED.

## deeper:hysteresis

The two switching points are called the operate point and the release point, and the gap between them is hysteresis. Real Hall switches specify these as flux densities (for example operate at 3.5 mT, release at 2.5 mT) rather than distances, because field strength falls off steeply with distance and depends on the magnet. Linear (ratiometric) Hall sensors also exist: their output sits at half the supply with no field and moves up or down in proportion to the field and its polarity, which is how current sensors and joystick position sensors work.
`,
  },
  {
    id: 'motion-sensors',
    topic: 'sensors',
    supply: FIVE_VOLTS,
    parts: [
      part('pir', 'pir-sensor', { vcc: '+', gnd: '-', out: 'motion' }),
      ...ledWithResistor('led', 'motion', '-', 'white', 220),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'nobody near: dark');
      p.stim('pir', 'distance', 300);
      p.wait(0.05);
      p.expect(p.lit(), 'someone at 3 m: lit');
      p.stim('pir', 'distance', 900);
      p.wait(0.05);
      p.expect(p.dark(), 'they walk away: dark');
    },
    words: `
## title

Motion sensors

## summary

A PIR sensor module sees the warmth of a moving body and turns its output on.

## overview

Your body gives off heat as light you cannot see, called **infrared**. A **PIR** sensor looks for it. PIR stands for passive infrared. It is "passive" because it sends nothing out. It only looks.

The white dome on top is a lens. It splits the room into zones. When a warm body moves from one zone to the next, the sensor sees the change. A still room, even a warm one, does not set it off.

The sensor comes as a **module**: a small board with the hard work done for you. It has three pins: + supply, − supply and a digital output. The output goes high when it sees motion. That is all you need to read.

## components

- **Battery**: 5 V.
- **PIR sensor module**: output high when someone moves within about 5 m.
- **Resistor**: 220 Ω, to keep the LED safe.
- **LED**: the light that comes on.

## circuit

Press **Run**. No one is near, so the LED is dark.

Select the PIR sensor and bring **Obstacle distance** under 5 m (500 cm), as if someone walked in. The output goes high and the LED lights. Move them back out past 5.5 m and the light goes off.

## maths

The output is either low (0 V) or high (5 V). Nothing in between. That makes it a **digital** sensor. When it is high:

$$ I = (V − V_LED) / R $$

Right now {{ I(led) }} flows through the LED.

## deeper:pyroelectric

Inside the can is a pyroelectric element, usually split into two halves wired in opposition. A uniform change (the room warming up) hits both halves and cancels out; a warm body moving across the Fresnel lens's zones hits one half then the other, giving a signal. The module's own chip (often a BISS0001) amplifies that, compares it to a threshold and holds the output high for a few seconds; trimmers on the board set the hold time and sensitivity. The simulated module simply follows the distance Stimulus.
`,
  },
  {
    id: 'sound-sensors',
    topic: 'sensors',
    supply: FIVE_VOLTS,
    parts: [
      part('mic', 'sound-sensor', { vcc: '+', gnd: '-', out: 'loud' }),
      ...ledWithResistor('led', 'loud', '-', 'blue', 220),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'quiet: dark');
      p.stim('mic', 'quietness', 20);
      p.wait(0.05);
      p.expect(p.lit(), 'loud: lit');
      p.stim('mic', 'quietness', 45);
      p.wait(0.05);
      p.expect(p.lit(), '45 % quietness is still loud enough (hysteresis)');
      p.stim('mic', 'quietness', 80);
      p.wait(0.05);
      p.expect(p.dark(), 'quiet again: dark');
    },
    words: `
## title

Sound sensors

## summary

A sound sensor module turns a loud noise into an on or off signal.

## overview

Sound is air that shakes back and forth very fast. A **microphone** turns that shaking into a tiny voltage that wobbles too.

That wobble is far too small to light an LED. So the **sound sensor module** has a chip on the board that checks it. If the sound is louder than a set level, the output goes high. If not, it stays low.

This gives a simple yes or no: "Is it loud right now?" It is handy for a clap switch or a noise alarm. It cannot tell you **what** the sound was.

## components

- **Battery**: 5 V.
- **Sound sensor module**: output high while it hears a loud noise.
- **Resistor**: 220 Ω, to keep the LED safe.
- **LED**: lights while it is loud.

## circuit

Press **Run**. The room is quiet (100 % **Quietness**) and the LED is dark.

Select the sound sensor and lower **Quietness** below 40 %, like a clap. The LED lights. Now raise it to 45 %. The LED stays on. It only goes off once the room is quieter than 50 %.

## maths

The module's output is high or low. When it is high, the LED current is:

$$ I = (V − V_LED) / R $$

Right now {{ I(led) }} flows through the LED.

## deeper:envelope

A microphone signal is AC: it swings above and below its resting level hundreds or thousands of times a second. To decide "loud or not", the module amplifies it and compares it against a threshold set by a trimmer, so the raw output flickers at the sound's frequency. A clean on/off signal needs an envelope detector (a diode and a capacitor that hold the peak) or software that ignores short gaps. The simulated module skips straight to the envelope.
`,
  },
  {
    id: 'active-low-outputs',
    topic: 'sensors',
    supply: FIVE_VOLTS,
    parts: [
      part('ir', 'ir-obstacle-sensor', { vcc: '+', gnd: '-', out: 'near' }),
      res('resistor', '+', 'led-a', 220),
      led('led', 'led-a', 'near', 'red'),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.dark(), 'nothing near: dark');
      p.stim('ir', 'distance', 5);
      p.wait(0.05);
      p.expect(p.lit(), 'something close: the output goes low and the LED lights');
    },
    words: `
## title

Active-low outputs

## summary

Some sensors say "yes" by pulling their output low, not high.

## overview

An **infrared obstacle sensor** shines invisible light forward. If something is close, the light bounces back into a second part that sees it.

You might expect the output to go high when it sees something. This one does the opposite. Its output sits **high** when the way is clear. It goes **low** when something is close. We call this **active low**: low means "yes".

So the LED is wired the other way up. Its resistor goes to +, and its short leg goes to the output. When the output goes low, there is a path from + to the output, and the LED lights.

## components

- **Battery**: 5 V.
- **IR obstacle sensor module**: output low when something is within 10 cm.
- **Resistor**: 220 Ω, from + to the LED.
- **LED**: its short leg goes to the sensor's output.

## circuit

Press **Run**. Nothing is in front of the sensor, so its output is high. Both ends of the LED path are at 5 V, so the LED is dark.

Select the IR sensor and bring **Obstacle distance** below 10 cm. The output goes low and the LED lights. Move the object back past 12 cm and the LED goes out.

## maths

When the output is low, the full 5 V is across the resistor and LED:

$$ I = (V − V_LED) / R $$

When it is high, there is no voltage across them, so no current flows. Right now {{ I(led) }} flows through the LED.

## deeper:why-active-low

Active-low signals are everywhere: chip-select, reset and interrupt lines are usually active low, shown with a bar over the name or a trailing # or _N. One reason is history: early TTL logic could sink current much better than it could source it. Another is safety: a broken wire or unplugged module floats high through a pull-up, which reads as "no", not as a false alarm. And several active-low open-collector outputs can share one line with a single pull-up (a wired-OR), so any one of them can pull it low.
`,
  },
  {
    id: 'tilt-sensors',
    topic: 'sensors',
    parts: [
      part('tilt', 'tilt-switch', { '1': '+', '2': 'feed' }),
      ...ledWithResistor('led', 'feed', '-', 'green', 470),
    ],
    check(p) {
      p.at(0.05);
      p.expect(p.lit(), 'upright: lit');
      p.stim('tilt', 'tilt', 60);
      p.wait(0.05);
      p.expect(p.dark(), 'tipped over: dark');
      p.stim('tilt', 'tilt', 40);
      p.wait(0.05);
      p.expect(p.dark(), 'at 40° it stays open (hysteresis)');
      p.stim('tilt', 'tilt', 20);
      p.wait(0.05);
      p.expect(p.lit(), 'upright again: lit');
    },
    words: `
## title

Tilt sensors

## summary

A tilt switch has a tiny metal ball inside that rolls away when it is tipped over.

## overview

A **tilt switch** is a small tube with a metal ball inside. Two contacts sit at the bottom. When the tube stands up, the ball rests on both contacts and joins them. Current can flow.

Tip the tube over and the ball rolls away. The contacts are no longer joined, so the switch is open.

It is a simple way to sense if something has fallen over. Heaters use one to switch off if they tip. Toys use them to wake up when they are moved.

## components

- **Battery**: 9 V.
- **Tilt switch**: closed when upright, open when tipped.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: lights while the switch is upright.

## circuit

Press **Run**. The switch is upright, so the LED is lit.

Select the tilt switch and raise **Tilt**. Past 45° the ball rolls off the contacts and the LED goes out. Now bring it back to 40°. The LED stays off. The ball has to roll back past 30° to join the contacts again.

## maths

With the switch closed, it is a plain LED circuit:

$$ I = (V − V_LED) / R $$

Right now {{ I(led) }} flows through the LED. With the switch open, no current can flow.

## deeper:bounce-and-safety

A rolling ball makes and breaks contact many times as it settles, so a tilt switch bounces far worse than a push button; a microcontroller reading one should debounce it over tens of milliseconds. Older tilt switches used a drop of mercury, which makes a clean, low-resistance contact but is toxic, and is now banned in most products under RoHS. For real angle measurement, an accelerometer chip measures the direction of gravity on three axes instead.
`,
  },
];
