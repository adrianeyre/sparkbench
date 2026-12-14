## title

Velg en bevegelsessensor

## summary

En PIR eller en mini-PIR hever utgangen når noe varmt beveger seg i nærheten. Tenn en LED med den.

## complete

Bevegelseslyset ditt fungerer. Når ingenting beveger seg, forblir OUT-pinnen på modulen lav. Når noen kommer innenfor rekkevidde, går OUT høy og LED-en lyser. En PIR kjenner kroppsvarme som beveger seg.

## step:add-module

Legg til en **bevegelsessensor**-modul. **PIR-bevegelsessensoren** eller **Mini PIR-sensoren** duger. VCC går ved den røde ledningen, GND ved den svarte ledningen og OUT ved 330 Ω-motstanden. Trykk på **Kjør**. Ingen er i nærheten, så LED-en forblir mørk.

## step:someone-comes

Velg modulen og skru **Avstand til hinder** ned til 100 cm, som om noen gikk bort til den. LED-en lyser.

## tip:someone-comes

Velg modulen, og skyv så **Avstand til hinder** ned mens kretsen går.

## hint:needs-module

Dra en **bevegelsessensor**-modul fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:vcc-not-to-plus

VCC på modulen må dele kolonne med den røde ledningen.

## hint:gnd-not-to-minus

GND på modulen må dele kolonne med den svarte ledningen.

## hint:out-not-to-led

OUT på modulen må dele kolonne med 330 Ω-motstanden.

## hint:led-dark

LED-en lyser, men ingen er i nærheten. Sjekk at OUT ikke er koblet til den røde ledningen.

## hint:led-lit-early

LED-en lyser, men ingen er i nærheten. Sjekk at OUT ikke er koblet til den røde ledningen.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:nobody-near

LED-en er fortsatt mørk. Velg modulen og skru **Avstand til hinder** ned til 100 cm.

## deeper:three-kinds

En PIR-sensor (passiv infrarød) ser etter en varm kropp som beveger seg gjennom synsfeltet. Mini-PIR-en gjør det samme i et mindre hus. Radarmodulen RCWL-0516 er annerledes: Den sender ut radiobølger og lytter etter bevegelse i det som spretter tilbake, så den ser gjennom tynne vegger og plast, noe en PIR ikke kan.
