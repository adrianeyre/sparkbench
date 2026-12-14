<!-- Template. Words only: the Circuit is in acs712-python.json. -->

## title

ACS712 in Python

## summary

The ACS712 on a Pico-style board: its output, 2.5 V with no current, fits under the board's 3.3 V, so ADC on GP26 reads it directly.

## run

Press **Run** and open the **Serial monitor**: the current jumps as the motor starts, then settles. The LED lights while more than 20 mA flows.
