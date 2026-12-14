<!-- Mission 96. Words only: the circuit and checks are in relay-changeover-lights.json. -->

## title

Relay changeover

## summary

A relay is a switch worked by a magnet. Use one to swap a red light for a green one.

## complete

Your relay swaps the lights. A small current in the coil makes a magnet. It pulls the switch inside from the red side to the green side. The diode guards the transistor when the coil lets go.

## step:add-red

The relay’s switch rests on its **normally closed** side. Add a **red LED** after the resistor on that side. Press **Run**. It lights at once.

## step:add-diode

Add a **diode** across the relay’s coil, with its stripe (the cathode) on the + side. Press **Run** and hold the button. The relay clicks over and the green LED lights.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:red-not-on-nc

The red LED’s long leg must share a column with the resistor on the relay’s NC side. Its short leg goes to −.

## hint:red-current

The red LED current is not right yet.

## hint:red-off

The red LED is off. Let go of the button, and check the LED faces the right way.

## hint:needs-diode

Drag a diode from the **Parts** drawer.

## hint:diode-backwards

The diode is the wrong way round. Its stripe (cathode) must be on the + side of the coil.

## hint:diode-not-on-coil

The diode’s anode must share a column with the coil’s low end and the collector.

## hint:green-current

The green LED current is not right yet.

## hint:green-off

The green LED is off. Select the button and hold **Press and hold**.

## hint:red-still-on

The red LED is still on. Hold the button so the relay pulls in.

## deeper:why-relays

The relay’s contacts are not joined to its coil at all. So a 5 V signal can switch a mains lamp or a car headlight safely. The diode matters because a coil fights any change in its current. When it is switched off, it can kick out a spike of a hundred volts or more.
