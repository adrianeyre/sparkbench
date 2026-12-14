<!-- Mission 66. Words only: the circuit and checks are in upside-down-amplifier.json. -->

## title

Upside-down amplifier

## summary

An inverting amplifier turns the knob’s voltage upside down around the middle.

## complete

Your inverting amplifier works. Turn the knob down and the output goes up by the same amount. It all happens around the middle voltage, 4.5 V, that the two 10 kΩ resistors set.

## step:add-input

Add a **resistor** from the knob’s middle leg to the op-amp’s − input (pin 2). Set its **Resistance** to 10 kΩ.

## step:add-feedback

Add a second **resistor** from the output (pin 1) to the − input (pin 2). Set it to 10 kΩ. Set the knob’s **Knob position** to 0.25. Press **Run**. The knob is low, so the output is high: over 6 V.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-input-resistor

Put a 10 kΩ resistor between the knob’s middle leg and the op-amp’s − input (pin 2).

## hint:no-feedback-resistor

Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its − input (pin 2).

## hint:output-not-flipped

The output should be over 6 V. Set **Knob position** to 0.25, and check both resistors are 10 kΩ.

## deeper:minus-one

The op-amp holds its − input at the same voltage as +, which is 4.5 V. With the knob at 0.25 the wiper is about 2.25 V, 2.25 V below the middle. The same current flows through both 10 kΩ resistors, so the output must sit 2.25 V above the middle: about 6.75 V. (The real LM358 gets a little less, as its output can’t quite reach the top.) The output moves as far as the input, but the other way:

$$ V_out - 4.5 = (4.5 - V_in) × R_f / R_in $$

That is a gain of minus one.
