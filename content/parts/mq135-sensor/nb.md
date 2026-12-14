<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-135**-modulen har en gassensor som kjenner **ammoniakk, benzen, røyk og karbondioksid (CO2)**. Inne i nettlokket varmes en tinndioksidperle opp til noen hundre grader; jo mer av gassen i luften, jo lavere motstand. Den kjenner fra omtrent 10 til 1000 ppm ammoniakk, og frisk luft leses som omtrent 400 ppm CO2.

Modulen har fire pinner: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spenningen over en lastmotstand i serie med sensoren, så den stiger når gassen stiger: les den med `analogRead`. **DO** går lav når AO passerer nivået som er satt med den blå knotten, for en enkel alarm uten program.

Varmeren trekker omtrent 150 mA, for mye for 3,3 V-pinnen på et kort, og trenger omtrent 20 s for å varmes opp: til da leser AO høyt. MQ135-biblioteket gjør målingen om til et CO2-anslag: frisk luft utendørs er omtrent 400 ppm, og over omtrent 1000 ppm føles et rom surt. Bruk den til å se når et rom trenger frisk luft.
