<!-- Mission 43. Words only: the circuit and checks are in binary-on-switches.json. -->

## title

Binary on switches

## summary

Four tiny switches light four LEDs. Use them to show a number in binary.

## complete

You showed 5 in binary: 0101. Each switch is one **bit**. Read the LEDs as 8, 4, 2 and 1. Add up the ones that are lit: 4 + 1 = 5.

## step:add-dip

Add the **DIP switch**. Its top four legs join + through the red wires. Each bottom leg feeds one LED.

## step:show-five

The last LED, for the 1s, is missing. Add it after its resistor. Now show 5, which is 4 + 1. Select the DIP switch and tick **Switch 2 on** and **Switch 4 on**. Press **Run**.

## hint:needs-dip

Drag a DIP switch (4-way) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:dip-not-to-plus

The DIP switch’s top legs must be in the columns with the red wires.

## hint:dip-not-to-leds

The DIP switch’s bottom legs must share columns with the LED resistors.

## hint:needs-led

Add the fourth LED after the last resistor.

## hint:eights-on

The 8s LED is lit. 5 has no 8 in it: untick **Switch 1 on**.

## hint:fours-off

The 4s LED is off. Tick **Switch 2 on**.

## hint:twos-on

The 2s LED is lit. 5 has no 2 in it: untick **Switch 3 on**.

## hint:ones-off

The 1s LED is off. Tick **Switch 4 on**, and check the new LED faces the right way.

## deeper:counting

Four bits count from 0000 (0) to 1111 (15): 16 numbers. Each extra bit doubles the count, so eight bits, one **byte**, give 256 numbers. Computers store everything this way.
