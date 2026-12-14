## title

Twee knipperlichten op een 556

## summary

Een 556 bevat twee 555-timers. Twee chips kunnen deze klus doen, en elke helft laat zijn eigen led knipperen.

## complete

Beide helften knipperen. Ze delen de voeding, maar elk heeft zijn eigen weerstanden en condensator, dus elk houdt zijn eigen tijd aan. Een 556 of een ICM7556 kan deze klus doen.

## step:add-chip

Twee sets weerstanden zijn klaar, een voor elke timer. Voeg een **dubbele timer** toe. Een **556** is een goed begin. Een **ICM7556** kan ook. Pin 14 gaat naar de rode draad en pin 7 naar de zwarte draad. Pins 4 en 10 gaan ook naar de rode draad. Timer één gebruikt pins 1, 2, 5 en 6. Timer twee gebruikt pins 8, 9, 12 en 13.

## step:add-capacitors

Voeg twee **condensatoren** toe, een aan het eind van elke lange weerstand, naar de zwarte draad. Elk +-pootje zit bij zijn weerstand. Selecteer ze een voor een en zet hun **Capaciteit** op 22 µF. Voeg ook de twee **leds** toe, van elke weerstand van 470 Ω naar de zwarte draad. Druk op **Start** en kijk hoe beide knipperen.

## hint:needs-chip

Sleep een dubbele timer uit de la **Onderdelen**. Een 556 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:no-power

Pin 14 moet een kolom delen met de rode draad.

## hint:no-ground

Pin 7 moet een kolom delen met de zwarte draad.

## hint:first-timer-wrong

Pin 1, de ontlaadpin van de eerste timer, moet een kolom delen met de weerstand van 1 kΩ.

## hint:needs-two-capacitors

Voeg twee condensatoren toe, een voor elke timer.

## hint:needs-two-leds

Voeg twee leds toe, een voor elke timer.

## hint:first-cap-plus

Het +-pootje van een condensator moet aansluiten op het uiteinde van de weerstand van 22 kΩ, bij de drempelpin van de eerste timer (pin 2).

## hint:second-cap-plus

Het +-pootje van een condensator moet aansluiten op het uiteinde van de weerstand van 47 kΩ, bij de drempelpin van de tweede timer (pin 12).

## hint:keep-running

Laat het een paar seconden draaien, zodat je de leds kunt zien knipperen.

## hint:never-on

De led is niet aangegaan. Controleer of zijn lange pootje bij de weerstand zit.

## hint:never-off

De led blijft aan. Controleer of de condensatoren op 22 µF staan.

## deeper:two-halves

Een 556 is twee 555-timers in één chip, met gedeelde voeding. De eerste heeft een weerstand van 22 kΩ, dus hij knippert ongeveer twee keer zo snel als de tweede, die een weerstand van 47 kΩ heeft. De ICM7556 is de zuinige CMOS-versie, met dezelfde pootjes.
