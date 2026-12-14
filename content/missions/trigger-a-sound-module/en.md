<!-- Mission 248. Words only: the circuit and checks are in trigger-a-sound-module.json. -->

## title

Trigger a sound module

## summary

Some modules wait for a trigger. A press of a button makes a sound effects module or a drum play once.

## complete

The module plays once when you press the button. While the button is up, a weak resistor inside the module holds TRIG at 0 V. Pressing the button joins TRIG to + so it goes high, and the module starts its sound. A doorbell chime, a drum, a kick drum pad or a laser module all work the same way.

## step:add-module

Add a **triggered sound module**. A **sound effects module** is a good start. A **doorbell chime**, a **drum module**, a **kick drum pad** or a **laser sound module** will do too. Its VCC leg goes to the red wire and its GND leg to the black wire. Leave its TRIG leg in a column of its own for now.

## step:add-button

Add a **push button** from the red wire to the module’s TRIG leg. Press **Run**, then select the button and use **Press and hold**.

## hint:needs-module

Drag a **triggered sound module** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:module-power

The module’s VCC leg must share a column with the red wire.

## hint:module-ground

The module’s GND leg must share a column with the black wire.

## hint:needs-button

Drag a **push button** from the **Parts** drawer.

## hint:trigger-low

The trigger is still low. Hold the button down with **Press and hold**, and check that it joins + to the TRIG leg.

## deeper:edge-trigger

These modules start on the rising edge, the moment TRIG goes from low to high. Then they play to the end, even if you let go at once. The weak resistor inside holds TRIG at 0 V, so the input never floats and the module never plays by itself.
