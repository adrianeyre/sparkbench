<!-- Mission 390. Words only: the circuit and checks are in doormat-intruder-alarm.json. -->

## title

Doormat intruder alarm

## summary

Hide a pressure mat under the doormat. Anyone who steps on it sets off the buzzer, and cutting its cable can’t hide them.

## complete

The alarm works. The mat’s A1 and A2 join when someone stands on it, and the buzzer sounds. Its tamper loop, T1 to T2, is always closed, so the green LED shows the cable is whole. Cut the cable and the light goes out.

## step:add-mat

The **pressure mat** lies on the Bench. **A1** and **T1** are on the + rail, and **T2** goes to a resistor. Add an **LED** after that resistor, and set its **Colour** to green. Press **Run**: the green LED lights, because the tamper loop is whole.

## step:step-on

Step on the mat: click and hold it. The buzzer sounds.

## tip:step-on

Click and hold the mat on the Bench, or tick **Press and hold** in the Settings panel.

## hint:needs-mat

The **pressure mat** is missing. Put it back on the Bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:alarm-not-on-plus

The mat’s **A1** must reach the red + rail.

## hint:alarm-not-to-buzzer

The mat’s **A2** must reach the buzzer’s + leg.

## hint:tamper-not-on-plus

The mat’s **T1** must reach the red + rail.

## hint:loop-broken

The green LED is off. Its long leg must share a column with the resistor from **T2**, and its short leg must reach the − rail.

## hint:buzzer-quiet

The buzzer is quiet. Hold the mat down while it runs, and check A2 reaches the buzzer.

## deeper:tamper

A real alarm panel watches the tamper loop all the time, even when the alarm is off. A burglar who cuts the cable opens the loop, and the panel sounds at once.
