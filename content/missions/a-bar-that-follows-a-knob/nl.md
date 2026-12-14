## title

Een balk die een knop volgt

## summary

Een strip van 8 adresseerbare leds vormt een staafdiagram. Hoe verder je de knop draait, hoe meer leds er branden.

## complete

De balk volgt de knop. De strip is een lange ketting leds aan één datadraad. Langere strips werken op dezelfde manier, maar ze hebben veel meer stroom nodig uit de voeding.

## step:add-strip

Een usb-voeding geeft 5 V aan de rode rail, en een knop is al aangesloten op **A0**. Het board heeft een **C**-programma dat een balk laat branden. Selecteer het board om het te lezen.

Voeg de **RGB-ledstrip** toe, met een **weerstand van 330 Ω** van **D6** naar zijn **DIN**. Voeg een **condensator van 1000 µF** toe over de rails. Sluit **VCC** van de strip aan op **+** en **GND** op **−**.

## step:turn-it

Druk op **Start**. Met de knop in het midden brandt ongeveer de helft van de leds als een groene balk. Draai de knop omhoog en omlaag: de balk groeit en krimpt.

## tip:turn-it

Druk op **Start** en draai dan aan de knop.

## hint:needs-strip

Sleep een **RGB-ledstrip** uit de la **Onderdelen**.

## hint:strip-not-powered

De strip heeft **VCC** nodig op de rode **+**-rail en **GND** op de blauwe **−**-rail.

## hint:needs-capacitor

Voeg een **condensator van 1000 µF** toe over de rails: **+** naar **+**, **−** naar **−**.

## hint:strip-dark

Er branden te weinig leds. Controleer of de middelste pin van de knop naar **A0** gaat. Controleer of de **weerstand van 330 Ω** van **D6** naar **DIN** loopt, niet naar **DOUT**.

## deeper:current

Elke led kan bij volledig wit ongeveer 60 mA opnemen. Acht leds kunnen bijna een halve ampère opnemen, en een strip van 60 leds kan 3,6 A opnemen. Het programma stelt een lage helderheid in, en lange strips hebben hun eigen voeding nodig, niet het board.
