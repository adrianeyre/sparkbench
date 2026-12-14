## title

Stap voor stap door noten

## summary

Een stapsequencer speelt bij elke tik van een klok de volgende van acht noten. Een trage 555 maakt de tikken.

## complete

De sequencer speelt bij elke tik een nieuwe noot. Elke stijgende flank op CLK zet hem een stap verder, en na acht begint hij opnieuw. De 555 bepaalt de snelheid: een tragere klok speelt een tragere melodie. Verander het **Patroon** om een baslijn te horen.

## step:add-sequencer

Een 555-klok is klaar en tikt ongeveer vier keer per seconde. Voeg een **stapsequencer** toe. Zijn VCC-pootje gaat naar de rode draad en zijn GND-pootje naar de zwarte draad. Zijn CLK-pootje gaat naar de uitgang van de 555, pin 3.

## step:run-it

Druk op **Start**. Elke tik speelt de volgende noot. Selecteer dan de sequencer en zet het **Patroon** op Baslijn.

## tip:run-it

Druk op **Start**, selecteer dan de sequencer en zet het **Patroon** op Baslijn.

## hint:needs-sequencer

Sleep een **stapsequencer** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:sequencer-power

Het VCC-pootje van de sequencer moet een kolom delen met de rode draad.

## hint:sequencer-ground

Het GND-pootje van de sequencer moet een kolom delen met de zwarte draad.

## hint:clock-not-on-output

Het CLK-pootje moet een kolom delen met de uitgang van de 555, pin 3.

## hint:needs-bassline

Selecteer de sequencer en zet het **Patroon** op Baslijn.

## hint:keep-running

Laat de Schakeling nog even draaien.

## hint:no-sound

De klok gaat nooit hoog. Controleer of het CLK-pootje van de sequencer op pin 3 zit.

## hint:stuck-on

De klok gaat nooit laag. Laat de Schakeling nog even draaien.

## deeper:tempo-from-the-clock

De 555-klok loopt op ongeveer

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

De sequencer speelt dus ongeveer vier noten per seconde. Gebruik een kleinere condensator voor een snellere melodie.
