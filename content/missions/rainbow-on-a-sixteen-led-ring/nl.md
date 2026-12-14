## title

Regenboog op een ring van 16 leds

## summary

Verander een ring van 16 adresseerbare leds in een regenboog die ronddraait. Eén datadraad bepaalt de kleur van elke led.

## complete

De regenboog draait rond. Elke led geeft de data door aan de volgende, dus één draad bereikt alle zestien. Elk onderdeel met adresseerbare leds werkt hetzelfde: alleen het aantal leds verandert.

## step:add-ring

Een USB-voeding stuurt 5 V naar de rode rail, en het board haalt zijn stroom daar vandaan. Het board heeft een **C**-programma dat een regenboog maakt. Selecteer het board om het te lezen.

Voeg de **RGB-ledring (16 leds)** toe, met een **weerstand van 330 Ω** van **D6** naar zijn **DIN**. Voeg een **condensator van 1000 µF** toe over de rails. Verbind **VCC** van de ring met **+** en **GND** met **−**.

## step:run-it

Druk op **Start**. Alle zestien leds lichten op, in alle kleuren van de regenboog, en de kleuren draaien rond de ring.

## tip:run-it

Druk op **Start** en kijk naar de ring.

## hint:needs-ring

Sleep een **RGB-ledring (16 leds)** uit de la **Onderdelen**.

## hint:ring-not-powered

De ring heeft **VCC** nodig op de rode **+**-rail en **GND** op de blauwe **−**-rail.

## hint:needs-capacitor

Voeg een **condensator van 1000 µF** toe over de rails: **+** naar **+**, **−** naar **−**.

## hint:ring-dark

De ring blijft donker. Controleer of de **weerstand van 330 Ω** van **D6** naar **DIN** gaat, niet naar **DOUT**. Druk dan op **Start**.

## deeper:hue

Het programma kiest voor elke led een kleur op basis van zijn tint, een getal van 0 tot 255 dat rond het kleurenwiel loopt. Led 0 krijgt het startgetal en elke volgende led krijgt er 16 bij. Elke keer rond schuift het startgetal een stukje op, en de regenboog draait.
