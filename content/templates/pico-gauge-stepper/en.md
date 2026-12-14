<!-- Template. Words only: the Circuit is in pico-gauge-stepper.json. -->

## title

Gauge stepper in MicroPython

## summary

Four Pins of a Pico-style board step an X27 gauge motor from MicroPython, so its pointer follows a knob read by the ADC.

## run

Press **Run** and turn the knob: the pointer steps round the dial to follow it, half a degree a step. Select the board to read the Python Program; change `sleep_ms(10)` to `sleep_ms(2)` and the pointer can’t keep up.
