<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **optische vingerafdruklezer** fotografeert een vinger door een glazen prisma en zet de lijntjes om in een sjabloon dat hij kan vergelijken. Hij bewaart tot 127 sjablonen in zijn eigen geheugen en praat met een board via serieel op 57600 baud, in de pakketjes die de Adafruit Fingerprint-bibliotheek stuurt.

Zijn draden zijn V+ (3,6–6 V), TX, RX, GND, WAKEUP en 3.3VT. Kruis de seriële lijnen: TX van het board naar RX van de lezer, en TX van de lezer naar RX van het board. WAKEUP wordt hoog zolang er een vinger op het glas ligt. In deze simulator begint zijn geheugen met twee vingers ingeschreven: A als #1 en B als #2.

Kies tijdens het draaien de **Vinger op het glas**: geen vinger, A, B of C, een vreemde totdat een programma hem inschrijft door hem twee keer te lezen en het model op te slaan.
