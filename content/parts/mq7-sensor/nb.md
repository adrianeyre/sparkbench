<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-7**-modulen har en gassensor som kjenner **karbonmonoksid (CO)**. Inne i nettlokket varmes en tinndioksidperle opp til noen hundre grader; jo mer av gassen i luften, jo lavere motstand. Den kjenner fra omtrent 20 til 2000 ppm.

Modulen har fire pinner: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spenningen over en lastmotstand i serie med sensoren, så den stiger når gassen stiger: les den med `analogRead`. **DO** går lav når AO passerer nivået som er satt med den blå knotten, for en enkel alarm uten program.

Varmeren trekker omtrent 150 mA, for mye for 3,3 V-pinnen på et kort, og trenger omtrent 30 s for å varmes opp: til da leser AO høyt. Den ekte MQ-7 skal veksle varmeren mellom 5 V og 1,4 V; denne holder den på, slik de fleste hobbymoduler brukes. Bruk den til et varsel om karbonmonoksid ved en kjele eller en ovn, aldri som eneste alarm i et hjem.
