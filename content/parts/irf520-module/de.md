<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **IRF520-Modul** ist ein MOSFET auf einer kleinen Platine. Es schaltet einen Motor, eine Lampe oder einen LED-Streifen.

Verbinde SIG mit einem Board-Pin und GND mit GND. Verbinde deine Versorgung mit VIN und GND und die Last mit V+ und V−.

Der IRF520 braucht etwa 5 V an SIG, um ganz einzuschalten. Von einem 3,3-V-Board schaltet er kaum ein: Es fließen nur ein paar Milliampere, und der Motor bewegt sich kaum. Nimm für ein 3,3-V-Board lieber einen Logic-Level-MOSFET.

Seine LED zeigt, wenn SIG an ist.
