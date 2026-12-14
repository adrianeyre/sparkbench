## title

NPN Darlington-bryter

## summary

En Darlington-transistor har to transistorer i ett hus. Bruk en til å slå på en LED fra en knapp.

## complete

Darlington-bryteren din virker. To transistorer i ett hus gir en enorm forsterkning, så en liten basestrøm slår på LED-en. En MPSA13, en TIP122 eller den vanlige Darlington NPN kunne alle gjort denne jobben. En Darlington trenger omtrent 1,4 V på basen, og den blir aldri helt åpen.

## step:add-darlington

Legg til en **NPN Darlington-transistor**. En **MPSA13** er en god start. En **TIP122** eller den vanlige **Darlington NPN** går også. Emitteren (E) går til den svarte ledningen. Basen (B) går ved 10 kΩ-motstanden. Kollektoren (C) går ved det korte beinet på LED-en.

## step:add-button

Legg til en **trykknapp** fra den røde ledningen til 10 kΩ-motstanden. Trykk på **Kjør** og hold den inne med **Trykk og hold**. LED-en lyser.

## hint:needs-darlington

Dra en NPN Darlington-transistor fra skuffen **Deler**.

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

## deeper:gain

En Darlington har en forsterkning i tusenvis, så den kan slå på en stor last fra en liten strøm. Prisen er spenning: to base–emitter-fall, omtrent 1,4 V. TIP122 har også små motstander inni, så den trenger mer basestrøm enn en MPSA13. Derfor bruker dette oppdraget 10 kΩ og ikke 1 MΩ. TIP122 tåler 5 A.
