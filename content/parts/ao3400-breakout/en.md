<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **AO3400** is a tiny N-channel MOSFET. It is so small that it sits on a little breakout board, so you can plug it in like a bigger part. Its header pins are gate, source and drain.

It turns fully on from just 2.5 V on the gate. That makes it a good match for 3.3 V boards such as an ESP32 or a Pico. It can switch a few amps.

Wire the source to ground and the load between the drain and +. Add a 10 kΩ resistor from the gate to the source.

Keep the gate below 12 V, or the thin gate inside will break.
