<!-- Mission 97. Words only: the circuit and checks are in power-transistor-leds.json. -->

## title

Power transistor

## summary

A power transistor can carry far more current. Use one to switch three LEDs at once.

## complete

One BD139 now switches all three LEDs. Their currents add up in its collector. A power transistor has a bigger chip and a metal tab, so it can carry amps without getting too hot.

## step:add-transistor

Add a **power transistor (BD139)**. Its base goes by the 2.2 kΩ resistor. Its emitter goes to the black wire. Its collector goes where the LEDs’ short legs meet.

## step:add-third-led

Add a third **LED** after the last 470 Ω resistor, with its short leg on the collector too. Select the switch and tick **Switch on**. Press **Run**. All three LEDs light.

## hint:needs-transistor

Drag a power transistor (BD139) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-minus

The emitter (E) must reach the − rail.

## hint:base-not-to-resistor

The base (B) must share a column with the 2.2 kΩ resistor.

## hint:collector-not-to-leds

The collector (C) must share a column with the LEDs’ short legs.

## hint:needs-led

Add the third LED after the last 470 Ω resistor.

## hint:transistor-not-on

The transistor is not fully on. Tick **Switch on**, and check the base resistor is 2.2 kΩ.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The LEDs are off. Select the switch and tick **Switch on**.

## deeper:heat

A transistor that is fully on still drops a little voltage, and power = voltage × current. At 45 mA and 0.1 V that is only 4.5 mW. Switch an amp, though, and you need a heatsink on the metal tab. That is what power transistors are built for.
