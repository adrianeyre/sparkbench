## title

En ramme på den store OLED

## summary

Den 1,3 tommer store OLED ligner de små, men den har en anden chip indeni. Forbind den, og tegn en ramme, en cirkel og en etiket.

## complete

Billedet sidder i midten. Skærmen har en SH1106-chip, så programmet bruger SH1106-biblioteket. Det ældre bibliotek ville tegne det samme billede lidt forskudt til den ene side.

## step:add-oled

Boardet har et **C**-program, der tegner en ramme og en cirkel. Vælg boardet for at læse det.

Tilføj **OLED-skærm 1,3" (SH1106)**. Forbind **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:run-it

Tryk på **Kør**. Rammen passer til skærmen, med cirklen og ordet **SH1106** i midten.

## tip:run-it

Tryk på **Kør** og se på OLED'en.

## hint:needs-oled

Træk **OLED-skærm 1,3" (SH1106)** fra skuffen **Dele**.

## hint:oled-not-wired

OLED'en skal have fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:oled-blank

Skærmen viser ingen etiket endnu. Tjek, at **SDA** og **SCL** ikke er byttet om, og tryk så på **Kør**.

## deeper:chips

SSD1306-chippen har 128 kolonner hukommelse. SH1106 har 132, og skærmen viser de midterste 128. Et program til den forkerte chip starter to kolonner for tidligt, så billedet rykker. Det er derfor, programmet nævner sin chip.
