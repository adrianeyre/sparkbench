<!-- Template. Words only: the Circuit is in pico-ds1307-clock.json. -->

## title

Pico DS1307 clock in Python

## summary

A Pico-style board reads the time from a 5 V DS1307 with the ds1307 MicroPython driver. A TXS0108 level shifter joins the 3.3 V board to the 5 V clock, so its 5 V pull-ups never reach a 3.3 V Pin.

## run

Press **Run** and open the **Serial monitor**: the time is printed every second. Stop, untick the clock's **Coin cell fitted** and run again: the clock had stopped, so the Program starts it from noon.
