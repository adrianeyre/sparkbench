<!-- Template. Words only: the Circuit is in mq5-lpg.json. -->

## title

MQ-5 LPG sensor

## summary

A board reads an MQ-5 LPG and natural gas sensor's analogue level with analogRead and its alarm output with digitalRead, and lights an LED when the alarm goes off. Its heater needs 20 seconds to warm up first.

## run

Press **Run** and open the **Serial monitor**. Wait 20 seconds for the heater, then select the sensor and raise its **Gas**: the level climbs and the LED lights.
