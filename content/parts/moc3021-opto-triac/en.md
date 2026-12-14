<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MOC3021** is an opto-TRIAC. Inside the chip, an infrared LED shines on a tiny TRIAC. About 15 mA through the LED fires the TRIAC. There is no wire between the two halves, only light.

It is a 6-pin chip, with a dot marking pin 1. Pin 1 is the LED's anode and pin 2 its cathode. Pins 4 and 6 are the TRIAC. Pins 3 and 5 are not used. The LED needs a resistor in series.

Use it to let a board Pin fire a bigger TRIAC, such as a BT136, that switches a mains lamp. The light gap keeps the board apart from the mains.

On the Bench this is a simulation, so it is safe to try. Never work on real mains. It can kill.
