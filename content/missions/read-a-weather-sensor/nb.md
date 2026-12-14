## title

Les av en værsensor

## summary

En DHT11 eller DHT22 måler temperatur og luftfuktighet og sender dem til et kort på én enkelt ledning.

## complete

Værsensoren din fungerer. DHT-en sender kortet et kort utbrudd av pulser på DATA-ledningen sin, som inneholder temperaturen og luftfuktigheten. Kortet skriver dem ut hvert andre sekund. Når temperaturen går over 28 °C, tenner programmet LED-en. En DHT22 er mer nøyaktig enn en DHT11.

## step:add-sensor

Legg til en **DHT22**-sensor. En **DHT11** gjør samme jobb. Dens VCC går til kortets **5V**-pinne og dens GND ved den svarte ledningen. Dens DATA går til kortets **D2**-pinne.

## step:warm-the-air

Trykk på **Kjør** og åpne **Seriemonitor**. Kortet skriver ut temperaturen og luftfuktigheten. Velg sensoren og øk **Temperatur** til 30 °C. LED-en tennes.

## tip:warm-the-air

Trykk på **Kjør**, velg så sensoren og øk **Temperatur**.

## hint:needs-sensor

Dra en **DHT22** eller **DHT11** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:vcc-not-to-5v

Sensorens VCC må dele kolonne med kortets **5V**-pinne.

## hint:gnd-not-to-minus

Sensorens GND må dele kolonne med den svarte ledningen.

## hint:data-not-on-d2

Sensorens DATA må dele kolonne med kortets **D2**-pinne.

## hint:no-reading

Kortet har ikke skrevet ut noen måling. Trykk på **Kjør**, vent noen sekunder og sjekk de tre ledningene.

## hint:led-lit

Strømmen i LED-en er ikke riktig ennå.

## hint:air-still-cool

LED-en er mørk. Velg sensoren og øk **Temperatur** over 28 °C mens kretsen kjører.

## deeper:dht11-or-dht22

DHT11 gir hele grader, fra 0 til 50 °C, og luftfuktighet fra 20 til 90 %. DHT22 gir tideler av en grad, fra −40 til 80 °C, og luftfuktighet fra 0 til 100 %. Begge trenger to sekunder mellom målingene. Programmene deres bruker det samme biblioteket, men du forteller det hvilken du har.
