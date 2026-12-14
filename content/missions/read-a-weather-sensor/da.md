## title

Aflæs en vejrsensor

## summary

En DHT11 eller DHT22 måler temperatur og luftfugtighed og sender dem til et print på en enkelt ledning.

## complete

Din vejrsensor virker. DHT'en sender printet et kort udbrud af pulser på sin DATA-ledning, som rummer temperaturen og luftfugtigheden. Printet skriver dem ud hvert andet sekund. Når temperaturen går over 28 °C, tænder programmet LED'en. En DHT22 er mere nøjagtig end en DHT11.

## step:add-sensor

Tilføj en **DHT22**-sensor. En **DHT11** gør det samme job. Dens VCC går til printets **5V**-ben og dens GND ved den sorte ledning. Dens DATA går til printets **D2**-ben.

## step:warm-the-air

Tryk på **Kør** og åbn **Serial-monitor**. Printet skriver temperaturen og luftfugtigheden ud. Markér sensoren og hæv **Temperatur** til 30 °C. LED'en tænder.

## tip:warm-the-air

Tryk på **Kør**, markér så sensoren og hæv **Temperatur**.

## hint:needs-sensor

Træk en **DHT22** eller **DHT11** fra skuffen **Dele**.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:vcc-not-to-5v

Sensorens VCC skal dele kolonne med printets **5V**-ben.

## hint:gnd-not-to-minus

Sensorens GND skal dele kolonne med den sorte ledning.

## hint:data-not-on-d2

Sensorens DATA skal dele kolonne med printets **D2**-ben.

## hint:no-reading

Printet har ikke skrevet nogen måling ud. Tryk på **Kør**, vent nogle sekunder og tjek de tre ledninger.

## hint:led-lit

LED'ens strøm er ikke rigtig endnu.

## hint:air-still-cool

LED'en er mørk. Markér sensoren og hæv **Temperatur** over 28 °C, mens kredsløbet kører.

## deeper:dht11-or-dht22

DHT11 giver hele grader fra 0 til 50 °C og luftfugtighed fra 20 til 90 %. DHT22 giver tiendedele af en grad fra −40 til 80 °C og luftfugtighed fra 0 til 100 %. Begge skal bruge to sekunder mellem målingerne. Deres programmer bruger det samme bibliotek, men du fortæller det, hvilken en du har.
