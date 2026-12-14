<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040** är en binärräknare med 12 steg. Den räknar varje gång CLK går från hög till låg.

Q1 ändras vid varje räkning, Q2 vid varannan, Q3 vid var fjärde, och så vidare upp till Q12. Läs Q1 till Q12 som ett binärt tal så får du räknevärdet, upp till 4095.

Varje utgång går i halva farten mot den före, så den kan också sakta ner en klocka: Q4 är klockan ÷ 16.

En hög på RST sätter den tillbaka till 0. Det är ett CMOS-chip som går på 3 V till 15 V. Koppla ingångar som du inte använder till −.
