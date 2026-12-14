## title

NPN Darlington-brytare

## summary

En Darlingtontransistor har två transistorer i ett hölje. Använd en för att slå på en lysdiod från en knapp.

## complete

Din Darlington-brytare fungerar. Två transistorer i ett hölje ger en enorm förstärkning, så en liten basström slår på lysdioden. En MPSA13, en TIP122 eller den vanliga Darlington NPN skulle alla klara det här jobbet. En Darlington behöver ungefär 1,4 V på basen, och den slår aldrig på helt.

## step:add-darlington

Lägg till en **NPN Darlingtontransistor**. En **MPSA13** är en bra början. En **TIP122** eller den vanliga **Darlington NPN** går också. Dess emitter (E) går till den svarta kabeln. Dess bas (B) går vid 10 kΩ-motståndet. Dess kollektor (C) går vid lysdiodens korta ben.

## step:add-button

Lägg till en **tryckknapp** från den röda kabeln till 10 kΩ-motståndet. Tryck på **Kör** och håll den med **Tryck och håll**. Lysdioden tänds.

## hint:needs-darlington

Dra en NPN Darlingtontransistor från lådan **Delar**.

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

## deeper:gain

En Darlington har en förstärkning på tusentals, så den kan slå på en stor last från en liten ström. Priset är spänning: två bas–emitter-fall, ungefär 1,4 V. TIP122 har också små motstånd inuti, så den behöver mer basström än en MPSA13. Det är därför det här uppdraget använder 10 kΩ och inte 1 MΩ. TIP122 klarar 5 A.
