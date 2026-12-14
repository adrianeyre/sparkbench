<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **HC-06** is a Bluetooth serial module, the simpler cousin of the HC-05. Wire it to a board's serial port and what the board sends on TX goes over Bluetooth to a phone, and what the phone sends arrives on the board's RX, at 9600 baud.

It has four Pins (VCC, GND, TXD and RXD) where the HC-05 has six: there is no EN or STATE. It can only be a slave, so it waits for a phone or an HC-05 master to connect to it; it can never start a link itself. VCC takes 3.6 to 6 V and RXD and TXD work at 3.3 V, so a 5 V board's TX goes through a divider (1 kΩ and 2 kΩ) to RXD.

It answers AT commands whenever nothing is connected, with no button to press. Its replies have no line endings: `AT` gives OK, and `AT+NAMEROBOT` renames it and gives OKsetname. It suits phone-controlled projects where the board only waits to be connected.
