## title

Mät UV-ljus

## summary

En VEML6070 mäter ultraviolett ljus, den sorten som bränner huden. Ett kort läser av den över I2C.

## complete

Din UV-mätare fungerar. VEML6070 skickar ett tal till kortet över I2C. Ju större UV-index, desto större tal. Modulen har inga egna pull-up-motstånd, så två 4,7 kΩ-motstånd håller SDA och SCL höga.

## step:add-uv

Lägg till en **UV-sensor (VEML6070)**. Dess VIN går till kortets **5V**-stift och dess GND vid den svarta kabeln. Dess SDA går till **A4** och dess SCL till **A5**, vid de två 4,7 kΩ-motstånden.

## step:read-uv

Tryck på **Kör** och öppna **Seriemonitor**. Kortet skriver ut UV-ljusnivån. Markera sedan sensorn och höj **UV-index** till 11. Nivån stiger.

## tip:read-uv

Tryck på **Kör**, markera sedan sensorn och höj **UV-index**.

## hint:needs-uv

Dra en **UV-sensor (VEML6070)** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:vin-not-to-5v

Sensorns VIN måste dela kolumn med kortets **5V**-stift.

## hint:gnd-not-to-minus

Sensorns GND måste dela kolumn med den svarta kabeln.

## hint:sda-not-on-a4

Sensorns SDA måste dela kolumn med kortets **A4**-stift.

## hint:scl-not-on-a5

Sensorns SCL måste dela kolumn med kortets **A5**-stift.

## hint:no-reading

Kortet har inte skrivit ut någon UV-avläsning. Tryck på **Kör** och kontrollera kablarna från sensorn.

## hint:uv-not-raised

Nivån har inte stigit. Markera sensorn och höj **UV-index** till 11 medan kretsen går.

## deeper:uv-index

UV-index går från 0 till 11 eller mer. Upp till 2 är lågt. Från 3 till 5 är måttligt: använd solkräm. Från 8 till 10 är mycket högt. Sensorn ser bara UV-ljus, så ett fönster som blockerar UV döljer solen för den.
