## title

Typen op een toetsenbord

## summary

Een 4×4-toetsenbord is zestien toetsen in een raster. Een board scant de rijen en kolommen om te vinden welke toets je indrukte.

## complete

Het board zag je toets en drukte het opschrift af. Een 4×4-toetsenbord heeft 8 draden, niet 16. Elke toets verbindt één rijdraad met één kolomdraad. Het board trekt de kolommen één voor één laag en zoekt de rij die er laag mee wordt.

## step:start-board

Een **microcontroller**-board, een **4×4-toetsenbord** en een groene led zijn aangesloten. Druk op **Start** en open de **Seriële monitor**. Het board zegt “Press a key.”

## step:press-key

Selecteer het **toetsenbord** en druk op de toets **5**. Het board drukt “Key: 5” af.

## tip:start-board

Druk op **Start** en open de **Seriële monitor**.

## tip:press-key

Selecteer het toetsenbord en druk op de toets 5.

## hint:needs-keypad

Het toetsenbord ontbreekt. Sleep een **4×4-toetsenbord** uit de la **Onderdelen** naar de werkbank en sluit het aan op het board.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:program-silent

Druk op **Start** en wacht even tot het board zijn programma start.

## hint:key-not-seen

Het board heeft de toets niet gezien. Druk op **Start**, selecteer dan het toetsenbord en druk op de toets **5**. Controleer de acht draden.

## deeper:scanning

Zestien toetsen op zestien pinnen zouden een klein board opslokken. Een raster heeft alleen rijen plus kolommen nodig: 4 + 4 = 8 pinnen. De Keypad-bibliotheek zet één kolom tegelijk laag. Als een rij ook laag leest, is de toets waar ze kruisen ingedrukt. Een 3×4-toetsenbord, zoals op een telefoon, gebruikt dezelfde truc met 7 draden.
