<!-- Mission 33. Words only: the circuit and checks are in charge-and-fade.json. -->

## title

Charge and fade

## summary

Fill a capacitor with a button. Let go, and it keeps an LED lit for a while.

## complete

The LED stayed lit after you let go. The capacitor stored charge while the button was held. Then it gave that charge back through the LED, a little less each moment.

## step:add-capacitor

Add a **capacitor** where the two resistors meet. Its + leg goes there, and its − leg (the stripe) goes to −. Select it and set its **Capacitance** to 1000 µF.

## step:add-led

Add the **LED** after the 1 kΩ resistor. Press **Run**. Select the button and hold **Press and hold** for a second or two. Then let go and watch. The LED stays lit and slowly fades.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:capacitor-plus

The capacitor’s + leg (the long one) must share a column with the end of the 470 Ω resistor.

## hint:capacitor-minus

The capacitor’s − leg (by the stripe) must join the − rail.

## hint:led-not-in-place

The LED goes from the 1 kΩ resistor to −: long leg by the resistor.

## hint:still-charging

The button is still pressed, so the battery is feeding the LED. Let go of the button.

## hint:led-dark

The LED is dark. Hold the button for longer to fill the capacitor, then let go. Is the **Capacitance** 1000 µF?

## deeper:how-long

The capacitor drains through about 1 kΩ. Its **time constant** is R × C = 1000 × 0.001 = 1 s. After each second the current falls to about a third. A ten times bigger capacitor would glow ten times longer.
