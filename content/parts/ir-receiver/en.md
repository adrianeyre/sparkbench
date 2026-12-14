<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **IR receiver** picks up the invisible infrared (IR) light from a remote control. It only listens for light that flickers 38,000 times a second (38 kHz), so sunlight and lamps don't fool it. It takes the flicker away and gives you just the pattern of bursts.

It is a small black dome on three legs. With the dome facing you, the legs are OUT, GND and VCC, in that order. It works from 2.7 V to 5.5 V. OUT sits HIGH and goes LOW for as long as each burst lasts, so it is **active low**.

A remote sends an **IR message** in the NEC code. It starts with a 9 ms burst and a 4.5 ms gap. Then come 32 bits: the address, the address turned upside down, the command, and the command turned upside down. Short gaps between bursts mean 0 and long gaps mean 1. While a key is held, the remote sends a short repeat code instead.

On the Bench, every IR receiver that is not covered hears every IR message, so you don't need to point anything. Tick its **Covered** Setting to put a hand over it: then it hears nothing.

Use it to control lamps, robots and menus with a remote, or to let one board send messages to another with an infrared LED.
