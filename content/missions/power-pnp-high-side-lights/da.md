## title

Effekt-PNP til lys på plussiden

## summary

En PNP-effekttransistor kobler belastninger fra +-siden. Brug en til at tænde to LED'er på én gang.

## complete

Dine lys virker. Basis holdes høj, så de starter slukket. Knappen trækker basis lav, og PNP-effekttransistoren lader strøm løbe fra + til begge LED'er. En TIP32C, en TIP42C eller en BD140 ville alle kunne gøre dette job.

## step:add-pnp

Tilføj en **PNP-effekttransistor**. En **TIP32C** er en god start. En **TIP42C** eller **BD140** duer også. Dens emitter (E) går til den røde ledning. Dens basis (B) går mellem de to 4,7 kΩ-modstande. Dens kollektor (C) går, hvor de to 470 Ω-modstande mødes. Tryk på **Kør**. LED'erne forbliver slukkede.

## step:add-button

Tilføj en **trykknap** fra den nederste 4,7 kΩ-modstand til den sorte ledning. Tryk på **Kør** og hold den nede med **Tryk og hold**. Begge LED'er lyser.

## hint:needs-pnp

Træk en PNP-effekttransistor fra skuffen **Dele**. En TIP32C er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:emitter-not-to-plus

En PNP's emitter (E) går til +. Sæt den i den røde lednings kolonne.

## hint:base-not-to-divider

Basis (B) skal dele kolonne med punktet mellem de to 4,7 kΩ-modstande.

## hint:collector-not-to-leds

Kollektoren (C) skal dele kolonne med LED'ernes 470 Ω-modstande.

## hint:led-on-too-soon

LED'erne er tændt, før knappen er trykket. Tjek benene: emitter til +, basis til modstandene.

## hint:needs-button

Træk en trykknap fra skuffen **Dele**.

## hint:led-current

LED-strømmen er ikke rigtig endnu.

## hint:led-off

LED'erne er slukkede. Hold knappen nede med **Tryk og hold**.

## deeper:complementary

En NPN-effekttransistor og en PNP-effekttransistor er et **komplementært par**: TIP31C og TIP32C, TIP41C og TIP42C, BD139 og BD140. Den ene kobler på −-siden og den anden på +-siden. Sæt dem sammen, og et kredsløb kan skubbe strøm ud og trække den tilbage.
