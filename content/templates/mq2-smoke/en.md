<!-- Template. Words only: the Circuit is in mq2-smoke.json. -->

## title

MQ-2 smoke and gas sensor

## summary

A board reads an MQ-2 smoke and gas sensor's analogue level with analogRead and its alarm output with digitalRead, and lights an LED when the alarm goes off. Its heater needs 20 seconds to warm up first.

## run

Press **Run** and open the **Serial monitor**. Wait 20 seconds for the heater, then select the sensor and raise its **Gas**: the level climbs and the LED lights.
