<!-- Mission 236. Words only: the circuit and checks are in read-a-battery-voltage.json. -->

## title

Read a battery voltage

## summary

A voltage sensor module shrinks a battery’s voltage so a 5 V board can read it. Add a low-battery warning.

## complete

Your battery watch works. Inside the module, two resistors divide the battery’s voltage by five, so 9 V becomes 1.8 V at the S Pin, which the board can read on A0. The Program multiplies by five to print the real voltage, and lights the LED when it drops below 7.5 V.

## step:add-led

The **voltage sensor module** is already on the Bench, wired to the battery and to the board’s **A0** Pin. Add a red **LED** and a 220 Ω resistor for the warning. The resistor goes from the board’s **D13** Pin to the LED’s long leg. The short leg goes by the black wire. Press **Run**. The battery is fresh, so the LED stays dark.

## step:flatten-the-battery

Select the battery and lower its **Voltage** to 6 V, as if it were running flat. The board prints the new voltage and the LED lights.

## tip:flatten-the-battery

Select the battery, then lower its **Voltage** Setting while the Circuit runs.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:s-not-on-a0

The module’s S Wire must reach the board’s **A0** Pin. It is already wired: do not move it.

## hint:led-not-on-d13

The resistor and the LED must make a chain from the board’s **D13** Pin to the black wire. The LED’s long leg faces the resistor.

## hint:led-dark

The LED is lit, but the battery is fresh. Check the LED’s legs.

## hint:led-lit-early

The LED is lit, but the battery is fresh. Check the LED’s legs.

## hint:no-reading

The board has printed no voltage. Press **Run** and wait a moment.

## hint:led-lit

The LED current is not right yet.

## hint:battery-still-good

The LED is dark. Select the battery and lower its **Voltage** below 7.5 V.

## deeper:divide-by-five

The module’s two resistors are 30 kΩ and 7.5 kΩ. The small one takes one fifth of the voltage. Up to 25 V gives up to 5 V at S, so the module reads up to 25 V on a 5 V board. Never join a battery’s + straight to a board’s Pin.
