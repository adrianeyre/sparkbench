## title

Laat een staafdiagram oplichten

## summary

Een led-staafdiagram is tien leds in één behuizing. Laat er een paar oplichten om een niveaumeter te maken.

## complete

Vier van de tien segmenten branden als een meter op 40%. Elk segment is een eigen led met een eigen weerstand. Een microcontroller of een reeks comparatoren kan er meer of minder laten branden als een signaal stijgt.

## step:add-bar

Plaats het **led-staafdiagram** over het midden van het board. Verbind alle tien de pootjes aan de **−**-kant (pin 11 tot 20) met de zwarte draad. Dit zijn de kathodes. Er brandt nog niets.

## step:light-two

Voeg twee **weerstanden** toe van de rode draad naar de pootjes voor segment **1** en **2** (pin 1 en 2). Druk op **Start**. Twee segmenten branden.

## step:light-four

Voeg nog twee **weerstanden** toe voor segment **3** en **4**. Druk op **Start**. Vier segmenten branden, als een meter op 40%.

## hint:needs-bar

Sleep het led-staafdiagram uit de la **Onderdelen** op het board.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:cathode-not-to-minus

Verbind de kathodepootjes aan de −-kant (pin 11 tot 20) met de zwarte draad.

## hint:needs-resistors

Je hebt twee weerstanden nodig. Sleep ze uit de la **Onderdelen**.

## hint:one-not-joined

Een weerstand moet in dezelfde kolom zitten als het pootje van segment 1.

## hint:two-not-joined

Een weerstand moet in dezelfde kolom zitten als het pootje van segment 2.

## hint:segment-current

De segmenten krijgen nog geen veilige stroom.

## hint:dark

Er loopt geen stroom. Verbindt elke weerstand + met een segmentpootje?

## hint:needs-four

Je hebt in totaal vier weerstanden nodig.

## hint:three-not-joined

Een weerstand moet in dezelfde kolom zitten als het pootje van segment 3.

## hint:four-not-joined

Een weerstand moet in dezelfde kolom zitten als het pootje van segment 4.

## hint:more-current

De nieuwe segmenten krijgen geen veilige stroom.

## hint:more-dark

Een nieuw segment is donker. Verbindt elke weerstand + met zijn pootje?

## deeper:ten-leds

Segment n heeft zijn anode op pin n en zijn kathode op pin 21 − n, dus de pins lopen in een ring. Elk segment is een aparte led, dus elk heeft een eigen weerstand nodig. 5 V min ongeveer 2 V laat 3 V over, en 3 V ÷ 220 Ω is ongeveer 14 mA per segment.
