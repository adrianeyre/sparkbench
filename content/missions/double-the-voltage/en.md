<!-- Mission 65. Words only: the circuit and checks are in double-the-voltage.json. -->

## title

Double the voltage

## summary

Two equal resistors make an op-amp double its input voltage.

## complete

Your amplifier doubles the voltage. The two 10 kΩ resistors halve the output and feed it back. The op-amp makes that half equal to the input, so the output is twice the input.

## step:add-feedback

Add a **resistor** from the op-amp’s output (pin 1) to its − input (pin 2). Set its **Resistance** to 10 kΩ. Press **Run**. The output just copies the input, about 1.4 V.

## step:add-ground-leg

Add another **resistor** from the − input (pin 2) to the black wire. Set it to 10 kΩ too. Press **Run**. Now the output is twice the input, about 2.8 V.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-feedback-resistor

Put a 10 kΩ resistor between the op-amp’s output (pin 1) and its − input (pin 2). Select it to set **Resistance**.

## hint:output-not-copy

The output should be about the same as the input. Check the feedback resistor is 10 kΩ and goes from pin 1 to pin 2.

## hint:no-ground-leg

Put a 10 kΩ resistor between the op-amp’s − input (pin 2) and the black wire.

## hint:output-not-double

The output should be about twice the input. Check that both resistors are 10 kΩ.

## deeper:gain

For this **non-inverting amplifier** the gain is

$$ G = 1 + R_f / R_g $$

With 10 kΩ and 10 kΩ, G = 2. Make the feedback resistor 22 kΩ and G is 3.2. The output can’t go past about 7.5 V on a 9 V supply, so a big input with a big gain just stops at the top.
