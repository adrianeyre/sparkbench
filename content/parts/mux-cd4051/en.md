<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **CD4051** is an analog multiplexer: an electronic rotary switch with eight positions. Three address lines, A, B and C, pick one of the channels 0 to 7 and join it to COM. Signals pass either way, so it can share one analog Pin between eight knobs or sensors, or send one signal out to one of eight places.

It is a 16-pin chip that runs on 3 to 18 V between VDD and VSS. INH high turns every switch off. VEE is the lowest voltage a signal may reach; tie it to VSS for signals between 0 V and VDD. Each switch has about a hundred ohms when on, so it suits voltages and small currents, not motors or bright lamps.

To read a channel, set A, B and C to its number in binary, wait a moment for the switch, then read COM.
