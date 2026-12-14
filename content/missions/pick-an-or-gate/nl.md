## title

Een OF-poort kiezen

## summary

Elke OF-chip laat een led branden als je een van de knoppen ingedrukt houdt.

## complete

De OF-chip laat de led branden als een van de knoppen wordt ingedrukt. Een deurbel met twee deuren werkt zo. De 74HCT32, de 74LS32 en de CD4071 geven allemaal dezelfde antwoorden.

## step:add-chip

Twee **drukknoppen** en hun weerstanden van 10 kΩ liggen klaar. Voeg een **OF-poort**-chip toe over de middelste opening, bij de knoppen. Elke OF-chip kan: een 74HCT32, een 74LS32 of een CD4071.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start** en houd alleen de eerste knop ingedrukt. De led gaat branden.

## hint:needs-gate

Sleep de poortchip uit de lade **Onderdelen** naar de middelste opening van het bord.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:needs-led

Sleep een LED uit de lade **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip stroom heeft, of hij zit waar de spooktip hem toont, en of de led de goede kant op zit.

## deeper:truth-table

OF is hoog als een ingang hoog is:

- A laag, B laag: laag
- A hoog, B laag: hoog
- A laag, B hoog: hoog
- A hoog, B hoog: hoog
