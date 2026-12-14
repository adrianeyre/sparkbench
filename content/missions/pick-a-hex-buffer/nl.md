## title

Kies een zesvoudige buffer

## summary

Een zesvoudige buffer maakt van de spanning van een lichtsensor een nette hoog of laag.

## complete

De buffer maakte van een zachte spanning van de lichtsensor een stevige hoog of laag. Bij daglicht brandt de led. De CD4050 en de 74HC4050 kopiëren allebei de ingang naar de uitgang, zes keer.

## step:add-chip

Een lichtsensor (**LDR**) en een weerstand van 10 kΩ maken een spanning die met het licht verandert. Voeg een **zesvoudige buffer**-chip toe over de kloof in het midden, naast de sensor. Een van beide kan: een CD4050 of een 74HC4050.

## step:add-led

Voeg een **weerstand** van 330 Ω en een gele **led** toe van de uitgang van de chip naar de −kant. Druk op **Start**. Het is licht, dus de led brandt.

## hint:needs-gate

Sleep de zesvoudige buffer-chip uit de la **Onderdelen** naar de kloof in het midden.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Sleep een led uit de la **Onderdelen**.

## hint:led-off-when-it-should-be-on

De led is uit. Controleer of de chip stroom heeft en of de led de goede kant op zit.

## deeper:buffer

Een buffer draait zijn ingang niet om, zoals een NOT-poort. Hij kopieert hem, maar met een sterke, nette uitgang. Selecteer de LDR en verlaag zijn **Lichtniveau**: zodra de spanning onder het schakelniveau van de buffer zakt, klapt de led uit.
