## title

Kies een EN-poort

## summary

Elke EN-chip laat een led alleen branden als je beide knoppen ingedrukt houdt.

## complete

De EN-chip controleerde beide knoppen. Houd er maar één ingedrukt en de led blijft donker. De 74HCT08, de 74LS08 en de CD4081 doen alle dezelfde klus, dus elk van hen had gewerkt.

## step:add-chip

Twee **drukknoppen** en hun weerstanden van 10 kΩ zijn klaar. Voeg een **EN-poort**-chip toe over de middenstrook, bij de knoppen. Elke EN-chip voldoet: een 74HCT08, een 74LS08 of een CD4081.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start** en houd beide knoppen vast met **Ingedrukt houden**. De led brandt.

## hint:needs-gate

Sleep de poortchip uit de la **Onderdelen** naar de middenstrook van het bord.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip voeding heeft, of hij zit waar de doorzichtige hint hem laat zien, en of de led de goede kant op zit.

## deeper:many-chips

Dezelfde klus bestaat in meerdere chips. De **74HCT08** en de **74LS08** zijn chips uit de 74-serie van twee verschillende families. De **CD4081** is een chip uit de 4000-serie. Ze hebben iets andere voedingsspanningen nodig en geven een iets ander hoog niveau, maar elk heeft vier EN-poorten erin.
