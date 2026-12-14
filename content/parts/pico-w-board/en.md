<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pico W-style board** is the Pico-style board with Wi-Fi added. It has the same RP2040 chip, the same 40 pins in the same order and the same 3.3 V logic, plus a Wi-Fi chip under a small metal can, with its antenna printed at the end of the board.

Its own LED is wired to the Wi-Fi chip, not to the RP2040. In MicroPython you light it with `Pin("LED")`; `Pin(25)` does nothing you can see. Keep 5 V signals away from its pins.

Use it for MicroPython or C projects that talk over Wi-Fi: posting sensor readings to a server and reading them back on another board. In Sparkbench the network is a pretend one inside your browser.
