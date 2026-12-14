## title

Bytt bryter-transistoren

## summary

Mange små NPN-transistorer gjør samme jobb. Bruk en av dem til å slå på en LED fra en knapp.

## complete

LED-en din lyser. En BC337, en BC548, en BC549, en BC550, en 2N4401, en S8050, en 2N5551 eller en MPSA42 kunne alle gjort denne jobben. De er forskjellige i forsterkning, i strømmen de bærer og i spenningen de tåler. For en liten LED-bryter virker alle.

## step:add-transistor

Legg til en liten **NPN-transistor**. En **BC337** er en god start. En **BC548**, **BC549**, **BC550**, **2N4401**, **S8050**, **2N5551** eller **MPSA42** går også. Emitteren (E) går til den svarte ledningen. Basen (B) går ved 10 kΩ-motstanden. Kollektoren (C) går ved det korte beinet på LED-en.

## step:add-button

Legg til en **trykknapp** fra den røde ledningen til 10 kΩ-motstanden. Trykk på **Kjør** og hold den inne med **Trykk og hold**. LED-en lyser.

## hint:needs-transistor

Dra en liten NPN-transistor fra skuffen **Deler**. En BC337 er et godt valg.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:emitter-not-to-minus

Emitteren (E) må dele kolonne med den svarte ledningen, så den er koblet til −.

## hint:base-not-to-resistor

Basen (B, det midterste beinet) må dele kolonne med 10 kΩ-motstanden.

## hint:collector-not-to-led

Kollektoren (C) må dele kolonne med det korte beinet på LED-en.

## hint:needs-button

Dra en trykknapp fra skuffen **Deler**.

## hint:led-current

LED-strømmen er ikke riktig ennå.

## hint:led-off

LED-en er av. Hold knappen inne med **Trykk og hold**. Sjekk at knappen kobler den røde ledningen til 10 kΩ-motstanden.

## deeper:lookalikes

Disse transistorene ser like ut og bruker alle de samme tre beina: E, B og C. Numrene deres viser forskjellene. BC337 bærer opptil 800 mA. 2N5551 og MPSA42 tåler en mye høyere spenning, over 100 V. 2N4401 og S8050 er gode allroundere. Ingenting av det betyr noe for én liten LED, så hvilken som helst duger.
