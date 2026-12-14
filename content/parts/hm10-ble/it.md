<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**HM-10** è un modulo seriale Bluetooth Low Energy (BLE, o Bluetooth 4.0). Come l'HC-05 passa la porta seriale di una scheda a 9600 baud a un telefono, o a un altro HM-10, ma usa il tipo di Bluetooth più nuovo a basso consumo, con cui i telefoni parlano attraverso le app e che usa molta meno energia.

Siccome il BLE è un tipo di radio diverso, un HM-10 non può collegarsi a un HC-05 o a un HC-06. Ha sei pin: STATE (HIGH mentre è collegato), VCC, GND, TXD, RXD e BRK. Portare BRK a LOW chiude il collegamento. VCC accetta da 3,6 a 6 V e RXD e TXD sono a 3,3 V, quindi il TX di una scheda a 5 V ha bisogno di un partitore.

Risponde ai comandi AT mentre non è collegato a niente: `AT+NAME?` dà OK+NAME: e il suo nome, e `AT+ROLE1` lo rende un centrale (master) che si collega a un altro HM-10 con lo stesso nome. Va bene per app del telefono e progetti a batteria.
