## title

Hitta felet på kortet

## summary

Varje kort tänder en lysdiod från sin egen 3,3 V- eller 5 V-stift. Hitta vad som är fel.

## question:uno-led-backwards

Ett Uno-liknande kort matar en lysdiod från sitt 5V-stift. Lysdioden förblir mörk. Varför?

## hint:uno-led-backwards

Kolla åt vilket håll lysdioden sitter.

## explain:uno-led-backwards

En lysdiod släpper bara igenom ström åt ett håll. Dess långa ben (anoden) måste vända mot 5V-stiftet. Vänd på den, så lyser den.

## question:pico-w-loose-resistor

Ett Pico W-liknande kort matar en lysdiod från sitt 3V3-stift. Lysdioden förblir mörk. Vad är fel?

## hint:pico-w-loose-resistor

Titta på vart motståndets ben går.

## explain:pico-w-loose-resistor

Ena benet på motståndet sitter i en kolumn för sig själv, så det kopplar ihop ingenting. Med ett hål i kretsen flyter ingen ström. Tryck in benet i samma kolumn som kabeln från 3V3-stiftet.

## question:esp32-s3-tiny-resistor

Ett ESP32-S3-liknande kort matar en grön lysdiod från sitt 3V3-stift genom ett pytteliten motstånd. Vad går fel?

## hint:esp32-s3-tiny-resistor

Hur mycket resistans har lysdioden för att begränsa sin ström?

## explain:esp32-s3-tiny-resistor

Ett motstånd på 1 Ω begränsar nästan inte strömmen alls. Lysdioden tar långt mer än den tål och brinner upp. Några hundra ohm håller den säker.

## question:nodemcu-led-short

Ett NodeMCU-liknande kort matar en lysdiod från sitt 3V3-stift. Lysdioden förblir mörk. Vad är fel?

## hint:nodemcu-led-short

Titta på lysdiodens ben.

## explain:nodemcu-led-short

Lysdiodens korta ben sitter i en kolumn för sig själv, så det kopplar ihop ingenting och kretsen är bruten. Tryck in det i samma kolumn som kabeln från kortets GND.
