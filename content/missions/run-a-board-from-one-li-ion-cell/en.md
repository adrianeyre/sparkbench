<!-- Mission 396. Words only: the circuit and checks are in run-a-board-from-one-li-ion-cell.json. -->

## title

Run a board from one Li-ion cell

## summary

Charge an 18650 cell from USB with a TP4056, then run a 3.3 V breadboard project from it through an MCP1700.

## complete

Your board runs from one Li-ion cell. The TP4056 charges it from USB and stops at 4.2 V. The MCP1700 makes a steady 3.3 V from the cell as it runs down from 4.2 V to about 3.4 V.

## step:add-cell

The TP4056 charger takes 5 V from USB. Add an **18650 Li-ion cell**: + to B+ and − to B−. Press **Run**. The red light means it is charging.

## step:add-ldo

Now run a 3.3 V project from the cell. Add a **low-dropout regulator (MCP1700)**: VIN to the cell’s +, GND to −, and VOUT to the capacitor and the LED’s resistor. Press **Run**.

## hint:needs-cell

Drag an 18650 Li-ion cell from the **Parts** drawer.

## hint:short-circuit

The + and − rails are joined directly. Remove the Wire that joins them.

## hint:cell-not-on-charger

The cell’s + must share a column with the wire from the charger’s B+.

## hint:not-charging

No current flows into the cell. Check its + goes to B+ and its − to B−.

## hint:needs-mcp1700

Drag a low-dropout regulator (MCP1700) from the **Parts** drawer.

## hint:ldo-not-on-cell

The MCP1700’s middle leg (VIN) must go to the cell’s +.

## hint:not-three-volts

The output is not 3.3 V. Check its legs: GND, VIN, VOUT from the left.

## deeper:why-ldo

A Li-ion cell gives 4.2 V full and about 3.4 V nearly empty. A 3.3 V regulator that needed 2 V extra would stop working almost at once. The MCP1700 needs only about 0.2 V, so it uses almost all of the cell.
