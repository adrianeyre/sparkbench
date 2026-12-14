## title

PNP-Darlington-kontakt

## summary

En PNP-Darlington skifter på +-siden. Træk dens basis lavt, og en stor strøm løber.

## complete

Din Darlington-kontakt virker. Basen holdes høj, så LED'en starter slukket. Knappen trækker basen lavt, og Darlingtonens enorme forstærkning lader omkring 15 mA løbe gennem LED'en. En TIP127 eller den almindelige Darlington PNP kunne begge klare det job.

## step:add-darlington

Tilføj en **PNP-Darlington-transistor**. En **TIP127** er en god start. Den almindelige **Darlington PNP** duer også. Dens emitter (E) går til den røde ledning. Dens basis (B) går mellem de to 10 kΩ-modstande. Dens kollektor (C) går ved LED'ens modstand. Tryk på **Kør**. LED'en forbliver slukket.

## step:add-button

Tilføj en **trykknap** fra den nederste 10 kΩ-modstand til den sorte ledning. Tryk på **Kør** og hold den nede med **Tryk og hold**. Basen trækkes lavt, og LED'en tænder.

## hint:needs-darlington

Træk en PNP-Darlington-transistor fra skuffen **Dele**.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:emitter-not-to-plus

En PNP's emitter (E) går til +. Sæt den i den røde lednings kolonne.

## hint:base-not-to-divider

Basen (B) skal dele kolonne med punktet mellem de to 10 kΩ-modstande.

## hint:collector-not-to-led

Kollektoren (C) skal dele kolonne med LED'ens modstand.

## hint:led-on-too-soon

LED'en er tændt, før der er trykket på knappen. Tjek benene: emitter til +, basis mellem de to modstande.

## hint:needs-button

Træk en trykknap fra skuffen **Dele**.

## hint:led-current

LED'ens strøm er ikke rigtig endnu.

## hint:led-off

LED'en er slukket. Hold knappen nede med **Tryk og hold**.

## deeper:mirror

En PNP-Darlington er spejlbilledet af en NPN: en TIP127 hører sammen med en TIP122. Begge kan føre op til 5 A, og begge skal bruge omkring 1,4 V mellem emitteren og basen for at tænde.
