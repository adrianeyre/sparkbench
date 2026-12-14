<!-- Mission 386. Words only: the circuit and checks are in buzz-with-a-ujt.json. -->

## title

Buzz with a UJT

## summary

A 2N2646 unijunction transistor fires when its capacitor reaches a set voltage. Make it buzz a speaker.

## complete

Your UJT oscillator buzzes. The capacitor charges, the UJT fires and empties it into the speaker, and it starts again, about 200 times a second.

## step:add-ujt

Add a **2N2646** UJT. Its emitter (E) goes to the capacitor and the 47 kΩ resistor. Its base 2 (B2) goes to the 470 Ω resistor. Its base 1 (B1) goes to the speaker. Press **Run** and put the oscilloscope on the capacitor.

## step:lower-note

Make the note lower. Select the capacitor and set its **Capacitance** to 220 nF. Press **Run** again: it takes twice as long to charge, so the UJT fires half as often.

## tip:lower-note

Select the capacitor and set **Capacitance** to 220 nF, then press **Run**.

## hint:needs-ujt

Drag a **2N2646** UJT from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-capacitor

The emitter (E) must share a column with the capacitor and the 47 kΩ resistor.

## hint:b2-not-to-resistor

Base 2 (B2) must share a column with the 470 Ω resistor.

## hint:b1-not-to-speaker

Base 1 (B1) must share a column with the speaker’s + lead.

## hint:keep-running

Press **Run** and let it run for a moment.

## hint:never-fires

The capacitor voltage is not going up and down. Check the emitter reaches the capacitor, and B1 and B2 are not swapped.

## hint:capacitor-not-220n

Select the capacitor and set its **Capacitance** to 220 nF.

## deeper:intrinsic-standoff

A UJT fires when its emitter reaches a fixed share of the voltage across its two bases, about 0.65 for a 2N2646, plus a diode drop. So the note hardly changes with the battery voltage. A bigger resistor or capacitor gives a lower note.
