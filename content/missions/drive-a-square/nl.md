<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Rij een vierkant

## summary

Rij vooruit, draai een kwartslag en doe dat vier keer: de robot tekent een vierkant.

## complete

Je robot reed een vierkant en kwam uit vlak bij waar hij begon. Elke zijde was een stuk rechtdoor rijden. Elke hoek was een kwartslag op de plek. Het programma bepaalt hoe lang elk deel duurt.

## step:join-right-motor

Je kunt de rechtermotor nog niet vertellen welke kant hij op moet draaien. Voeg twee draden toe: één van pin 8 van het bord naar pin 10 van de driver, en één van pin 2 naar pin 15 van de driver.

## step:square

Open de **Arena** en druk op **Start**. De robot rijdt vooruit en draait dan op de plek naar links, vier keer. Hij moet over de doelzone in de verste hoek rijden en helemaal rond draaien.

## tip:square

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:right-input-a-missing

Verbind pin 8 van het bord met pin 10 van de driver, waar de doorzichtige hint het laat zien.

## hint:right-input-b-missing

Verbind pin 2 van het bord met pin 15 van de driver, waar de doorzichtige hint het laat zien.

## hint:missed-corner

De robot kwam niet bij de verste hoek. Kijk of beide wielen vooruit draaien op de rechte stukken.

## hint:not-turned-round

De robot is niet helemaal rond gedraaid. Kijk of bij elke hoek het rechterwiel vooruit draait terwijl het linkerwiel achteruit draait.

## deeper:dead-reckoning

De robot weet niet waar hij is. Hij rijdt gewoon een tijdje en draait een tijdje. Dat heet **gegist bestek**. Bij elke hoek tellen kleine foutjes op, dus na veel vierkanten raakt hij uit koers. Echte robots controleren met sensoren, zoals wieltellers of een kompas, om op koers te blijven.
