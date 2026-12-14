## title

Find en sort streg med en TCRT5000

## summary

En TCRT5000 sender infrarødt lys mod jorden og holder øje med det, der kastes tilbage. En sort streg sender mindre tilbage.

## complete

Din stregdetektor virker. TCRT5000 har en infrarød LED og en fototransistor side om side. Hvid jord kaster meget lys tilbage, så fototransistoren leder, og LED'en forbliver slukket. En sort streg kaster lidt tilbage, fototransistoren stopper, og NPN-transistoren tænder LED'en.

## step:add-sensor

Tilføj en **TCRT5000 refleksionssensor**. Dens A-ben går til 220 Ω modstanden og dens K-ben ved den sorte ledning. Dens C-ben går til 10 kΩ pull-up-modstanden og dens E-ben ved den sorte ledning. Tryk på **Kør**. Jorden er hvid, så LED'en forbliver mørk.

## step:cross-the-line

Vælg sensoren og skub **Overflade nedenunder** ned til 5, næsten sort. Der kastes lidt lys tilbage, og LED'en tændes.

## tip:cross-the-line

Vælg sensoren, og skub så **Overflade nedenunder** ned, mens Kredsløbet kører.

## hint:needs-sensor

Træk en **TCRT5000 refleksionssensor** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:k-not-to-minus

Sensorens K-ben skal dele kolonne med den sorte ledning.

## hint:e-not-to-minus

Sensorens E-ben skal dele kolonne med den sorte ledning.

## hint:sensor-not-in-loop

Sensorens ben skal mødes med modstandene: A går til 220 Ω modstanden og C til 10 kΩ modstanden.

## hint:led-dark

LED'en lyser, men jorden er hvid. Tjek sensorens ben.

## hint:led-lit-early

LED'en lyser, men jorden er hvid. Tjek sensorens ben.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:surface-still-white

LED'en er stadig mørk. Vælg sensoren og skub **Overflade nedenunder** ned mod sort.

## deeper:distance-matters

Sensoren virker bedst omkring 2 eller 3 mm fra overfladen. Løft den højere, og der kommer mindre lys tilbage, selv fra hvidt papir. Det er derfor, linjefølgende robotter monterer sensorerne lavt, lige over jorden.
