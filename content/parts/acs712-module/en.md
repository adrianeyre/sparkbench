<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **ACS712** measures current with the Hall effect: the current flows through a thick copper path inside the chip, and a sensor beside it measures the magnetic field it makes. The path is insulated from the rest of the chip, so the measured circuit stays separate from the board.

The current goes through the screw terminal, **IP+** to **IP−**. The output sits at half the supply with no current and moves 185 mV for every amp, up for current one way and down for the other. A board reads it on an analog pin.

It is used to measure currents up to 5 A in motor and charger monitors.
