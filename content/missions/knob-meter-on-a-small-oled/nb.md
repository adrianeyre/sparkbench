## title

Knottmåler på en liten OLED

## summary

En knott setter et tall fra 0 til 1023. Vis det på en smal OLED som bare er 32 punkter høy, med en stolpe som fylles tilsvarende.

## complete

Den lille skjermen følger knotten. Enhver OLED på denne koblingen ville virket: de deler alle fire ledninger, strøm, jord, SCL og SDA, og programmet velger skjermstørrelsen.

## step:add-oled

Kortet har et **C**-program, og en knott er allerede koblet til **A0**. Velg kortet for å lese programmet.

Legg til en **OLED-skjerm (128×32)**. Enhver liten OLED fra skuffen **Deler** går, men bruk denne. Koble **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:turn-it

Trykk **Kjør**. Tallet og stolpen følger knotten. Vri knotten helt opp: stolpen fyller skjermen.

## tip:turn-it

Trykk **Kjør**, og vri deretter knotten opp.

## hint:needs-oled

Dra en **OLED-skjerm (128×32)** fra skuffen **Deler**.

## hint:oled-not-wired

OLED-en trenger fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:oled-blank

Skjermen viser ingenting ennå. Sjekk at **SDA** og **SCL** ikke er byttet om, og trykk så **Kjør**.

## deeper:sizes

128×32 OLED-en har 128 punkter på tvers og 32 nedover: halvparten så høy som den vanlige 128×64. Den bruker samme brikke og de samme fire ledningene. Bare programmet endres: det sier 32 i stedet for 64.
