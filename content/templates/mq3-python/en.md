<!-- Template. Words only: the Circuit is in mq3-python.json. -->

## title

Breathalyser in Python

## summary

The MQ-3 on a Pico-style board, with a 100 kΩ and 200 kΩ divider so AO fits the 3.3 V ADC on GP26. Its own 200 kΩ load is large, so a smaller divider would pull AO down.

## run

Press **Run** and open the **Serial monitor**. After the 10 s warm-up, raise the sensor’s **Gas** level: the LED lights.
