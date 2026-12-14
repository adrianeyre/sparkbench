<!-- Mission 256. Words only: the circuit and checks are in pick-a-diode.json. -->

## title

Pick a diode

## summary

Many diodes pass current one way. Fit one in front of an LED and see what it costs.

## complete

The diode let the LED light, and it used up a little of the battery’s voltage. Silicon diodes such as the 1N4004, 1N4007 and 1N914 use about 0.7 V. Schottky diodes and the germanium diode use less. If the battery went in backwards, any of them would block it.

## step:add-diode

A 470 Ω resistor and an LED are on the board. Add a **diode** from the red wire to the resistor, with its stripe facing the resistor. A **1N4007** is a good start. A **1N4004**, **1N914**, **UF4007**, **Schottky diode** or **germanium diode** will do too.

## step:light-led

Add the **LED** after the resistor, with its long leg by the resistor and its short leg to −. Press **Run**. The LED lights, and the diode uses up a little of the voltage.

## hint:needs-diode

Drag a diode from the **Parts** drawer onto the board. Any kind will do.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:diode-not-in-place

The diode must point from + towards the resistor: its stripe (the cathode) by the resistor.

## hint:needs-led

Drag an LED from the **Parts** drawer onto the board.

## hint:led-not-in-place

The diode, resistor and LED must make one loop: +, diode, resistor, LED, −.

## hint:led-current

The LED current isn’t right yet.

## hint:led-dark

The LED is dark. Check the diode and the LED are the right way round.

## hint:diode-drop

The diode’s voltage isn’t what we expect.

## hint:diode-backwards

The diode isn’t conducting. Its stripe (the cathode) must face the resistor, away from the battery.

## hint:diode-too-much

The diode uses far too much voltage. Is it the right way round?

## deeper:diode-families

A silicon rectifier diode (1N4004, 1N4007) takes about 0.7 V and is made for power. A small signal diode (1N914) takes about the same, but switches faster. A fast diode (UF4007) switches faster still. A Schottky diode (1N5822, BAT85) wastes only about 0.2 to 0.4 V, so it suits low voltages. A germanium diode takes about 0.3 V. They all block current the wrong way round.
