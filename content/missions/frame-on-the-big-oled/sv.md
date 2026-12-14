## title

En ram på den stora OLED:en

## summary

Den 1,3 tum stora OLED:en ser ut som de små, men har ett annat chip inuti. Koppla den och rita en ram, en cirkel och en etikett.

## complete

Bilden sitter i mitten. Skärmen har ett SH1106-chip, så programmet använder SH1106-biblioteket. Det äldre biblioteket skulle rita samma bild lite förskjuten åt ena sidan.

## step:add-oled

Kortet har ett **C**-program som ritar en ram och en cirkel. Markera kortet för att läsa det.

Lägg till **OLED-skärm 1,3" (SH1106)**. Koppla **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## step:run-it

Tryck på **Kör**. Ramen passar skärmen, med cirkeln och ordet **SH1106** i mitten.

## tip:run-it

Tryck på **Kör** och titta på OLED:en.

## hint:needs-oled

Dra en **OLED-skärm 1,3" (SH1106)** från lådan **Delar**.

## hint:oled-not-wired

OLED-skärmen behöver fyra kablar: **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## hint:oled-blank

Skärmen visar ingen etikett än. Kontrollera att **SDA** och **SCL** inte är ombytta och tryck sedan på **Kör**.

## deeper:chips

SSD1306-chippet har 128 kolumner minne. SH1106 har 132, och skärmen visar de mittersta 128. Ett program för fel chip börjar två kolumner för tidigt, så bilden förskjuts. Därför nämner programmet sitt chip.
