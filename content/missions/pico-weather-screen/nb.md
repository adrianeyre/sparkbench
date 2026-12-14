<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

En Pico-værskjerm i Python

## summary

Bygg en liten værskjerm: et Python-program på kortet i Pico-stil leser en DHT22 og viser målingen på en OLED-skjerm.

## complete

Værskjermen din virker. En sensor, en skjerm og noen få linjer Python: slik viser en termostat hjemme deg hvordan rommet er.

## step:add-sensor

**Kortet i Pico-stil** har et **Python**-program lastet inn. Velg kortet for å lese det. Hvert annet sekund spør det en **DHT22** om temperaturen og luftfuktigheten (hvor fuktig lufta er), og så viser det dem på en skjerm.

Legg først til **DHT22**. Koble **VCC** til **3V3**, **DATA** til **GP15** og **GND** til **GND**.

## step:add-screen

Legg nå til **OLED-skjermen**. Den snakker over **I2C**: to ledninger, **SDA** for data og **SCL** for klokka. Koble **GND** til **GND**, **VCC** til **3V3**, **SCL** til **GP5** og **SDA** til **GP4**.

## step:run-it

Trykk **Kjør**. Etter et øyeblikk viser skjermen temperaturen og luftfuktigheten. Velg DHT22 og endre **Temperatur**: skjermen følger etter to sekunder senere.

## tip:run-it

Trykk **Kjør** og følg med på OLED-skjermen.

## hint:sensor-not-wired

DHT22 har tre ledninger som skal kobles: **VCC** til **3V3**, **DATA** til **GP15** og **GND** til **GND**. Den tredje pinnen er tom.

## hint:screen-not-wired

Skjermen trenger fire ledninger: **GND** til **GND**, **VCC** til **3V3**, **SCL** til **GP5** og **SDA** til **GP4**. Sjekk at SDA og SCL ikke er byttet om.

## hint:screen-blank

Skjermen viser ingen måling ennå. La den kjøre et øyeblikk til. Hvis den fortsatt er tom, les feilen under koden: den sier hvilken linje som feilet.

## deeper:one-wire

DHT22 sender hele målingen sin på én DATA-ledning: 40 bit, laget av korte og lange pulser. `sensor.measure()` ber om en måling og tolker pulsene. Sensoren trenger omtrent to sekunder mellom hver måling, så programmet venter i to sekunder.

## deeper:i2c

Med I2C kan mange komponenter dele de samme to ledningene. Hver av dem har en adresse, og skjermen svarer på 0x3C. Programmet nevner den aldri: `SSD1306_I2C` bruker 0x3C hvis du ikke gir den en annen.
