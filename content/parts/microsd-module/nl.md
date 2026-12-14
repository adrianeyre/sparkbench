<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **microSD-kaartmodule** houdt een microSD-kaart vast zodat een bord er bestanden op kan bewaren, zoals een logboek met metingen om de paar seconden. Het bord praat met de kaart via SPI: SCK, MOSI, MISO en CS. Bestanden die je schrijft verschijnen in het paneel **SD card** terwijl de run doorgaat, waar je ze kunt lezen of downloaden.

Hij zit op een klein blauw printje met een header van zes pinnen: GND, VCC, MISO, MOSI, SCK en CS. Een kaart heeft 3,3 V nodig, dus de module heeft een regelaar en een niveauomzetter. Geef VCC 5 V: op 3,3 V kan de regelaar het niet bijhouden en blijft de kaart stil. De ingangspinnen nemen signalen van 5 V aan, en MISO antwoordt met 3,3 V, wat borden van 5 V nog steeds als hoog lezen.

De kaart hier is nagebootst: hij heeft een FAT-achtig bestandssysteem dat in de run leeft. Druk op **Reset** en de kaart is weer leeg. Als je de kaart eruit haalt of de stroom uitzet, blijven zijn bestanden behouden. Een kaart wordt in blokken van 512 bytes beschreven, dus tekst komt erop als het bestand wordt geleegd (flush) of gesloten.
