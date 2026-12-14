<!-- Mission 11. Words only: the circuit and checks are in complete-the-loop.json. -->

## title

Complete the loop

## summary

Current only flows round a closed loop. Build one, step by step.

## complete

You closed the loop. Current leaves the + side of the battery. It goes through the resistor and the LED, and back to the − side. Break the loop anywhere and it stops.

## step:add-resistor

The LED is on the board, but nothing feeds it. Add a **resistor** from the red wire to the LED’s long leg (the anode). Select it and set its **Resistance** to 470 Ω.

## step:close-the-loop

There is still a gap. Add a **Wire** from the LED’s short leg (the cathode) to the − rail. Then press **Run**. The LED should glow.

## hint:needs-resistor

Drag a resistor from the **Parts** drawer onto the board.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:resistor-not-to-led

One leg of the resistor must share a column with the red wire, and the other with the LED’s long leg.

## hint:loop-not-closed

The loop is not closed yet. Join the column of the LED’s short leg to the − rail with a Wire.

## hint:led-current

The LED current is not right yet.

## hint:led-off

No current is flowing. Check that the loop goes all the way round: +, resistor, LED, −.

## deeper:open-and-closed

A loop with a gap is an **open circuit**: no current flows anywhere in it. A loop with no gap is a **closed circuit**. Every switch you will ever use just opens and closes a loop like this one.
