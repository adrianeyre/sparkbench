<!-- Template. Words only: the Circuit is in usb-serial-ft232-pico.json. -->

## title

Pico UART through an FT232

## summary

A Pico-style board’s UART(0) talks through an FT232 module at 3.3 V: type 1 or 0 in the Serial monitor to switch its LED.

## run

Press **Run**, open the Serial monitor and pick the FT232. Type `1` and send it: the board’s LED lights and it answers. Type `0` to turn it off. The module is set to 3.3 V to suit the Pico.
