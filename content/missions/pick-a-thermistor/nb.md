## title

Velg en termistor

## summary

Motstanden i en NTC-termistor synker når den blir varm. Sett en inn i en spenningsdeler og se spenningen dens falle.

## complete

Termometeret ditt virker. Ved 25 °C er termistoren på 4,7 kΩ like stor som motstanden over den, så hver av dem tar halvparten av 5 V. Når den varmes opp til 80 °C, synker motstanden til omtrent 600 Ω, så den tar bare en liten del av spenningen. En termistor på 10 kΩ ville gjort samme jobb med en annen motstand.

## step:add-thermistor

Sett inn en **NTC-termistor** under motstanden på 4,7 kΩ. Hvilken som helst duger: **Termistor**, **NTC-termistor (100 kΩ)** eller **NTC-termistor (4,7 kΩ)**. Det ene benet går ved motstanden og det andre ved den svarte ledningen. Trykk på **Kjør**. Ved 25 °C er den like stor som motstanden, så midten er på omtrent 2,5 V.

## step:warm-up

Velg termistoren og øk **Temperatur** til 80 °C. Motstanden synker, så midtspenningen faller under 1 V.

## tip:warm-up

Velg termistoren, og skyv så **Temperatur** opp mens kretsen kjører.

## hint:needs-thermistor

Dra en **NTC-termistor** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:thermistor-not-at-top

Det ene termistorbenet må dele kolonne med den frie enden av motstanden på 4,7 kΩ.

## hint:thermistor-not-to-minus

Det andre termistorbenet må dele kolonne med den svarte ledningen.

## hint:mid-voltage

Midtspenningen er ikke riktig ennå. Sjekk begge termistorbena.

## hint:mid-warm

Midtspenningen er ikke lav nok ennå.

## hint:still-cool

Midtspenningen er fortsatt høy. Velg termistoren og øk **Temperatur** til 80 °C.

## deeper:beta-value

Motstanden i en termistor følger en kurve som bestemmes av **beta**-verdien. For den på 4,7 kΩ er beta omtrent 3950 K. Den på 100 kΩ har en beta på omtrent 4250 K. Varm den opp, og motstanden synker raskt først, så saktere.
