## title

Spill på et tastatur

## summary

En tastaturmodul har åtte taster. Koble en knapp fra + til en tastepinne, og den tasten spiller tonen sin.

## complete

Å trykke på en knapp kobler tastepinnen til +, og modulen spiller den tonen. K1 spiller C og K3 spiller E. En svak motstand inni hver tast holder den på 0 V til du trykker. Koble opp alle åtte tastene, og du har et lite piano.

## step:add-keyboard

Legg til en **Tastaturmodul**. VCC-benet går til den røde ledningen og GND-benet til den svarte ledningen. Tastebenene kan foreløpig stå i hver sin kolonne.

## step:add-c-key

Legg til en **trykknapp** fra den røde ledningen til **K1**-benet på tastaturet. Trykk på **Kjør**, velg så knappen og bruk **Trykk og hold**. Modulen spiller C.

## step:add-e-key

Legg til en andre **trykknapp** fra den røde ledningen til **K3**-benet. Trykk på **Kjør** og hold denne knappen: modulen spiller E.

## hint:needs-keyboard

Dra en **Tastaturmodul** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:keyboard-power

VCC-benet på modulen må dele kolonne med den røde ledningen.

## hint:keyboard-ground

GND-benet på modulen må dele kolonne med den svarte ledningen.

## hint:needs-c-button

Dra en **trykknapp** fra skuffen **Deler**.

## hint:c-key-low

K1-tasten er fortsatt lav. Hold knappen inne med **Trykk og hold**, og sjekk at den kobler + til K1.

## hint:needs-e-button

Dra en andre **trykknapp** fra skuffen **Deler**.

## hint:e-key-low

K3-tasten er fortsatt lav. Hold den andre knappen inne, og sjekk at den kobler + til K3.

## deeper:eight-keys

De åtte tastene spiller C, D, E, F, G, A, B og høy C. Velg modulen og endre **Oktav** for å spille høyere eller lavere. Trykk på to taster samtidig, og modulen spiller bare én tone, slik en enkel synthesizer gjør.
