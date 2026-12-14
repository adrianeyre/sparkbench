## title

Een kader op de grote OLED

## summary

De OLED van 1,3 inch ziet eruit als de kleine, maar heeft een andere chip erin. Sluit hem aan en teken een kader, een cirkel en een label.

## complete

Het plaatje zit in het midden. Het scherm heeft een SH1106-chip, dus het programma gebruikt de SH1106-bibliotheek. De oudere bibliotheek zou hetzelfde plaatje een beetje naar één kant getekend hebben.

## step:add-oled

Het board heeft een **C**-programma dat een kader en een cirkel tekent. Selecteer het board om het te lezen.

Voeg het **OLED-scherm 1,3" (SH1106)** toe. Sluit **GND** aan op **GND**, **VCC** op **5V**, **SDA** op **A4** en **SCL** op **A5**.

## step:run-it

Druk op **Start**. Het kader past op het scherm, met de cirkel en het woord **SH1106** in het midden.

## tip:run-it

Druk op **Start** en kijk naar de OLED.

## hint:needs-oled

Sleep een **OLED-scherm 1,3" (SH1106)** uit de la **Onderdelen**.

## hint:oled-not-wired

De OLED heeft vier draden nodig: **GND** naar **GND**, **VCC** naar **5V**, **SDA** naar **A4** en **SCL** naar **A5**.

## hint:oled-blank

Het scherm toont nog geen label. Controleer of **SDA** en **SCL** niet verwisseld zijn en druk dan op **Start**.

## deeper:chips

De SSD1306-chip heeft 128 kolommen geheugen. De SH1106 heeft er 132, en het scherm toont de middelste 128. Een programma voor de verkeerde chip begint twee kolommen te vroeg, dus het plaatje verschuift. Daarom noemt het programma zijn chip.
