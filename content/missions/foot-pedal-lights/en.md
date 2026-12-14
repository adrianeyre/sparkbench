<!-- Mission 391. Words only: the circuit and checks are in foot-pedal-lights.json. -->

## title

Foot pedal lights

## summary

A sewing machine runs while its pedal is down, and a green light shows when it is safe. Wire a footswitch to pick between them.

## complete

The pedal picks a light. It is a changeover switch: COM joins NC while the pedal is up, and NO while it is down. Your hands stay free to guide the cloth.

## step:add-pedal

The **footswitch** lies on the Bench. Its **COM** is on the + rail, **NO** goes to the red LED’s resistor and **NC** to a 1 kΩ resistor. Add an **LED** after the 1 kΩ resistor, and set its **Colour** to green. Press **Run**: the pedal is up, so the green LED lights.

## step:press-pedal

Press the pedal and hold it down. The red LED lights and the green one goes out.

## tip:press-pedal

Click and hold the pedal on the Bench, or hold **Press and hold** in the Settings panel.

## hint:needs-pedal

The **footswitch** is missing. Put it back on the Bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-on-plus

The footswitch’s **COM** must reach the red + rail.

## hint:green-off

The green LED is off. Its long leg must share a column with the 1 kΩ resistor from **NC**, and its short leg must reach the − rail. **NC** is joined while the pedal is up.

## hint:red-off

The red LED is off. Hold the pedal down while it runs, and check **NO** reaches the red LED’s resistor.

## hint:green-still-on

The green LED is still lit. Hold the pedal down.

## deeper:changeover

A changeover switch is also called **SPDT**: single pole, double throw. With both NO and NC, one pedal can start one thing and stop another at the same time.
