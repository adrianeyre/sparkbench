## title

Aflæs motorstrøm med en ACS712

## summary

En ACS712 fører en belastnings strøm og giver en spænding, der følger den. Et board aflæser spændingen og regner strømmen ud.

## complete

Din strømmåler virker. Motorens hele strøm løber gennem ACS712. Dens OUT-ben hviler på halvdelen af forsyningen, 2,5 V, og flytter sig 185 mV for hver ampere. Boardet læser OUT på sit A0-ben og regner milliampere ud.

## step:add-motor

**ACS712-strømsensoren** sidder allerede på Værkbænken, koblet til boardet. Dens IP+ sidder på den røde ledning, og dens IP− venter på en belastning. Tilføj en **DC-motor**. Dens +-ben går i den kolonne, hvor ACS712'ens IP−-ledning ender. Dens −-ben går ved den sorte ledning.

## step:run-motor

Tryk på **Kør**, og åbn **Serial-monitor**. Motoren starter, og boardet skriver dens strøm i milliampere.

## tip:run-motor

Tryk på **Kør**, og åbn **Serial-monitor**.

## hint:needs-motor

Træk en **DC-motor** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den ledning, der forbinder dem.

## hint:motor-not-on-ipm

Motorens +-ben skal dele kolonne med enden af ACS712'ens IP−-ledning.

## hint:motor-not-to-minus

Motorens −-ben skal dele kolonne med den sorte ledning.

## hint:out-not-on-a0

ACS712'ens OUT-ledning skal nå boardets **A0**-ben. Den er allerede koblet: flyt den ikke.

## hint:no-reading

Boardet har ikke skrevet nogen måling. Tryk på **Kør**, og tjek, at motoren sidder på plads.

## hint:motor-turns

Motorstrømmen er ikke rigtig endnu.

## hint:motor-not-fed

Der kommer ingen strøm frem til motoren. Tjek, at begge dens ben sidder i de rigtige kolonner.

## deeper:half-supply

Sensoren kan måle strøm begge veje, så nul strøm ligger midt i dens område: 2,5 V. En 5 A-del flytter sig 185 mV for hver ampere, fra cirka 1,6 V ved −5 A til 3,4 V ved +5 A. Et board med en 10-bit læser ser trin på cirka 26 mA.
