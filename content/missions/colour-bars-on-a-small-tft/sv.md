## title

Färgstaplar på en liten TFT

## summary

Den 1,8 tum stora TFT:n visar färg. Koppla in den och rita tre staplar: röd, grön och blå.

## complete

Tre färgstaplar. Varje punkt får 16 bitar: fem för rött, sex för grönt och fem för blått. Vilken liten TFT som helst med den här kopplingen gör samma jobb, och bara Programmets bibliotek ändras.

## step:add-power

Kortet har ett **C**-Program som ritar staplarna. Markera kortet för att läsa det.

Lägg till **1,8" TFT**. Alla TFT:er från lådan **Delar** har samma pins, men använd den här. Koppla **GND** till **GND**. Koppla **VCC** och **LED** (bakgrundsbelysningen) till **5V**. Sedan de fem signalkablarna. **SCK** går till **D13** och **MOSI** till **D11**. **CS** går till **D10**, **DC** till **D9** och **RESET** till **D8**.

## step:run-it

Tryck på **Kör**. Tre färgstaplar visas: röd, grön och blå.

## tip:run-it

Tryck på **Kör** och titta på TFT:n.

## hint:needs-tft

Dra en **1,8" TFT** från lådan **Delar**.

## hint:tft-not-powered

TFT:n behöver **GND** på **GND**, och både **VCC** och **LED** på **5V**.

## hint:tft-not-wired

Kontrollera de fem signalkablarna: **SCK** till **D13**, **MOSI** till **D11**, **CS** till **D10**, **DC** till **D9** och **RESET** till **D8**.

## hint:tft-blank

Skärmen visar inga staplar än. Kontrollera att **SCK** och **MOSI** inte är ombytta och tryck sedan på **Kör**.

## deeper:rgb565

En färgpunkt är 16 bitar: 5 för rött, 6 för grönt och 5 för blått. Grönt får den extra biten eftersom våra ögon är bäst på att skilja gröna nyanser åt. Det ger 65 536 färger.
