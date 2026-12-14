/** New Lessons: capacitors. */
import { cap, ceramic, diode, ledWithResistor, part, res, toggle } from '../templates/specs/parts';
import type { Probe } from './probe';
import type { LessonSpec } from './types';

/** Highest minus lowest voltage of an element over the samples since `from`. */
function swing(p: Probe, key: string, from: number): number {
  const vs = p.run.samples.filter((s) => s.time >= from).map((s) => s.elements[key]!.voltage);
  return Math.max(...vs) - Math.min(...vs);
}

/** Lowest voltage of an element over the samples since `from`. */
function lowest(p: Probe, key: string, from: number): number {
  return Math.min(
    ...p.run.samples.filter((s) => s.time >= from).map((s) => s.elements[key]!.voltage),
  );
}

const generator = (settings: Record<string, number | string>) => ({
  def: 'function-generator',
  id: 'generator',
  settings,
});

export const CAPACITORS: LessonSpec[] = [
  {
    id: 'capacitor-discharge',
    topic: 'capacitors',
    related: ['missions/charge-a-capacitor'],
    parts: [
      toggle('switch', '+', 'feed', true),
      res('charge', 'feed', 'store', 1000),
      cap('capacitor', 'store', '-', 100e-6),
      res('resistor', 'store', '-', 10000),
    ],
    check(p) {
      p.at(1);
      const full = p.voltage('capacitor');
      p.near(full, (9 * 10) / 11, 0.05, 'full capacitor voltage');
      p.set('switch', 'on', false);
      p.wait(1);
      p.near(p.voltage('capacitor'), full * Math.exp(-1), 0.08, 'voltage after one time constant');
      p.wait(1);
      p.near(p.voltage('capacitor'), full * Math.exp(-2), 0.12, 'voltage after two time constants');
    },
    words: `
## title

Emptying a capacitor

## summary

A full capacitor empties through a resistor, fast at first and then slower.

## overview

A capacitor that is full of charge can give it back. Join a resistor across it and current flows out. The voltage falls as the charge leaves.

At first the voltage is high, so a lot of current flows and the voltage drops fast. As it falls, the current gets smaller, so it drops more slowly. The voltage never quite gets to zero. It just gets closer and closer.

This is the filling curve turned upside down. The same **time constant**, R × C, sets how fast it goes.

## components

- **Battery**: 9 V.
- **Toggle switch**: joins the battery to the capacitor. It starts on.
- **Resistor**: 1 kΩ. It fills the capacitor.
- **Capacitor**: 100 µF. Its long leg goes to +.
- **Resistor**: 10 kΩ, across the capacitor. The charge leaves through it.

## circuit

Press **Run**. The capacitor fills to about 8 V.

Now untick the switch's **Switch on**. The battery is cut off, and the capacitor empties through the 10 kΩ resistor. Watch its voltage on the Maths tab, or with the oscilloscope. After one second it has lost about two thirds of its voltage.

Tick **Switch on** to fill it again. Then try a 47 kΩ resistor across it. It empties more slowly.

## maths

The time constant is the resistance the charge leaves through, times the capacitance:

$$ τ = R × C = {{ resistor.resistance }} × {{ capacitor.capacitance }} = {{ resistor.resistance * capacitor.capacitance : s }} $$

After one time constant, only 37 % of the voltage is left. After five, almost none is left.

$$ V_C = 0.37 × V_start $$

Right now the capacitor has {{ V(capacitor) }} across it, and {{ I(resistor) }} flows out through the resistor.

## deeper:exponential-decay

While discharging, V_C = V_0 × e^(−t/τ). The current I = V_C / R follows the same curve, so the rate of fall is always proportional to what is left: that is what makes it exponential. A handy fact is that the slope at any moment, if it carried on in a straight line, would reach zero after exactly one more τ. Half the voltage is gone after τ × ln 2 ≈ 0.69 τ, the "half-life" used in the 555 timer formulas.
`,
  },
  {
    id: 'capacitors-in-series',
    topic: 'capacitors',
    parts: [
      toggle('switch', '+', 'feed'),
      res('resistor', 'feed', 'top', 10000),
      cap('c1', 'top', 'mid', 100e-6),
      cap('c2', 'mid', '-', 100e-6),
    ],
    check(p) {
      p.at(0.1);
      p.set('switch', 'on', true);
      p.at(0.6);
      const total = p.voltage('c1') + p.voltage('c2');
      p.near(total, 9 * (1 - Math.exp(-1)), 0.1, 'total voltage after one time constant of 0.5 s');
      p.near(p.voltage('c1'), p.voltage('c2'), 0.05, 'the two capacitors share the voltage');
    },
    words: `
## title

Capacitors in series

## summary

Two capacitors in a row hold less than one on its own.

## overview

Put two capacitors in parallel and they add up, like two tanks side by side. Put them in **series**, one after the other, and the opposite happens. Together they act like a **smaller** capacitor.

Why? The same charge has to pass into both of them. Each one only fills to half the battery voltage. So the pair holds the charge of one capacitor at half the voltage. Two equal capacitors in series act like one of half the size.

There is a good side. Each capacitor only gets half the voltage. So two in series can safely take a higher voltage than one could.

## components

- **Battery**: 9 V.
- **Toggle switch**: starts the filling. It starts off.
- **Resistor**: 10 kΩ. It sets how fast they fill.
- **Two capacitors**: 100 µF each, in series. The + leg of the lower one joins the − leg of the upper one.

## circuit

Press **Run**, then tick the switch's **Switch on**. The pair fills up. Look at the voltage across each one: they share the battery voltage, half each.

The pair acts like one 50 µF capacitor, so it fills twice as fast as one 100 µF would. Try making one capacitor 1000 µF. Now the pair acts like a bit less than 100 µF. The small one takes most of the voltage.

## maths

For two capacitors in series, the total is:

$$ C = (C_1 × C_2) / (C_1 + C_2) $$

$$ C = {{ c1.capacitance * c2.capacitance / (c1.capacitance + c2.capacitance) : F }} $$

So the time constant is:

$$ τ = R × C = {{ resistor.resistance * c1.capacitance * c2.capacitance / (c1.capacitance + c2.capacitance) : s }} $$

Right now the top one has {{ V(c1) }} and the bottom one has {{ V(c2) }}.

## deeper:reciprocals

In general 1/C = 1/C₁ + 1/C₂ + …, the same rule as resistors in parallel. Series capacitors carry the same charge Q, and V = Q/C, so the smaller capacitor takes the larger share of the voltage. Real electrolytics have different leakage currents, which upsets that sharing over time; that is why high-voltage capacitor banks put a "balancing" resistor across each capacitor in a series string.
`,
  },
  {
    id: 'smoothing-capacitor',
    topic: 'capacitors',
    supply: generator({ waveform: 'sine', frequency: 50, amplitude: 8, offset: 0 }),
    parts: [
      diode('rectifier', '+', 'dc', 'rectifier-diode-3a'),
      cap('capacitor', 'dc', '-', 470e-6),
      ...ledWithResistor('led', 'dc', '-', 'green', 1000),
    ],
    check(p) {
      p.at(0.5);
      const smooth = swing(p, 'capacitor/c', 0.3);
      p.expect(smooth < 0.5, `ripple with 470 µF is ${smooth.toFixed(2)} V, expected under 0.5 V`);
      p.expect(p.lit(), 'the LED is lit');
      p.set('capacitor', 'capacitance', 47e-6);
      p.at(1);
      const rough = swing(p, 'capacitor/c', 0.8);
      p.expect(rough > 4 * smooth, `ripple with 47 µF is ${rough.toFixed(2)} V, not much bigger`);
    },
    words: `
## title

Smoothing with a capacitor

## summary

A capacitor fills in the gaps between the bumps from a diode.

## overview

Mains power swings + and − fifty times a second. To run a gadget, we need a steady voltage that stays +.

A **diode** is the first step. It lets the + half of each wave through and blocks the − half. But what is left is a row of bumps, with gaps between them.

A **capacitor** fills in the gaps. On each bump it fills up. In the gap, it gives its charge back to the load. Its voltage only sags a little before the next bump fills it again. The small up and down that is left is called **ripple**.

## components

- **Function generator**: makes a sine wave, 8 V peak, 50 times a second, like a small mains transformer.
- **Diode**: a 1N5408. It lets current go one way only.
- **Capacitor**: 470 µF. It stores charge between the bumps.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: the load. It needs a steady supply.

## circuit

Press **Run**. Put the oscilloscope on the capacitor. The voltage is nearly flat, with a small ripple.

Now set the capacitor's **Capacitance** to 47 µF. The ripple grows. The capacitor is too small to carry the load through the gaps. Try 1000 µF and the line is flatter still.

## maths

In each gap, the load takes charge out of the capacitor. The ripple is about:

$$ V_ripple ≈ I / (f × C) $$

The load draws {{ I(led-resistor) }}. With a {{ capacitor.capacitance }} capacitor and 50 bumps a second:

$$ V_ripple ≈ {{ I(led-resistor) }} / (50 Hz × {{ capacitor.capacitance }}) = {{ I(led-resistor) / (50 * capacitor.capacitance) : V }} $$

A bigger capacitor, or a smaller load current, means less ripple.

## deeper:ripple

The estimate ΔV ≈ I/(fC) assumes the capacitor supplies the load for the whole period, which slightly overstates the ripple. The peak DC voltage is the AC peak minus one diode drop (about 8 − 0.8 V here). The capacitor only recharges in a short burst near each peak, so the diode carries large, narrow pulses of current; real supplies choose diodes and capacitors with ripple-current ratings to match.
`,
  },
  {
    id: 'full-wave-smoothing',
    topic: 'capacitors',
    supply: generator({ waveform: 'sine', frequency: 50, amplitude: 8, offset: 0 }),
    parts: [
      part('bridge', 'bridge-rectifier', { ac1: '+', ac2: '-', positive: 'dc', negative: 'gnd' }),
      cap('capacitor', 'dc', 'gnd', 470e-6),
      ...ledWithResistor('led', 'dc', 'gnd', 'green', 1000),
    ],
    check(p) {
      p.at(0.5);
      const ripple = swing(p, 'capacitor/c', 0.3);
      p.expect(ripple < 0.3, `ripple is ${ripple.toFixed(2)} V, expected under 0.3 V`);
      p.expect(lowest(p, 'capacitor/c', 0.3) > 5, 'the output stays above 5 V');
      p.expect(p.lit(), 'the LED is lit');
    },
    words: `
## title

Full-wave smoothing

## summary

A bridge of four diodes uses both halves of the wave, so the ripple is smaller.

## overview

One diode throws away the − half of each wave. That leaves long gaps for the capacitor to fill.

A **bridge rectifier** is four diodes in a square. It turns the − half of the wave the right way up. So now there is a bump every half wave, not every whole wave. That is twice as many bumps.

The gaps are half as long, so the capacitor sags half as much. The ripple is half the size, with the same capacitor and the same load.

## components

- **Function generator**: a sine wave, 8 V peak, 50 times a second.
- **Bridge rectifier**: four diodes in one part. The wave goes in at the two ~ legs. Steady + and − come out of the other two.
- **Capacitor**: 470 µF, across the bridge's output.
- **Resistor**: 1 kΩ, to keep the LED safe.
- **LED**: the load.

## circuit

Press **Run** and put the oscilloscope on the capacitor. The output is a steady 6 V or so, with a tiny ripple.

Set the capacitor's **Capacitance** to 47 µF and look at the ripple. Compare it with the one-diode Lesson. Here the bumps come 100 times a second, so the dips are shorter.

## maths

With a bridge, there are two bumps for each wave:

$$ V_ripple ≈ I / (2 × f × C) $$

$$ V_ripple ≈ {{ I(led-resistor) }} / (2 × 50 Hz × {{ capacitor.capacitance }}) = {{ I(led-resistor) / (100 * capacitor.capacitance) : V }} $$

The current flows through two diodes at a time, so the output is about 1.6 V below the peak. Right now it is {{ V(capacitor) }}.

## deeper:two-drops

The price of full-wave rectification is two diode drops instead of one, which matters for low-voltage supplies; that is why some designs use a centre-tapped transformer and two diodes instead. Because the bridge output floats, its negative terminal is not tied to the generator's negative here: that is why the output is shown between the bridge's + and − legs rather than to the − rail.
`,
  },
  {
    id: 'rc-low-pass-filter',
    topic: 'capacitors',
    supply: generator({ waveform: 'square', frequency: 5, amplitude: 2.5, offset: 2.5 }),
    parts: [res('resistor', '+', 'out', 100000), ceramic('capacitor', 'out', '-', 100e-9)],
    check(p) {
      p.at(0.6);
      const slow = swing(p, 'capacitor/c', 0.2);
      p.expect(slow > 4.5, `swing at 5 Hz is ${slow.toFixed(2)} V, expected over 4.5 V`);
      p.set('generator', 'frequency', 100);
      p.at(0.8);
      const fast = swing(p, 'capacitor/c', 0.7);
      p.expect(fast < 1.6, `swing at 100 Hz is ${fast.toFixed(2)} V, expected under 1.6 V`);
    },
    words: `
## title

A low-pass filter

## summary

A resistor and a capacitor let slow changes through and smooth out fast ones.

## overview

A capacitor takes time to fill through a resistor. If the input changes slowly, the capacitor keeps up. If it changes fast, the capacitor cannot keep up. It only fills a little before the input changes back.

So slow signals get through, and fast ones are made smaller. This is called a **low-pass filter**, because it passes low frequencies. A **frequency** is how many times a second a signal goes up and down. We measure it in hertz (Hz).

Filters like this clean up hiss in audio. They also smooth noisy readings from sensors.

## components

- **Function generator**: a square wave from 0 V to 5 V, 5 times a second.
- **Resistor**: 100 kΩ.
- **Ceramic capacitor**: 100 nF. Small ones like this have no + or − leg.

## circuit

Press **Run**. Put one oscilloscope probe on the generator and one on the capacitor. The sharp square wave comes out with round corners, but it still goes from 0 V to 5 V.

Now set the generator's **Frequency** to 100 Hz. The output is now a small zigzag near 2.5 V. The fast changes have been filtered out. Try 1 Hz: the output is almost a perfect square.

## maths

The filter starts to cut signals above its **cut-off frequency**:

$$ f_c = 1 / (2π × R × C) $$

$$ f_c = 1 / (2π × {{ resistor.resistance }} × {{ capacitor.capacitance }}) = {{ 1 / (6.2832 * resistor.resistance * capacitor.capacitance) : Hz }} $$

The generator is at {{ generator.frequency }}. Well below f_c, the signal gets through. Well above it, the signal shrinks.

## deeper:roll-off

Above f_c a first-order RC filter's output falls by half for every doubling of frequency (−6 dB per octave, or −20 dB per decade). At f_c itself the output is 1/√2 ≈ 0.707 of the input and lags it by 45°. A square wave is a sum of sine waves at odd multiples of its frequency, so the filter rounds its corners by removing the high harmonics first; feed it a sine wave instead and the shape stays a sine, only smaller and delayed.
`,
  },
  {
    id: 'rc-high-pass-filter',
    topic: 'capacitors',
    supply: generator({ waveform: 'sine', frequency: 100, amplitude: 2.5, offset: 0 }),
    parts: [ceramic('capacitor', '+', 'out', 100e-9), res('resistor', 'out', '-', 100000)],
    check(p) {
      p.at(0.2);
      const fast = swing(p, 'resistor/r', 0.1);
      p.expect(fast > 4.2, `output swing at 100 Hz is ${fast.toFixed(2)} V, expected about 5 V`);
      p.set('generator', 'frequency', 2);
      p.at(2);
      const slow = swing(p, 'resistor/r', 1);
      p.expect(slow < 1, `output swing at 2 Hz is ${slow.toFixed(2)} V, expected under 1 V`);
    },
    words: `
## title

A high-pass filter

## summary

Swap the resistor and the capacitor, and only fast changes get through.

## overview

A capacitor blocks a steady current. But when the voltage on one side changes, the other side jumps too. So a capacitor passes **changes**.

Put the capacitor first and the resistor after it. A fast signal passes straight through. A slow one has time to leak away through the resistor, so little of it gets out. This is a **high-pass filter**, because it passes high frequencies.

Speakers use filters like this. A small tweeter only gets the high notes. Audio circuits also use a capacitor to pass sound from one stage to the next while blocking any steady voltage.

## components

- **Function generator**: a sine wave, 2.5 V peak, 100 times a second.
- **Ceramic capacitor**: 100 nF.
- **Resistor**: 100 kΩ. The output is the voltage across it.

## circuit

Press **Run**. Put the oscilloscope on the resistor. At 100 Hz, almost all of the wave gets through.

Set the generator's **Frequency** to 2 Hz. The output is now very small. The slow wave is blocked. Try a few values in between, such as 10 Hz and 20 Hz, to see where it starts to fade.

## maths

The cut-off frequency uses the same rule as the low-pass filter:

$$ f_c = 1 / (2π × R × C) = {{ 1 / (6.2832 * resistor.resistance * capacitor.capacitance) : Hz }} $$

Above f_c the signal gets through. Below it, the signal shrinks. Right now the generator is at {{ generator.frequency }}.

## deeper:differentiator

Well below its cut-off, a high-pass RC network acts as a differentiator: the output is roughly RC × dV/dt. Feed it a square wave at a low frequency and the output is a series of sharp spikes, one at each edge, decaying with time constant RC. That is how a capacitor can turn a slow button press into a short trigger pulse for a 555 or a flip-flop.
`,
  },
  {
    id: 'kinds-of-capacitor',
    topic: 'capacitors',
    parts: [
      res('big-resistor', '+', 'big', 1000),
      cap('electrolytic', 'big', '-', 100e-6),
      res('small-resistor', '+', 'small', 1000),
      ceramic('ceramic', 'small', '-', 100e-9),
    ],
    check(p) {
      p.at(0.01);
      p.expect(p.voltage('ceramic') > 8.9, 'the ceramic capacitor is full after 10 ms');
      p.expect(p.voltage('electrolytic') < 1.5, 'the electrolytic capacitor is still nearly empty');
      p.at(0.6);
      p.expect(p.voltage('electrolytic') > 8.8, 'the electrolytic is full after 0.6 s');
    },
    words: `
## title

Kinds of capacitor

## summary

Small ceramic capacitors and big electrolytic ones do different jobs.

## overview

Most capacitors you will meet are one of two kinds.

**Ceramic** capacitors are small, flat discs. They hold only a little charge, from a few pF up to about 1 µF. They have no + or − leg, so they can go in either way round. They are used for fast jobs, like filters and keeping a chip's supply steady.

**Electrolytic** capacitors are tall cans. They hold far more charge, up to thousands of µF. But they must go in the right way round. The long leg goes to +, and a stripe marks the − leg. If one goes in backwards, or gets too high a voltage, it can swell and burst. Each one has its top voltage printed on the side.

## components

- **Battery**: 9 V.
- **Two resistors**: 1 kΩ each.
- **Electrolytic capacitor**: 100 µF, rated for 16 V.
- **Ceramic capacitor**: 100 nF. That is a thousand times smaller.

## circuit

Press **Run** and watch both voltages on the Maths tab. The ceramic one is full in an instant. The electrolytic one takes about half a second, because it holds a thousand times more charge.

Try making the ceramic one 470 nF, the biggest it goes. It is still far quicker to fill than the electrolytic one.

## maths

Each one fills with a time constant of R × C:

$$ τ_big = {{ big-resistor.resistance }} × {{ electrolytic.capacitance }} = {{ big-resistor.resistance * electrolytic.capacitance : s }} $$

$$ τ_small = {{ small-resistor.resistance }} × {{ ceramic.capacitance }} = {{ small-resistor.resistance * ceramic.capacitance : s }} $$

Right now the electrolytic has {{ V(electrolytic) }} and the ceramic has {{ V(ceramic) }}.

## deeper:units-and-codes

Capacitance is measured in farads, but one farad is huge, so values are given in µF (10⁻⁶ F), nF (10⁻⁹ F) and pF (10⁻¹² F). Ceramic capacitors are marked with a three-digit code in picofarads: "104" means 10 × 10⁴ pF = 100 nF. Electrolytics get their large capacitance from a very thin oxide layer grown on aluminium foil, and that layer only stays intact with the right polarity; reversed, it breaks down, current flows, and the electrolyte heats and gasses. Their voltage rating should have a margin: a 9 V rail normally gets a 16 V or 25 V part.
`,
  },
  {
    id: 'supercapacitors',
    topic: 'capacitors',
    supply: { def: 'dc-supply', settings: { voltage: 4, currentLimit: 1 } },
    parts: [
      toggle('switch', '+', 'feed', true),
      res('charge', 'feed', 'store', 47),
      part(
        'supercap',
        'supercapacitor',
        { positive: 'store', negative: '-' },
        { capacitance: 0.1 },
      ),
      ...ledWithResistor('led', 'store', '-', 'red', 470),
    ],
    check(p) {
      p.at(20);
      p.expect(p.voltage('supercap', 'c') > 3.5, 'the supercapacitor fills to about 4 V');
      p.set('switch', 'on', false);
      p.wait(15);
      p.expect(p.lit(), 'the LED is still lit 15 s after the supply is cut off');
    },
    words: `
## title

Supercapacitors

## summary

A supercapacitor stores enough energy to run an LED for a long time.

## overview

An ordinary capacitor empties in a flash. A **supercapacitor** is different. It can hold thousands of times more charge, so it can stand in for a small battery.

A supercapacitor fills and empties much faster than a battery. It can be filled and emptied a million times without wearing out. But it holds less energy than a battery of the same size, and it only takes a low voltage. This one is rated for 5.5 V.

Supercaps keep a clock running when the power goes off. Some buses fill one at each stop to brake and pull away.

## components

- **Bench supply**: 4 V. Keep it under 5.5 V, or the supercapacitor will be harmed.
- **Toggle switch**: joins the supply. It starts on.
- **Resistor**: 47 Ω. It limits the filling current.
- **Supercapacitor**: 0.1 F. That is 100 000 µF.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: run by the supercapacitor.

## circuit

Press **Run** and wait about 20 seconds while the supercapacitor fills. Watch its voltage climb on the Maths tab.

Now untick the switch's **Switch on**. The supply is gone, but the LED stays lit. It fades very slowly, over a minute or more, as the supercapacitor empties.

## maths

The energy stored in a capacitor is:

$$ E = 0.5 × C × V^2 $$

With {{ V(supercap) }} across the supercapacitor right now:

$$ E = 0.5 × {{ supercap.capacitance }} × V^2 = {{ 0.5 * supercap.capacitance * V(supercap) * V(supercap) : J }} $$

The LED uses about {{ V(led) * I(led) : W }}, so the stored energy lasts a long time.

## deeper:double-layer

Supercapacitors (electric double-layer capacitors) store charge in the thin layer where a porous carbon electrode meets an electrolyte. The effective plate separation is only nanometres and the carbon's surface area is enormous, which gives farads in a small can, but the layer breaks down above about 2.7 V per cell, so 5.5 V parts are two cells in series. Because E = ½CV², the last part of the voltage holds little energy: a load that stops working below 2 V can only use about 85 % of what a 5 V supercap holds.
`,
  },
  {
    id: 'capacitor-reactance',
    topic: 'capacitors',
    supply: generator({ waveform: 'sine', frequency: 10, amplitude: 5, offset: 0 }),
    parts: [ceramic('capacitor', '+', 'sense', 470e-9), res('resistor', 'sense', '-', 1000)],
    check(p) {
      p.at(0.5);
      const low = swing(p, 'resistor/r', 0.3);
      p.set('generator', 'frequency', 100);
      p.at(0.7);
      const high = swing(p, 'resistor/r', 0.6);
      p.expect(
        high / low > 6 && high / low < 12,
        `current at 100 Hz is ${(high / low).toFixed(1)} times that at 10 Hz, expected about 9`,
      );
    },
    words: `
## title

Capacitors and frequency

## summary

A capacitor lets more current through when the signal changes faster.

## overview

A capacitor blocks a steady current. But a wave that goes up and down keeps filling and emptying it. Current flows in and out, back and forth.

The faster the wave, the more often the capacitor fills and empties. So more current flows. A capacitor acts like a resistor whose value goes **down** as the frequency goes **up**. This is called its **reactance**. We measure it in ohms, just like resistance.

A big capacitor has a small reactance. A small capacitor has a big one. This is the reason filters work.

## components

- **Function generator**: a sine wave, 5 V peak, 10 times a second.
- **Ceramic capacitor**: 470 nF.
- **Resistor**: 1 kΩ. The voltage across it shows the current.

## circuit

Press **Run** and put the oscilloscope on the resistor. The wave is small: little current flows.

Set the generator's **Frequency** to 100 Hz. The wave on the resistor is about nine times bigger. Ten times the frequency gives the capacitor a tenth of the reactance, so far more current flows.

Try a smaller **Capacitance**, such as 100 nF. Less current flows.

## maths

The reactance of a capacitor is:

$$ X_C = 1 / (2π × f × C) $$

$$ X_C = 1 / (2π × {{ generator.frequency }} × {{ capacitor.capacitance }}) = {{ 1 / (6.2832 * generator.frequency * capacitor.capacitance) : Ω }} $$

Then the peak current is about the peak voltage over the reactance and the resistor:

$$ I ≈ 5 V / (X_C + R) $$

## deeper:phase

Strictly, X_C and R do not simply add: the capacitor's current leads its voltage by 90°, so the total impedance is √(R² + X_C²), not R + X_C. Here R is small compared with X_C, so the difference hardly matters. Because a capacitor's current and voltage are out of step, an ideal capacitor dissipates no power, even though current flows: energy goes in for a quarter cycle and comes back out in the next.
`,
  },
];
