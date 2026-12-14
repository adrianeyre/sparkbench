<!-- Mission 15. Words only: the circuit and checks are in usb-desk-lamp.json. -->

## title

USB desk lamp

## summary

Build a white desk lamp that runs from a 5 V USB supply.

## complete

Your lamp works from USB. A white LED needs about 3 V, more than a red one. With only 5 V to start with, a small 220 Ω resistor is enough.

## step:add-led

Add an **LED** with its long leg in the resistor’s free column. Select it and set its **Colour** to white.

## step:add-switch

Add a **Toggle switch** from the LED’s short leg to the black wire. Tick **Switch on** and press **Run**.

## hint:needs-white-led

Add an LED, select it and set its **Colour** to white.

## hint:led-not-after-resistor

The LED’s long leg must share a column with the resistor’s free leg.

## hint:needs-switch

Drag a **Toggle switch** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:lamp-loop

The loop must go + rail, resistor, LED, switch, − rail.

## hint:lamp-current

The lamp’s current isn’t right yet.

## hint:lamp-off

The lamp is off. Is the switch on? Is the LED the right way round?

## deeper:usb-volts

USB gives 5 V. A white LED drops about 3 V, so the resistor gets about 2 V, and 2 / 220 ≈ 9 mA. On a 9 V battery the same resistor would let about 27 mA through: too much for an LED all day.
