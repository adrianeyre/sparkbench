## title

PNP-Darlington-bryter

## summary

En PNP-Darlington bryter på +-siden. Trekk basen lavt, og en stor strøm går.

## complete

Darlington-bryteren din fungerer. Basen holdes høy, så LED-en starter av. Knappen trekker basen lavt, og Darlingtonens enorme forsterkning lar omtrent 15 mA gå gjennom LED-en. En TIP127 eller den vanlige Darlington PNP kunne begge gjort denne jobben.

## step:add-darlington

Legg til en **PNP-Darlington-transistor**. En **TIP127** er en god start. Den vanlige **Darlington PNP** går også bra. Dens emitter (E) går til den røde ledningen. Dens base (B) går mellom de to 10 kΩ-motstandene. Dens kollektor (C) går ved LED-ens motstand. Trykk på **Kjør**. LED-en forblir av.

## step:add-button

Legg til en **trykknapp** fra den nederste 10 kΩ-motstanden til den svarte ledningen. Trykk på **Kjør** og hold den inne med **Trykk og hold**. Basen trekkes lavt, og LED-en tennes.

## hint:needs-darlington

Dra en PNP-Darlington-transistor fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:emitter-not-to-plus

Emitteren (E) på en PNP går til +. Sett den i kolonnen til den røde ledningen.

## hint:base-not-to-divider

Basen (B) må dele kolonne med punktet mellom de to 10 kΩ-motstandene.

## hint:collector-not-to-led

Kollektoren (C) må dele kolonne med LED-ens motstand.

## hint:led-on-too-soon

LED-en er på før knappen er trykket. Sjekk bena: emitter til +, base mellom de to motstandene.

## hint:needs-button

Dra en trykknapp fra skuffen **Deler**.

## hint:led-current

Strømmen i LED-en er ikke riktig ennå.

## hint:led-off

LED-en er av. Hold inne knappen med **Trykk og hold**.

## deeper:mirror

En PNP-Darlington er speilbildet av en NPN: en TIP127 hører sammen med en TIP122. Begge tåler opptil 5 A, og begge trenger omtrent 1,4 V mellom emitteren og basen for å slå seg på.
