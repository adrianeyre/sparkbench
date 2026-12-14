## title

Mål UV-lys

## summary

En VEML6070 måler ultrafiolett lys, den typen som svir huden. Et kort leser den over I2C.

## complete

UV-måleren din fungerer. VEML6070 sender et tall til kortet over I2C. Jo større UV-indeks, desto større tall. Modulen har ingen pull-up-motstander selv, så to 4,7 kΩ-motstander holder SDA og SCL høye.

## step:add-uv

Legg til en **UV-sensor (VEML6070)**. Dens VIN går til kortets **5V**-pinne og dens GND ved den svarte ledningen. Dens SDA går til **A4** og dens SCL til **A5**, ved de to 4,7 kΩ-motstandene.

## step:read-uv

Trykk på **Kjør** og åpne **Seriemonitor**. Kortet skriver ut UV-lysnivået. Velg så sensoren og øk **UV-indeks** til 11. Nivået stiger.

## tip:read-uv

Trykk på **Kjør**, velg så sensoren og øk **UV-indeks**.

## hint:needs-uv

Dra en **UV-sensor (VEML6070)** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:vin-not-to-5v

Sensorens VIN må dele kolonne med kortets **5V**-pinne.

## hint:gnd-not-to-minus

Sensorens GND må dele kolonne med den svarte ledningen.

## hint:sda-not-on-a4

Sensorens SDA må dele kolonne med kortets **A4**-pinne.

## hint:scl-not-on-a5

Sensorens SCL må dele kolonne med kortets **A5**-pinne.

## hint:no-reading

Kortet har ikke skrevet ut noen UV-måling. Trykk på **Kjør** og sjekk ledningene fra sensoren.

## hint:uv-not-raised

Nivået har ikke steget. Velg sensoren og øk **UV-indeks** til 11 mens kretsen kjører.

## deeper:uv-index

UV-indeksen går fra 0 til 11 eller mer. Opptil 2 er lavt. Fra 3 til 5 er moderat: bruk solkrem. Fra 8 til 10 er veldig høyt. Sensoren ser bare UV-lys, så et vindu som blokkerer UV skjuler solen for den.
