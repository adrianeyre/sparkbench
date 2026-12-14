<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TF-Luna** är en liten lidar: den skickar pulser av osynligt infrarött ljus och tar tid på hur lång tid det tar för dem att komma tillbaka för att mäta avstånd från **0,2 till 8 m**, 100 gånger i sekunden. Den rapporterar också hur stark reflexen var och sin egen temperatur.

Dess sexledade kabel har 5V, RXD/SDA, TXD/SCL, GND, CONFIG och MUX. Den går på 3,7 V till 5,2 V, men dess signallinjer är 3,3 V. Med CONFIG öppen skickar den en ram på 9 byte på TXD i 115200 baud (den börjar med 0x59 0x59). Med CONFIG kopplad till GND blir den i stället en I2C-enhet på adress 0x10; den har inga egna pull-ups, så bussen behöver sådana.

Den passar för parkeringssensorer, drönare som håller sin höjd och robotar som kartlägger ett rum. På en robot i Arenan mäter den det verkliga avståndet framåt.
