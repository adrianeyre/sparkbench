<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna** er en liten lidar: den sender pulser av usynlig infrarødt lys og tar tiden på når de kommer tilbake, for å måle avstand fra **0,2 til 8 m**, 100 ganger i sekundet. Den forteller også hvor sterk refleksen var og sin egen temperatur.

Den seksdelte ledningen har 5V, RXD/SDA, TXD/SCL, GND, CONFIG og MUX. Den går på 3,7 V til 5,2 V, men signallinjene er på 3,3 V. Med CONFIG åpen sender den en ramme på 9 byte på TXD med 115200 baud (den starter med 0x59 0x59). Med CONFIG koblet til GND blir den i stedet en I2C-enhet på adresse 0x10; den har ingen egne pull-up-motstander, så bussen trenger dem.

Den passer til parkeringssensorer, droner som holder høyden, og roboter som kartlegger et rom. På en robot i arenaen måler den den virkelige avstanden framover.
