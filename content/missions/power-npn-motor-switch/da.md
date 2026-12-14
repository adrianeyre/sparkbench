## title

Effekttransistor som motorkontakt

## summary

En NPN-effekttransistor kan bære den strøm, en motor har brug for. Brug en til at køre en motor.

## complete

Din motor kører. En lille strøm gennem basismodstanden lader en meget større strøm løbe gennem motoren. En TIP31C, en TIP41C, en MJE3055 eller en BD139 ville alle kunne gøre dette job. Dioden fanger det spændingsstød, motoren laver, når den stopper.

## step:add-transistor

Tilføj en **NPN-effekttransistor**. En **TIP31C** er en god start. En **TIP41C**, **MJE3055** eller **BD139** duer også. Dens emitter (E) går til den sorte ledning. Dens basis (B) går ved 470 Ω-modstanden. Dens kollektor (C) går ved motorens nederste ben.

## step:add-button

Tilføj en **trykknap** fra den røde ledning til 470 Ω-modstanden. Tryk på **Kør** og hold den nede med **Tryk og hold**. Motoren snurrer.

## hint:needs-transistor

Træk en NPN-effekttransistor fra skuffen **Dele**. En TIP31C er et godt valg.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:emitter-not-to-minus

Emitteren (E) skal dele kolonne med den sorte ledning, så den når −.

## hint:base-not-to-resistor

Basis (B, det midterste ben) skal dele kolonne med 470 Ω-modstanden.

## hint:collector-not-to-motor

Kollektoren (C) skal dele kolonne med motorens nederste ben.

## hint:needs-button

Træk en trykknap fra skuffen **Dele**.

## hint:motor-current

Motorstrømmen er ikke rigtig endnu.

## hint:motor-off

Motoren kører ikke. Hold knappen nede med **Tryk og hold**. Tjek, at knappen forbinder den røde ledning med 470 Ω-modstanden.

## deeper:tab

Effekttransistorer har en metalflig. Den fører varme væk. En motor kan trække en ampere eller mere, og en lille TO-92-transistor ville brænde af. En TIP31C bærer 3 A, en TIP41C 6 A og en MJE3055 10 A.
