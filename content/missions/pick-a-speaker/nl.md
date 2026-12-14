## title

Kies een luidspreker

## summary

Een luidspreker is een spoel van draad. Eentje van 4 Ω, 8 Ω of 16 Ω heeft een weerstand nodig zodat de 555 hem kan aansturen.

## complete

Je luidspreker speelt een toon. De weerstand van 100 Ω beperkt de stroom, zodat de timer de spoel kan aansturen. Een luidspreker van 4 Ω zou meer stroom nemen en een van 16 Ω minder, omdat de spoel het enige is dat de stroom beperkt. De grootte van de luidspreker verandert hoe luid hij klinkt, niet hoe hoog de toon is.

## step:add-resistor

De 555-timer staat klaar en maakt een toon. Voeg een **weerstand** toe van de uitgang van de timer (pin 3) naar een vrije kolom. Selecteer hem en zet de **Weerstand** op 100 Ω.

## step:add-speaker

Voeg een **luidspreker** toe van het vrije pootje van de weerstand naar de −-rail. Een **luidspreker (16 Ω)** is een goed begin. Een **luidspreker (4 Ω)**, een **mini-luidspreker** of de gewone luidspreker kan ook. Zijn +-pootje gaat naar de weerstand. Druk op **Start**.

## hint:needs-resistor

Sleep een **weerstand** uit de lade **Onderdelen** en zet hem op 100 Ω.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:resistor-not-on-output

Eén pootje van de weerstand moet een kolom delen met de uitgang van de timer, pin 3.

## hint:needs-speaker

Sleep een **luidspreker** uit de lade **Onderdelen**.

## hint:speaker-not-in-chain

De keten moet lopen: pin 3, de weerstand, het +-pootje van de luidspreker, het −-pootje van de luidspreker, de −-rail.

## hint:keep-running

Laat de schakeling nog wat langer draaien.

## hint:no-sound

Er loopt bijna geen stroom door de luidspreker. Controleer de pootjes van de luidspreker en de weerstand.

## hint:stuck-on

Er loopt de hele tijd stroom. Controleer of de timer zijn condensator heeft.

## deeper:coil-and-resistor

Bij gelijkstroom is een luidspreker gewoon zijn spoel. De weerstand van 100 Ω en de spoel van 16 Ω staan in serie, dus als de uitgang hoog is

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

Een luidspreker van 4 Ω zou hier ongeveer 41 mA nemen. De weerstand doet het meeste van het beperken, dus een kleine spoel alleen zou te veel stroom uit de timer trekken.
