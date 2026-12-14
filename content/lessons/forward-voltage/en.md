## title

Forward voltage

## summary

Every LED uses up a fixed slice of the voltage, and it depends on the colour.

## overview

When an LED lights, it takes a certain amount of the battery's push for itself. This is its **forward voltage**. It stays almost the same whatever the current.

Different colours have different forward voltages. Red LEDs need the least, and blue and white LEDs need the most:

- Red: about 1.8 V
- Yellow: about 2.0 V
- Green: about 2.1 V
- Blue and white: about 3.0 V

The resistor gets whatever voltage is left over.

## components

- **Battery**: 9 V.
- **Resistor**: 1 kΩ.
- **LED**: blue to start with. Change its colour to compare.

## circuit

Press **Run**. Then change the LED's **Colour** to red. The red LED takes less of the voltage, so there is more left for the resistor. That means a little more current flows.

Try lowering the battery's **Voltage** to 3 V. A red LED still glows. A blue one hardly glows at all, because 3 V is barely enough to reach its forward voltage.

## maths

With a blue LED, the resistor gets:

$$ V_R = 9 - 3.0 = 6.0 $$

So the current is:

$$ I = 6.0 / 1000 = 0.006 $$

With a red LED:

$$ I = (9 - 1.8) / 1000 = 0.0072 $$

That's 6 mA for blue and 7.2 mA for red.

## deeper:why-colours-differ

The colour of an LED's light depends on the material inside it. Each material has a different **band gap**: the energy an electron gives up as light. Blue light carries more energy than red light, so a blue LED needs a bigger push. That is why its forward voltage is higher. White LEDs are usually blue LEDs with a yellow coating that glows when blue light hits it.
