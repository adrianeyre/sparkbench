<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

An **e-paper screen** looks like printed paper. Tiny black and white grains move when the screen changes, then stay put. It keeps its picture even with the power off.

This one is 2.9 inches, with 296 by 128 pixels. It talks over SPI. A full refresh takes about 2 seconds and the screen flashes black and white as it clears. A partial refresh is quicker. While it works, the BUSY pin is high. Wait for BUSY to go low before sending more.

It is used for signs and weather boards that change rarely.
