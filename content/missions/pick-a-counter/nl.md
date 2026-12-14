## title

Kies een binaire teller

## summary

Een binaire teller telt de tikken van een klok en toont de stand op vier led's.

## complete

De teller telde bij elke tik één op. De vier led's tonen de stand binair, 1, 2, 4 en 8. De 74HC393, de 74HCT393 en de 74LS393 tellen allemaal op dezelfde manier.

## step:add-chip

Een 555-timer maakt een langzame klok, ongeveer twee tikken per seconde. Voeg een **binaire teller**-chip toe over de middelste kloof, ernaast. Elke is goed: een 74HC393, een 74HCT393 of een 74LS393.

## step:add-leds

Voeg de vier **led's** toe, elk met zijn **weerstand** van 330 Ω, van de vier uitgangen van de teller naar de −-kant. Druk op **Start**. De groene led, het laagste bit, knippert bij elke tik. De andere knipperen langzamer.

## hint:needs-chip

Sleep de tellerchip uit de la **Onderdelen** naar de middelste kloof.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-leds

Sleep vier led's uit de la **Onderdelen**.

## hint:keep-running

Laat het een paar seconden draaien om de led's te zien knipperen.

## hint:never-on

Een led is nog niet aangegaan. Controleer de richting van elke led.

## hint:never-off

Een led blijft aan. Controleer of elke led aan zijn eigen teller-uitgang zit.

## deeper:binary

Elke uitgang klapt om met de halve snelheid van de vorige. Lees de led's als 1, 2, 4 en 8 en het patroon telt van 0 tot 15 en begint dan opnieuw.
