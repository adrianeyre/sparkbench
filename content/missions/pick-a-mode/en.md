<!-- Mission 387. Words only: the circuit and checks are in pick-a-mode.json. -->

## title

Pick a mode with a rotary switch

## summary

A fan has four modes: off, low, medium and high. Give it a rotary selector switch, so one turn of a knob picks the mode.

## complete

Your knob picks the mode. The selector joins its common, C, to one way at a time. C is on GND, so the way it points at reads LOW and every other way reads HIGH through its pull-up. The board only has to find the Pin that reads LOW.

## step:add-selector

The **rotary selector switch** stands on the Bench. Its **C** is wired to −, and ways **1** to **4** go to pins D2, D3, D4 and D5. The yellow, green and blue mode LEDs are in. Add the **red LED** for mode 1, after the resistor on D9. Press **Run**: the knob points at way 1, so the red LED lights.

## step:turn-to-three

Turn the knob to way **3**: click it twice, or drag it round. The green LED lights and the red one goes out.

## step:turn-past-four

Turn on to way **6**. Ways 5 to 12 are not wired, so no Pin reads LOW and every LED goes out: the fan is off.

## tip:turn-to-three

Click the knob to step it on one way, or set its **Position** in the Settings panel.

## tip:turn-past-four

Click the knob to step it on, or set its **Position** to 6 in the Settings panel.

## hint:needs-selector

The **rotary selector switch** is missing. Put it back on the Bench.

## hint:needs-led

Drag an **LED** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:common-not-on-minus

The selector’s **C** terminal must reach the blue − rail: it is what the ways are joined to.

## hint:way1-not-on-d2

Way **1** must reach pin **D2**.

## hint:way2-not-on-d3

Way **2** must reach pin **D3**.

## hint:way3-not-on-d4

Way **3** must reach pin **D4**.

## hint:way4-not-on-d5

Way **4** must reach pin **D5**.

## hint:mode1-off

The red LED is off. Press **Run**, and check the knob points at way 1 and that C is on −.

## hint:mode3-off

The green LED is off. Turn the knob to way 3 while it runs.

## hint:mode1-still-on

The red LED is still lit. Turn the knob on from way 1.

## hint:still-lit

An LED is still lit. Turn the knob to way 6, past the four wired ways.

## deeper:break-before-make

A selector switch is **break before make**: as the knob turns, it lets go of one way before it touches the next. For a moment no way is joined. A Program should not panic when it reads no mode for a few milliseconds.

## deeper:poles-and-ways

This one is **1 pole, 12 way**. Bigger selectors stack wafers on one shaft, such as 2 pole, 6 way. Each pole switches its own circuit, and they all turn together.
