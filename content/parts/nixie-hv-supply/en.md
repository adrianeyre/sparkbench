<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **nixie high-voltage supply** is a small boost converter. It takes 9 to 16 V from an ordinary supply and turns it into about **170 V** DC, which nixie tubes need to glow. A small trimmer sets the output between 140 and 200 V.

Connect VIN and GND to your 12 V supply, and HV to the tube's anode resistor. The input draws more current than the output gives, because the converter raises the voltage: the power in is the power out, plus a little lost as heat.

It can only give a few milliamps, but that is plenty for a row of tubes.

**Safety:** 170 V can give a painful, dangerous shock, and its capacitor stays charged for a while after you switch off. In real life never touch the HV pin while it is powered.

It is used to power nixie tubes.
