## title

Bytt ut PNP-bryteren

## summary

En PNP-transistor slår av og på på +-siden. Mange små PNP-transistorer gjør den samme jobben.

## complete

PNP-bryteren din fungerer. Basisen starter høy, så LED-en er av. Knappen trekker basisen lavt, strøm går ut av basisen, og LED-en lyser. En BC557, BC558, BC327, 2N2907, 2N4403, S8550 eller 2N5401 kunne alle gjort denne jobben.

## step:add-pnp

Legg til en liten **PNP-transistor**. En **BC557** er en god start. En **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** eller **2N5401** går også an. Emitteren (E) går til den røde ledningen. Basisen (B) går mellom de to 10 kΩ motstandene. Kollektoren (C) går ved motstanden til LED-en. Trykk på **Kjør**. LED-en forblir av.

## step:add-button

Legg til en **trykknapp** fra den nederste 10 kΩ motstanden til den svarte ledningen. Trykk på **Kjør** og hold den med **Trykk og hold**. Basisen trekkes lavt, og LED-en lyser.

## hint:needs-pnp

Dra en liten PNP-transistor fra skuffen **Deler**. En BC557 er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:emitter-not-to-plus

Emitteren (E) på en PNP går til +. Sett den i kolonnen til den røde ledningen.

## hint:base-not-to-divider

Basisen (B) må dele kolonne med punktet mellom de to 10 kΩ motstandene.

## hint:collector-not-to-led

Kollektoren (C) må dele kolonne med motstanden til LED-en.

## hint:led-on-too-soon

LED-en er på før knappen trykkes. Sjekk benene på PNP-en: emitter til +, basis til motstandene.

## hint:needs-button

Dra en trykknapp fra skuffen **Deler**.

## hint:led-current

LED-strømmen er ikke riktig ennå.

## hint:led-off

LED-en er av. Hold knappen med **Trykk og hold**.

## deeper:pairs

Mange PNP-transistorer har en NPN-make med samme størrelse og forsterkning. BC557 passer sammen med BC547, BC327 med BC337 og 2N2907 med 2N2222. Et par lar deg bygge kretser som skyver og trekker.
