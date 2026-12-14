<!-- Mission 383. Words only: the circuit and checks are in latching-alarm-with-an-scr.json. -->

## title

Latching alarm with an SCR

## summary

An alarm should keep going after the door closes again. An SCR does that: one pulse on its gate, and it stays on.

## complete

Your alarm latches. Once the SCR is on, its own current keeps it on. Only stopping that current, with the reset button, turns it off.

## step:add-scr

Add a **C106** SCR. Its cathode (K) goes to the black wire. Its anode (A) goes to the LED’s short leg. Its gate (G) goes between the two 1 kΩ resistors. Press **Run**: the alarm stays dark.

## step:trigger

Press the trigger button once, then let go. The LED lights and stays lit: the SCR has latched.

## step:add-reset

Add a reset button from the SCR’s anode to the black wire. Trigger the alarm, then press reset. While it is pressed, all the current goes round the SCR. Let go, and the alarm stays off.

## tip:trigger

Press **Run**, then press the trigger button and let it go.

## hint:needs-scr

Drag a **C106** SCR from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:cathode-not-to-minus

The cathode (K) must share a column with the black wire.

## hint:anode-not-to-led

The anode (A) must share a column with the LED’s short leg.

## hint:gate-not-to-resistors

The gate (G) must share a column with the two 1 kΩ resistors.

## hint:alarm-on-too-soon

The alarm is on before anyone pressed the trigger. Check the gate is not joined to the + rail.

## hint:alarm-current

The alarm LED is not getting enough current yet.

## hint:alarm-off

The alarm did not latch. Press the trigger button, then let go. Check the gate reaches the trigger’s resistor.

## hint:reset-not-across

The reset button must join the SCR’s anode to the black wire, so it can carry the current instead.

## hint:alarm-still-on

The alarm is still on. Press reset after the trigger, and check it joins the anode to the black wire.

## deeper:latch

Inside, an SCR is like two transistors, each holding the other on. Once on, it stays on while more than its holding current, a few milliamps, flows. On AC the current stops twice each cycle, so the SCR lets go by itself.
