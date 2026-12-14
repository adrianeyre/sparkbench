## title

Vind de fout op het bord

## summary

Elk bord laat een led branden vanaf zijn eigen 3,3 V- of 5 V-pin. Zoek uit wat er mis is.

## question:uno-led-backwards

Een bord in Uno-stijl voedt een led vanaf zijn 5V-pin. De led blijft donker. Waarom?

## hint:uno-led-backwards

Controleer welke kant de led op zit.

## explain:uno-led-backwards

Een led laat stroom maar één kant op door. Het lange pootje (de anode) moet naar de 5V-pin wijzen. Draai hem om en hij gaat branden.

## question:pico-w-loose-resistor

Een bord in Pico W-stijl voedt een led vanaf zijn 3V3-pin. De led blijft donker. Wat is er mis?

## hint:pico-w-loose-resistor

Kijk waar de pootjes van de weerstand naartoe gaan.

## explain:pico-w-loose-resistor

Eén pootje van de weerstand zit in een kolom helemaal alleen, dus het verbindt niets. Met een gat in de lus loopt er geen stroom. Duw het pootje in dezelfde kolom als de draad van de 3V3-pin.

## question:esp32-s3-tiny-resistor

Een bord in ESP32-S3-stijl voedt een groene led vanaf zijn 3V3-pin via een piepkleine weerstand. Wat gaat er mis?

## hint:esp32-s3-tiny-resistor

Hoeveel weerstand heeft de led om zijn stroom te beperken?

## explain:esp32-s3-tiny-resistor

Een weerstand van 1 Ω beperkt de stroom bijna niet. De led neemt veel meer dan hij aankan en brandt door. Een paar honderd ohm houdt hem veilig.

## question:nodemcu-led-short

Een bord in NodeMCU-stijl voedt een led vanaf zijn 3V3-pin. De led blijft donker. Wat is er mis?

## hint:nodemcu-led-short

Kijk naar de pootjes van de led.

## explain:nodemcu-led-short

Het korte pootje van de led zit in een kolom helemaal alleen, dus het verbindt niets en de lus is verbroken. Duw het in dezelfde kolom als de GND-draad van het bord.
