## title

UV-licht meten

## summary

Een VEML6070 meet ultraviolet licht, het soort dat de huid verbrandt. Een bord leest hem uit via I2C.

## complete

Je UV-meter werkt. De VEML6070 stuurt een getal naar het bord via I2C. Hoe groter de UV-index, hoe groter het getal. De module heeft geen eigen pull-upweerstanden, dus twee weerstanden van 4,7 kΩ houden SDA en SCL hoog.

## step:add-uv

Voeg een **UV-sensor (VEML6070)** toe. Zijn VIN gaat naar de **5V**-pin van het bord en zijn GND bij de zwarte draad. Zijn SDA gaat naar **A4** en zijn SCL naar **A5**, bij de twee weerstanden van 4,7 kΩ.

## step:read-uv

Druk op **Start** en open de **Seriële monitor**. Het bord print het UV-lichtniveau. Selecteer dan de sensor en verhoog de **UV-index** naar 11. Het niveau stijgt.

## tip:read-uv

Druk op **Start**, selecteer dan de sensor en verhoog de **UV-index**.

## hint:needs-uv

Sleep een **UV-sensor (VEML6070)** uit de lade **Onderdelen**.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:vin-not-to-5v

De VIN van de sensor moet in dezelfde kolom zitten als de **5V**-pin van het bord.

## hint:gnd-not-to-minus

De GND van de sensor moet in dezelfde kolom zitten als de zwarte draad.

## hint:sda-not-on-a4

De SDA van de sensor moet in dezelfde kolom zitten als de **A4**-pin van het bord.

## hint:scl-not-on-a5

De SCL van de sensor moet in dezelfde kolom zitten als de **A5**-pin van het bord.

## hint:no-reading

Het bord heeft geen UV-meting geprint. Druk op **Start** en controleer de draden van de sensor.

## hint:uv-not-raised

Het niveau is niet gestegen. Selecteer de sensor en verhoog de **UV-index** naar 11 terwijl de schakeling loopt.

## deeper:uv-index

De UV-index loopt van 0 tot 11 of meer. Tot 2 is laag. Van 3 tot 5 is matig: smeer zonnebrandcrème. Van 8 tot 10 is zeer hoog. De sensor ziet alleen UV-licht, dus een raam dat UV tegenhoudt verbergt de zon voor hem.
