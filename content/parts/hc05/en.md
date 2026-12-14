<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **HC-05** is a Bluetooth serial module. Text a board sends into its RXD pin comes out of the TXD pin of the module it is paired with, and the other way round, at 9600 baud. To the board it is just a serial port.

Two HC-05s pair when they have the same pair name and one is master while the other is slave. Turn on **Pretend phone** in a slave's Settings and it pairs with a pretend phone instead. You can read and type that phone's text in the Network monitor. The STATE pin is HIGH while it is paired.

Hold EN HIGH as it powers up and it starts in AT command mode at 38400 baud instead. Then it answers commands such as `AT`, `AT+NAME?` and `AT+ROLE=1`, which change its name and role. The board takes 3.6 V to 6 V on VCC, but RXD is a 3.3 V input. From a 5 V board, feed RXD through a divider (1 kΩ and 2 kΩ).
