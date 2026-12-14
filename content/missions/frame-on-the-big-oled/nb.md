## title

En ramme på den store OLED-en

## summary

Den 1,3 tommer store OLED-en ser ut som de små, men har en annen brikke inni. Koble den til og tegn en ramme, en sirkel og en etikett.

## complete

Bildet sitter i midten. Skjermen har en SH1106-brikke, så programmet bruker SH1106-biblioteket. Det eldre biblioteket ville tegnet det samme bildet litt forskjøvet til den ene siden.

## step:add-oled

Kortet har et **C**-program som tegner en ramme og en sirkel. Velg kortet for å lese det.

Legg til **OLED-skjerm 1,3" (SH1106)**. Koble **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:run-it

Trykk på **Kjør**. Rammen passer til skjermen, med sirkelen og ordet **SH1106** i midten.

## tip:run-it

Trykk på **Kjør** og se på OLED-en.

## hint:needs-oled

Dra en **OLED-skjerm 1,3" (SH1106)** fra skuffen **Deler**.

## hint:oled-not-wired

OLED-en trenger fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:oled-blank

Skjermen viser ingen etikett ennå. Sjekk at **SDA** og **SCL** ikke er byttet om, og trykk så på **Kjør**.

## deeper:chips

SSD1306-brikken har 128 kolonner med minne. SH1106 har 132, og skjermen viser de midterste 128. Et program for feil brikke starter to kolonner for tidlig, så bildet forskyves. Det er derfor programmet nevner brikken sin.
