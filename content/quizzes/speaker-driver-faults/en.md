## title

Speaker driver faults

## summary

A 555 and a transistor play a note on a speaker. Find what keeps it quiet.

## question:driver-emitter

The speaker stays quiet. Which wire goes to the wrong rail?

## hint:driver-emitter

The transistor’s emitter must go to −.

## explain:driver-emitter

The emitter’s wire goes to the + rail, so the transistor can never switch the speaker on.

## question:driver-base-loose

The 555 runs, but the speaker stays quiet. Which part is in the wrong place?

## hint:driver-base-loose

Follow the 555 output to the transistor’s base.

## explain:driver-base-loose

One leg of the base resistor is in a row of its own, so the transistor never gets base current.

## question:driver-big-resistor

The speaker is far too quiet to hear. Which part has the wrong value?

## hint:driver-big-resistor

Read the value of the resistor in series with the speaker.

## explain:driver-big-resistor

It is 47 kΩ, not 47 Ω. Hardly any current reaches the speaker coil.

## question:driver-reset

The speaker stays quiet. Which wire on the 555 goes to the wrong rail?

## hint:driver-reset

Pin 4 (reset) must be high.

## explain:driver-reset

Pin 4 goes to −, which holds the 555 in reset. Its output stays low and the transistor stays off.
