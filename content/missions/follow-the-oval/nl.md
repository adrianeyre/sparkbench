<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Volg het ovaal

## summary

Verbind de linker- en rechtersensor van de rij met het bord, en de robot rijdt helemaal rond een ovaal van zwarte tape.

## complete

Je robot reed een hele ronde om het ovaal zonder de lijn kwijt te raken. Op de rechte stukken zag de middelste sensor de tape. In de bochten schoof de tape onder een zijsensor, en de robot draaide die kant op.

## step:join-sides

Het programma kan de sensoren naast het midden nog niet zien. Voeg twee draden toe: een van **D2** van de rij naar pin 3 van het bord, en een van **D4** naar pin 11.

## step:lap

Open de **Arena** en druk op **Start**. De robot moet helemaal rond het ovaal rijden en terugkomen waar hij begon, met zijn sensoren de hele tijd boven de lijn.

## tip:lap

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:left-missing

Verbind D2 van de rij met pin 3 van het bord, waar de doorzichtige hint het laat zien.

## hint:right-missing

Verbind D4 van de rij met pin 11 van het bord, waar de doorzichtige hint het laat zien.

## hint:lost-the-line

De robot reed in een bocht van de lijn af. Hij kan alleen draaien als een zijsensor het bord vertelt waar de lijn is. Kijk beide draden na.

## hint:no-lap

De robot is nog niet terug bij zijn start. Laat hem doorrijden in de Arena en kijk of hij de bochten volgt.

## deeper:bang-bang

Dit programma zet alleen een wiel stil of laat ze allebei rijden. Het stuurt nooit zachtjes. Dat heet **aan-uitregeling**, net als een verwarming die alleen aan of uit staat. Het werkt, maar de robot wiebelt. Betere lijnvolgers gebruiken de analoge uitgangen om harder te sturen als de lijn verder van het midden ligt.
