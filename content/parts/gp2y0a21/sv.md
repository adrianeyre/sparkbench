<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**GP2Y0A21** är en infraröd avståndssensor. Ett fönster lyser med en infraröd stråle; det andra ser var den reflekterade fläcken landar, och vinkeln visar hur långt bort föremålet är. Den gör om det till en spänning på Vo: cirka 0,4 V vid 80 cm, stigande till cirka 2,3 V vid 10 cm och till toppen på cirka 3,1 V vid 7 cm.

Kurvan är inte en rät linje: spänningen följer ungefär ett genom avståndet, så ett kort gör om den till centimeter med en formel eller en tabell. Mätområdet är 10 till 80 cm. Närmare än cirka 7 cm faller spänningen igen, så ett mycket nära föremål läses som om det vore längre bort. Håll saker utanför det området, eller montera sensorn en bit in från robotens kant.

Den har tre stift, Vo, GND och VCC, och går på cirka 5 V. Läs Vo med analogRead. Den passar för robotars hinderavkänning, väggföljning och automatiska kranar.
