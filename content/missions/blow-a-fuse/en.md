<!-- Mission 24. Words only: the circuit and checks are in blow-a-fuse.json. -->

## title

Blow a fuse

## summary

Protect a circuit with a fuse, then see what it does when something goes wrong.

## complete

The fuse blew and cut off the current. The short could not draw a huge current from the battery. A fuse is a thin wire made to melt first, before anything worse happens. Press **Reset** to mend it.

## step:add-fuse

The LED and its resistor wait for power. Add a **Fuse** from the red wire to the resistor’s free leg. Press **Run**. The LED lights, and the fuse is fine.

## step:make-a-fault

Now make a fault on purpose. Add a **Wire** from the fuse’s lower leg straight to the − rail. That skips the LED and its resistor. Press **Run** and watch the fuse.

## hint:needs-fuse

Drag a **Fuse** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:fuse-not-in-line

The fuse must be in line with everything else: + rail, fuse, resistor, LED, − rail.

## hint:led-current

The LED isn’t getting the right current. Check the loop goes through the fuse.

## hint:fuse-intact

The fuse hasn’t blown yet. Add a Wire from the fuse’s lower leg to the − rail, then press **Run**.

## deeper:rating

This fuse’s **Fuse rating** is 0.5 A. The LED draws about 15 mA, far below it. The short draws as much as the battery can give, well over the rating, so the fuse wire heats up and melts. Fuses always go in the + line, close to the supply, so they protect everything after them.
