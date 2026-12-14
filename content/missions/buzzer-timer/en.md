<!-- Mission 76. Words only: the circuit and checks are in buzzer-timer.json. -->

## title

Buzzer timer

## summary

Build a 555 timer that sounds a buzzer for about three seconds, then stops by itself.

## complete

Your buzzer timer works. A tap starts it, and the capacitor sets how long it lasts. When the capacitor reaches two thirds of the supply, the 555 turns the buzzer off.

## step:add-capacitor

This 555 is set up as a one-shot timer, but it has no timing capacitor. Add a **capacitor** from the end of the 27 kΩ resistor to the − side. Its + leg goes by the resistor.

## step:add-buzzer

Add an **active buzzer** from the 555’s output to the − side. Press **Run**, then tap the button with **Press and hold**. The buzzer sounds, then stops by itself after about 3 seconds. Wait for it.

## hint:needs-capacitor

Drag a capacitor from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cap-plus

The capacitor’s + leg must join the end of the 27 kΩ resistor, at the 555’s threshold Pin (Pin 6).

## hint:cap-minus

The capacitor’s − leg must join the − side.

## hint:needs-buzzer

Drag an active buzzer from the **Parts** drawer.

## hint:buzzer-not-on-output

The buzzer must go from the 555’s output (Pin 3) to −, with its + leg on the output.

## hint:buzzer-silent

The buzzer never sounded. Press **Run**, then tap the button. Check the buzzer’s legs.

## hint:buzzer-still-on

The buzzer is still on. Wait a few seconds after the tap. If it never stops, check the capacitor.

## deeper:how-long

The buzz lasts about

$$ t = 1.1 × R × C = 1.1 × 27000 × 0.0001 ≈ 3 s $$

Use a bigger resistor or capacitor for a longer time. Kitchen timers, stair lights and hand dryers all use this idea.
