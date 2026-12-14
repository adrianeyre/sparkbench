## title

Een XOR-poort kiezen

## summary

Elke XOR-chip laat een led branden als de twee knoppen verschillen.

## complete

XOR betekent “exclusieve OF”. De led brandt als precies één knop wordt vastgehouden. Als beide worden vastgehouden, of geen van beide, blijft hij donker. De 74HCT86 en de CD4070 werken allebei zo.

## step:add-chip

Twee **drukknoppen** en hun weerstanden van 10 kΩ staan klaar. Voeg een **XOR-poort**-chip toe over de middenstrook, bij de knoppen. Elke XOR-chip kan: een 74HCT86 of een CD4070.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −kant. Druk op **Start** en houd alleen de eerste knop vast. De led brandt.

## hint:needs-gate

Sleep de poortchip uit de lade **Onderdelen** naar de middenstrook van het bordje.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de lade **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip stroom heeft, of hij zit waar de spookhint hem toont, en of de led de goede kant op staat.

## deeper:checking-bits

XOR vertelt je wanneer twee bits verschillen. Computers gebruiken het om bits op te tellen en om te controleren of twee getallen gelijk zijn: als elke XOR-uitgang laag is, zijn de getallen gelijk.
