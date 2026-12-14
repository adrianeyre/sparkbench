<!-- Mission 53. Words only: the circuit and checks are in optocoupler-link.json. -->

## title

Light-beam link

## summary

An optocoupler sends a signal across a gap using light. Use one to switch an LED.

## complete

Your optocoupler works. The button lights a tiny LED inside the chip. Its light turns on a transistor on the other side. No wire carries the signal across, only light.

## step:add-optocoupler

Add the **optocoupler (PC817)**. Its pin 1 goes by the 1 kΩ input resistor, and pin 2 to the black wire. On the other side, pin 4 goes by the green LED’s short leg, and pin 3 to the black wire.

## step:add-button

Add a **push button** from the red wire to the input resistor. Press **Run** and hold it with **Press and hold**. The green LED lights.

## hint:needs-opto

Drag an optocoupler (PC817) from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:opto-led-in

Pin 1 (the inside LED’s anode) must share a column with the 1 kΩ input resistor.

## hint:opto-led-out

Pin 2 (the inside LED’s cathode) must reach the − rail.

## hint:opto-collector

Pin 4 (the transistor’s collector) must share a column with the green LED’s short leg.

## hint:opto-emitter

Pin 3 (the transistor’s emitter) must reach the − rail.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:led-current

The LED current is not right yet.

## hint:led-off

The green LED is off. Hold the button with **Press and hold**.

## deeper:isolation

Here both sides share the − rail, but they need not. The two sides of a PC817 can be thousands of volts apart. Phone chargers use one to send feedback from the safe low-voltage side back to the mains side.
