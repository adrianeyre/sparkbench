<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **HM-10** is a Bluetooth Low Energy (BLE, or Bluetooth 4.0) serial module. Like the HC-05 it passes a board's serial port at 9600 baud to a phone, or to another HM-10, but it uses the newer low-energy kind of Bluetooth, which phones talk to through apps and which uses far less power.

Because BLE is a different kind of radio, an HM-10 can't connect to an HC-05 or an HC-06. It has six Pins: STATE (HIGH while connected), VCC, GND, TXD, RXD and BRK. Pulling BRK LOW drops the link. VCC takes 3.6 to 6 V and RXD and TXD are 3.3 V, so a 5 V board's TX needs a divider.

It answers AT commands while nothing is connected: `AT+NAME?` gives OK+NAME: and its name, and `AT+ROLE1` makes it a central (master) that connects to another HM-10 with the same name. It suits phone apps and battery projects.
