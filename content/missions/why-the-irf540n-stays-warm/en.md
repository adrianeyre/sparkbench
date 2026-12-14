<!-- Mission 380. Words only: the circuit and checks are in why-the-irf540n-stays-warm.json. -->

## title

Why the IRF540N stays warm

## summary

An IRF540N switched from a 5 V signal is not fully on, so it gets warm. Find out why, then fix it.

## complete

With 9 V on its gate, the IRF540N’s resistance is less than half what it was. At a few amps that is the difference between a cool MOSFET and a hot one.

## step:add-mosfet

The two resistors make 4.5 V, like the output pin of a 5 V board. Add an **IRF540N**. Gate (G) to the point between the resistors, drain (D) to the solenoid, source (S) to the black wire. Press **Run** and put the meter across the MOSFET: about 20 mV is left across it.

## step:full-gate

Now give the gate the full 9 V. Add a Wire from the gate’s column to the red + rail. Press **Run** again: the voltage across the MOSFET falls to about 7 mV.

## hint:needs-mosfet

Drag an **IRF540N** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:source-not-to-minus

The source (S, the right leg) must share a column with the black wire.

## hint:drain-not-to-coil

The drain (D, the middle leg) must share a column with the solenoid’s lower lead.

## hint:gate-not-to-divider

The gate (G, the left leg) must share a column with the point between the two resistors.

## hint:gate-too-high

The MOSFET has too little voltage across it for 4.5 V on its gate. Its gate must get only the 4.5 V from between the resistors.

## hint:gate-not-to-plus

Add a Wire from the gate’s column to the red + rail.

## hint:still-half-on

The MOSFET still has too much voltage across it. Check the gate gets the full 9 V.

## deeper:heat

Heat in a MOSFET is current squared times its on-resistance. From 4.5 V this IRF540N has about 0.13 Ω; from 9 V about 0.05 Ω. At 10 A, that is 13 W against 5 W. The first needs a big heatsink.

## deeper:logic-level

The IRF540N is made to be driven with 10 V on its gate. For a 3.3 V or 5 V board, choose a logic-level MOSFET such as the IRLZ44N or the AO3400. Or drive the gate from a higher voltage through a small transistor.
