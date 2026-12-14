## title

Tæl vandflow

## summary

Det lille hjul i en vandflowsensor laver en puls for hver omdrejning. Et board tæller pulserne for at finde flowet.

## complete

Dit flowmeter virker. Vand drejer et hjul i YF-S201, og en sensor indeni laver én puls for hver omdrejning. Boardet tæller pulserne med et interrupt på ben 2. Det giver 7,5 pulser i sekundet for hver liter i minuttet, så boardet dividerer for at skrive flowet ud.

## step:add-led

**Vandflowsensoren (YF-S201)** sidder allerede på Værkbænken, forbundet til boardet: OUT til **D2**. Tilføj en rød **LED** og en 220 Ω-modstand for at vise strømmende vand. Modstanden går fra boardets **D13**-ben til LED'ens lange ben. Det korte ben går ved den sorte ledning.

## step:turn-on-the-tap

Tryk på **Kør**, og åbn **Serial-monitor**. Vælg sensoren, og skru op for **Vandflow** til 6 L/min. Boardet skriver flowet ud, og LED'en lyser, mens vandet løber.

## tip:turn-on-the-tap

Tryk på **Kør**, vælg derefter sensoren og skru op for **Vandflow**.

## hint:needs-led

Træk en **LED** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:out-not-on-d2

Sensorens OUT-ledning skal nå boardets **D2**-ben. Den er allerede forbundet: flyt den ikke.

## hint:led-not-on-d13

Modstanden og LED'en skal danne en kæde fra boardets **D13**-ben til den sorte ledning. LED'ens lange ben vender mod modstanden.

## hint:no-flow

Boardet har ikke talt 6 L/min endnu. Tryk på **Kør**, og vent et par sekunder.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:tap-closed

LED'en er mørk. Vælg sensoren, og skru op for **Vandflow**, mens kredsløbet kører.

## deeper:hall-wheel

En magnet sidder på hjulet inde i sensoren. En Hall-chip mærker den passere én gang for hver omdrejning og laver en puls. At tælle pulser er et job for et interrupt: boardet stopper et øjeblik det, det er i gang med, for at lægge en til.
