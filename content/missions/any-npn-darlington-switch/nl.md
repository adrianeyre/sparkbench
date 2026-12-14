## title

NPN-darlingtonschakelaar

## summary

Een darlingtontransistor heeft twee transistors in één behuizing. Gebruik er een om een led met een knop te schakelen.

## complete

Je darlingtonschakelaar werkt. Twee transistors in één behuizing geven een enorme versterking, dus een kleine basisstroom schakelt de led. Een MPSA13, een TIP122 of de gewone darlington-NPN zouden dit allemaal kunnen. Een darlington heeft ongeveer 1,4 V op de basis nodig en gaat nooit helemaal open.

## step:add-darlington

Voeg een **NPN-darlingtontransistor** toe. Een **MPSA13** is een goed begin. Een **TIP122** of de gewone **darlington-NPN** kan ook. De emitter (E) gaat naar de zwarte draad. De basis (B) gaat naast de weerstand van 10 kΩ. De collector (C) gaat naast het korte pootje van de led.

## step:add-button

Voeg een **drukknop** toe van de rode draad naar de weerstand van 10 kΩ. Druk op **Start** en houd hem vast met **Ingedrukt houden**. De led licht op.

## hint:needs-darlington

Sleep een NPN-darlingtontransistor uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:emitter-not-to-minus

De emitter (E) moet in dezelfde kolom zitten als de zwarte draad, zodat hij met − verbonden is.

## hint:base-not-to-resistor

De basis (B, het middelste pootje) moet in dezelfde kolom zitten als de weerstand van 10 kΩ.

## hint:collector-not-to-led

De collector (C) moet in dezelfde kolom zitten als het korte pootje van de led.

## hint:needs-button

Sleep een drukknop uit de lade **Onderdelen**.

## hint:led-current

De ledstroom klopt nog niet.

## hint:led-off

De led is uit. Houd de knop vast met **Ingedrukt houden**. Controleer of de knop de rode draad met de weerstand van 10 kΩ verbindt.

## deeper:gain

Een darlington heeft een versterking van duizenden, dus hij kan een grote belasting schakelen met een piepkleine stroom. De prijs is spanning: twee basis–emitterspanningen, ongeveer 1,4 V. De TIP122 heeft ook kleine weerstanden binnenin, dus hij heeft meer basisstroom nodig dan een MPSA13. Daarom gebruikt deze missie 10 kΩ en niet 1 MΩ. De TIP122 kan 5 A dragen.
