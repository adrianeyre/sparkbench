<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

En Pico-vejrskærm i Python

## summary

Byg en lille vejrskærm: et Python-program på boardet i Pico-stil læser en DHT22 og viser målingen på en OLED-skærm.

## complete

Din vejrskærm virker. En sensor, en skærm og et par linjer Python: sådan viser en termostat derhjemme dig, hvordan der er i rummet.

## step:add-sensor

**Boardet i Pico-stil** har et **Python**-program indlæst. Vælg boardet for at læse det. Hvert andet sekund spørger det en **DHT22** om temperaturen og luftfugtigheden (hvor fugtig luften er) og tegner dem så på en skærm.

Tilføj først en **DHT22**. Forbind dens **VCC** med **3V3**, dens **DATA** med **GP15** og dens **GND** med **GND**.

## step:add-screen

Tilføj nu **OLED-skærmen**. Den taler over **I2C**: to ledninger, **SDA** til data og **SCL** til uret. Forbind **GND** med **GND**, **VCC** med **3V3**, **SCL** med **GP5** og **SDA** med **GP4**.

## step:run-it

Tryk på **Kør**. Efter et øjeblik viser skærmen temperaturen og luftfugtigheden. Vælg DHT22'en, og skift dens **Temperatur**: skærmen følger med to sekunder senere.

## tip:run-it

Tryk på **Kør**, og hold øje med OLED-skærmen.

## hint:sensor-not-wired

DHT22'en har tre ledninger, der skal forbindes: **VCC** til **3V3**, **DATA** til **GP15** og **GND** til **GND**. Dens tredje ben forbliver tomt.

## hint:screen-not-wired

Skærmen skal have fire ledninger: **GND** til **GND**, **VCC** til **3V3**, **SCL** til **GP5** og **SDA** til **GP4**. Tjek, at SDA og SCL ikke er byttet om.

## hint:screen-blank

Skærmen viser ingen måling endnu. Lad den køre et øjeblik. Hvis den bliver ved med at være tom, så læs fejlen under koden: den nævner den linje, der fejlede.

## deeper:one-wire

DHT22'en sender hele sin måling ned ad én DATA-ledning: 40 bit, lavet af korte og lange pulser. `sensor.measure()` beder om en måling og afkoder pulserne. Sensoren skal have cirka to sekunder mellem målingerne, så programmet sover i to sekunder.

## deeper:i2c

Med I2C kan mange komponenter dele de samme to ledninger. Hver har en adresse, og skærmen svarer på 0x3C. Programmet nævner den aldrig: `SSD1306_I2C` bruger 0x3C, medmindre du giver den en anden.
