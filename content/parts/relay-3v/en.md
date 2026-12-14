<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **3 V relay** is a switch worked by an electromagnet. When current flows through its coil, the magnet pulls the contacts over. This one is designed to work its coil from 3 V.

It has two coil pins and switch contacts: common, normally open and normally closed. A board pin cannot usually supply enough current, so drive the coil through a transistor and put a diode across it to protect against voltage spikes.

It lets 3.3 V boards switch bigger loads.
