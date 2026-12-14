<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MCP4725** is een digitaal-analoogomzetter. Een bord stuurt hem via I2C een getal van 0 tot 4095, en **OUT** geeft een stabiele spanning van 0 V tot aan de voeding in 4096 stappen. Bij 5 V is elke stap ongeveer 1,2 mV.

Hij kan het getal ook opslaan in zijn eigen EEPROM. Dan start hij elke keer dat hij stroom krijgt met die spanning, voordat een bord iets tegen hem heeft gezegd. Opslaan duurt ongeveer 25 ms.

**A0** kiest tussen twee adressen: 0x62 als hij laag is (zoals de module hem laat) en 0x63 als hij HIGH is. De module heeft eigen pull-ups op SDA en SCL. Hij werkt op 2,7 V tot 5,5 V.

Hij wordt gebruikt om stabiele vaste spanningen, trage golfvormen en testsignalen voor analoge schakelingen te maken.
