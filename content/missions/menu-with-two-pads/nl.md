## title

Menu met twee pads

## summary

Een 5-wegschakelaar gebruikt een pin voor elke richting. Een AD-toetsenbord zet vijf knoppen op één analoge pin.

## complete

Het board noemde elke knop die je indrukte bij naam. De 5-wegschakelaar had vijf pinnen en een gemeenschappelijke draad nodig. Het AD-toetsenbord had maar één pin nodig: elke knop maakt zijn eigen spanning, en het board onderscheidt ze aan de meting.

## step:add-ad

Er staat al een **microcontroller**-board met een gele led klaar. Voeg een **AD-toetsenbord** toe. Sluit zijn OUT-pin aan op pin A0 van het board, zijn **+**-pin op de 5V-pin en zijn GND-pin op de zwarte draad. Druk op **Start**, selecteer het toetsenbord en druk op **Knop 3**.

## step:add-nav

Voeg een **5-wegnavigatieschakelaar** toe. Sluit zijn COM-pin aan op de zwarte draad. Sluit zijn pinnen UP, DWN, LFT, RHT en MID aan op pinnen 2, 3, 4, 5 en 6 van het board. Druk op **Start**, selecteer de schakelaar en gebruik **Omhoog duwen**.

## hint:needs-ad

Sleep een **AD-toetsenbord** uit de la **Onderdelen** naar de werkbank.

## hint:out-not-on-a0

De OUT-pin van het toetsenbord moet aansluiten op pin A0 van het board.

## hint:vcc-not-on-5v

De +-pin van het toetsenbord moet aansluiten op de 5V-pin van het board.

## hint:ad-gnd-not-to-minus

De GND-pin van het toetsenbord moet aansluiten op de zwarte draad.

## hint:button-not-seen

Het board heeft “Button 3” niet gezien. Druk op **Start**, selecteer dan het toetsenbord en druk op **Knop 3**.

## hint:needs-nav

Sleep een **5-wegnavigatieschakelaar** uit de la **Onderdelen** naar de werkbank.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:com-not-to-minus

De COM-pin van de schakelaar moet aansluiten op de zwarte draad.

## hint:up-not-on-pin

De UP-pin van de schakelaar moet aansluiten op pin 2 van het board.

## hint:mid-not-on-pin

De MID-pin van de schakelaar moet aansluiten op pin 6 van het board.

## hint:up-not-seen

Het board heeft “Up” niet gezien. Druk op **Start**, selecteer dan de schakelaar en gebruik **Omhoog duwen**.

## deeper:ladder-of-voltages

In het AD-toetsenbord zit een reeks weerstanden tussen de voeding en de OUT-pin. Elke knop tapt de reeks op een andere plek af, dus elke maakt zijn eigen spanning. Eén analoge pin kan vijf knoppen onderscheiden. De prijs is dat twee knoppen die tegelijk worden ingedrukt een verwarde meting geven.
