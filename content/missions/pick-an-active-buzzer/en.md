<!-- Mission 242. Words only: the circuit and checks are in pick-an-active-buzzer.json. -->

## title

Pick an active buzzer

## summary

An active buzzer makes its own note. Give it power and it buzzes. A 3 V one and a 12 V one work the same way.

## complete

Your buzzer sounds while you hold the button. An active buzzer has a tiny oscillator inside, so plain direct current is all it needs. The 3 V and 12 V versions differ in the voltage they like, and the 12 V one takes less current at the same voltage. You pick the one that matches your battery.

## step:add-buzzer

Add an **active buzzer**. A **3 V active buzzer** is a good start. The plain one or the **12 V active buzzer** will do too. Its − leg goes by the black wire. Leave its + leg in a column of its own for now.

## step:add-button

Add a **push button** from the red wire to the buzzer’s + leg. Press **Run**, then select the button and use **Press and hold**.

## hint:needs-buzzer

Drag an **active buzzer** from the **Parts** drawer.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:buzzer-minus-not-to-minus

The buzzer’s − leg must share a column with the black wire.

## hint:needs-button

Drag a **push button** from the **Parts** drawer.

## hint:button-not-in-chain

The button goes between the red wire and the buzzer’s + leg. One button leg shares a column with each.

## hint:buzzer-current

The buzzer is not getting the right current yet.

## hint:buzzer-quiet

No current flows. Hold the button down with **Press and hold**.

## deeper:why-active

It is called active because the oscillator is inside. The plain active buzzer sounds at about 2.3 kHz. At its own voltage it takes a steady current. For example, a 3 V buzzer with about 80 Ω inside takes

$$ I = 3 V / 80 Ω ≈ 38 mA $$

A passive buzzer has no oscillator, so DC only gives a click.
