## title

Läs av en vädersensor

## summary

En DHT11 eller DHT22 mäter temperatur och luftfuktighet och skickar dem till ett kort på en enda tråd.

## complete

Din vädersensor fungerar. DHT:n skickar kortet en kort skur av pulser på sin DATA-tråd, som innehåller temperaturen och luftfuktigheten. Kortet skriver ut dem varannan sekund. När temperaturen går över 28 °C tänder programmet lysdioden. En DHT22 är noggrannare än en DHT11.

## step:add-sensor

Lägg till en **DHT22**-sensor. En **DHT11** gör samma jobb. Dess VCC går till kortets **5V**-stift och dess GND vid den svarta kabeln. Dess DATA går till kortets **D2**-stift.

## step:warm-the-air

Tryck på **Kör** och öppna **Seriemonitor**. Kortet skriver ut temperaturen och luftfuktigheten. Markera sensorn och höj **Temperatur** till 30 °C. Lysdioden tänds.

## tip:warm-the-air

Tryck på **Kör**, markera sedan sensorn och höj **Temperatur**.

## hint:needs-sensor

Dra en **DHT22** eller **DHT11** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:vcc-not-to-5v

Sensorns VCC måste dela kolumn med kortets **5V**-stift.

## hint:gnd-not-to-minus

Sensorns GND måste dela kolumn med den svarta kabeln.

## hint:data-not-on-d2

Sensorns DATA måste dela kolumn med kortets **D2**-stift.

## hint:no-reading

Kortet har inte skrivit ut någon avläsning. Tryck på **Kör**, vänta några sekunder och kontrollera de tre kablarna.

## hint:led-lit

Strömmen i lysdioden stämmer inte ännu.

## hint:air-still-cool

Lysdioden är mörk. Markera sensorn och höj **Temperatur** över 28 °C medan kretsen går.

## deeper:dht11-or-dht22

DHT11 ger hela grader, från 0 till 50 °C, och luftfuktighet från 20 till 90 %. DHT22 ger tiondels grader, från −40 till 80 °C, och luftfuktighet från 0 till 100 %. Båda behöver två sekunder mellan avläsningarna. Deras program använder samma bibliotek, men du talar om för det vilken du har.
