<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MAX485-module** maakt van de seriële poort van een board **RS-485**: één getwist draadpaar, A en B, dat bytes honderden meters ver naar veel boards kan brengen. Hij werkt half-duplex, dus er mag maar één module tegelijk praten. Maak **DE** (zender aan) HIGH om te praten en trek **RE** LOW om te luisteren; de meeste mensen verbinden DE en RE met één pin van het board, HIGH tijdens het zenden en de rest van de tijd LOW. Wacht tot de bytes weg zijn (`Serial.flush()`) voordat je DE laag maakt, anders gaat het einde van het bericht verloren.

**DI** neemt de TX van het board en **RO** geeft wat hij hoort aan de RX van het board. Verbind bij elke module **A** met A en **B** met B: omgewisseld komt er niets door. Een lange bus heeft aan elk uiteinde een **afsluiting van 120 Ω** tussen A en B nodig. De module heeft er een ingebouwd; zet **120 Ω-afsluiting geplaatst** uit op elke module in het midden van een bus.

Hij werkt op **5 V**; zijn DI leest de TX van een board van 3,3 V zonder problemen. Hij past bij lange seriële verbindingen tussen boards, Modbus-sensoren en machines in fabrieken en kassen.
