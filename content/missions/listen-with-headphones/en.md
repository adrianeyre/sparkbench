<!-- Mission 246. Words only: the circuit and checks are in listen-with-headphones.json. -->

## title

Listen with headphones

## summary

Earphones and headphones are so sensitive that a weak signal is enough. A resistor keeps the 555 safe.

## complete

You can hear the note in your headphones. The 1 kΩ resistor keeps the current low, about 5 mA, which is plenty for a 16 Ω headphone coil. A buzzer would stay silent with so little. A coil that light makes sound even from a small push.

## step:add-resistor

The 555 timer is ready and makes a note. Add a **resistor** from the timer’s output (pin 3) to a free column. Its 1 kΩ value is just right.

## step:add-phones

Add **headphones** from the resistor’s free leg to the − rail. An **earphone** will do too. The + leg goes to the resistor. Press **Run**.

## hint:needs-resistor

Drag a **resistor** from the **Parts** drawer. Its value is 1 kΩ.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-on-output

One leg of the resistor must share a column with the timer’s output, pin 3.

## hint:needs-phones

Drag **headphones** or an **earphone** from the **Parts** drawer.

## hint:phones-not-in-chain

The chain must go: pin 3, the resistor, the headphones’ + leg, the headphones’ − leg, the − rail.

## hint:keep-running

Keep the Circuit running a little longer.

## hint:no-sound

Hardly any current flows. Check the headphones’ legs and the resistor.

## hint:stuck-on

Current flows all the time. Check that the timer has its capacitor.

## deeper:sensitive-coil

Headphones are 16 Ω and an earphone is about 32 Ω. With the 1 kΩ resistor the current is

$$ I ≈ 4.5 V / (1000 + 16) Ω ≈ 4.4 mA $$

The voltage across the headphones is only about 70 mV. A coil that light moves a tiny cone, which is all your ear needs.
