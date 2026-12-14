<!-- Mission 102. Words only: the circuit and checks are in press-for-ding-dong.json. -->

## title

Press for ding-dong

## summary

A doorbell chime plays when its trigger input goes high. A push button does the job.

## complete

Your doorbell works. While the button is up, a resistor inside the chime holds its trigger low. Pressing the button joins the trigger to + so it goes high, and the chime plays ding-dong.

## step:add-chime

Add a **doorbell chime**. Its VCC leg goes to + and its GND leg goes to −. Its TRIG leg can go in a column of its own for now.

## step:add-button

Add a **push button** from the + rail to the chime’s TRIG leg. Press **Run**, then select the button and use **Press and hold**.

## hint:needs-chime

Drag a doorbell chime from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:chime-power

The chime’s VCC leg must go to the + rail.

## hint:chime-ground

The chime’s GND leg must go to the − rail.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:trigger-low

The trigger is still low. Hold the button down with **Press and hold**, and check that it joins + to the TRIG leg.

## deeper:one-press

The chime starts on the rising edge, the moment TRIG goes from low to high. After that it plays to the end, even if you let go at once. Inside, a weak resistor pulls TRIG down to 0 V, so the input never floats and plays by itself.
