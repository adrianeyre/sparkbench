<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **BNO055** is een sensor voor absolute oriëntatie. Net als andere negen-assige sensoren heeft hij een versnellingsmeter, een gyroscoop en een kompas, maar hij heeft ook een kleine processor die hun metingen samenvoegt. Zo geeft hij meteen de koers, rol en helling, in graden, zonder rekenwerk op het board.

Het printje heeft negen pinnen: VIN, GND, SDA, SCL, RST, INT, ADR, PS0 en PS1. Dankzij de spanningsregelaar werkt hij op 3 V tot 5 V. Hij antwoordt op I2C-adres 0x28, of 0x29 met ADR hoog. Opstarten duurt ongeveer twee derde van een seconde; RST laag houden zet hem terug.

Hij past bij robots die moeten weten welke kant ze op kijken, cameragimbals en bewegingstrackers. Op een robot in de Arena leest hij de echte houding van de robot.
