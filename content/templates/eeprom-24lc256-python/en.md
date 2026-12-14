<!-- Template. Words only: the Circuit is in eeprom-24lc256-python.json. -->

## title

24LC256 EEPROM in Python

## summary

A Pico-style board writes a word into a 24LC256 and reads it back. Each byte has a two-byte address, so writeto_mem and readfrom_mem get addrsize=16.

## run

Press **Run** and open the **Serial monitor**: b'Hello' comes back, then the stored count goes up every second.
