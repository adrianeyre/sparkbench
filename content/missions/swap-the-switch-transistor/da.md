## title

Skift kontakttransistoren

## summary

Mange små NPN-transistorer klarer det samme job. Brug en af dem til at tænde en LED fra en knap.

## complete

Din LED lyser. En BC337, en BC548, en BC549, en BC550, en 2N4401, en S8050, en 2N5551 eller en MPSA42 kunne alle gøre det her. De er forskellige i forstærkning, i den strøm de bærer og i den spænding de tåler. Til en lille LED-kontakt virker alle.

## step:add-transistor

Tilføj en lille **NPN-transistor**. En **BC337** er en god start. En **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** eller **MPSA42** går også. Dens emitter (E) går til den sorte ledning. Dens basis (B) går ved 10 kΩ-modstanden. Dens kollektor (C) går ved LED’ens korte ben.

## step:add-button

Tilføj en **trykknap** fra den røde ledning til 10 kΩ-modstanden. Tryk på **Kør** og hold den nede med **Tryk og hold**. LED’en lyser.

## hint:needs-transistor

Træk en lille NPN-transistor fra skuffen **Dele**. En BC337 er et godt valg.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:emitter-not-to-minus

Emitteren (E) skal dele kolonne med den sorte ledning, så den er forbundet til −.

## hint:base-not-to-resistor

Basis (B, det midterste ben) skal dele kolonne med 10 kΩ-modstanden.

## hint:collector-not-to-led

Kollektoren (C) skal dele kolonne med LED’ens korte ben.

## hint:needs-button

Træk en trykknap fra skuffen **Dele**.

## hint:led-current

LED’ens strøm er ikke rigtig endnu.

## hint:led-off

LED’en er slukket. Hold knappen nede med **Tryk og hold**. Tjek, at knappen forbinder den røde ledning med 10 kΩ-modstanden.

## deeper:lookalikes

Disse transistorer ligner hinanden og bruger alle de samme tre ben: E, B og C. Deres numre viser forskellene. BC337 bærer op til 800 mA. 2N5551 og MPSA42 tåler en meget højere spænding, over 100 V. 2N4401 og S8050 er gode alroundere. Intet af det betyder noget for én lille LED, så alle duer.
