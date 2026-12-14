<!-- Template. Words only: the Circuit is in adxl335-tip-alarm.json. -->

## title

ADXL335 tip-over alarm

## summary

A board reads the three voltages of an ADXL335 accelerometer with analogRead, turns them into g, and lights an LED when gravity pulls more sideways than down.

## run

Press **Run** and open the **Serial monitor**. Select the ADXL335 and set its **Pull along X** to 1 and **Pull along Z** to 0: it has tipped on its side.
