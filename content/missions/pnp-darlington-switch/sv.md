## title

PNP-Darlington-strömbrytare

## summary

En PNP-Darlington kopplar på +-sidan. Dra ner dess bas och en stor ström flyter.

## complete

Din Darlington-strömbrytare fungerar. Basen hålls hög, så lysdioden börjar släckt. Knappen drar ner basen, och Darlingtonens enorma förstärkning låter ungefär 15 mA flyta genom lysdioden. En TIP127 eller den vanliga Darlington PNP skulle båda klara det här jobbet.

## step:add-darlington

Lägg till en **PNP-Darlingtontransistor**. En **TIP127** är en bra början. Den vanliga **Darlington PNP** går också bra. Dess emitter (E) går till den röda kabeln. Dess bas (B) går mellan de två 10 kΩ-motstånden. Dess kollektor (C) går vid lysdiodens motstånd. Tryck på **Kör**. Lysdioden förblir släckt.

## step:add-button

Lägg till en **tryckknapp** från det nedre 10 kΩ-motståndet till den svarta kabeln. Tryck på **Kör** och håll den med **Tryck och håll**. Basen dras ner, och lysdioden tänds.

## hint:needs-darlington

Dra en PNP-Darlingtontransistor från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:emitter-not-to-plus

Emittern (E) på en PNP går till +. Sätt den i den röda kabelns kolumn.

## hint:base-not-to-divider

Basen (B) måste dela kolumn med punkten mellan de två 10 kΩ-motstånden.

## hint:collector-not-to-led

Kollektorn (C) måste dela kolumn med lysdiodens motstånd.

## hint:led-on-too-soon

Lysdioden är tänd innan knappen trycks. Kontrollera benen: emitter till +, bas mellan de två motstånden.

## hint:needs-button

Dra en tryckknapp från lådan **Delar**.

## hint:led-current

Strömmen i lysdioden stämmer inte ännu.

## hint:led-off

Lysdioden är släckt. Håll knappen med **Tryck och håll**.

## deeper:mirror

En PNP-Darlington är spegelbilden av en NPN: en TIP127 paras med en TIP122. Båda klarar upp till 5 A, och båda behöver ungefär 1,4 V mellan emittern och basen för att slå på.
