## title

Motorbryter med effekttransistor

## summary

En NPN-effekttransistor kan bære strømmen en motor trenger. Bruk en til å kjøre en motor.

## complete

Motoren din går. En liten strøm gjennom basismotstanden lar en mye større strøm gå gjennom motoren. En TIP31C, en TIP41C, en MJE3055 eller en BD139 ville alle gjort denne jobben. Dioden fanger støtet motoren lager når den stopper.

## step:add-transistor

Legg til en **NPN-effekttransistor**. En **TIP31C** er en god start. En **TIP41C**, **MJE3055** eller **BD139** går også. Emitteren (E) går til den svarte ledningen. Basen (B) går ved 470 Ω-motstanden. Kollektoren (C) går ved motorens nederste ben.

## step:add-button

Legg til en **trykknapp** fra den røde ledningen til 470 Ω-motstanden. Trykk på **Kjør** og hold den med **Trykk og hold**. Motoren snurrer.

## hint:needs-transistor

Dra en NPN-effekttransistor fra skuffen **Deler**. En TIP31C er et godt valg.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:emitter-not-to-minus

Emitteren (E) må dele kolonne med den svarte ledningen, slik at den kobles til −.

## hint:base-not-to-resistor

Basen (B, det midterste benet) må dele kolonne med 470 Ω-motstanden.

## hint:collector-not-to-motor

Kollektoren (C) må dele kolonne med motorens nederste ben.

## hint:needs-button

Dra en trykknapp fra skuffen **Deler**.

## hint:motor-current

Motorstrømmen er ikke riktig ennå.

## hint:motor-off

Motoren går ikke. Hold knappen med **Trykk og hold**. Sjekk at knappen kobler den røde ledningen til 470 Ω-motstanden.

## deeper:tab

Effekttransistorer har en metallflik. Den leder varmen bort. En motor kan trekke en ampere eller mer, og en liten TO-92-transistor ville brent opp. En TIP31C bærer 3 A, en TIP41C 6 A og en MJE3055 10 A.
