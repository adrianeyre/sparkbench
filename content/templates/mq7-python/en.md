<!-- Template. Words only: the Circuit is in mq7-python.json. -->

## title

Carbon monoxide alarm in Python

## summary

The MQ-7 on a Pico-style board. AO can reach 5 V, too much for a Pico pin, so a 10 kΩ and 20 kΩ divider brings it down to 3.3 V.

## run

Press **Run** and open the **Serial monitor**. After the 30 s warm-up, raise the sensor’s **Gas** level: the LED lights.
