<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **USB-Seriell-Adapter** (oft FTDI-Adapter genannt, nach dem Chip eines Herstellers) macht aus dem USB des Computers eine serielle Schnittstelle. Damit kannst du Programme auf ein Board hochladen, das selbst kein USB hat, wie das Board im Pro-Mini-Stil, und mit ihm den seriellen Monitor benutzen.

Verdrahte ihn über Kreuz: **TXD** des Adapters (was er sendet) an RX des Boards, sein **RXD** (was er empfängt) an TX des Boards und **GND** an GND. Sein VCC kann das Board versorgen. Eine Jumper-Einstellung wählt 5 V oder 3,3 V für VCC und die Signalpegel: Passe sie an das Board an, denn 5 V an einem 3,3-V-Board beschädigen es.

Sein Pin DTR geht auf LOW, wenn der Computer die Schnittstelle öffnet, und das setzt das Board zurück, bereit für ein neues Programm.
