<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna** er en lille lidar: Den sender pulser af usynligt infrarødt lys og tager tid på, hvornår de kommer tilbage, for at måle afstand fra **0,2 til 8 m**, 100 gange i sekundet. Den melder også, hvor kraftig refleksionen var, og sin egen temperatur.

Dens kabel med seks ledere har 5V, RXD/SDA, TXD/SCL, GND, CONFIG og MUX. Den kører på 3,7 V til 5,2 V, men dens signallinjer er 3,3 V. Med CONFIG åben sender den en ramme på 9 byte på TXD ved 115200 baud (den starter med 0x59 0x59). Med CONFIG forbundet til GND bliver den i stedet en I2C-enhed på adresse 0x10; den har ingen egne pull-ups, så bussen skal have dem.

Den passer til parkeringssensorer, droner, der holder højden, og robotter, der kortlægger et rum. På en robot i Arena måler den den virkelige afstand fremad.
