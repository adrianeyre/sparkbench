<!-- Template. Words only: the Circuit is in ir-remote-pico.json. -->

## title

IR remote on a Pico

## summary

A Pico-style board decodes the IR remote in MicroPython with ir_rx: each key press prints its command and toggles an LED.

## run

Press **Run** and open the **Serial monitor**. Select the **IR remote** and hold a key during the Run (or press its shortcut key, shown in each key’s tooltip). Each new press toggles the LED on GP15; holding a key prints “repeat”. Tick the receiver’s **Covered** Setting and it hears nothing.
