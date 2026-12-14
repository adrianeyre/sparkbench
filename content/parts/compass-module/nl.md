<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dit **kompas in QMC5883L-stijl** is een magnetometer met drie assen. Hij meet het magnetische veld van de aarde, en uit de twee horizontale componenten kan een bord afleiden welke kant de module op wijst: zijn richting, van 0° (noord) via 90° (oost) rond.

Hij zit op een klein printje met een header van vijf pinnen: VCC, GND, SCL, SDA en DRDY. Hij antwoordt op I2C-adres 0x0D, heeft een eigen regelaar en eigen pull-ups, dus hij werkt op 3,3 V of 5 V, en DRDY wordt hoog zodra een nieuwe meting klaar is. Oudere printjes hebben de HMC5883L, die antwoordt op 0x1E met een andere registerindeling; de meeste modules die nu verkocht worden hebben de QMC5883L.

Houd hem plat met de X-pijl naar de kant waarvan je de richting wilt weten. Motoren, magneten en staal in de buurt verstoren hem. Hij is geschikt voor robotrichting, digitale kompassen en het vinden van het noorden.
