## title

Draai aan een knop om te dimmen

## summary

Een draaiencoder draait rond en rond met een klik bij elke stap. Een bord telt de klikken en dimt een led.

## complete

Je draaide de knop drie klikken en het bord telde 3. Een draaiencoder stuurt twee pulssignalen, CLK en DT. De volgorde waarin ze wisselen vertelt het bord welke kant je opdraaide, en elke klik is één telling.

## step:add-encoder

Een **microcontroller**-bord met een gele led staat op het bord. Voeg een **draaiencoder** toe. Verbind zijn pinnen CLK, DT en SW met pin 2, 3 en 4 van het bord. Verbind zijn **+**-pin met de 5V-pin van het bord en zijn GND-pin met de zwarte draad.

## step:turn-knob

Druk op **Start** en open de **Seriële monitor**. Draai de knop drie klikken. Het bord drukt "Brightness: 3" af en de led gloeit helderder.

## tip:turn-knob

Druk op **Start**. Open de **Seriële monitor**. Draai de knop drie klikken.

## hint:needs-encoder

Sleep een **draaiencoder** uit de la **Onderdelen** naar de **Werkbank**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:clk-not-on-pin

CLK van de encoder moet verbonden zijn met pin 2 van het bord.

## hint:dt-not-on-pin

DT van de encoder moet verbonden zijn met pin 3 van het bord.

## hint:sw-not-on-pin

SW van de encoder moet verbonden zijn met pin 4 van het bord.

## hint:vcc-not-on-5v

De +-pin van de encoder moet verbonden zijn met de 5V-pin van het bord.

## hint:gnd-not-to-minus

De GND-pin van de encoder moet verbonden zijn met de zwarte draad.

## hint:turn-not-seen

Het bord heeft geen drie klikken geteld. Druk op **Start**, selecteer dan de encoder en draai de knop. Controleer de vijf draden.

## deeper:quadrature

De encoder heeft binnenin twee schakelaars die een kwartslag uit elkaar open en dicht gaan. Draai de ene kant op en CLK verandert voor DT. Draai de andere kant op en DT verandert eerst. Het bord hoeft alleen te zien wie eerst kwam. Dat heet **kwadratuur**. Anders dan een potmeter heeft een encoder geen eindstop en geen vaste stand: hij meldt alleen hoe ver hij bewogen is.
