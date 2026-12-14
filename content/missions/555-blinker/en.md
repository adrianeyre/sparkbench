<!-- Mission 7. Words only: the circuit and checks are in 555-blinker.json. -->

## title

555 blinker

## summary

Make an LED flash on and off by itself with a 555 timer chip.

## complete

Your LED blinks all by itself! The 555 fills the capacitor through both resistors, then empties it through one. A smaller capacitor fills and empties faster, so the LED blinks faster.

## step:add-capacitor

The chip in the middle is a **555 timer**. It watches the voltage on a capacitor. When it's full enough, the chip empties it. When it's empty enough, the chip lets it fill again.

Add a **capacitor** between the 10 kΩ resistor's free end and the black wire's column. Its long leg (+) goes next to the resistor.

## step:add-led

The 555's output is on while the capacitor fills, and off while it empties. Add an **LED** where the 470 Ω resistor ends, with its short leg in the black wire's column.

## step:run-it

Press **Run** and watch the LED blink. It may take a second or so to start.

## tip:run-it

Press **Run**, then wait a couple of seconds and watch the LED.

## step:speed-up

Now make it blink faster. Select the capacitor and give it a smaller value, such as 22 µF.

## tip:speed-up

Keep the Circuit running. Select the capacitor and choose 22 µF for **Capacitance**.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:capacitor-plus

The capacitor's + leg must join the 555's threshold Pin. Put it in the 10 kΩ resistor's free column.

## hint:capacitor-minus

The capacitor's − leg must go to the black wire's column.

## hint:needs-led

Drag an LED from the **Parts** drawer.

## hint:led-not-on-output

The LED must make a chain with the 470 Ω resistor, from the 555's output to −. Put its long leg in the resistor's column and its short leg in the black wire's column.

## hint:keep-running

Keep it running for a couple of seconds so you can see it blink.

## hint:never-on

The LED hasn't come on. Check the LED's legs and the capacitor's legs.

## hint:never-off

The LED is staying on. Is the capacitor in the right place, with its + leg next to the 10 kΩ resistor?

## hint:capacitor-too-big

The capacitor is still too big. Choose a smaller value, such as 22 µF.

## deeper:timing

The LED is on while the capacitor fills through both resistors, and off while it empties through R₂ only:

$$ t_on = 0.693 × (R_1 + R_2) × C $$

$$ t_off = 0.693 × R_2 × C $$

With 1 kΩ, 10 kΩ and 100 µF, that's about 0.76 s on and 0.69 s off. With 22 µF, both times shrink to under a fifth of a second.
