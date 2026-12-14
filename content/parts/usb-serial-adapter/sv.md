<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **USB-seriell-adapter** (ofta kallad FTDI-adapter, efter en tillverkares chip) gör om datorns USB till en serieport. Den låter dig ladda upp Program till, och använda Serial Monitor med, ett kort som inte har egen USB, som kortet i Pro Mini-stil.

Koppla korsvis: adapterns **TXD** (det den skickar) till kortets RX, dess **RXD** (det den tar emot) till kortets TX, och **GND** till GND. Dess VCC kan driva kortet. En byglings-Inställning väljer 5 V eller 3,3 V för VCC och signalnivåerna: matcha kortet, eftersom 5 V in i ett 3,3 V-kort skadar det.

Dess DTR-stift går LÅG när datorn öppnar porten, vilket återställer kortet så att det är redo för ett nytt Program.
