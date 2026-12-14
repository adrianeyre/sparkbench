<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040** er en binærteller med 12 trinn. Den teller hver gang CLK går fra høy til lav.

Q1 endrer seg for hver telling, Q2 for hver andre, Q3 for hver fjerde, og så videre opp til Q12. Les Q1 til Q12 som et binærtall, så får du tellingen, opptil 4095.

Hver utgang går halvparten så fort som den før, så den kan også senke farten på en klokke: Q4 er klokken ÷ 16.

En høy på RST setter den tilbake til 0. Den er en CMOS-brikke som går på 3 V til 15 V. Koble innganger du ikke bruker, til −.
