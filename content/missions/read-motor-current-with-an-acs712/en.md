<!-- Mission 235. Words only: the circuit and checks are in read-motor-current-with-an-acs712.json. -->

## title

Read motor current with an ACS712

## summary

An ACS712 carries a load’s current and gives a voltage that follows it. A board reads that voltage and works out the current.

## complete

Your current meter works. The motor’s whole current flows through the ACS712. Its OUT Pin rests at half the supply, 2.5 V, and moves by 185 mV for each amp. The board reads OUT on its A0 Pin and works out the milliamps.

## step:add-motor

The **ACS712 current sensor** is already on the Bench, wired to the board. Its IP+ is on the red wire and its IP− waits for a load. Add a **DC motor**. Its + leg goes in the column where the ACS712’s IP− Wire ends. Its − leg goes by the black wire.

## step:run-motor

Press **Run** and open the **Serial monitor**. The motor starts and the board prints its current in milliamps.

## tip:run-motor

Press **Run** and open the **Serial monitor**.

## hint:needs-motor

Drag a **DC motor** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:motor-not-on-ipm

The motor’s + leg must share a column with the end of the ACS712’s IP− Wire.

## hint:motor-not-to-minus

The motor’s − leg must share a column with the black wire.

## hint:out-not-on-a0

The ACS712’s OUT Wire must reach the board’s **A0** Pin. It is already wired: do not move it.

## hint:no-reading

The board has printed no reading. Press **Run** and check the motor is in place.

## hint:motor-turns

The motor current is not right yet.

## hint:motor-not-fed

No current reaches the motor. Check both of its legs are in the right columns.

## deeper:half-supply

The sensor can measure current both ways, so zero current sits in the middle of its range: 2.5 V. A 5 A part moves by 185 mV for each amp, from about 1.6 V at −5 A to 3.4 V at +5 A. A board with a 10-bit reader sees steps of about 26 mA.
