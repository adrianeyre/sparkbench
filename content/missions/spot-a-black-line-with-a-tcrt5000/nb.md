## title

Finn en svart strek med en TCRT5000

## summary

En TCRT5000 sender infrarødt lys mot bakken og følger med på det som spretter tilbake. En svart strek sender mindre tilbake.

## complete

Strekdetektoren din fungerer. TCRT5000 har en infrarød LED og en fototransistor side om side. Hvit bakke sender mye lys tilbake, så fototransistoren leder og LED-en forblir av. En svart strek sender lite tilbake, fototransistoren stopper, og NPN-transistoren tenner LED-en.

## step:add-sensor

Legg til en **TCRT5000 refleksjonssensor**. A-benet går til 220 Ω motstanden og K-benet ved den svarte ledningen. C-benet går til 10 kΩ pull-up-motstanden og E-benet ved den svarte ledningen. Trykk på **Kjør**. Bakken er hvit, så LED-en forblir mørk.

## step:cross-the-line

Velg sensoren og skyv **Flate under** ned til 5, nesten svart. Lite lys spretter tilbake, og LED-en slås på.

## tip:cross-the-line

Velg sensoren, og skyv så **Flate under** ned mens Kretsen kjører.

## hint:needs-sensor

Dra en **TCRT5000 refleksjonssensor** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:k-not-to-minus

K-benet på sensoren må dele kolonne med den svarte ledningen.

## hint:e-not-to-minus

E-benet på sensoren må dele kolonne med den svarte ledningen.

## hint:sensor-not-in-loop

Benene på sensoren må treffe motstandene: A går til 220 Ω motstanden og C til 10 kΩ motstanden.

## hint:led-dark

LED-en lyser, men bakken er hvit. Sjekk benene på sensoren.

## hint:led-lit-early

LED-en lyser, men bakken er hvit. Sjekk benene på sensoren.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:surface-still-white

LED-en er fortsatt mørk. Velg sensoren og skyv **Flate under** ned mot svart.

## deeper:distance-matters

Sensoren fungerer best omtrent 2 eller 3 mm fra overflaten. Løfter du den høyere, kommer mindre lys tilbake, selv fra hvitt papir. Derfor monterer linjefølgende roboter sensorene lavt, rett over bakken.
