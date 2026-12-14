## title

Een NOR-poort kiezen

## summary

Elke NOR-chip houdt een led aan, tot je een van de knoppen ingedrukt houdt.

## complete

NOR betekent "niet OF". De led brandt alleen als er geen knop wordt ingedrukt. De 74HCT02 en de CD4001 doen dat allebei, ook al zitten hun pinnen op andere plekken.

## step:add-chip

Twee **drukknoppen** en hun weerstanden van 10 kΩ liggen klaar. Voeg een **NOR-poort**-chip toe over de middelste opening, bij de knoppen. Elke NOR-chip kan: een 74HCT02 of een CD4001.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start**. Zonder ingedrukte knop brandt de led. Houd een van de knoppen ingedrukt en hij gaat uit.

## hint:needs-gate

Sleep de poortchip uit de lade **Onderdelen** naar de middelste opening van het bord.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:needs-led

Sleep een LED uit de lade **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip stroom heeft, of hij zit waar de spooktip hem toont, en of de led de goede kant op zit.

## deeper:pins

De 74HCT02 heeft zijn uitgang eerst, op pin 1. De CD4001 heeft zijn ingangen eerst, op pin 1 en 2. Lees altijd het datablad van de chip in je hand. Reken er niet op dat alle poorten dezelfde indeling hebben.
