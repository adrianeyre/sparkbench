<!-- Mission 360. Words only: the circuit and checks are in count-slots-photo-interrupter.json. -->

## title

Count slots with a photo-interrupter

## summary

A factory belt carries boxes past a counter. Build a counter from a slotted optical switch that counts every box that passes through its slot.

## complete

Every box is counted. While the slot is clear, infrared light from the LED reaches the phototransistor and pulls D2 LOW. A box in the slot blocks the light, D2 goes HIGH, and the interrupt adds one to the count, even while the Program is busy.

## step:add-switch

Add the **slotted optical switch**. Its LED side: **A** to the 220 Ω resistor and **K** to −. Its transistor side: **C** to **D2**, where the 10 kΩ pull-up is, and **E** to −. Press **Run**: with the slot clear, D2 is LOW.

## step:count-boxes

Send three boxes through: turn **Beam blocked** on and off three times. The count reaches 3.

## tip:count-boxes

Select the switch during the Run and tick **Beam blocked**, then untick it. Do it three times.

## hint:needs-switch

Drag a **Slotted optical switch** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:c-not-on-d2

The switch’s **C** leg must reach **D2**: that is the pin the interrupt watches.

## hint:e-not-on-minus

The switch’s **E** leg must reach the blue − rail.

## hint:k-not-on-minus

The switch’s **K** leg, its LED’s cathode, must reach the blue − rail.

## hint:d2-not-low

D2 should be LOW while the slot is clear. Check **A** goes to the 220 Ω resistor, so the LED inside lights.

## hint:no-count

The Serial monitor hasn’t reached **Slots: 3**. Select the switch during the Run and turn **Beam blocked** on and off three times.

## deeper:why-an-interrupt

A box can pass in a few milliseconds. If the Program only checked D2 now and then, it could miss one. An interrupt runs countSlot the moment D2 rises, whatever loop is doing.

## deeper:speed-from-slots

Put a wheel with slots in it through the switch and count for one second: slots per second divided by the number of slots is turns per second. Printers and robot wheels measure speed this way.
