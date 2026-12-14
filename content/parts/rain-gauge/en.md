<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **tipping-bucket rain gauge** measures rainfall. A funnel drips rain into a little seesaw with a bucket on each side. When one fills with 0.2794 mm of rain it tips, empties and brings the other under the funnel, and a magnet on it closes a reed switch for a moment.

It has two wires, A and B: the two ends of the switch. Wire one to a board Pin set as INPUT_PULLUP and the other to GND, and count each short LOW pulse, best with an interrupt: rainfall in mm = tips × 0.2794.

Set the **Rainfall** in mm/h during a Run; heavy rain is 10 mm/h or more.
