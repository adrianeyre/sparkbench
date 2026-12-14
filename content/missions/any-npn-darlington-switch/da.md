## title

NPN Darlington-kontakt

## summary

En Darlington-transistor rummer to transistorer i ét hus. Brug en til at tænde en LED fra en knap.

## complete

Din Darlington-kontakt virker. To transistorer i ét hus giver en enorm forstærkning, så en lille basisstrøm tænder LED’en. En MPSA13, en TIP122 eller den almindelige Darlington NPN kunne alle gøre det. En Darlington har brug for omkring 1,4 V på basis, og den bliver aldrig helt åben.

## step:add-darlington

Tilføj en **NPN Darlington-transistor**. En **MPSA13** er en god start. En **TIP122** eller den almindelige **Darlington NPN** går også. Dens emitter (E) går til den sorte ledning. Dens basis (B) går ved 10 kΩ-modstanden. Dens kollektor (C) går ved LED’ens korte ben.

## step:add-button

Tilføj en **trykknap** fra den røde ledning til 10 kΩ-modstanden. Tryk på **Kør** og hold den nede med **Tryk og hold**. LED’en lyser.

## hint:needs-darlington

Træk en NPN Darlington-transistor fra skuffen **Dele**.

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

## deeper:gain

En Darlington har en forstærkning i tusindvis, så den kan tænde en stor belastning fra en lille strøm. Prisen er spænding: to basis–emitter-fald, omkring 1,4 V. TIP122 har også små modstande indeni, så den skal bruge mere basisstrøm end en MPSA13. Det er derfor, denne mission bruger 10 kΩ og ikke 1 MΩ. TIP122 kan bære 5 A.
