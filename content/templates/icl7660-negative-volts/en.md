<!-- Template. Words only: the Circuit is in icl7660-negative-volts.json. -->

## title

Charge pump inverter

## summary

An ICL7660 and two capacitors turn +5 V into −5 V for an LED.

## run

Press **Run**. The ICL7660 charges the top capacitor from the supply, then flips it across the bottom one, thousands of times a second. Its VOUT ends up about 5 V below the − rail, so the LED from the − rail to VOUT lights.
