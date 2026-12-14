<!-- Mission 64. Words only: the circuit and checks are in voltage-buffer.json. -->

## title

Voltage buffer

## summary

An op-amp copies a voltage from a knob and can drive an LED that the knob could not.

## complete

Your buffer works. The op-amp copies the knob’s voltage to its output. The LED takes its current from the op-amp, not from the knob, so the voltage hardly moves.

## step:add-feedback

An op-amp needs **feedback**. Add a **Wire** from the op-amp’s output (pin 1) to its − input (pin 2). Press **Run**. The output now copies the knob: about 4.5 V.

## step:add-led

Add an **LED** from the 330 Ω resistor to the black wire. Select the knob and set **Knob position** to 0.7. Press **Run**. The output still copies the knob, and the LED lights.

## hint:needs-op-amp

The op-amp is missing. Drag a dual op-amp (LM358) back onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:no-feedback

Join the op-amp’s output (pin 1) to its − input (pin 2) with a Wire.

## hint:output-wrong

The output is not copying the knob. Check the feedback Wire, and that **Knob position** is in the middle.

## hint:led-not-on-output

The resistor and the LED must make a chain from the op-amp’s output to the − side. The LED’s long leg faces the resistor.

## hint:output-sags

The output is not about 6.3 V. Set the knob’s **Knob position** to 0.7, and check the LED is not joined straight to the knob.

## hint:led-current

The LED is not doing what it should yet.

## hint:led-dim

The LED is dim. Turn the knob up to 0.7 and press **Run**.

## deeper:why-buffer

The 100 kΩ knob can only give a tiny current. Hang an LED straight on its wiper and the voltage would collapse. The op-amp’s + input takes almost no current, so the knob is not loaded. With its output joined to its − input, the op-amp makes its output whatever it takes to keep − equal to +. That is a gain of exactly 1: a **voltage follower**.
