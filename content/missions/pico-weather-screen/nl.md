<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Een Pico-weerscherm in Python

## summary

Bouw een klein weerscherm: een Python-programma op het Pico-achtige bord leest een DHT22 en tekent de meting op een OLED-scherm.

## complete

Je weerscherm werkt. Een sensor, een scherm en een paar regels Python: zo laat een thermostaat thuis je zien hoe het in de kamer is.

## step:add-sensor

Op het **Pico-achtige bord** staat een programma in **Python**. Selecteer het bord om het te lezen. Elke twee seconden vraagt het een **DHT22** om de temperatuur en de luchtvochtigheid (hoe vochtig de lucht is). Daarna tekent het ze op een scherm.

Voeg eerst de **DHT22** toe. Verbind zijn **VCC** met **3V3**, zijn **DATA** met **GP15** en zijn **GND** met **GND**.

## step:add-screen

Voeg nu het **OLED-scherm** toe. Het praat via **I2C**: twee draden, **SDA** voor de data en **SCL** voor de klok. Verbind **GND** met **GND**, **VCC** met **3V3**, **SCL** met **GP5** en **SDA** met **GP4**.

## step:run-it

Druk op **Start**. Na een moment toont het scherm de temperatuur en de luchtvochtigheid. Selecteer de DHT22 en verander zijn **Temperatuur**: twee seconden later volgt het scherm.

## tip:run-it

Druk op **Start** en kijk naar het OLED-scherm.

## hint:sensor-not-wired

De DHT22 heeft drie draden nodig: **VCC** naar **3V3**, **DATA** naar **GP15** en **GND** naar **GND**. Zijn derde pin blijft leeg.

## hint:screen-not-wired

Het scherm heeft vier draden nodig: **GND** naar **GND**, **VCC** naar **3V3**, **SCL** naar **GP5** en **SDA** naar **GP4**. Kijk of SDA en SCL niet zijn omgewisseld.

## hint:screen-blank

Het scherm toont nog geen meting. Laat het nog even lopen. Blijft het leeg, lees dan de fout onder de code: die noemt de regel die misging.

## deeper:one-wire

De DHT22 stuurt zijn hele meting over één DATA-draad: 40 bits, gemaakt van korte en lange pulsen. `sensor.measure()` vraagt om een meting en ontcijfert de pulsen. De sensor heeft ongeveer twee seconden nodig tussen twee metingen, dus het programma slaapt twee seconden.

## deeper:i2c

Met I2C kunnen veel onderdelen dezelfde twee draden delen. Elk onderdeel heeft een adres, en het scherm luistert naar 0x3C. Het programma noemt dat adres nooit: `SSD1306_I2C` gebruikt 0x3C, tenzij je een ander opgeeft.
