## title

Velg en kraftsensor

## summary

Motstanden i en kraftsensor synker når du trykker på den. Bygg en spenningsdeler som viser hvor hardt det trykkes.

## complete

Trykkmåleren din virker. Urørt er sensoren noen hundre kiloohm, og midtspenningen er nær 0 V. Trykket med 20 N faller den til omtrent 500 Ω, så den tar nesten ingen spenning, og midten hopper til nesten 5 V. En liten pute og en stor pute virker på denne måten.

## step:add-pad

Legg til en **kraftsensor** over 10 kΩ-motstanden. Enten **Kraftsensor (FSR)** eller **Stor kraftsensor** duger. Det ene beinet går ved den røde ledningen og det andre ved motstanden. Trykk på **Kjør**. Ingen trykker på den, så midten holder seg under 0,5 V.

## step:press-it

Velg kraftsensoren og øk **Kraft** til 20 N, som om du sto på den. Midtspenningen hopper over 4 V.

## tip:press-it

Velg kraftsensoren, og skyv deretter **Kraft** opp mens kretsen kjører.

## hint:needs-pad

Dra en **kraftsensor** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:pad-not-to-plus

Det ene beinet på kraftsensoren må dele kolonne med den røde ledningen.

## hint:pad-not-at-mid

Det andre beinet må dele kolonne med 10 kΩ-motstanden.

## hint:rest-voltage

Midtspenningen er for høy uten at noen står på puten. Sjekk begge beina på kraftsensoren.

## hint:pressed-voltage

Midtspenningen er ikke høy nok ennå.

## hint:not-pressed

Midtspenningen er fortsatt lav. Velg kraftsensoren og øk **Kraft** til 20 N.

## deeper:not-a-scale

En kraftsensor forteller deg hvor hardt, men ikke hvor mye, i gram. Motstanden endrer seg i en kurve, ikke en rett linje, og den driver over tid. Den er god til «er det noen der?» og «hardere eller mykere?». For å veie bruker du en veiecelle.
