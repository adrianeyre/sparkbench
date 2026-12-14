<!-- Mission 244. Words only: the circuit and checks are in pick-a-speaker.json. -->

## title

Pick a speaker

## summary

A speaker is a coil of wire. A 4 Ω, 8 Ω or 16 Ω one needs a resistor so the 555 can drive it.

## complete

Your speaker plays a note. The 100 Ω resistor limits the current, so the timer can drive the coil. A 4 Ω speaker would take more current, and a 16 Ω one less, because the coil is the only thing that limits it. The speaker size changes how loud it is, not how high the note is.

## step:add-resistor

The 555 timer is ready and makes a note. Add a **resistor** from the timer’s output (pin 3) to a free column. Select it and set **Resistance** to 100 Ω.

## step:add-speaker

Add a **speaker** from the resistor’s free leg to the − rail. A **16 Ω speaker** is a good start. A **4 Ω speaker**, a **mini speaker** or the plain speaker will do too. Its + leg goes to the resistor. Press **Run**.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer and set it to 100 Ω.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-on-output

One leg of the resistor must share a column with the timer’s output, pin 3.

## hint:needs-speaker

Drag a **speaker** from the **Parts** drawer.

## hint:speaker-not-in-chain

The chain must go: pin 3, the resistor, the speaker’s + leg, the speaker’s − leg, the − rail.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

Hardly any current flows in the speaker. Check the speaker’s legs and the resistor.

## hint:stuck-on

Current flows all the time. Check that the timer has its capacitor.

## deeper:coil-and-resistor

At DC a speaker is just its coil. The 100 Ω resistor and the 16 Ω coil are in series, so when the output is high

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

A 4 Ω speaker would take about 41 mA here. The resistor does most of the limiting, so a small coil on its own would pull too much current from the timer.
