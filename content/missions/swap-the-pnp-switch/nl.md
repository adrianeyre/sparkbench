## title

Wissel de PNP-schakelaar

## summary

Een PNP-transistor schakelt aan de +-kant. Veel kleine PNP-transistoren doen dezelfde klus.

## complete

Je PNP-schakelaar werkt. De basis begint hoog, dus de led is uit. De knop trekt de basis omlaag, er loopt stroom uit de basis en de led gaat branden. Een BC557, BC558, BC327, 2N2907, 2N4403, S8550 of 2N5401 kan deze klus allemaal doen.

## step:add-pnp

Voeg een kleine **PNP-transistor** toe. Een **BC557** is een goed begin. Een **BC558**, **BC327**, **2N2907**, **2N4403**, **S8550** of **2N5401** kan ook. Zijn emitter (E) gaat naar de rode draad. Zijn basis (B) gaat tussen de twee weerstanden van 10 kΩ. Zijn collector (C) gaat bij de weerstand van de led. Druk op **Start**. De led blijft uit.

## step:add-button

Voeg een **drukknop** toe van de onderste weerstand van 10 kΩ naar de zwarte draad. Druk op **Start** en houd hem vast met **Ingedrukt houden**. De basis wordt omlaag getrokken en de led gaat branden.

## hint:needs-pnp

Sleep een kleine PNP-transistor uit de la **Onderdelen**. Een BC557 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:emitter-not-to-plus

De emitter (E) van een PNP gaat naar +. Zet hem in de kolom van de rode draad.

## hint:base-not-to-divider

De basis (B) moet een kolom delen met het punt tussen de twee weerstanden van 10 kΩ.

## hint:collector-not-to-led

De collector (C) moet een kolom delen met de weerstand van de led.

## hint:led-on-too-soon

De led brandt voordat de knop wordt ingedrukt. Controleer de pootjes van de PNP: emitter naar +, basis naar de weerstanden.

## hint:needs-button

Sleep een drukknop uit de la **Onderdelen**.

## hint:led-current

De ledstroom klopt nog niet.

## hint:led-off

De led is uit. Houd de knop vast met **Ingedrukt houden**.

## deeper:pairs

Veel PNP-transistoren hebben een NPN-partner met dezelfde afmeting en versterking. De BC557 vormt een paar met de BC547, de BC327 met de BC337 en de 2N2907 met de 2N2222. Met een paar kun je schakelingen bouwen die duwen en trekken.
