<!-- Mission 274. Words only: the circuit and checks are in reverse-a-gear-motor.json. -->

## title

Reverse a gear motor

## summary

An H-bridge chip, such as the SN754410 or L293D, lets a motor turn both ways. Two switches choose forwards or backwards.

## complete

The chip swaps the motor’s two connections for you. One switch sends current through the motor one way, and the other sends it the other way. An H-bridge chip such as the SN754410 or the L293D is how most toy cars and robots drive backwards.

## step:add-driver

Add an **H-bridge driver chip**. An **SN754410** is a good start; an **L293D** is the same inside. Put it across the middle gap. Its Pins 1, 8 and 16 go by the red wire and its Pin 4 by the black wire. Pins 2 and 7 go to the two switches.

## step:add-motor

Add a **gear motor** between the chip’s Pins 3 and 6. Press **Run**, select the left switch and tick **Switch on**: the motor turns forwards.

## step:go-backwards

Switch the left switch off. Select the right switch and tick **Switch on**. The current through the motor flows the other way, so it turns backwards.

## tip:go-backwards

Switch the left switch off, then select the right switch and tick **Switch on**.

## hint:needs-driver

Drag an **SN754410** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:enable-not-high

Pin 1 (the enable Pin) must share a column with the red wire.

## hint:power-not-high

Pin 16 must share a column with the red wire.

## hint:ground-not-low

Pin 4 must share a column with the black wire.

## hint:input-not-on-button

Pin 2 must share a column with the left switch.

## hint:needs-motor

Drag a **gear motor** from the **Parts** drawer.

## hint:motor-not-on-out1

The motor’s + leg must share a column with the chip’s Pin 3.

## hint:motor-not-on-out2

The motor’s − leg must share a column with the chip’s Pin 6.

## hint:forward-current

The motor isn’t getting the right current yet.

## hint:motor-still

The motor isn’t turning. Select the left switch and tick **Switch on**.

## hint:backward-volts

The motor isn’t turning backwards yet.

## hint:wrong-way

The motor is still turning forwards. Switch the left one off and the right one on.

## deeper:the-h

The chip has four switches around the motor, drawn like the letter H. Close the top left and bottom right and current goes one way through the motor. Close the other pair and it goes the other way.

## deeper:two-chips

The L293D and the SN754410 have the same Pins. The SN754410 handles a little more current and loses a little less voltage. So you can swap one for the other.
