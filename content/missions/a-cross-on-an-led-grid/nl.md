## title

Een kruis op een led-raster

## summary

Een raster van 8×8 heeft 64 adresseerbare leds. Teken een rode en een blauwe diagonaal die samen een kruis vormen.

## complete

Het kruis is getekend. De 64 leds zitten in één lange ketting die heen en weer slingert, dus elke tweede rij loopt achterstevoren. Een kleine functie in het programma maakt van een x en een y de plek van de led in de ketting.

## step:add-grid

Een USB-voeding geeft 5 V aan de rode rail. Het bord heeft een **C**-programma dat twee diagonalen tekent. Selecteer het bord om het te lezen.

Voeg de **RGB-LED-matrix 8×8** toe, met een **weerstand van 330 Ω** van **D6** naar zijn **DIN**. Voeg een **condensator van 1000 µF** toe over de rails. Verbind **VCC** van het raster met **+** en **GND** met **−**.

## step:run-it

Druk op **Start**. Een rode en een blauwe diagonaal kruisen elkaar in het midden. Zestien leds branden.

## tip:run-it

Druk op **Start** en kijk naar het raster.

## hint:needs-grid

Sleep een **RGB-LED-matrix 8×8** uit de lade **Onderdelen**.

## hint:grid-not-powered

Het raster heeft **VCC** nodig op de rode **+**-rail en **GND** op de blauwe **−**-rail.

## hint:needs-capacitor

Voeg een **condensator van 1000 µF** toe over de rails: **+** op **+**, **−** op **−**.

## hint:grid-dark

Het raster is donker. Controleer of de **weerstand van 330 Ω** van **D6** naar **DIN** loopt, niet naar **DOUT**. Druk dan op **Start**.

## deeper:snake

De ketting als slang bedraden bespaart lange draden: het eind van de ene rij ligt vlak naast het begin van de volgende. De prijs betaalt het programma. Op oneven rijen loopt het led-nummer van rechts naar links, dus de functie telt terug vanaf het eind van de rij.
