<!-- Mission 265. Words only: the circuit and checks are in power-npn-motor-switch.json. -->

## title

Power transistor motor switch

## summary

A power NPN transistor can carry the current a motor needs. Use one to run a motor.

## complete

Your motor runs. A small current through the base resistor lets a much bigger current flow through the motor. A TIP31C, a TIP41C, an MJE3055 or a BD139 would all do this job. The diode catches the spike the motor makes when it stops.

## step:add-transistor

Add a **power NPN transistor**. A **TIP31C** is a good start. A **TIP41C**, **MJE3055** or **BD139** will do too. Its emitter (E) goes to the black wire. Its base (B) goes by the 470 Ω resistor. Its collector (C) goes by the motor’s lower leg.

## step:add-button

Add a **push button** from the red wire to the 470 Ω resistor. Press **Run** and hold it with **Press and hold**. The motor spins.

## hint:needs-transistor

Drag a power NPN transistor from the **Parts** drawer. A TIP31C is a good choice.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:emitter-not-to-minus

The emitter (E) must share a column with the black wire, so it joins −.

## hint:base-not-to-resistor

The base (B, the middle leg) must share a column with the 470 Ω resistor.

## hint:collector-not-to-motor

The collector (C) must share a column with the motor’s lower leg.

## hint:needs-button

Drag a push button from the **Parts** drawer.

## hint:motor-current

The motor current is not right yet.

## hint:motor-off

The motor is not running. Hold the button with **Press and hold**. Check the button joins the red wire to the 470 Ω resistor.

## deeper:tab

Power transistors have a metal tab. It carries heat away. A motor can draw an amp or more, and a small TO-92 transistor would burn out. A TIP31C carries 3 A, a TIP41C 6 A and an MJE3055 10 A.
