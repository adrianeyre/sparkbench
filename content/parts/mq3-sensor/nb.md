<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-3**-modulen har en gassensor som kjenner **alkoholdamp**. Inne i nettlokket varmes en tinndioksidperle opp til noen hundre grader; jo mer av gassen i luften, jo lavere motstand. Den kjenner fra omtrent 0,05 til 10 mg/L alkohol i luft.

Modulen har fire pinner: **VCC** (5 V), **GND**, **AO** og **DO**. **AO** er spenningen over en lastmotstand i serie med sensoren, så den stiger når gassen stiger: les den med `analogRead`. **DO** går lav når AO passerer nivået som er satt med den blå knotten, for en enkel alarm uten program.

Varmeren trekker omtrent 150 mA, for mye for 3,3 V-pinnen på et kort, og trenger omtrent 10 s for å varmes opp: til da leser AO høyt. Promilletestere bruker samme sensor, med en kalibrering mot kjente prøver. Bruk den til alkoholmåler-prosjekter og til å kjenne sprit som er sølt.
