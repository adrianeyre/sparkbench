<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **RGB LED strip** is a long, bendy strip of colour LEDs, each one set to its own colour over one data wire. In Sparkbench you can choose 8 to 60 LEDs.

At full white each LED takes up to 60 mA. A strip of 60 can take 3.6 A, far more than a board's 5 V pin can give. A long strip needs its own power supply, with its ground joined to the board's ground.

From a 3.3 V board the data signal is only just high enough for a 5 V strip. It may work, or the colours may flicker.
