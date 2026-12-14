## title

Les av motorstrøm med en ACS712

## summary

En ACS712 fører strømmen til en last og gir en spenning som følger den. Et kort leser spenningen og regner ut strømmen.

## complete

Strømmåleren din virker. All strømmen til motoren går gjennom ACS712. OUT-pinnen hviler på halvparten av forsyningen, 2,5 V, og flytter seg 185 mV for hver ampere. Kortet leser OUT på pinne A0 og regner ut milliampere.

## step:add-motor

**ACS712-strømsensoren** er allerede på Benken, koblet til kortet. IP+ ligger på den røde ledningen og IP− venter på en last. Legg til en **DC-motor**. +-benet går i kolonnen der IP−-ledningen til ACS712 ender. −-benet går ved den svarte ledningen.

## step:run-motor

Trykk **Kjør** og åpne **Seriemonitor**. Motoren starter og kortet skriver ut strømmen i milliampere.

## tip:run-motor

Trykk **Kjør** og åpne **Seriemonitor**.

## hint:needs-motor

Dra en **DC-motor** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:motor-not-on-ipm

+-benet på motoren må dele kolonne med enden av IP−-ledningen til ACS712.

## hint:motor-not-to-minus

−-benet på motoren må dele kolonne med den svarte ledningen.

## hint:out-not-on-a0

OUT-ledningen til ACS712 må nå pinne **A0** på kortet. Den er allerede koblet: ikke flytt den.

## hint:no-reading

Kortet har ikke skrevet ut noen måling. Trykk **Kjør** og sjekk at motoren sitter på plass.

## hint:motor-turns

Motorstrømmen er ikke riktig ennå.

## hint:motor-not-fed

Det kommer ingen strøm frem til motoren. Sjekk at begge bena sitter i de riktige kolonnene.

## deeper:half-supply

Sensoren kan måle strøm begge veier, så null strøm ligger midt i området: 2,5 V. En 5 A-del flytter seg 185 mV for hver ampere, fra omtrent 1,6 V ved −5 A til 3,4 V ved +5 A. Et kort med en 10-bits leser ser trinn på omtrent 26 mA.
