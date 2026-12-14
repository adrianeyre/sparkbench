## title

Vier toetsen, vier lampjes

## summary

Een 1×4-toetsenbord heeft één gemeenschappelijke draad en een draad voor elke toets. Elke toets laat het lampje ernaast branden.

## complete

Elke toets liet zijn eigen led branden. De gemeenschappelijke draad gaat naar aarde, en elke toetsdraad gaat naar een pin met een pull-up. Een toets indrukken verbindt zijn pin met aarde, dus de pin leest laag.

## step:start-board

Een **microcontroller**-bord, een **1×4-toetsenbord** en vier leds zijn aangesloten. Druk op **Start**. De leds blijven donker.

## step:press-key

Selecteer het **toetsenbord** en druk op toets **3**. Het bord print “Key 3” en de derde led gaat branden.

## tip:start-board

Druk op **Start**.

## tip:press-key

Selecteer het toetsenbord en druk op toets 3.

## hint:needs-keys

Het toetsenbord ontbreekt. Sleep een **1×4-membraantoetsenbord** uit de la **Onderdelen** naar de werkbank en sluit het aan op het bord.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:led-lit-early

Een led brandt voordat er een toets is ingedrukt. Controleer de draden van het toetsenbord.

## hint:key-not-seen

Het bord heeft de toets niet gezien. Druk op **Start**, selecteer dan het toetsenbord en druk op toets **3**. Controleer de vijf draden.

## deeper:pull-up

De pinnen van het bord staan op INPUT_PULLUP, wat elke pin met een grote weerstand in de chip omhoog trekt naar 5 V. Een ingedrukte toets verbindt de pin met aarde, en aarde wint. Dus de pin leest **laag** zolang de toets is ingedrukt.
