## title

Kies een JK-flipflop

## summary

Met J en K hoog gehouden klapt een JK-flipflop bij elke klokflank om.

## complete

Elke tik schakelde de led om: aan, dan uit, dan weer aan. Met J en K allebei hoog wisselt de JK-flipflop steeds. De 74HCT112 en de 74LS112 bevatten er elk twee.

## step:add-chip

Een **drukknop** staat klaar om als klok te dienen. Voeg een **JK-flipflop**-chip toe over de kloof in het midden, naast de knop. Elke kan: een 74HCT112 of een 74LS112.

## step:add-led

Voeg een **weerstand** van 330 Ω en een rode **led** toe van de Q-uitgang naar de −kant. Druk op **Start**. Tik één keer op de knop met **Ingedrukt houden**. De led gaat branden. Tik nog een keer en hij gaat uit.

## hint:needs-chip

Sleep de JK-flipflop-chip uit de la **Onderdelen** naar de kloof in het midden.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:did-not-toggle

De led is uit. Tik één keer op de klokknop en laat los. Deze chip klapt om wanneer de klok daalt, dus als je loslaat.

## deeper:toggle

Een JK-flipflop heeft twee stuuringangen. J=1, K=0 zet Q hoog. J=0, K=1 zet hem laag. J=1, K=1 laat hem **wisselen**. Deze chip reageert wanneer de klok van hoog naar laag daalt.
