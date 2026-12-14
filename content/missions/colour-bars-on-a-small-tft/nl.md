## title

Kleurbalken op een klein TFT

## summary

Het TFT van 1,8 inch toont kleur. Sluit het aan en teken drie balken: rood, groen en blauw.

## complete

Drie kleurbalken. Elke stip krijgt 16 bits: vijf voor rood, zes voor groen en vijf voor blauw. Elk klein TFT met deze bedrading doet hetzelfde werk, en alleen de bibliotheek van het Programma verandert.

## step:add-power

Het bord heeft een **C**-Programma dat de balken tekent. Selecteer het bord om het te lezen.

Voeg het **1,8"-TFT** toe. Elk TFT uit de la **Onderdelen** heeft dezelfde pinnen, maar gebruik dit. Verbind **GND** met **GND**. Verbind **VCC** en **LED** (de achtergrondverlichting) met **5V**. Dan de vijf signaaldraden. **SCK** gaat naar **D13** en **MOSI** naar **D11**. **CS** gaat naar **D10**, **DC** naar **D9** en **RESET** naar **D8**.

## step:run-it

Druk op **Start**. Drie kleurbalken verschijnen: rood, groen en blauw.

## tip:run-it

Druk op **Start** en kijk naar het TFT.

## hint:needs-tft

Sleep een **1,8"-TFT** uit de la **Onderdelen**.

## hint:tft-not-powered

Het TFT heeft **GND** op **GND** nodig, en **VCC** en **LED** allebei op **5V**.

## hint:tft-not-wired

Controleer de vijf signaaldraden: **SCK** naar **D13**, **MOSI** naar **D11**, **CS** naar **D10**, **DC** naar **D9** en **RESET** naar **D8**.

## hint:tft-blank

Het scherm toont nog geen balken. Controleer of **SCK** en **MOSI** niet verwisseld zijn en druk dan op **Start**.

## deeper:rgb565

Een kleurstip is 16 bits: 5 voor rood, 6 voor groen en 5 voor blauw. Groen krijgt de extra bit omdat onze ogen groentinten het best kunnen onderscheiden. Dat geeft 65.536 kleuren.
