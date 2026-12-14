<!-- Template. Words only: the Circuit is in eeprom-24lc256-wire.json. -->

## title

24LC256 EEPROM with Wire

## summary

A board writes a word into a 24LC256 in one page write, reads it back, then keeps a count in the chip's first byte, all with Wire and two-byte memory addresses.

## run

Press **Run** and open the **Serial monitor**: "Hello" comes back, then the stored count goes up every second and the LED blinks with it.
