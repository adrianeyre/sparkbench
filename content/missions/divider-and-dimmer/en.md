<!-- Mission 4. Words only: the circuit and checks are in divider-and-dimmer.json. -->

## title

Voltage divider and dimmer

## summary

Split a voltage with two resistors, measure it, then dim an LED with a knob.

## complete

You split 9 V in half with two resistors and measured it. Then you used a potentiometer, which is a divider with a knob, to dim an LED.

## step:build-divider

On the left, a 1 kΩ resistor hangs from the red wire. Add a second **resistor** from its free end to the black wire's column. Now the two resistors make one chain from + to −. That chain is a **voltage divider**.

## step:measure-middle

Press **Run**. Then open the **Multimeter** from the toolbar. Put the red probe on the middle of the chain, where the two resistors meet. Put the black probe on the column joined to −.

Now make the middle exactly half of 9 V. Select your new resistor and give it the same value as the other one.

## tip:measure-middle

Press **Place Red probe**, then click a free Hole in the column where the two resistors meet. Do the same with the black probe in the column wired to −. Then select your new resistor and choose 1 kΩ. Watch the reading change.

## step:add-pot

On the right there's an LED with a resistor, waiting for power. Add a **potentiometer** between the red and black wires there. Its middle Pin, the **wiper**, must share a column with the LED's resistor.

## step:brighten

Press **Run**. Drag the potentiometer's knob, or select it and slide **Knob position**, to make the LED bright.

## tip:brighten

Select the potentiometer. Slide **Knob position** all the way to one end. If the LED goes out, try the other end.

## step:dim

Now turn the knob back until the LED is only just glowing. You've made a dimmer!

## tip:dim

Slide **Knob position** back to about 50 %.

## hint:needs-second-resistor

Drag a second resistor from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the wire that joins them.

## hint:not-in-series

The two resistors must make one chain: red wire, resistor, resistor, black wire. Check that the new resistor shares a column with each of them.

## hint:middle-voltage

The middle of the divider isn't at half the battery voltage yet.

## hint:middle-too-low

The middle reads less than half. The bottom resistor gets the smaller share because it is smaller. Make it the same as the top one: 1 kΩ.

## hint:middle-too-high

The middle reads more than half. The bottom resistor gets the bigger share because it is bigger. Make it the same as the top one: 1 kΩ.

## hint:needs-pot

Drag a potentiometer from the **Parts** drawer.

## hint:pot-ends

The potentiometer's two outer Pins must go to + and −: one in the red wire's column, one in the black wire's column.

## hint:wiper-not-to-led

The middle Pin (the wiper) must feed the LED's resistor. Put it in the same column as the resistor's free end.

## hint:led-current

The LED's current isn't where it should be yet.

## hint:still-dim

The LED is still dim. Turn the knob further. If it gets dimmer, turn it the other way.

## hint:too-bright

Too much current. Is the LED's resistor still in the loop?

## hint:still-bright

Still bright. Turn the knob back towards the middle.

## hint:led-off

The LED has gone out. Turn the knob back a little.

## deeper:divider-formula

For two resistors in a chain, the voltage in the middle is

$$ V_out = V_in × R_2 / (R_1 + R_2) $$

R₁ is the resistor on the + side and R₂ is the one on the − side. With two 1 kΩ resistors:

$$ V_out = 9 × 1000 / 2000 = 4.5 $$

A potentiometer is one long resistor with a sliding contact. The wiper splits it into R₁ and R₂, and turning the knob changes how it's split. That's why it works as a volume or brightness knob.
