<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **USB-serieeladapter** (vaak FTDI-adapter genoemd, naar de chip van één maker) maakt van de USB van de computer een seriële poort. Daarmee kun je programma's uploaden naar, en de seriële monitor gebruiken met, een board zonder eigen USB, zoals het Pro Mini-achtige board.

Sluit hem kruislings aan: **TXD** van de adapter (wat hij zendt) aan RX van het board, zijn **RXD** (wat hij ontvangt) aan TX van het board, en **GND** aan GND. Zijn VCC kan het board voeden. Een jumperinstelling kiest 5 V of 3,3 V voor VCC en de signaalniveaus: kies hetzelfde als het board, want 5 V in een board van 3,3 V maakt het kapot.

Zijn DTR-pin wordt LOW als de computer de poort opent, en dat reset het board, klaar voor een nieuw programma.
