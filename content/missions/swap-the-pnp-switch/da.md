## title

Byt PNP-kontakten ud

## summary

En PNP-transistor kobler på +-siden. Mange små PNP-transistorer gør det samme arbejde.

## complete

Din PNP-kontakt virker. Basen starter høj, så LED'en er slukket. Knappen trækker basen lavt, der løber strøm ud af basen, og LED'en lyser. En BC557, BC558, BC327, 2N2907, 2N4403, S8550 eller 2N5401 ville alle kunne klare dette job.

## step:add-pnp

Tilføj en lille **PNP-transistor**. En **BC557** er en god start. En **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** eller **2N5401** duer også. Dens emitter (E) går til den røde ledning. Dens basis (B) går mellem de to 10 kΩ modstande. Dens kollektor (C) går ved LED'ens modstand. Tryk på **Kør**. LED'en forbliver slukket.

## step:add-button

Tilføj en **trykknap** fra den nederste 10 kΩ modstand til den sorte ledning. Tryk på **Kør** og hold den med **Tryk og hold**. Basen trækkes lavt, og LED'en lyser.

## hint:needs-pnp

Træk en lille PNP-transistor fra skuffen **Dele**. En BC557 er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:emitter-not-to-plus

En PNP's emitter (E) går til +. Sæt den i den røde lednings kolonne.

## hint:base-not-to-divider

Basen (B) skal dele kolonne med punktet mellem de to 10 kΩ modstande.

## hint:collector-not-to-led

Kollektoren (C) skal dele kolonne med LED'ens modstand.

## hint:led-on-too-soon

LED'en er tændt, før knappen trykkes ned. Tjek PNP'ens ben: emitter til +, basis til modstandene.

## hint:needs-button

Træk en trykknap fra skuffen **Dele**.

## hint:led-current

LED-strømmen er ikke rigtig endnu.

## hint:led-off

LED'en er slukket. Hold knappen med **Tryk og hold**.

## deeper:pairs

Mange PNP-transistorer har en NPN-makker med samme størrelse og forstærkning. BC557 passer sammen med BC547, BC327 med BC337 og 2N2907 med 2N2222. Et par lader dig bygge kredsløb, der skubber og trækker.
