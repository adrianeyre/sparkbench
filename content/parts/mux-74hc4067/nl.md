<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC4067** is een analoge multiplexer met zestien kanalen, hier op een klein breakoutprintje. Vier adreslijnen, S0 tot S3, kiezen een van de kanalen C0 tot C15 en verbinden die met SIG, in beide richtingen. Eén analoge pin kan dan zestien knoppen, schuiven of sensoren lezen, één voor één.

Het printje heeft de zestien kanaalpinnen langs de ene rand en SIG, S3, S2, S1, S0, EN, VCC en GND langs de andere. Hij werkt op 2 tot 6 V. EN moet laag zijn om een kanaal aan te zetten. Elke schakelaar is ongeveer 70 Ω als hij aan staat bij 5 V.

Om kanaal 5 te lezen zet je S0 hoog, S1 laag, S2 hoog en S3 laag (5 binair), en lees je dan SIG.
