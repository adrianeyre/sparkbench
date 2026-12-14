<!-- Mission 275. Words only: the circuit and checks are in driver-chip-solenoid.json. -->

## title

Fire a solenoid from a chip

## summary

A ULN2803 holds eight transistor switches and the diodes to protect them. One input pulls a 12 V solenoid in.

## complete

You held the button and the solenoid pulled in. The ULN2803 is an array of eight Darlington switches. Each one can pull a big load to the − rail. Its COM Pin joins built-in diodes to +, so the solenoid’s spike of voltage when it switches off is caught. You needed no extra diode.

## step:add-driver

Add a **ULN2803 driver chip**. Put it across the middle gap. Its Pin 1 goes by the 10 kΩ resistor. Its Pin 9 goes by the black wire. Its COM Pin, Pin 10, goes by the red wire.

## step:add-solenoid

Add a **solenoid**. A **12 V** one is right for this supply. One leg goes by the red wire. The other goes to the chip’s Pin 18. Press **Run**, select the button and use **Press and hold**: the solenoid pulls in.

## hint:needs-driver

Drag a **ULN2803 driver** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:input-not-on-resistor

Pin 1 must share a column with the 10 kΩ resistor.

## hint:ground-not-low

Pin 9 must share a column with the black wire.

## hint:com-not-high

Pin 10 (COM) must share a column with the red wire.

## hint:needs-solenoid

Drag a **solenoid** from the **Parts** drawer.

## hint:solenoid-not-to-plus

One solenoid leg must share a column with the red wire.

## hint:solenoid-not-on-chip

The other solenoid leg must share a column with the chip’s Pin 18.

## hint:solenoid-current

The solenoid isn’t getting the right current yet.

## hint:solenoid-off

The solenoid is still. Select the button and use **Press and hold**. Check the chip’s Pin 9 and Pin 10 are wired.

## deeper:arrays-of-switches

The ULN2003 holds seven of these switches and the ULN2803 holds eight. Use one for a big load, or all of them for a row of loads: relays, lamps or the coils of a stepper. Each output can sink about 500 mA.
