<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **VCO module** is a voltage-controlled oscillator: a circuit that makes a note whose pitch is set by a voltage. At 0 V on its CV (control voltage) pin it plays a low C. Every extra volt makes the note one octave higher.

It has three pins: VCC and GND for power, and CV for the control voltage. CV is held low inside the module, so with nothing connected it plays its lowest note.

VCOs are the heart of many synthesizers. Feed CV from a potentiometer, a light sensor or a step sequencer to set the pitch.
