## title

Effekt-PNP til lys på plussiden

## summary

En PNP-effekttransistor slår laster av og på fra +-siden. Bruk en til å tenne to LED-er samtidig.

## complete

Lysene dine virker. Basen holdes høy, så de starter av. Knappen trekker basen lav, og PNP-effekttransistoren lar strøm gå fra + til begge LED-ene. En TIP32C, en TIP42C eller en BD140 ville alle gjort denne jobben.

## step:add-pnp

Legg til en **PNP-effekttransistor**. En **TIP32C** er en god start. En **TIP42C** eller **BD140** går også. Emitteren (E) går til den røde ledningen. Basen (B) går mellom de to 4,7 kΩ-motstandene. Kollektoren (C) går der de to 470 Ω-motstandene møtes. Trykk på **Kjør**. LED-ene forblir av.

## step:add-button

Legg til en **trykknapp** fra den nederste 4,7 kΩ-motstanden til den svarte ledningen. Trykk på **Kjør** og hold den med **Trykk og hold**. Begge LED-ene lyser.

## hint:needs-pnp

Dra en PNP-effekttransistor fra skuffen **Deler**. En TIP32C er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:emitter-not-to-plus

Emitteren (E) på en PNP går til +. Sett den i kolonnen til den røde ledningen.

## hint:base-not-to-divider

Basen (B) må dele kolonne med punktet mellom de to 4,7 kΩ-motstandene.

## hint:collector-not-to-leds

Kollektoren (C) må dele kolonne med LED-enes 470 Ω-motstander.

## hint:led-on-too-soon

LED-ene er på før knappen er trykket. Sjekk bena: emitter til +, base til motstandene.

## hint:needs-button

Dra en trykknapp fra skuffen **Deler**.

## hint:led-current

LED-strømmen er ikke riktig ennå.

## hint:led-off

LED-ene er av. Hold knappen med **Trykk og hold**.

## deeper:complementary

En NPN-effekttransistor og en PNP-effekttransistor er et **komplementært par**: TIP31C og TIP32C, TIP41C og TIP42C, BD139 og BD140. Den ene slår av og på på −-siden og den andre på +-siden. Sett dem sammen, så kan en krets skyve strøm ut og trekke den tilbake.
