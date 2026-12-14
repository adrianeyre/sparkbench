<!-- Mission 402. Words only: the circuit and checks are in move-to-stripboard.json. -->

## title

Move a circuit to stripboard

## summary

Your LED circuit works on a mini breadboard. Now build it for keeps on stripboard: place the parts, solder them and cut a track.

## complete

Your LED shines on stripboard. Each copper strip joins every Hole along it, like a breadboard row. The cut splits a strip in two, so the resistor is no longer shorted out.

## step:place

The mini breadboard on the left holds a working LED circuit, powered from the stripboard. On the stripboard, a **9 V battery snap** is soldered to strip b (+) and strip a (−). Place the **resistor** along strip d, the **LED** across strips d and e, and the two **Wires** the Ghost hint shows.

## step:solder

A lead on a stripboard only joins its strip once it is soldered. Pick the **Solder** tool and solder each lead of the resistor and the LED. Don’t Run it yet!

## step:cut

Both resistor leads sit on strip d, so the strip joins them and the resistor does nothing. Pick **Cut track** and cut strip d at Hole **d8**, between the leads. Then press **Run**.

## tip:solder

Pick **Solder** in the edit toolbar, then click each lead of the resistor and the LED.

## tip:cut

Pick **Cut track**, then click Hole d8 on the stripboard. Turn the board over with **Underside** to see the cut.

## hint:needs-prototype

Keep the LED circuit on the small breadboard. It shows what to build.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the stripboard.

## hint:needs-led

Drag an LED from the **Parts** drawer onto the stripboard.

## hint:not-soldered

The LED isn’t joined to the − strip yet. Solder both leads of the LED and the resistor with the **Solder** tool.

## hint:resistor-shorted

Both resistor leads are still on one piece of strip. Cut strip d between them, at Hole d8.

## hint:led-dark

The LED isn’t lit. Press **Run**. Check that every lead is soldered and the strip is cut between the resistor leads.

## deeper:why-stripboard

Stripboard (often sold as Veroboard) is a board of Holes with copper strips on the back. You solder parts on, so the circuit can’t fall apart, but you plan it like a breadboard. A **track cut** with a spot-face cutter or a drill bit breaks a strip, so one strip can carry two different Nets.

## deeper:board-sizes

Breadboards come in sizes. A **half-size** board has 30 columns and power rails. A **mini** board has 17 columns and no rails: just enough for a small test circuit.
