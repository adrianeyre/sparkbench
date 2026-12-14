<!-- Mission 91. Words only: the circuit and checks are in a-tired-coin-cell.json. -->

## title

A tired coin cell

## summary

A coin cell has a little resistance inside it. Draw more current and its voltage sags.

## complete

You found internal resistance. With one LED, the coin cell still gave nearly its full voltage. The second LED doubled the current. The resistance inside the cell took more of the voltage, so less was left for the LEDs.

## step:add-first-led

A coin cell gives 3 V. Two 68 Ω resistors hang from the + rail. Add an **LED** from the first resistor to the − rail, long leg to the resistor. Press **Run** and note the voltage at the + rail.

## step:add-second-led

Add a second **LED** from the other resistor to −. Press **Run** again. The voltage at the + rail drops, and the first LED gets a little dimmer.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:led-not-in-chain

The LED’s long leg must share a column with a 68 Ω resistor, and its short leg goes to the − rail.

## hint:one-led-volts

The voltage is lower than it should be with one LED. Check for a second path.

## hint:needs-second-led

Drag a second LED from the **Parts** drawer.

## hint:second-not-in-chain

The second LED’s long leg goes to the other 68 Ω resistor, and its short leg to the − rail.

## hint:two-leds-volts

The voltage has not dropped. Is the second LED lit, with its long leg to the resistor?

## deeper:inside-the-cell

A real cell acts like a perfect 3 V source with a small resistor inside it, about 15 Ω for a coin cell. The current makes a voltage across that inner resistor:

$$ V_out = V − I × r $$

Twice the current means twice the lost voltage. That is why a coin cell is fine for one small LED, but not for a motor.
