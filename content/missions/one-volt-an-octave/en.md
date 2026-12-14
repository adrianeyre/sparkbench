<!-- Mission 103. Words only: the circuit and checks are in one-volt-an-octave.json. -->

## title

One volt, one octave

## summary

A VCO plays a note set by the voltage on its CV pin. A knob sets the voltage.

## complete

You played a note with a voltage. At 0 V the VCO plays a low C. Each extra volt on CV makes the note one octave higher, so 1 V plays the next C up.

## step:add-vco

Add a **VCO module**. VCC goes to + and GND goes to −. CV is the control input: leave it in a column of its own for now.

## step:add-knob

Add a **potentiometer**: one end to +, the other end to −, and the middle leg to CV. Press **Run**. Select the knob and set **Knob position** to 0.8 for about 1 V.

## hint:needs-vco

Drag a VCO module from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:vco-power

The VCO’s VCC leg must go to the + rail.

## hint:vco-ground

The VCO’s GND leg must go to the − rail.

## hint:needs-knob

Drag a potentiometer from the **Parts** drawer.

## hint:wiper-not-to-cv

The knob’s middle leg (the wiper) must share a column with CV.

## hint:cv-volts

The CV voltage is not about 1 V yet.

## hint:cv-too-low

CV is below 1 V. Move **Knob position** the other way a little.

## hint:cv-too-high

CV is above 1 V. Move **Knob position** towards the end that gives less.

## deeper:volts-per-octave

One volt per octave is how many music synthesisers talk to each other. An octave up doubles the frequency, so

$$ f = f_0 × 2^V $$

where f₀ is the note at 0 V. A twelfth of a volt, about 83 mV, is one semitone. The knob is a voltage divider, so it can give any voltage from 0 V to 5 V.
