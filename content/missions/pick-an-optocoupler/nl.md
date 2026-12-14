## title

Kies een optocoupler

## summary

Een optocoupler geeft een signaal door met licht, dus er zit geen draad tussen de twee kanten.

## complete

De knop liet een piepkleine led in de chip branden. Het licht schakelde een transistor aan de andere kant in, die jouw led liet branden. De TLP521, LTV817, 4N25 en 4N35 doen dit allemaal. De 4N25 en 4N35 hebben zes pinnen, dus controleer waar de uitgangspinnen zitten.

## step:add-chip

Een **drukknop** en een weerstand van 1 kΩ staan klaar aan de ingangskant. Voeg een **optocoupler**-chip toe over de middelste opening, naast hen. Elke kan: een TLP521, een LTV817, een 4N25 of een 4N35.

## step:add-led

Voeg een **weerstand** van 1 kΩ en een groene **led** toe van de +-kant naar de uitgang van de chip. Druk op **Start** en houd de knop vast met **Ingedrukt houden**. De led brandt.

## hint:needs-chip

Sleep de optocoupler-chip uit de la **Onderdelen** naar de middelste opening.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-off-when-pressed

De led is uit. Houd de knop ingedrukt en controleer of het korte pootje van de led verbonden is met de uitgangspin van de chip.

## deeper:isolation

De twee kanten van een optocoupler zijn **geïsoleerd**: alleen licht steekt de opening over. Zo kan een rumoerige of hoogspanningskant een gevoelige kant niet beschadigen. De 4N35 laat meer stroom door dan de 4N25, bij dezelfde ingangsstroom.
