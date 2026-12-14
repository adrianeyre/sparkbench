<!-- Template. Words only: the Circuit is in ir-sender-python.json. -->

## title

IR sender in Python

## summary

A Pico-style board sends a count over IR with ir_tx through an infrared LED; a Mega-style board on the Bench hears it on an IR receiver and prints it.

## run

Press **Run** and open the **Serial monitor** for each board. Once a second the Pico sends the next number from address 1; the Mega-style board prints it and toggles its LED. No Wire joins the two boards’ signals: the IR message crosses the Bench.
