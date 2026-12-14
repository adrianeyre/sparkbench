<!-- Mission 376. Words only: the circuit and checks are in tidy-resistors.json. -->

## title

Tidy resistors

## summary

Eight LEDs need eight resistors, which take up lots of room. Put them in one part: a resistor network.

## complete

One network gave every LED its own resistor. The DIP network has separate resistors; the SIP array shares one end, which suits pull-ups.

## step:add-network

Two LEDs wait for resistors. Add the **Resistor network (DIP-16)** across the middle gap, like a chip. Its Pins 15 and 16 are on +, so its first two resistors feed the LEDs.

## step:add-array

Two more LEDs. Add the **Resistor array (SIP-9)** with its dotted Pin 1, the common Pin, on +. Its next two Pins feed the LEDs.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-network

Drag a **Resistor network (DIP-16)** from the **Parts** drawer.

## hint:network-leds-off

The red LED is off. Select the network and set **Resistance** to 330 Ω, then **Run**.

## hint:needs-array

Drag a **Resistor array (SIP-9)** from the **Parts** drawer.

## hint:array-common-not-on-plus

The array’s Pin 1, marked with a dot, must reach +.

## hint:array-leds-off

The blue LED is off. Set the array’s **Resistance** to 1 kΩ and **Run**.

## deeper:why-networks

A network’s resistors are made together, so they match closely. That helps when several LEDs must glow equally, or when a circuit needs resistors in an exact ratio.
