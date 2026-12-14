## title

Push buttons

## summary

A button that only joins the Circuit while you hold it down.

## overview

A **push button** is a switch that springs back. It is only on while you hold it down. Let go, and a spring opens it again. Doorbells and keyboard keys work like this.

This kind is called **momentary** and **normally open**: it is off until you press it.

The small buttons used on breadboards have four legs, in two pairs. Each pair is joined inside the button. Pressing the button joins one pair to the other.

## components

- **Battery**: 9 V.
- **Push button**: sits across the gap in the middle of the breadboard.
- **Resistor**: 470 Ω, to keep the LED safe.
- **LED**: lights only while the button is held.

## circuit

Press **Run**. The LED is dark.

Now press and hold **Hold to press** under the push button. You can use the mouse, a finger, or hold Space. The LED lights. Let go, and it goes out again.

Holding the button is not a Setting. It is not saved with the Circuit, and Reset lets go of it.

## maths

While you hold the button, the loop is complete:

$$ I = (9 - 1.8) / 470 ≈ 0.015 $$

When you let go, there is a gap:

$$ I ≈ 0 $$

## deeper:bounce

Inside a real button, the metal contacts bounce for a few thousandths of a second when they touch. For a moment the button flickers on and off many times. A lamp doesn't care, but a microcontroller counting presses might count one press as several. Circuits and programs **debounce** the button, by waiting for it to settle before they believe it.
