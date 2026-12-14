## title

Kies een Schmitt-NAND

## summary

Een Schmitt-NAND-knipperaar die alleen loopt zolang zijn schakelaar aan staat.

## complete

De schakelaar is de enable van de poort. Met de schakelaar aan werkt de NAND als inverter en loopt de knipperaar. Met de schakelaar uit blijft de uitgang hoog en blijft de led donker. De 74HC132 en de CD4093 werken allebei zo.

## step:add-chip

Een **tuimelschakelaar** en zijn weerstand van 10 kΩ zijn klaar. Voeg een **Schmitt-NAND-poort**-chip toe over de middelste kloof, bij de schakelaar. Een van beide is goed: een 74HC132 of een CD4093.

## step:add-timing

Voeg een **weerstand** van 47 kΩ toe van de uitgang van de poort naar zijn tweede ingang. Voeg een **condensator** van 10 µF toe van die ingang naar de −-kant, met het +-pootje op de ingang. Voeg een blauwe **led** en een **weerstand** van 330 Ω toe van de +-kant naar de uitgang. Selecteer de schakelaar en vink **Schakelaar aan** aan. Druk op **Start**.

## hint:needs-gate

Sleep de Schmitt-NAND-chip uit de la **Onderdelen** naar de middelste kloof.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-resistor

Sleep de weerstanden uit de la **Onderdelen**.

## hint:needs-capacitor

Sleep een condensator uit de la **Onderdelen**.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:keep-running

Laat het een paar seconden lopen, zodat je het kunt zien knipperen.

## hint:never-on

De led is niet aangegaan. Is **Schakelaar aan** aangevinkt, en wijst de led de goede kant op?

## hint:never-off

De led blijft aan. Controleer of de weerstand en de condensator op 47 kΩ en 10 µF staan.

## deeper:enable

Een NAND-poort waarvan één ingang hoog wordt gehouden, werkt als een NOT-poort. Met die ingang laag zit de uitgang vast op hoog. De tweede ingang is dus een **enable**: hij laat de klok lopen, of stopt hem.
