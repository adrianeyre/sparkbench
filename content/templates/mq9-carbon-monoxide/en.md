<!-- Template. Words only: the Circuit is in mq9-carbon-monoxide.json. -->

## title

MQ-9 CO and gas sensor

## summary

A board reads an MQ-9 carbon monoxide sensor's analogue level with analogRead and its alarm output with digitalRead, and lights an LED when the alarm goes off. Its heater needs 30 seconds to warm up first.

## run

Press **Run** and open the **Serial monitor**. Wait 30 seconds for the heater, then select the sensor and raise its **Gas**: the level climbs and the LED lights.
