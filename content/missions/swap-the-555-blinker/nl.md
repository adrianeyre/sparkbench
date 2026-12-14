## title

Wissel de 555-knipperaar om

## summary

Vier verschillende 555-chips doen hetzelfde werk. Gebruik er een om een led te laten knipperen.

## complete

Je led knippert. De timer laadt de condensator op via beide weerstanden en ontlaadt hem dan via één, en de uitgang wisselt elke keer. Een 555, een ICM7555, een TLC555 of een LMC555 zou allemaal dit werk doen. De CMOS-types hebben veel minder stroom nodig.

## step:add-timer

Twee weerstanden en een condensator staan klaar voor de timer. Voeg een **555-timer** toe. Een gewone **555** is een goed begin. Een **ICM7555**, **TLC555** of **LMC555** kan ook. Pin 1 gaat naar de zwarte draad. Pinnen 4 en 8 gaan naar de rode draad. Pinnen 2 en 6 gaan naar het +pootje van de condensator.

## step:add-led

Voeg een **led** toe van de weerstand van 470 Ω op de uitgang van de timer (pin 3) naar de zwarte draad. Zijn lange pootje wijst naar de weerstand. Druk op **Start** en kijk een paar seconden hoe hij knippert.

## hint:needs-timer

Sleep een 555-timer uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:no-power

Pin 8 moet een kolom delen met de rode draad.

## hint:no-ground

Pin 1 moet een kolom delen met de zwarte draad.

## hint:threshold-not-on-capacitor

Pin 6 (drempel) moet een kolom delen met het +pootje van de condensator.

## hint:trigger-not-on-threshold

Pin 2 (trigger) moet met een Draad verbonden zijn met pin 6 (drempel).

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-not-on-output

De led moet een keten vormen met de weerstand van 470 Ω, van de uitgang van de timer (pin 3) naar de zwarte draad. Zijn lange pootje gaat bij de weerstand.

## hint:keep-running

Laat hem een paar seconden draaien zodat je hem ziet knipperen.

## hint:never-on

De led is niet aangegaan. Controleer of zijn lange pootje bij de weerstand zit.

## hint:never-off

De led blijft aan. Controleer de condensator en of de pinnen 2 en 6 verbonden zijn.

## deeper:cmos-timers

De gewone 555 is een bipolaire chip. De ICM7555, TLC555 en LMC555 zijn CMOS. Ze stellen dezelfde tijden in, met dezelfde rekenkunde:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Hier is dat 1,44 ÷ (21 000 × 0,00001), ongeveer 6,9 flitsen per seconde. De CMOS-chips trekken piepkleine stromen, dus ze kunnen enorme weerstanden en kleine condensatoren gebruiken voor trage tijden. Hun uitgangen zwaaien ook helemaal tot de voedingsspanning.
