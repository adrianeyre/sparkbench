<!-- Mission 70. Words only: the circuit and checks are in level-meter.json. -->

## title

Level meter

## summary

Four comparators and a resistor ladder light more LEDs as a knob turns up.

## complete

Your level meter works. Each comparator checks the knob against one step of the ladder. The higher the knob, the more steps it passes, and the more LEDs light. Music players and phones show levels like this.

## step:add-knob

Add a **potentiometer**. Its outer legs go to the red and black wires. Its middle leg goes to the column the four comparator inputs share. Press **Run**. With the knob half way, two LEDs light.

## step:add-top-led

Add an **LED** from the last free 1 kΩ resistor to the fourth comparator output. Turn the knob right up: set **Knob position** to 0.95. Press **Run**. All four LEDs light.

## hint:needs-knob

Drag a potentiometer from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:wiper-not-on-inputs

The potentiometer’s middle leg must share a column with the four joined comparator inputs.

## hint:level-wrong

The knob should give about 4.5 V half way. Check its outer legs go to the red and black wires, and **Knob position** is 0.5.

## hint:second-led-off

The second LED should be lit with the knob half way. Check the knob’s legs.

## hint:third-led-on

The third LED is lit, but the knob is only half way. Set **Knob position** back to 0.5.

## hint:needs-four-leds

You need a fourth LED. Drag one from the **Parts** drawer.

## hint:top-led-not-on-output

The new LED must make a chain from its 1 kΩ resistor to the fourth comparator output. Its short leg faces the output.

## hint:top-led-off

The top LED is dark. Turn the knob right up: set **Knob position** to 0.95, and press **Run**.

## deeper:ladder

Five 10 kΩ resistors split 9 V into four steps: 1.8, 3.6, 5.4 and 7.2 V. Each comparator lights its LED when the knob is higher than its step. Half way, the knob gives 4.5 V: above the first two steps, below the others. Real level meters use ten or more steps, and some space them out to match how loud things sound.
