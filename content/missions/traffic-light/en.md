<!-- Mission 8. Words only: the circuit and checks are in traffic-light.json. -->

## title

Traffic light

## summary

Use a 555 clock, a binary counter and two logic gates to run a red, amber and green traffic light.

## complete

Your traffic light runs: red, red and amber, green, amber, and round again. The counter counts 0, 1, 2, 3, and the logic gates turn each count into the right lights.

## step:connect-clock

On the left, a 555 timer makes a steady beat. A circuit's beat is called its **clock**. Next to it is a **binary counter** chip, which counts the beats.

Add a **wire** from the 555's output column to the counter's first Pin, its clock input.

## step:run-count

Press **Run**. The counter's first output flips at every beat. It drives the amber LED, so the amber LED blinks.

## tip:run-count

Press **Run** and watch the amber LED blink on and off.

## step:wire-red

The counter's second output is on for counts 2 and 3. The red light should be on for counts 0 and 1, the opposite. A **NOT gate** turns on into off and off into on.

Add a **wire** from the counter's second output to the NOT gate's first input. The NOT gate's output is already wired to the red LED.

## step:wire-green

Green should be on for count 2 only: when the red light is off and the amber light is off. A **NOR gate** is on only when both its inputs are off.

Add a **wire** from the NOT gate's output to the NOR gate's free input. The NOR gate's output is already wired to the green LED.

## step:run-sequence

Press **Run** and watch the lights go round: red, red and amber, green, amber.

## tip:run-sequence

Press **Run** and wait a few seconds for every light to have its turn.

## hint:clock-not-connected

The counter isn't getting the clock yet. Wire the 555's output column (its third Pin) to the counter's first Pin.

## hint:amber-keep-running

Keep it running for a few seconds.

## hint:amber-never-on

The amber LED hasn't come on. Is the clock wire joined to the counter's first Pin?

## hint:amber-never-off

The amber LED is stuck on. Check the clock wire.

## hint:red-not-connected

Wire the counter's second output (its fourth Pin) to the NOT gate's first input (its first Pin).

## hint:green-not-connected

Wire the NOT gate's output (its second Pin) to the NOR gate's free input (its second Pin).

## hint:red-keep-running

Keep it running for a few seconds.

## hint:red-never-on

The red LED hasn't come on. Check the wire into the NOT gate.

## hint:red-never-off

The red LED is stuck on. Is the NOT gate's input wired to the counter?

## hint:green-keep-running

Keep it running for a few seconds.

## hint:green-never-on

The green LED hasn't come on. Check the wire into the NOR gate.

## hint:green-never-off

The green LED is stuck on. Check both of the NOR gate's inputs.

## deeper:decoding

The counter's two outputs, Q₁ and Q₀, count in binary:

- Count 0: Q₁ = 0, Q₀ = 0. Red.
- Count 1: Q₁ = 0, Q₀ = 1. Red and amber.
- Count 2: Q₁ = 1, Q₀ = 0. Green.
- Count 3: Q₁ = 1, Q₀ = 1. Amber.

Amber is just Q₀. Red is NOT Q₁. Green is on only when both NOT Q₁ and Q₀ are 0, which is exactly what a NOR gate does. Turning a count into outputs like this is called **decoding**.
