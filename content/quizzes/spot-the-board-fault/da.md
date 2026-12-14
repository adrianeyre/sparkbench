## title

Find fejlen på boardet

## summary

Hvert board tænder en LED fra sin egen 3,3 V- eller 5 V-pin. Find ud af, hvad der er galt.

## question:uno-led-backwards

Et Uno-lignende board forsyner en LED fra sin 5V-pin. LED'en forbliver mørk. Hvorfor?

## hint:uno-led-backwards

Tjek, hvilken vej LED'en vender.

## explain:uno-led-backwards

En LED lader kun strøm igennem én vej. Det lange ben (anoden) skal vende mod 5V-pinnen. Vend den om, så lyser den.

## question:pico-w-loose-resistor

Et Pico W-lignende board forsyner en LED fra sin 3V3-pin. LED'en forbliver mørk. Hvad er der galt?

## hint:pico-w-loose-resistor

Se på, hvor modstandens ben sidder.

## explain:pico-w-loose-resistor

Det ene ben på modstanden sidder i en kolonne for sig selv, så det er ikke forbundet til noget. Med et hul i kredsløbet løber der ingen strøm. Skub benet ind i samme kolonne som ledningen fra 3V3-pinnen.

## question:esp32-s3-tiny-resistor

Et ESP32-S3-lignende board forsyner en grøn LED fra sin 3V3-pin gennem en lillebitte modstand. Hvad går galt?

## hint:esp32-s3-tiny-resistor

Hvor meget modstand har LED'en til at begrænse strømmen?

## explain:esp32-s3-tiny-resistor

En modstand på 1 Ω begrænser næsten ikke strømmen. LED'en tager langt mere, end den kan tåle, og brænder af. Nogle hundrede ohm holder den sikker.

## question:nodemcu-led-short

Et NodeMCU-lignende board forsyner en LED fra sin 3V3-pin. LED'en forbliver mørk. Hvad er der galt?

## hint:nodemcu-led-short

Se på LED'ens ben.

## explain:nodemcu-led-short

LED'ens korte ben sidder i en kolonne for sig selv, så det er ikke forbundet til noget, og kredsløbet er brudt. Skub det ind i samme kolonne som ledningen fra boardets GND.
