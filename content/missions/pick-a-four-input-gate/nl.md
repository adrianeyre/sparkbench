## title

Kies een poort met vier ingangen

## summary

Een EN met vier ingangen laat een led alleen branden als alle vier de schakelaars aan staan.

## complete

De 4-ingangs-EN heeft alle vier de schakelaars aan nodig. Poorten met vier ingangen zijn er als EN, NAND, OF en NOR, in de 74HC- en de CD4000-serie.

## step:add-chip

Een **DIP-schakelaar** met vier schakelaars is klaar, allemaal aan. Voeg een poortchip met vier ingangen toe over de middenstrook. Deze missie gebruikt de EN-poort, de 74HC21. De CD4082 is dezelfde poort in de 4000-serie.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start**. Alle vier de ingangen zijn hoog, dus de led brandt.

## hint:needs-gate

Sleep de poortchip met 4 ingangen uit de la **Onderdelen** naar de middenstrook.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of alle vier de schakelaars aan staan en of de chip de EN-poort is (74HC21).

## deeper:unused

Een poort met 4 ingangen heeft geen vrije ingangen: alle vier moeten ingesteld zijn. Bij een echte chip kan een ingang die los blijft hangen ruis oppikken. Houd elke ingang altijd hoog of laag.
