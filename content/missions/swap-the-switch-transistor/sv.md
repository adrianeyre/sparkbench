## title

Byt brytartransistorn

## summary

Många små NPN-transistorer gör samma jobb. Använd vilken som helst av dem för att slå på en lysdiod från en knapp.

## complete

Din lysdiod tänds. En BC337, en BC548, en BC549, en BC550, en 2N4401, en S8050, en 2N5551 eller en MPSA42 skulle alla klara det här jobbet. De skiljer sig i förstärkning, i den ström de bär och i den spänning de tål. För en liten lysdiodsbrytare fungerar vilken som helst.

## step:add-transistor

Lägg till en liten **NPN-transistor**. En **BC337** är en bra början. En **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** eller **MPSA42** går också. Dess emitter (E) går till den svarta kabeln. Dess bas (B) går vid 10 kΩ-motståndet. Dess kollektor (C) går vid lysdiodens korta ben.

## step:add-button

Lägg till en **tryckknapp** från den röda kabeln till 10 kΩ-motståndet. Tryck på **Kör** och håll den med **Tryck och håll**. Lysdioden tänds.

## hint:needs-transistor

Dra en liten NPN-transistor från lådan **Delar**. En BC337 är ett bra val.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:emitter-not-to-minus

Emittern (E) måste dela kolumn med den svarta kabeln, så att den ansluts till −.

## hint:base-not-to-resistor

Basen (B, det mittersta benet) måste dela kolumn med 10 kΩ-motståndet.

## hint:collector-not-to-led

Kollektorn (C) måste dela kolumn med lysdiodens korta ben.

## hint:needs-button

Dra en tryckknapp från lådan **Delar**.

## hint:led-current

Lysdiodens ström är inte rätt än.

## hint:led-off

Lysdioden är släckt. Håll knappen med **Tryck och håll**. Kontrollera att knappen förbinder den röda kabeln med 10 kΩ-motståndet.

## deeper:lookalikes

De här transistorerna ser likadana ut och använder alla samma tre ben: E, B och C. Deras nummer visar skillnaderna. BC337 bär upp till 800 mA. 2N5551 och MPSA42 tål en mycket högre spänning, över 100 V. 2N4401 och S8050 är bra allroundtransistorer. Inget av det spelar någon roll för en liten lysdiod, så vilken som helst går bra.
