<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TCS34725** is een kleurensensor. Achter zijn kleine venstertje zitten fotodiodes met rode, groene en blauwe filters en één zonder filter (helder). Hij telt het licht dat elk krijgt en stuurt de vier tellingen via I2C naar een board, op adres 0x29.

Hij zit op een klein printje met een witte led naast de sensor. De led verlicht wat je ervoor houdt, zodat kleuren in een donkere doos hetzelfde worden gelezen; trek de ledpin laag om hem uit te zetten. Je kunt de versterking instellen (1×, 4×, 16× of 60×) en hoe lang hij licht verzamelt (2,4 ms tot 614 ms). Zijn INT-pin kan laag gaan als het licht buiten een bereik komt dat je hebt ingesteld.

Hij past bij kleursorteerders, kleurenmatchspelletjes en lampen die de kleur van een kaartje kopiëren.
