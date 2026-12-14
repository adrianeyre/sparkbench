## title

Finn feilen på kortet

## summary

Hvert kort lyser en LED fra sin egen 3,3 V- eller 5 V-pinne. Finn ut hva som er galt.

## question:uno-led-backwards

Et Uno-lignende kort mater en LED fra 5V-pinnen. LED-en forblir mørk. Hvorfor?

## hint:uno-led-backwards

Sjekk hvilken vei LED-en sitter.

## explain:uno-led-backwards

En LED slipper bare strøm gjennom én vei. Det lange beinet (anoden) må vende mot 5V-pinnen. Snu den, så lyser den.

## question:pico-w-loose-resistor

Et Pico W-lignende kort mater en LED fra 3V3-pinnen. LED-en forblir mørk. Hva er galt?

## hint:pico-w-loose-resistor

Se på hvor beina til motstanden går.

## explain:pico-w-loose-resistor

Det ene beinet på motstanden står i en kolonne for seg selv, så det er ikke koblet til noe. Med et hull i kretsen går det ingen strøm. Skyv beinet inn i samme kolonne som ledningen fra 3V3-pinnen.

## question:esp32-s3-tiny-resistor

Et ESP32-S3-lignende kort mater en grønn LED fra 3V3-pinnen gjennom en bitteliten motstand. Hva går galt?

## hint:esp32-s3-tiny-resistor

Hvor mye motstand har LED-en for å begrense strømmen?

## explain:esp32-s3-tiny-resistor

En motstand på 1 Ω begrenser nesten ikke strømmen. LED-en tar langt mer enn den tåler, og brenner ut. Noen hundre ohm holder den trygg.

## question:nodemcu-led-short

Et NodeMCU-lignende kort mater en LED fra 3V3-pinnen. LED-en forblir mørk. Hva er galt?

## hint:nodemcu-led-short

Se på beina til LED-en.

## explain:nodemcu-led-short

Det korte beinet på LED-en står i en kolonne for seg selv, så det er ikke koblet til noe, og kretsen er brutt. Skyv det inn i samme kolonne som ledningen fra GND på kortet.
