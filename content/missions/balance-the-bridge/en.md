<!-- Mission 92. Words only: the circuit and checks are in balance-the-bridge.json. -->

## title

Balance the bridge

## summary

Two voltage dividers side by side. When they match, no current flows between them.

## complete

You balanced a Wheatstone bridge. Both sides now split 9 V in the same ratio, so both middles sit at 4.5 V. With no voltage between them, no current flows through the LED, and it goes out.

## step:add-led

The left side is a full divider. The right side only has its top resistor. Add an **LED** from the right side’s 220 Ω resistor to the left middle, long leg to the resistor. Press **Run**: the sides do not match, so it lights.

## step:balance

Add a **resistor** from the right middle to the − rail and set it to 1 kΩ. Now both sides match. Press **Run**: the LED should go out.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:led-not-to-left

The LED’s short leg must share a column with the middle of the left divider.

## hint:led-not-on-resistor

The LED’s long leg must share a column with the free end of the 220 Ω resistor.

## hint:led-unbalanced

The LED should light while the right side has no bottom resistor.

## hint:not-balanced

Add a resistor from the right middle to the − rail and set its **Resistance** to 1 kΩ.

## hint:led-balanced

Current still flows through the LED. The right side must match the left: 1 kΩ on top and 1 kΩ below.

## deeper:wheatstone

Each middle is a divider voltage:

$$ V_mid = 9 × R_bottom / (R_top + R_bottom) $$

When the two ratios match, the middles are equal and nothing flows across. Engineers swap one resistor for a sensor and adjust another until the bridge balances. Then they can work out the sensor’s resistance very precisely.
