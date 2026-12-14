## title

Meter met vier stappen van op-amps

## summary

Een viervoudige op-amp vergelijkt een knop met vier sporten van een weerstandsladder en laat meer leds branden naarmate de knop omhoog gaat.

## complete

Je meter werkt. Elke op-amp stelt één vraag: zit de knop boven mijn sport? De knop staat op 4,5 V, boven de eerste twee sporten, dus twee leds branden. Draai de knop omhoog en er komen er meer bij. Een LM324 of een TL074 kan deze klus ook doen.

## step:add-op-amp

Een knop en een ladder van vijf weerstanden van 10 kΩ zijn klaar. Voeg een **viervoudige op-amp** toe. Een **LM324** is een goed begin. Een **TL074** kan ook. Pin 4 gaat naar de rode draad en pin 11 naar de zwarte draad. De vier +-ingangen (pins 3, 5, 10 en 12) gaan allemaal bij het middelste pootje van de knop. De vier −-ingangen gaan naar de vier sporten van de ladder.

## step:add-leds

Voeg vier **leds** toe, één van elke weerstand van 1 kΩ naar de zwarte draad. Elk lang pootje wijst naar zijn weerstand. Druk op **Start**. De knop staat op 4,5 V, dus de eerste twee leds branden. Selecteer de knop en schuif de **Knopstand** omhoog om er meer te laten branden.

## hint:needs-op-amp

Sleep een viervoudige op-amp uit de la **Onderdelen**. Een LM324 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:no-power

Pin 4 moet een kolom delen met de rode draad. Pin 11 moet een kolom delen met de zwarte draad.

## hint:input-not-on-knob

Pin 3, de +-ingang van de eerste op-amp, moet een kolom delen met het middelste pootje van de knop.

## hint:step-wrong

Pin 2 hoort op de eerste sport van de ladder te zitten, op ongeveer 1,8 V. Controleer of de op-amp in de juiste kolommen zit.

## hint:needs-four-leds

Voeg vier leds toe, één voor elke uitgang van de op-amps.

## hint:first-step-low

De eerste uitgang hoort hoog te zijn. Controleer of de knop op 4,5 V staat, boven de eerste sport.

## hint:second-step-low

De tweede uitgang hoort hoog te zijn. Controleer of de knop op 4,5 V staat, boven de tweede sport.

## hint:third-step-high

De derde uitgang hoort laag te zijn. Zijn sport zit op 5,4 V, boven de knop. Controleer of de **Knopstand** in het midden staat.

## deeper:four-in-one

Een viervoudige op-amp is vier op-amps in één chip, die dezelfde twee voedingspootjes delen. Hier heeft er geen enkele terugkoppeling, dus elk is een comparator. Hun uitgangen gaan hoog als de knop boven hun sport zit. De ladder verdeelt 9 V in sporten van 1,8 V, dus de sporten zitten op 1,8, 3,6, 5,4 en 7,2 V.
