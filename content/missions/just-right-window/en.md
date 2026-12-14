<!-- Mission 67. Words only: the circuit and checks are in just-right-window.json. -->

## title

Just right

## summary

Two comparators light an LED only while the temperature is not too hot and not too cold.

## complete

Your window comparator works. One comparator checks “not too cold”, the other “not too hot”. Their outputs are joined, so either one can pull the LED off. Only in between does it stay lit.

## step:add-thermistor

Add a **thermistor** from the red wire to the column the two comparator inputs share. With the 10 kΩ resistor below it, it makes a divider. Press **Run**. At 25 °C the middle sits at about 4.5 V.

## step:add-led

Add an **LED** from the joined outputs to the black wire, with its 470 Ω resistor. Its long leg faces the resistor. Press **Run**. The room is just right, so the LED lights.

## hint:needs-thermistor

Drag a thermistor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:thermistor-not-on-inputs

The thermistor must go from the + side to the column with the comparator inputs and the 10 kΩ resistor.

## hint:sense-wrong

The divider’s middle should be about 4.5 V at room temperature. Check that **Temperature** is 25 °C and the thermistor goes to the red wire.

## hint:led-not-on-outputs

The 470 Ω resistor and the LED must make a chain from the joined outputs to the − side.

## hint:led-current

The LED is not doing what it should yet.

## hint:led-dark

The LED is dark. Check its long leg faces the resistor, and that **Temperature** is back at 25 °C.

## deeper:window

Three 10 kΩ resistors split 9 V into 6 V and 3 V: the top and bottom of the window. At 25 °C the thermistor is 10 kΩ, so the middle is 4.5 V, inside the window. Warm it to about 45 °C and the middle passes 6 V: the top comparator pulls the LED off. Cool it below about 5 °C and the middle drops under 3 V: the bottom one does.
