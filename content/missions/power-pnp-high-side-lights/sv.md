## title

Effekt-PNP för lampor på plussidan

## summary

En PNP-effekttransistor slår på laster från +-sidan. Använd en för att tända två lysdioder på en gång.

## complete

Dina lampor fungerar. Basen hålls hög, så de börjar släckta. Knappen drar ned basen, och PNP-effekttransistorn låter ström flyta från + till båda lysdioderna. En TIP32C, en TIP42C eller en BD140 skulle alla klara det här jobbet.

## step:add-pnp

Lägg till en **PNP-effekttransistor**. En **TIP32C** är en bra början. En **TIP42C** eller **BD140** går också bra. Emittern (E) går till den röda kabeln. Basen (B) går mellan de två 4,7 kΩ-motstånden. Kollektorn (C) går där de två 470 Ω-motstånden möts. Tryck på **Kör**. Lysdioderna förblir släckta.

## step:add-button

Lägg till en **tryckknapp** från det nedre 4,7 kΩ-motståndet till den svarta kabeln. Tryck på **Kör** och håll den med **Tryck och håll**. Båda lysdioderna tänds.

## hint:needs-pnp

Dra en PNP-effekttransistor från lådan **Delar**. En TIP32C är ett bra val.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:emitter-not-to-plus

Emittern (E) på en PNP går till +. Sätt den i den röda kabelns kolumn.

## hint:base-not-to-divider

Basen (B) måste dela kolumn med punkten mellan de två 4,7 kΩ-motstånden.

## hint:collector-not-to-leds

Kollektorn (C) måste dela kolumn med lysdiodernas 470 Ω-motstånd.

## hint:led-on-too-soon

Lysdioderna är tända innan knappen trycks ned. Kontrollera benen: emitter till +, bas till motstånden.

## hint:needs-button

Dra en tryckknapp från lådan **Delar**.

## hint:led-current

Lysdiodernas ström är inte rätt än.

## hint:led-off

Lysdioderna är släckta. Håll knappen med **Tryck och håll**.

## deeper:complementary

En NPN-effekttransistor och en PNP-effekttransistor är ett **komplementärt par**: TIP31C och TIP32C, TIP41C och TIP42C, BD139 och BD140. Den ena slår på på −-sidan och den andra på +-sidan. Sätt ihop dem så kan en krets skjuta ut ström och dra tillbaka den.
