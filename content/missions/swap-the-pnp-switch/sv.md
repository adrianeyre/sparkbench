## title

Byt ut PNP-omkopplaren

## summary

En PNP-transistor kopplar på +-sidan. Många små PNP-transistorer gör samma jobb.

## complete

Din PNP-omkopplare fungerar. Basen börjar hög, så LED:en är av. Knappen drar basen lågt, ström flyter ut ur basen, och LED:en lyser. En BC557, BC558, BC327, 2N2907, 2N4403, S8550 eller 2N5401 kan alla göra det här jobbet.

## step:add-pnp

Lägg till en liten **PNP-transistor**. En **BC557** är en bra början. En **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** eller **2N5401** går också bra. Dess emitter (E) går till den röda kabeln. Dess bas (B) går mellan de två 10 kΩ-motstånden. Dess kollektor (C) går vid LED:ens motstånd. Tryck på **Kör**. LED:en förblir av.

## step:add-button

Lägg till en **tryckknapp** från det nedre 10 kΩ-motståndet till den svarta kabeln. Tryck på **Kör** och håll den med **Tryck och håll**. Basen dras lågt, och LED:en lyser.

## hint:needs-pnp

Dra en liten PNP-transistor från lådan **Delar**. En BC557 är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:emitter-not-to-plus

En PNP:s emitter (E) går till +. Sätt den i den röda kabelns kolumn.

## hint:base-not-to-divider

Basen (B) måste dela kolumn med punkten mellan de två 10 kΩ-motstånden.

## hint:collector-not-to-led

Kollektorn (C) måste dela kolumn med LED:ens motstånd.

## hint:led-on-too-soon

LED:en är på innan knappen trycks. Kontrollera PNP:ns ben: emitter till +, bas till motstånden.

## hint:needs-button

Dra en tryckknapp från lådan **Delar**.

## hint:led-current

LED-strömmen är inte rätt än.

## hint:led-off

LED:en är av. Håll knappen med **Tryck och håll**.

## deeper:pairs

Många PNP-transistorer har en NPN-partner med samma storlek och förstärkning. BC557 paras med BC547, BC327 med BC337 och 2N2907 med 2N2222. Ett par låter dig bygga kretsar som trycker och drar.
