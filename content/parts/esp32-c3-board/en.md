<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **ESP32-C3-style board** is a tiny 3.3 V board built around the ESP32-C3 chip. Unlike the bigger ESP32, it has one RISC-V processor core, Wi-Fi and Bluetooth LE, and its own USB, with a small ceramic antenna at one end.

It has 13 GPIO pins, and GPIO 0 to 4 can read analog voltages. The BOOT button is wired to GPIO 9, so your Program can read it as a button (pressed is LOW). Its blue LED is on GPIO 8 and lights when that pin is LOW. Keep 5 V signals away from its pins.

Use it, in C or MicroPython, for small Wi-Fi gadgets such as a doorbell button that posts a message to the network. In Sparkbench the network is a pretend one inside your browser.
