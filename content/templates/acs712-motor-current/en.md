<!-- Template. Words only: the Circuit is in acs712-motor-current.json. -->

## title

ACS712 motor current

## summary

An ACS712 Hall-effect sensor carries the motor's current; its output sits at half of 5 V and moves 185 mV per amp, which a board reads on A0.

## run

Press **Run** and open the **Serial monitor**: the current jumps as the motor starts, then settles to the little it needs to spin with nothing to turn. Each step of the reading is about 26 mA.
