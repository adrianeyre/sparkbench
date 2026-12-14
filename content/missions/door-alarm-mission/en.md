<!-- Mission 104. Words only: the circuit and checks are in door-alarm-mission.json. -->

## title

Door alarm

## summary

A magnet on a door keeps a reed switch closed. Open the door and an alarm sounds.

## complete

Your door alarm works. With the magnet close, the reed switch pulls the transistor’s base to 0 V, so the alarm is quiet. Open the door and the switch opens. The resistor lifts the base, and the transistor turns the alarm on.

## step:add-transistor

The alarm sounder and a 10 kΩ resistor are ready. Add an **NPN transistor**. Its collector goes to the sounder’s GND leg, its base to the resistor, and its emitter to −. Press **Run**: with no switch yet, the alarm sounds.

## step:add-reed

Add a **reed switch** from the transistor’s base to the − rail. Press **Run**. Then select the reed switch and set **Magnet distance** to 5 mm, as if the door were shut. The alarm should go quiet.

## hint:needs-transistor

Drag an NPN transistor from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:collector-not-to-sounder

The transistor’s collector (C) must share a column with the sounder’s GND leg.

## hint:emitter-not-to-minus

The transistor’s emitter (E) must go to the − rail.

## hint:base-not-to-resistor

The transistor’s base (the middle leg) must share a column with the 10 kΩ resistor’s free end.

## hint:alarm-on

The alarm is not sounding. Check the transistor’s three legs.

## hint:needs-reed

Drag a reed switch from the **Parts** drawer.

## hint:reed-not-on-base

The reed switch goes from the transistor’s base to the − rail, so it can pull the base down.

## hint:alarm-quiet

The alarm still sounds. Bring the magnet close: set **Magnet distance** below 10 mm.

## deeper:fail-safe

This alarm sounds when the switch is open, not when it closes. So a cut wire also sets it off. That is called **fail-safe**. The closed switch takes about 1.2 mA through the 10 kΩ resistor all the time:

$$ I = 12 V / 10 kΩ = 1.2 mA $$
