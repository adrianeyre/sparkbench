## title

Räkna färger med en TCS3200

## summary

En TCS3200 gör varje ljusfärg till en ström av pulser. Ett kort mäter tiden och tänder lysdioden för den starkaste färgen.

## complete

Din färgsensor fungerar. TCS3200 har fyra färgfilter. Kortet väljer ett med stiften S2 och S3 och mäter hur länge OUT förblir låg. En kortare puls betyder mer av den färgen. Kortet tänder den röda, gröna eller blå lysdioden för den starkaste.

## step:add-sensor

Lägg till en **TCS3200 färgsensor**. Dess stift S0, S1, S2 och S3 går till kortets stift **D4**, **D5**, **D6** och **D7**. Dess OUT går till **D8**. Dess VCC går till kortets **5V**-stift och dess GND vid den svarta kabeln.

## step:show-red

Tryck på **Kör**. Kortet skriver ut en pulslängd för varje färg. Markera sedan sensorn och välj förinställningen **Mogen tomat** för dess **Färg**. Den röda lysdioden tänds.

## tip:show-red

Tryck på **Kör**, markera sedan sensorn och välj förinställningen **Mogen tomat** för **Färg**.

## hint:needs-sensor

Dra en **TCS3200 färgsensor** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:vcc-not-to-5v

Sensorns VCC måste dela kolumn med kortets **5V**-stift.

## hint:gnd-not-to-minus

Sensorns GND måste dela kolumn med den svarta kabeln.

## hint:s0-not-on-d4

Sensorns S0 måste dela kolumn med kortets **D4**-stift.

## hint:s3-not-on-d7

Sensorns S3 måste dela kolumn med kortets **D7**-stift.

## hint:out-not-on-d8

Sensorns OUT måste dela kolumn med kortets **D8**-stift.

## hint:no-reading

Kortet har inte skrivit ut någon färgavläsning. Tryck på **Kör** och kontrollera kablarna från sensorn.

## hint:red-lit

Strömmen i den röda lysdioden stämmer inte ännu.

## hint:colour-not-red

Den röda lysdioden är mörk. Markera sensorn och välj förinställningen **Mogen tomat** för **Färg** medan kretsen går.

## deeper:pulse-timing

TCS3200 gör ljus till en fyrkantsvåg. Ju mer ljus av den valda färgen, desto snabbare våg. Stiften S0 och S1 skalar ner vågen så att ett kort kan följa den. Kortet mäter hur länge OUT förblir låg: en kort puls är en snabb våg, och en snabb våg är en stark färg.
