<!-- Mission 379. Words only: the circuit and checks are in switch-a-motor-with-a-logic-level-mosfet.json. -->

## title

Switch a motor with a logic-level MOSFET

## summary

A MOSFET is switched by the voltage on its gate, not by a current. Use one to run a motor.

## complete

Your MOSFET switch runs the motor. Almost no current flows into its gate, so even a weak signal can switch an amp or more.

## step:add-mosfet

Add an **IRLZ44N** MOSFET. Its source (S) goes to the black wire. Its drain (D) goes to the motor’s − lead. Its gate (G) goes to the switch and the 100 kΩ resistor. A 2N7000, BS170, IRF540N or AO3400 board fits the same way.

## step:switch-on

Press **Run**. Select the switch and tick **Switch on**. The gate goes up to 9 V, and the motor spins.

## tip:switch-on

Press **Run**, then select the switch and tick **Switch on**.

## hint:needs-mosfet

Drag an **IRLZ44N** MOSFET from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:mosfet-not-wired

Check the three legs: source (S) to the black wire, drain (D) to the motor’s − lead, gate (G) to the switch and the 100 kΩ resistor.

## hint:motor-current

The motor is not getting enough current yet.

## hint:motor-still

The motor is still. Tick **Switch on** for the switch. If it is on, check the MOSFET’s legs.

## deeper:logic-level

A **logic-level** MOSFET such as the IRLZ44N is fully on with only 5 V on its gate. A board’s output pin can drive it straight away. The gate is like a tiny capacitor: once it is charged, no more current flows in.

## deeper:pull-down

The 100 kΩ resistor drains the gate when the switch is off. Without it, the gate would keep its charge and the motor might run on by itself.
