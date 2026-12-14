## title

Een poort met drie ingangen kiezen

## summary

Een EN met drie ingangen laat een led alleen branden als alle drie de knoppen ingedrukt zijn.

## complete

De EN met 3 ingangen heeft alle drie de knoppen nodig. Houd er maar twee ingedrukt en de led blijft donker. De 74HC10 (NAND) en de 74HC27 (NOR) hebben ook drie ingangen, maar antwoorden anders.

## step:add-chip

Drie **drukknoppen** en hun weerstanden van 10 kΩ liggen klaar. Voeg een poortchip met drie ingangen toe over de middelste opening. Deze missie gebruikt de EN, de 74HC11. De 74HC10 en de 74HC27 zitten in dezelfde groep.

## step:add-led

Voeg een **weerstand** van 330 Ω en een groene **led** toe van de uitgang van de chip naar de −-kant. Druk op **Start** en houd alle drie de knoppen ingedrukt. De led gaat branden.

## hint:needs-gate

Sleep de chip met de poort met 3 ingangen uit de lade **Onderdelen** naar de middelste opening.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:needs-led

Sleep een LED uit de lade **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Houd alle drie de knoppen ingedrukt en controleer of de chip de EN is (74HC11).

## deeper:wider

Een poort met meer ingangen stelt gewoon meer vragen. De NAND met 3 ingangen is alleen laag als alle drie hoog zijn. De NOR met 3 ingangen is alleen hoog als alle drie laag zijn.
