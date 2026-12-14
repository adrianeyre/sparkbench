## title

Kies een NAND-poort

## summary

Elke NAND-chip houdt een led aan, totdat je beide knoppen ingedrukt houdt.

## complete

NAND betekent “niet EN”. Het is het tegenovergestelde van EN: de led brandt, tenzij beide knoppen ingedrukt worden gehouden. De 74HCT00, de 74LS00 en de CD4011 werken allemaal hetzelfde.

## step:add-chip

Twee **drukknoppen** en hun weerstanden van 10 kΩ zijn klaar. Voeg een **NAND-poort**-chip toe over de middenstrook, bij de knoppen. Elke NAND-chip voldoet: een 74HCT00, een 74LS00 of een CD4011.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start**. Zonder een knop in te drukken brandt de led. Houd beide knoppen ingedrukt en hij gaat uit.

## hint:needs-gate

Sleep de poortchip uit de la **Onderdelen** naar de middenstrook van het bord.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip voeding heeft, of hij zit waar de doorzichtige hint hem laat zien, en of de led de goede kant op zit.

## deeper:universal

Met een NAND-poort kun je elke andere poort bouwen. Verbind beide ingangen van één en je hebt een NOT-poort. Zet een NOT na een NAND en je hebt een EN. Daarom zijn chipmakers er dol op.
