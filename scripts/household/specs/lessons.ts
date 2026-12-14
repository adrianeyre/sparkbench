/**
 * Household wiring Lessons: supply, lamps and switching, plugs and
 * protection (#197); motors, magnets and transformers (#198); the meter and
 * energy cost (#202). The generator puts the safety note at the start of
 * every overview.
 */
import type { LessonSpec } from '../types';
import { GATE } from './gate';
import {
  behindMcb,
  behindRcd,
  corridor,
  doorbell,
  lne,
  LNE,
  mains,
  metered,
  onLead,
  part,
  plugged,
  primary,
  switchedLamp,
  tank,
} from './parts';

const ON = 0.2;

export const LESSONS: LessonSpec[] = [
  // ---------------------------------------------------------------- #197
  {
    id: 'live-and-neutral',
    issue: 197,
    related: ['missions/light-a-mains-lamp'],
    circuit: {
      parts: [mains(), part('lamp', 'lamp-holder', { wattage: 60 })],
      wires: [
        ['mains.L', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    expect: [{ play: [{ run: ON }], current: ['lamp/filament', 0.25, 0.27] }],
    words: `
## title

Live and neutral

## summary

Mains power comes in on two wires. The live wire pushes and pulls. The neutral wire brings the current back.

## overview

A battery has a + and a −. The mains in a home has a **live** and a **neutral** instead.

The live wire swings from + to − and back, 50 times a second. This is **AC**, short for alternating current. The neutral wire stays close to 0 V. It is the way back for the current.

A lamp needs both. Current flows out on the live, through the lamp, and back on the neutral. Break either wire and the lamp goes out.

The wires have colours so you can tell them apart. Live is **brown**. Neutral is **blue**. A third wire, **green and yellow**, is the earth. You will meet it later.

## components

- **Mains supply**: 230 V AC, with live (L), neutral (N) and earth (E) terminals.
- **Lamp holder**: a 60 W lamp, wired to live and neutral.

## circuit

Press **Run**. The lamp lights.

Open the **Multimeter** and touch its probes on the lamp's two terminals. It reads about 230 V. A meter on AC shows the RMS value: the steady voltage that would give the same heat.

Now try a 120 V supply. Select the Mains supply and change its Setting to 120 V. The lamp glows much less.

## maths

The supply's 230 V is an RMS value. The live wire really swings higher than that, to its peak:

$$ V_peak = 230 × 1.414 = 325 V $$

But for heat and light, 230 V AC does the same work as 230 V DC.

## deeper:rms

RMS stands for root mean square: square the voltage at every moment, take the average over a cycle, then the square root. For a sine wave that comes to the peak divided by √2. Heaters and lamps care about RMS because their power goes as V². Most of Europe uses 230 V at 50 Hz; North America uses 120 V at 60 Hz.
`,
  },
  {
    id: 'power-at-230-volts',
    issue: 197,
    circuit: {
      parts: [mains(), part('kettle', 'appliance', { power: 2000, kind: 'kettle' })],
      wires: lne('mains', LNE, 'kettle', LNE),
    },
    expect: [{ play: [{ run: ON }], current: ['kettle/element', 8.4, 8.8] }],
    words: `
## title

Power at 230 V

## summary

Power is voltage times current. At 230 V, a 2000 W kettle draws almost 9 A.

## overview

Every appliance says its power in **watts** (W). A kettle might be 2000 W. A lamp might be 60 W.

Power tells you how fast energy is used. It is the voltage times the current:

- More power at the same voltage means more current.
- The mains voltage is fixed, so a big appliance draws a big current.

Big currents need thick wires. That is why a kettle has a thick cable and a lamp has a thin one.

## components

- **Mains supply**: 230 V.
- **Appliance**: a 2000 W kettle, with live, neutral and earth wired.

## circuit

Press **Run**. Open the **Multimeter** and measure the current through the kettle. It reads about 8.6 A.

Now select the kettle and change its power to 1000 W. Run again. The current halves.

## maths

Power is voltage times current. So current is power divided by voltage:

$$ P = V × I $$

$$ I = P / V = 2000 / 230 = 8.7 A $$

A 60 W lamp draws much less:

$$ I = 60 / 230 = 0.26 A $$

## deeper:resistance

An appliance's element is a resistor of V²/P: a 2000 W element at 230 V is about 26 Ω. The simulated supply has a small resistance of its own (its loop impedance), so the voltage at the kettle sags a few volts and the current is a little under the ideal 8.7 A.
`,
  },
  {
    id: 'a-lamp-and-a-switch',
    issue: 197,
    related: ['missions/light-a-mains-lamp'],
    circuit: switchedLamp(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0, 0.001] },
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: ON }],
        current: ['lamp/filament', 0.25, 0.27],
      },
    ],
    words: `
## title

A lamp and a switch

## summary

A wall switch breaks the live wire, so the lamp is safe when it is off.

## overview

A **one-way switch** has two terminals, COM and L1. When it is on, they join. When it is off, there is a gap.

The switch must go in the **live** wire, never the neutral. Both work to turn the lamp off. But with the switch in the neutral, the lamp is still joined to the live when it is off. Touch it while changing a bulb and you could get a shock.

So the brown live wire goes into the switch. A wire from the switch goes on to the lamp. The blue neutral goes straight to the lamp.

## components

- **Mains supply**: 230 V.
- **One-way switch**: in the live wire, COM from the supply, L1 to the lamp.
- **Lamp holder**: a 60 W lamp.

## circuit

Press **Run**. The lamp is off, because the switch is off.

Select the switch and turn it on. The lamp lights. Turn it off again and it goes out.

Measure the voltage from the lamp's L terminal to the supply's N with the switch off. It is 0 V. The lamp is dead.

## maths

The lamp is 60 W at 230 V. Its current is:

$$ I = P / V = 60 / 230 = 0.26 A $$

## deeper:switched-live

Sparkbench gives a Diagnosis when a switch or fuse is in the neutral: the Circuit works, but the lamp stays live when switched off. Real switches are single-pole for this reason, and the wire from a switch to a lamp is called the switched live.
`,
  },
  {
    id: 'wiring-a-plug',
    issue: 197,
    related: ['missions/wire-a-plug', 'quizzes/socket-faults'],
    circuit: plugged(),
    expect: [{ play: [{ run: ON }], current: ['kettle/element', 8.4, 8.8] }],
    words: `
## title

Wiring a plug

## summary

A plug has three terminals: brown to live, blue to neutral, green and yellow to earth. A fuse sits in the live.

## overview

A plug joins an appliance's cable to a socket. It has three pins and three terminals.

- The **brown** wire goes to the live terminal. The fuse is on this side.
- The **blue** wire goes to the neutral terminal.
- The **green and yellow** wire goes to the earth terminal, at the top.

The fuse protects the cable. If too much current flows, the fuse wire melts and the power stops.

Mix up live and neutral and the appliance still runs. But now the fuse is in the neutral. The appliance can stay live even when the fuse has blown.

## components

- **Mains supply**: wired to a **Socket**.
- **Plug**: a 13 A fuse, its pins in the socket.
- **Appliance**: a 2000 W kettle on the plug's terminals.

## circuit

Press **Run**. The kettle draws about 8.6 A.

Follow each Wire. Brown goes from the plug's L to the kettle's L. Blue goes N to N. Green and yellow goes E to E.

Select the plug and set its fuse to 3 A. Run again. The fuse blows, because 8.6 A is far more than 3 A.

## maths

Pick a fuse a little above the current the appliance needs:

$$ I = 2000 / 230 = 8.7 A $$

So a 2000 W kettle needs a 13 A fuse. A 60 W lamp needs only 3 A.

## deeper:fuse-sizes

Common plug fuses are 3 A (up to about 700 W) and 13 A (above that); 5 A fuses exist too. The fuse protects the flexible cable, so a thin cable on a small appliance gets a small fuse even though the socket could give 13 A.
`,
  },
  {
    id: 'extension-lead-overload',
    issue: 197,
    related: ['quizzes/extension-lead-faults'],
    circuit: onLead([
      { power: 800, kind: 'toaster' },
      { power: 1000, kind: 'heater' },
    ]),
    expect: [{ play: [{ run: ON }], current: ['lead/cable', 7.5, 8.2] }],
    words: `
## title

How an extension lead overloads

## summary

Every appliance on a lead adds its current. All of it flows through the lead's one plug and cable.

## overview

An **extension lead** has one plug and four outlets. It looks like it gives you four sockets. But it does not give you four times the power.

Each appliance draws its own current. All the currents add up, and the total flows through the lead's one cable. Most leads are made for 13 A. Some are only 10 A.

Plug in a toaster and a heater and you might be fine. Add a kettle and the total can be far too much. The cable gets hot. That can start a fire.

## components

- **Mains supply**: wired to a **Socket**.
- **Extension lead**: rated 13 A, plugged into the socket.
- **Appliance** × 2: an 800 W toaster and a 1000 W heater.

## circuit

Press **Run**. Measure the current in the lead. It is about 7.8 A.

Now select the heater and raise its power to 3000 W. Run again. The total goes past 13 A, and the lead raises a Fault.

## maths

Add the powers, then find the current:

$$ I = (800 + 1000) / 230 = 7.8 A $$

With a 3000 W heater instead:

$$ I = (800 + 3000) / 230 = 16.5 A $$

That is more than the lead's 13 A.

## deeper:coiled-leads

A cable reel left coiled up can overheat even below its rating, because the heat in the inner turns can't escape. Reels are marked with a lower rating when coiled. Plugging one extension lead into another doesn't help either: every current still flows through the first lead's plug.
`,
  },
  {
    id: 'two-way-and-intermediate-switching',
    issue: 197,
    related: ['missions/stairs-switching', 'missions/a-lit-corridor'],
    circuit: corridor(),
    expect: [
      { play: [{ run: ON }], current: ['lamp/filament', 0, 0.001] },
      {
        play: [{ stimulus: ['first', 'on', true] }, { run: ON }],
        current: ['lamp/filament', 0.25, 0.27],
      },
      {
        play: [
          { stimulus: ['first', 'on', true] },
          { stimulus: ['last', 'on', true] },
          { run: ON },
        ],
        current: ['lamp/filament', 0, 0.001],
      },
    ],
    words: `
## title

Two-way and intermediate switching

## summary

Two-way switches work a light from two places. Add intermediate switches and it works from three or more.

## overview

On the stairs you want a switch at the top and one at the bottom. Each must turn the light on or off, whatever the other is doing.

A **two-way switch** has three terminals. COM joins L1 when it is one way, and L2 when it is the other. Two wires, called **strappers**, join the L1s and the L2s of the two switches. The light is on when both switches pick the same strapper.

A long corridor needs a third switch in the middle. An **intermediate switch** sits between the strappers. It either passes them straight through or swaps them over. Each flip changes the light.

## components

- **Mains supply**: 230 V.
- **Two-way switch** × 2: one at each end.
- **Intermediate switch**: in the middle, on the strappers.
- **Lamp holder**: a 60 W lamp.

## circuit

Press **Run**. The lamp is off.

Select any one switch and flip it. The lamp lights. Flip a second switch and it goes out. Flip the third and it lights again.

Try every mix. The lamp is on when an odd number of switches are flipped.

## maths

With three switches there are 2 × 2 × 2 positions:

$$ 2 × 2 × 2 = 8 $$

The lamp is on in 4 of them: when 1 or 3 switches are flipped.

## deeper:parity

Each switch flips the light's state, so the lamp shows the parity (odd or even) of the number of flipped switches, like an XOR gate. You can add as many intermediate switches as you like along the strappers.
`,
  },
  {
    id: 'timer-and-pir-lights',
    issue: 197,
    circuit: {
      parts: [
        mains(),
        part('timer', 'timer-switch', { time: 5 }),
        part('stair-lamp', 'lamp-holder', { wattage: 60 }),
        part('pir', 'pir-switch', { holdTime: 3 }),
        part('porch-lamp', 'lamp-holder', { wattage: 40 }),
      ],
      rows: [
        ['mains', 'timer', 'stair-lamp'],
        ['pir', 'porch-lamp'],
      ],
      wires: [
        ['mains.L', 'timer.L'],
        ['timer.Lout', 'stair-lamp.L'],
        ['stair-lamp.N', 'mains.N'],
        ['mains.L', 'pir.L'],
        ['pir.Lout', 'porch-lamp.L'],
        ['porch-lamp.N', 'mains.N'],
      ],
    },
    expect: [
      {
        play: [{ stimulus: ['pir', 'motion', true] }, { run: 0.3 }],
        current: ['porch-lamp/filament', 0.16, 0.18],
      },
      {
        play: [
          { run: 0.1 },
          { stimulus: ['timer', 'pressed', true] },
          { run: 0.1 },
          { stimulus: ['timer', 'pressed', false] },
          { run: 1 },
        ],
        current: ['stair-lamp/filament', 0.25, 0.27],
      },
    ],
    words: `
## title

Timer and PIR lights

## summary

Some lights switch themselves off. A timer switch counts down. A PIR switch waits until nobody moves.

## overview

A **timer switch** is a push switch with a clock inside. Press it once and the light comes on. It stays on for a set time, then goes off by itself. It is used on shared stairs, so lights are not left on all night.

A **PIR switch** has a sensor that sees warm bodies move. When it sees motion, the light comes on. When the motion stops, it waits for its hold time, then turns the light off. It is used on porches and in hallways.

Both go in the live wire, just like a plain switch.

## components

- **Mains supply**: 230 V.
- **Timer switch**: set to 5 seconds, with a 60 W stair lamp.
- **PIR switch**: a 3 second hold time, with a 40 W porch lamp.

## circuit

Press **Run**. Both lamps are off.

Select the timer switch and press it. The stair lamp lights. Count: after 5 seconds of simulated time it goes out.

Select the PIR switch and set motion on. The porch lamp lights. Set motion off. The lamp stays on for 3 more seconds, then goes out.

## maths

A light left on all night wastes energy. A 60 W lamp on for 10 hours uses:

$$ 60 × 10 = 600 Wh $$

The timer switch keeps it to a few minutes each time.

## deeper:pir

PIR stands for passive infrared. The sensor doesn't send anything out; it watches the infrared (heat) from the scene through a faceted lens and reacts to changes as a warm body crosses between zones. That's why it sees a walking person but not a warm, still radiator.
`,
  },
  {
    id: 'dimming-a-lamp',
    issue: 197,
    circuit: {
      parts: [
        mains(),
        part('dimmer', 'dimmer', { level: 50 }),
        part('lamp', 'lamp-holder', { wattage: 100 }),
      ],
      wires: [
        ['mains.L', 'dimmer.L'],
        ['dimmer.Lout', 'lamp.L'],
        ['lamp.N', 'mains.N'],
      ],
    },
    expect: [{ play: [{ run: 0.3 }], current: ['lamp/filament', 0.26, 0.36] }],
    words: `
## title

Dimming a lamp

## summary

A dimmer waits a moment at the start of each half wave, then lets the rest through. Less of the wave means less power.

## overview

The mains wave goes up and down 100 times a second, counting each half. A **dimmer** is a fast switch in the live wire. At the start of each half wave it waits. Then it switches on until the wave gets back to zero.

Wait a short time and the lamp gets most of the wave. It is bright. Wait longer and it gets less. It is dim.

This is too fast for your eye to see. You just see a dimmer light.

## components

- **Mains supply**: 230 V.
- **Dimmer**: its level set to 50%.
- **Lamp holder**: a 100 W lamp.

## circuit

Press **Run**. The lamp glows at about half its full power.

Select the dimmer and change its level. At 100% the lamp is fully bright. At 0% it is off.

Open the **Oscilloscope** and touch its probe on the lamp. Each half of the wave starts late, cut short by the dimmer.

## maths

At 50% the lamp gets about half its power:

$$ P = 100 × 0.5 = 50 W $$

## deeper:phase-cut

This is a leading-edge, or phase-cut, dimmer: it switches on part-way through each half-cycle (a triac does this in a real one). The sharp switch-on makes the waveform rich in harmonics, which is why cheap dimmers can buzz and why some LED lamps need a different, trailing-edge dimmer.
`,
  },
  {
    id: 'the-fuse',
    issue: 197,
    related: ['quizzes/socket-faults'],
    circuit: plugged({ power: 2000, kind: 'kettle' }, 13),
    expect: [{ play: [{ run: ON }], current: ['kettle/element', 8.4, 8.8] }],
    words: `
## title

The fuse

## summary

A fuse is a thin wire that melts when too much current flows. Once it has blown, it must be replaced.

## overview

Too much current makes a wire hot. A hot wire can start a fire. A **fuse** stops this.

A fuse is a short, thin wire inside a tube. It is the weakest link. When the current is too high, the fuse gets hot first and melts. The gap stops the current before the cable gets hot.

A fuse does not blow at once. A little over its rating takes a while. A lot over takes a moment.

A blown fuse can't be reset. You must find out why it blew, fix that, and fit a new one.

## components

- **Mains supply**: wired to a **Socket**.
- **Plug**: with a 13 A fuse.
- **Appliance**: a 2000 W kettle.

## circuit

Press **Run**. The kettle draws about 8.6 A. The 13 A fuse is fine.

Select the plug and set its fuse to 3 A. Run again. The fuse blows, and the kettle stops.

Set the fuse back to 13 A. Now set the kettle's fault to live-to-neutral and Run. A huge current flows for a moment, and the fuse blows at once.

## maths

The kettle's current is:

$$ I = 2000 / 230 = 8.7 A $$

That is almost 3 times a 3 A fuse, so the 3 A fuse blows fast.

## deeper:i-squared-t

A fuse heats up as roughly I² × t: double the current and it blows in about a quarter of the time. The simulated fuse adds up heat while the RMS current is above its rating and blows once it has had enough, so a large fault current blows it within a cycle or two.
`,
  },
  {
    id: 'the-mcb',
    issue: 197,
    related: ['quizzes/mcb-trips'],
    circuit: behindMcb(16, [{ power: 2000, kind: 'heater' }]),
    expect: [{ play: [{ run: ON }], current: ['heater/element', 8.4, 8.8] }],
    words: `
## title

The MCB

## summary

An MCB is a switch that turns itself off when the current is too high. Unlike a fuse, you can switch it back on.

## overview

MCB stands for **miniature circuit breaker**. It does the job of a fuse for a whole circuit in your home. People call it a trip switch.

An MCB has a rating, such as 6 A for lights or 32 A for a cooker.

- Just over its rating, it gets warm and trips after a while.
- At 5 times its rating, it trips almost at once.
- At or below its rating, it never trips.

When it trips, the power to that circuit is cut. Fix the problem, then press its reset to turn the power back on.

## components

- **Mains supply**: 230 V.
- **MCB**: rated 16 A, in the live wire.
- **Appliance**: a 2000 W heater, earthed.

## circuit

Press **Run**. The heater draws about 8.6 A. The MCB stays on.

Select the heater and set its fault to live-to-neutral. A huge current flows and the MCB trips at once.

Set the fault back to none. Select the MCB and press its reset. The heater works again.

## maths

The heater is well under the rating:

$$ 8.7 / 16 = 0.54 $$

A short circuit is many times over it:

$$ 230 / 0.9 = 256 A $$

## deeper:trip-curve

A real MCB has two parts: a bimetal strip that bends as it heats (slow, for overloads) and an electromagnet that snaps it open on a big current (fast, for short circuits). The simulated one sums heat while the current is above its rating, and trips within a cycle at 5× its rating, much like a type B breaker.
`,
  },
  {
    id: 'the-rcd',
    issue: 197,
    related: ['quizzes/rcd-trips'],
    circuit: behindRcd(),
    expect: [{ play: [{ run: ON }], current: ['washer/element', 8.4, 8.8] }],
    words: `
## title

The RCD

## summary

An RCD checks that all the current going out on the live comes back on the neutral. If some goes missing, it trips.

## overview

In a good circuit, the current out on the live equals the current back on the neutral. An **RCD** checks this all the time.

If they differ, some current is going another way. It may be going to earth through a damp heater. It may be going through a person. Just 30 mA (0.03 A) can be enough to hurt you.

So an RCD trips when the difference reaches 30 mA. It does this fast, before the current can do much harm. An MCB can't do this: 30 mA is far too small for it to notice.

An RCD has a test button. Press it and it should trip.

## components

- **Mains supply**: 230 V.
- **RCD**: on both live and neutral.
- **Appliance**: a 2000 W washer, its case earthed.

## circuit

Press **Run**. The washer works.

Select the RCD and press its test button. The RCD trips and the washer stops. Press its reset to turn it back on.

Now set the washer's fault to leak to earth. Run again. A small current leaks to the earth, and the RCD trips.

## maths

The leak is tiny next to the washer's own current:

$$ 230 / 6800 = 0.034 A $$

That is 34 mA, just over the 30 mA limit.

## deeper:residual-current

RCD stands for residual current device. The live and neutral both pass through a small transformer core; when their currents balance, their magnetic fields cancel. Any residual current leaves a field that induces a voltage in a sense coil and trips the contacts. It doesn't protect against an overload, which is why homes have both RCDs and MCBs (or combined RCBOs).
`,
  },
  {
    id: 'earthing',
    issue: 197,
    related: ['quizzes/earthing-faults'],
    circuit: behindMcb(16, [{ power: 2000, kind: 'kettle' }]),
    expect: [{ play: [{ run: ON }], current: ['heater/element', 8.4, 8.8] }],
    words: `
## title

Earthing

## summary

The earth wire joins an appliance's metal case to the ground. If a live wire touches the case, the earth carries the current away and the circuit trips.

## overview

Many appliances have a metal case. Inside, a loose live wire could touch it. Then the whole case would be live. Touch it and current could flow through you to the ground.

The **earth wire** stops this. It joins the metal case to the earth terminal. If live touches the case, a huge current rushes down the earth wire. That trips the MCB or blows the fuse, and the power is cut at once.

With no earth wire, nothing trips. The case just sits at 230 V, waiting for someone to touch it.

## components

- **Mains supply**: 230 V.
- **MCB**: rated 16 A.
- **Appliance**: a 2000 W kettle, its earth wired to the supply's E.

## circuit

Press **Run**. The kettle works.

Select the kettle and set its fault to live-to-case. The fault current flows down the earth wire, and the MCB trips at once.

Now delete the green and yellow earth wire, and Run again with the same fault. Nothing trips. Sparkbench raises a shock Fault: touching the case would give a shock.

## maths

With the earth wired, the fault current is huge:

$$ 230 / 0.9 = 256 A $$

That is 16 times the MCB's rating, so it trips at once.

## deeper:double-insulation

Appliances marked with a square inside a square are double insulated: there is no exposed metal to become live, so they have no earth wire. An RCD adds a second layer of protection for earthed appliances too, cutting off even a small leak that an MCB would never notice.
`,
  },
  // ---------------------------------------------------------------- #198
  {
    id: 'electromagnets',
    issue: 198,
    related: ['missions/build-a-doorbell'],
    circuit: {
      parts: [
        mains(),
        part('switch', 'one-way-switch'),
        part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 12 }),
        part('magnet', 'electromagnet'),
      ],
      wires: [
        ['mains.L', 'switch.COM'],
        ['switch.L1', 'transformer.P1'],
        ['mains.N', 'transformer.P2'],
        ['transformer.S1', 'magnet.A'],
        ['magnet.B', 'transformer.S2'],
      ],
    },
    expect: [
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: 0.3 }],
        current: ['magnet/coil', 0.4, 0.55],
      },
    ],
    words: `
## title

Electromagnets

## summary

Current in a coil of wire makes a magnet. Switch the current off and the magnet goes.

## overview

Any wire with a current in it has a weak magnetic field around it. Wind the wire into a **coil** and the fields add up. Put an iron core inside and the field gets much stronger. That is an **electromagnet**.

Unlike a fridge magnet, you can switch it on and off. More current, or more turns of wire, gives a stronger magnet.

The electromagnet here pulls in an iron **armature** once enough current flows. When it does, its contacts close. Doorbells, relays and door locks all work this way.

## components

- **Mains supply**: 230 V.
- **One-way switch**: turns the whole thing on.
- **Transformer**: 230 to 12 turns, for a safe 12 V.
- **Electromagnet**: a 20 Ω coil.

## circuit

Press **Run**. Select the switch and turn it on.

Measure the current in the coil. It is about half an amp. That is plenty: the armature pulls in at 0.15 A.

Select the electromagnet and raise its resistance to 200 Ω. Run again. Now the current is too small, and the armature stays out.

## maths

At 12 V, a 20 Ω coil would pass:

$$ I = 12 / 20 = 0.6 A $$

On AC the coil fights the change in current, so a little less flows.

## deeper:inductance

A coil has inductance as well as resistance: it opposes changes in current. On 50 Hz AC its reactance is 2πfL, about 16 Ω for this coil's 0.05 H, which adds to its 20 Ω resistance (as a vector sum) and cuts the current to about 0.47 A.
`,
  },
  {
    id: 'how-a-motor-turns',
    issue: 198,
    circuit: {
      parts: [mains(), part('switch', 'one-way-switch'), part('fan', 'fan-motor', { speed: '3' })],
      wires: [
        ['mains.L', 'switch.COM'],
        ['switch.L1', 'fan.L'],
        ['fan.N', 'mains.N'],
      ],
    },
    expect: [
      {
        play: [{ stimulus: ['switch', 'on', true] }, { run: ON }],
        current: ['fan/winding', 0.6, 0.66],
      },
    ],
    words: `
## title

How a motor turns

## summary

A motor uses electromagnets to push and pull a magnet round. That turns the shaft.

## overview

Two magnets push and pull each other. A **motor** uses this to make things spin.

Inside are coils of wire, called **windings**. Current through them makes electromagnets. They pull on the moving part, the **rotor**, and turn it a little. Then the current changes, the pull moves on, and the rotor follows. Round and round it goes.

On AC the current changes by itself, 50 times a second. So a mains motor keeps turning with no extra parts.

A fan, a pump and a washing machine drum all use a motor like this.

## components

- **Mains supply**: 230 V.
- **One-way switch**: in the live wire.
- **Fan motor**: a mains fan, at speed 3.

## circuit

Press **Run**, then turn the switch on. The fan spins.

Measure the current in the fan. It is about 0.63 A.

Turn the switch off. The fan stops.

## maths

The fan's power is about:

$$ P = 230 × 0.63 = 145 W $$

But some of that current only goes back and forth in the coil. The real power is a little less.

## deeper:induction-motors

Most household fans use an induction motor: the stator's AC field induces currents in a rotor of copper or aluminium bars, and those currents are pushed round by the field. A shaded pole or a capacitor gives the field a twist so the motor knows which way to start.
`,
  },
  {
    id: 'fan-speed',
    issue: 198,
    circuit: {
      parts: [mains(), part('fan', 'fan-motor', { speed: '2' })],
      wires: [
        ['mains.L', 'fan.L'],
        ['fan.N', 'mains.N'],
      ],
    },
    expect: [{ play: [{ run: ON }], current: ['fan/winding', 0.38, 0.42] }],
    words: `
## title

Fan speed

## summary

A fan's speed control puts more or less of its winding in the circuit. Less current means a slower fan.

## overview

A desk fan has three speeds. The **speed control** does not change the mains voltage. It changes how much of the motor's winding the current goes through.

At speed 3, the current takes the short way. It meets the least resistance, so the most current flows. The fan is fast.

At speed 1, the current goes through more of the winding. More resistance means less current. The fan is slow and quiet.

## components

- **Mains supply**: 230 V.
- **Fan motor**: set to speed 2.

## circuit

Press **Run**. Measure the current in the fan. At speed 2 it is about 0.4 A.

Select the fan and change its speed to 1. The current falls. Change it to 3. The current rises.

## maths

More current at the same voltage means more power:

$$ P = V × I = 230 × 0.4 = 92 W $$

Less power gives a slower fan.

## deeper:speed-taps

Real fan motors have tapped windings, or a capacitor or choke in series, to set the speed. The simulated fan is a winding whose resistance goes from 330 Ω at speed 3 to 900 Ω at speed 1, in series with its inductance.
`,
  },
  {
    id: 'a-tank-that-fills-itself',
    issue: 198,
    related: ['missions/fill-a-tank'],
    circuit: tank(),
    expect: [
      { play: [{ run: ON }], current: ['pump/winding', 0.6, 0.66] },
      {
        play: [{ stimulus: ['float', 'level', 90] }, { run: ON }],
        current: ['pump/winding', 0, 0.001],
      },
    ],
    words: `
## title

A tank that fills itself

## summary

A float switch rides on the water. It runs a pump while the tank is low and stops it when the tank is full.

## overview

A **float switch** has a float that bobs on the water. As the water rises, the float rises too. Near the top, it tips a switch open.

Put the float switch in the live wire to a pump. While the water is low, the switch is closed and the pump runs. The tank fills. When the water nears the top, the switch opens and the pump stops.

Nobody has to watch it. The tank fills itself. The same idea keeps a toilet cistern from overflowing.

## components

- **Mains supply**: 230 V.
- **Float switch**: closed while the level is low.
- **Fan motor**: here it drives the pump.

## circuit

Press **Run**. The water level starts low, so the pump runs.

Select the float switch and raise the water level. Above 80% the switch opens and the pump stops.

Lower the level to 20% or below. The switch closes and the pump starts again.

## maths

The switch opens above 80% and closes at 20%. The gap between them, in percent of a full tank, is:

$$ 80 − 20 = 60 $$

That gap stops the pump going on and off all the time.

## deeper:hysteresis

Switching at two different levels is called hysteresis. With one level, a ripple on the water would turn the pump on and off many times a second, wearing it out. Thermostats work the same way.
`,
  },
  {
    id: 'a-gate-that-stops-at-its-limits',
    issue: 198,
    circuit: GATE,
    expect: [
      { play: [{ run: ON }], current: ['motor/armature', 0.01, 10] },
      {
        play: [{ stimulus: ['limit', 'pressed', true] }, { run: ON }],
        current: ['motor/armature', 0, 0.001],
      },
    ],
    words: `
## title

A gate that stops at its limits

## summary

A limit switch tells a gate motor it has gone far enough. A relay then cuts the motor's power.

## overview

An electric gate must stop when it is fully open. If the motor kept going, it would break the gate or itself.

A **limit switch** sits where the gate should stop. When the gate gets there, it presses the switch's lever.

Here the limit switch powers a **relay**. The relay is an electromagnet with switch contacts. Its normally closed contact feeds the motor. When the limit switch is pressed, the relay pulls in. That contact opens, and the motor stops.

This one runs on a safe 9 V battery on the breadboard. A real gate uses the same idea.

## components

- **Battery**: 9 V.
- **Limit switch**: from + to the relay's coil.
- **Relay**: its normally closed contact feeds the motor.
- **Diode**: across the relay's coil.
- **DC motor**: drives the gate.

## circuit

Press **Run**. The motor turns. The gate is moving.

Select the limit switch and hold **Press and hold**, as the gate would. The relay clicks over and the motor stops.

Let go. The motor runs again.

## maths

The relay's coil needs only a little current to switch the motor's bigger current. That is the point of a relay: a small current controls a large one.

Both get the battery's 9 V. The power each takes is:

$$ P = V × I $$

## deeper:two-limits

A real gate has a limit switch at each end and a reversing contactor, so the motor drives one way until the open limit and the other way until the closed limit. The diode across the coil soaks up the voltage spike when the coil is switched off.
`,
  },
  {
    id: 'how-a-transformer-works',
    issue: 198,
    circuit: {
      parts: [
        mains(),
        part('transformer', 'transformer', { primaryTurns: 230, secondaryTurns: 120 }),
        part('lamp', 'lamp-holder', { wattage: 60, voltage: '120' }),
      ],
      wires: [...primary, ['transformer.S1', 'lamp.L'], ['transformer.S2', 'lamp.N']],
    },
    expect: [{ play: [{ run: ON }], current: ['lamp/filament', 0.48, 0.51] }],
    words: `
## title

How a transformer works

## summary

A transformer has two coils on one iron core. The ratio of their turns sets the voltage out.

## overview

A **transformer** has two coils of wire wound on the same iron core. They do not touch.

AC in the first coil, the **primary**, makes a magnetic field that keeps changing. The changing field passes through the second coil, the **secondary**. It makes a voltage there.

The trick is the number of turns. Fewer turns on the secondary gives a lower voltage. More turns gives a higher one. A phone charger, a doorbell and a power station all use one.

A transformer only works on AC. Steady DC makes a field that does not change, so nothing comes out.

## components

- **Mains supply**: 230 V.
- **Transformer**: 230 turns in, 120 turns out.
- **Lamp holder**: a 60 W lamp made for 120 V.

## circuit

Press **Run**. The lamp glows fully. It gets 120 V, just what it is made for.

Select the transformer and change its secondary turns to 12. The lamp gets only 12 V and barely glows.

## maths

The voltages go as the turns:

$$ V_out = V_in × N_out / N_in $$

$$ V_out = 230 × 120 / 230 = 120 V $$

## deeper:power-in-power-out

An ideal transformer gives out the power it takes in, so if the voltage steps down by a factor the current steps up by the same factor. That's why the national grid steps up to hundreds of kilovolts: the same power at a tiny current wastes far less as heat in the long cables.
`,
  },
  {
    id: 'the-doorbell',
    issue: 198,
    related: ['missions/build-a-doorbell', 'quizzes/motor-and-magnet-faults'],
    circuit: doorbell(),
    expect: [
      { play: [{ run: ON }], current: ['bell/coil', 0, 0.001] },
      {
        play: [{ stimulus: ['button', 'pressed', true] }, { run: 0.3 }],
        current: ['bell/coil', 0.4, 0.55],
      },
    ],
    words: `
## title

The doorbell

## summary

A doorbell uses a transformer for a safe low voltage, a push button and an electromagnet that strikes a bell.

## overview

A doorbell puts three ideas together.

- A **transformer** turns 230 V into a safe 12 V. The bell push is outside, in the rain, so it must be safe to touch.
- A **push button** is the bell push. Press it and the circuit is complete.
- An **electromagnet** pulls an iron striker against the bell. Ding!

Let go of the button and a spring pulls the striker back. Dong!

## components

- **Mains supply**: 230 V.
- **Transformer**: 230 to 12 turns.
- **Push button**: on the breadboard, as the bell push.
- **Electromagnet**: the bell's coil and striker.

## circuit

Press **Run**. Nothing happens until someone comes to the door.

Select the push button and hold **Press and hold**. Current flows through the coil and its striker pulls in.

Let go. The current stops, and the striker springs back.

## maths

The transformer steps the voltage down:

$$ V_out = 230 × 12 / 230 = 12 V $$

## deeper:buzzers

An old-style trembler bell wires the striker's contact in series with its own coil: when the striker pulls in, it breaks the circuit, falls back, closes it again, and rings for as long as the button is held. A chime like this one gives a single strike on press and another on release.
`,
  },
  // ---------------------------------------------------------------- #202
  {
    id: 'the-electricity-meter',
    issue: 202,
    related: ['missions/read-the-meter', 'quizzes/meter-faults'],
    circuit: metered(),
    expect: [{ play: [{ run: ON }], current: ['heater/element', 4.2, 4.4] }],
    words: `
## title

The electricity meter

## summary

The meter counts the energy a home uses, in units called kilowatt-hours.

## overview

Every home has an **electricity meter** where the mains comes in. All the current goes through it on the way to the rest of the house.

The meter adds up the energy used. It counts in **kilowatt-hours** (kWh). One kWh is also called one **unit**.

One kWh is the energy a 1000 W heater uses in one hour. A 100 W lamp takes 10 hours to use the same.

The supplier reads the meter, and you pay for each unit used.

## components

- **Mains supply**: 230 V, into the meter.
- **Electricity meter**: live and neutral in and out.
- **Appliance**: a 1000 W heater after the meter.

## circuit

Press **Run** and watch the meter. It counts up slowly.

Speed up the Time scale. In one hour of simulated time it adds 1 kWh.

Select the heater and change its power to 2000 W. Now the meter counts twice as fast.

## maths

Energy is power times time. In kilowatts and hours:

$$ E = P × t = 1 kW × 1 h = 1 kWh $$

## deeper:joules

One kilowatt-hour is 1000 J every second for 3600 seconds: 3.6 million joules. Joules are too small for a household bill, so suppliers use kWh. Smart meters send their reading to the supplier and can show your use as it happens.
`,
  },
  {
    id: 'what-appliances-cost',
    issue: 202,
    related: ['missions/read-the-meter'],
    circuit: {
      parts: [
        mains(),
        part('meter', 'electricity-meter', { price: 0.25 }),
        part('kettle', 'appliance', { power: 2000, kind: 'kettle' }),
        part('lamp', 'lamp-holder', { wattage: 60 }),
      ],
      wires: [
        ['mains.L', 'meter.Lin'],
        ['mains.N', 'meter.Nin'],
        ['meter.Lout', 'kettle.L'],
        ['meter.Nout', 'kettle.N'],
        ['kettle.E', 'mains.E'],
        ['meter.Lout', 'lamp.L'],
        ['meter.Nout', 'lamp.N'],
      ],
    },
    expect: [{ play: [{ run: ON }], current: ['meter/sense', 8.6, 9.2] }],
    words: `
## title

What appliances cost

## summary

Cost is units used times the price of a unit. Big appliances cost more per hour, but short use keeps the cost down.

## overview

To work out what an appliance costs, you need two things:

- How many **units** (kWh) it uses. That is its power in kilowatts times the hours it runs.
- The **price** of one unit. The meter here has a price Setting, 0.25 a unit.

A 2000 W kettle uses a lot of power. But it only runs for a few minutes. A 60 W lamp uses little power. But it might be on all evening.

So the kettle is not always the one that costs the most. Time matters as much as power.

## components

- **Mains supply**: 230 V.
- **Electricity meter**: price 0.25 a unit.
- **Appliance**: a 2000 W kettle.
- **Lamp holder**: a 60 W lamp.

## circuit

Press **Run** and watch the meter count the units and the cost.

Select the kettle and lower its power to 1000 W. The count slows down.

Change the meter's price. The cost of each unit changes, but not the number of units.

## maths

The kettle for 6 minutes, a tenth of an hour:

$$ 2 kW × 0.1 h = 0.2 kWh $$

The lamp for 5 hours:

$$ 0.06 kW × 5 h = 0.3 kWh $$

At 0.25 a unit, the lamp costs more:

$$ 0.3 × 0.25 = 0.075 $$

## deeper:standby

Small loads left on all the time add up. A device on standby drawing 5 W uses 5 × 24 × 365 ≈ 44 kWh a year. Heating water and rooms usually costs the most in a home because the powers are large and the times are long.
`,
  },
];
