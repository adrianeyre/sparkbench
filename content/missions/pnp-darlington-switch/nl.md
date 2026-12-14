## title

PNP-darlingtonschakelaar

## summary

Een PNP-darlington schakelt aan de +-kant. Trek zijn basis omlaag en er gaat een grote stroom lopen.

## complete

Je darlingtonschakelaar werkt. De basis wordt hoog gehouden, dus de led begint uit. De knop trekt de basis omlaag, en de enorme versterking van de darlington laat ongeveer 15 mA door de led lopen. Een TIP127 of de gewone darlington-PNP zou deze klus kunnen doen.

## step:add-darlington

Voeg een **PNP-darlingtontransistor** toe. Een **TIP127** is een goed begin. De gewone **Darlington-PNP** kan ook. Zijn emitter (E) gaat naar de rode draad. Zijn basis (B) gaat tussen de twee weerstanden van 10 kΩ. Zijn collector (C) gaat bij de weerstand van de led. Druk op **Start**. De led blijft uit.

## step:add-button

Voeg een **drukknop** toe van de onderste weerstand van 10 kΩ naar de zwarte draad. Druk op **Start** en houd hem ingedrukt met **Ingedrukt houden**. De basis wordt omlaag getrokken en de led gaat branden.

## hint:needs-darlington

Sleep een PNP-darlingtontransistor uit de lade **Onderdelen**.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:emitter-not-to-plus

De emitter (E) van een PNP gaat naar +. Zet hem in de kolom van de rode draad.

## hint:base-not-to-divider

De basis (B) moet in dezelfde kolom zitten als het punt tussen de twee weerstanden van 10 kΩ.

## hint:collector-not-to-led

De collector (C) moet in dezelfde kolom zitten als de weerstand van de led.

## hint:led-on-too-soon

De led brandt voordat de knop is ingedrukt. Controleer de pootjes: emitter naar +, basis tussen de twee weerstanden.

## hint:needs-button

Sleep een drukknop uit de lade **Onderdelen**.

## hint:led-current

De stroom van de led klopt nog niet.

## hint:led-off

De led is uit. Houd de knop ingedrukt met **Ingedrukt houden**.

## deeper:mirror

Een PNP-darlington is het spiegelbeeld van een NPN: een TIP127 hoort bij een TIP122. Beide voeren tot 5 A, en beide hebben ongeveer 1,4 V tussen emitter en basis nodig om aan te gaan.
