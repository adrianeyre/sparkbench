<!-- Mission 14. Words only: the circuit and checks are in side-by-side-leds.json. -->

## title

Side by side

## summary

Give a second LED its own path from + to −, next to the first one.

## complete

Each LED has its own path, with its own resistor. Paths side by side like this are called parallel. Each path gets the full battery voltage, so both LEDs glow well.

## step:second-resistor

The red LED already has a path. Start a second one. Add a **resistor** from the second red wire to the empty column next to it. Set its **Resistance** to 470 Ω.

## step:second-led

Add an **LED** from the new resistor’s free leg to the black wire. Set its **Colour** to green. Press **Run**. Both LEDs glow.

## hint:needs-second-resistor

Add a second resistor and set its **Resistance** to 470 Ω, the same as the first one.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:needs-green-led

Add an LED, select it and set its **Colour** to green.

## hint:green-path

The green LED needs its own path: + rail, new resistor, green LED, − rail. Its long leg goes by the resistor.

## hint:red-path

The red LED’s path is broken. Put back the parts that were there at the start.

## hint:green-current

The green LED’s current isn’t right yet.

## hint:green-dark

The green LED is dark. Check its long leg is on the resistor side.

## hint:red-current

The red LED isn’t getting its usual current. Check its path is still whole.

## deeper:more-paths

The battery gives each path what it needs, so the total current is the sum of the paths: about 15 mA + 14 mA. The more paths you add, the more current the battery must supply, and the sooner it runs flat.
