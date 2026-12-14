## title

Een geluidsmodule activeren

## summary

Sommige modules wachten op een trigger. Een druk op een knop laat een geluidseffectenmodule of een drum één keer spelen.

## complete

De module speelt één keer als je op de knop drukt. Zolang de knop omhoog is, houdt een zwakke weerstand in de module TRIG op 0 V. Door op de knop te drukken wordt TRIG met + verbonden, dus hij gaat hoog en de module start zijn geluid. Een deurbel, een drum, een bassdrumpad of een lasermodule werken allemaal hetzelfde.

## step:add-module

Voeg een **getriggerde geluidsmodule** toe. Een **Geluidseffectenmodule** is een goed begin. Een **Deurbel**, een **Drummodule**, een **Bassdrumpad** of een **Lasergeluidmodule** kan ook. Zijn VCC-pootje gaat naar de rode draad en zijn GND-pootje naar de zwarte draad. Laat zijn TRIG-pootje voorlopig in een eigen kolom staan.

## step:add-button

Voeg een **drukknop** toe van de rode draad naar het TRIG-pootje van de module. Druk op **Start**, selecteer dan de knop en gebruik **Ingedrukt houden**.

## hint:needs-module

Sleep een **getriggerde geluidsmodule** uit de lade **Onderdelen**.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:module-power

Het VCC-pootje van de module moet in dezelfde kolom zitten als de rode draad.

## hint:module-ground

Het GND-pootje van de module moet in dezelfde kolom zitten als de zwarte draad.

## hint:needs-button

Sleep een **drukknop** uit de lade **Onderdelen**.

## hint:trigger-low

De trigger is nog laag. Houd de knop ingedrukt met **Ingedrukt houden** en controleer of hij + met het TRIG-pootje verbindt.

## deeper:edge-trigger

Deze modules starten op de stijgende flank, het moment waarop TRIG van laag naar hoog gaat. Daarna spelen ze tot het einde, ook als je meteen loslaat. De zwakke weerstand binnenin houdt TRIG op 0 V, dus de ingang zweeft nooit en de module speelt nooit uit zichzelf.
