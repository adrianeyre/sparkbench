<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **placa de estilo micro:bit** es una placa de 3,3 V hecha para aprender. En el frente tiene 25 LED rojos en una cuadrícula de 5 × 5 y dos botones, A y B. Dentro tiene un acelerómetro, que nota la inclinación y las sacudidas, una brújula y un sensor de temperatura. Durante una ejecución ajustas la inclinación, las sacudidas, el rumbo de la brújula y la temperatura con sus estímulos.

Sus pines son pads dorados a lo largo del borde inferior. Los anillos grandes, 0, 1, 2, 3V y GND, son los fáciles de cablear; los pads pequeños son los demás pines. Está en el Banco junto al protoboard. Mantén los 5 V lejos de sus pines.

La programas en MicroPython: empieza con `from microbit import *`, y luego `display.show(Image.HEART)`, `button_a.is_pressed()` o `accelerometer.get_x()`.
