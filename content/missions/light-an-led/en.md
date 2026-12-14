<!-- Mission 1. Words only: the circuit and checks are in light-an-led.json. -->

## title

Light an LED

## summary

Make an LED glow safely by adding a resistor.

## complete

Your LED is glowing safely. The resistor keeps the current low, so the LED won't burn out.

## step:add-resistor

The battery is joined to the power rails, and the LED is on the board. But nothing joins them yet.

Put a **resistor** between the red wire's column and the LED's long leg (the anode). Press **Hint** to see one place it could go.

## step:run-it

Now press **Run** and watch the LED. An LED is happy with a current between 5 and 20 mA.

## tip:run-it

Press **Run**. If the LED is too bright, select the resistor and pick 470 Ω in the Properties panel.

## hint:needs-resistor

You need a resistor. Drag one from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − rails are joined directly. Remove the wire that joins them.

## hint:not-in-series

The resistor and the LED must make one loop: + rail, resistor, LED, − rail. Check that the resistor shares a column with the LED's long leg.

## hint:led-current

The current through the LED isn't in the safe range yet.

## hint:too-bright

Too much current is flowing. The LED is too bright and will wear out. Select the resistor and choose a bigger value, such as 470 Ω.

## hint:too-dim

Hardly any current is flowing. Select the resistor and choose a smaller value, such as 470 Ω.

## deeper:why-470

The battery gives 9 V. A red LED uses about 1.8 V, so the resistor gets the other 7.2 V. Ohm's law says the current is the voltage across the resistor divided by its resistance:

$$ I = 7.2 / 470 ≈ 0.015 $$

That is 15 mA: inside the LED's 5–20 mA comfort zone. With 220 Ω you get about 33 mA, which is too much for an LED to take all day.
