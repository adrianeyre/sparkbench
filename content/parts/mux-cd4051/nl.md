<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4051** is een analoge multiplexer: een elektronische draaischakelaar met acht standen. Drie adreslijnen, A, B en C, kiezen een van de kanalen 0 tot 7 en verbinden die met COM. Signalen gaan beide kanten op, dus hij kan één analoge pin delen tussen acht knoppen of sensoren, of één signaal naar een van acht plekken sturen.

Het is een chip met 16 pinnen die werkt op 3 tot 18 V tussen VDD en VSS. INH hoog zet alle schakelaars uit. VEE is de laagste spanning die een signaal mag bereiken; verbind hem met VSS voor signalen tussen 0 V en VDD. Elke schakelaar heeft ongeveer honderd ohm als hij aan staat, dus hij is geschikt voor spanningen en kleine stromen, niet voor motoren of felle lampen.

Om een kanaal te lezen stel je A, B en C in op het nummer in binair, wacht je even tot de schakelaar is omgeschakeld, en lees je dan COM.
