## title

Een stabiele rail

## summary

Een regelaar maakt van een hoge, schommelende spanning een stabiele lagere. Bouw een rail op basis van een voeding van 18 V.

## complete

De regelaar bracht 18 V terug naar een stabiele lagere spanning, en de led brandde daarop. Een 7805 geeft 5 V, een 7812 geeft 12 V en een AMS1117 geeft 3,3 V. De extra spanning verandert in warmte in de regelaar. De twee condensatoren strijken de bobbels glad.

## step:add-regulator

De voeding geeft 18 V. Voeg een **regelaar** toe. Elke regelaar is goed, zoals de **7805**, de **7812** of de **AMS1117**. Sluit zijn **IN**-pootje aan op de +rail en zijn **GND**-pootje op de −rail. Laat **OUT** vrij.

## step:add-lamp

Voeg een **weerstand** en een **rode led** toe na het **OUT**-pootje. Zet de weerstand op 1 kΩ. Zet het korte pootje van de led op de −rail. Druk op **Start**. De led brandt, en de uitgang ligt ver onder 18 V.

## step:add-capacitors

Voeg twee **elektrolytische condensatoren van 63 V** toe om de rail glad te maken. 18 V is te veel voor een kleine van 16 V. Zet er één tussen **IN** en **GND**, en één tussen **OUT** en **GND**. Hun lange pootjes gaan naar de hoogste spanning. Zet die op **IN** op 100 µF en die op **OUT** op 1 µF. Druk op **Start**.

## hint:needs-regulator

Sleep een **regelaar** uit de la **Onderdelen** naar het bord.

## hint:input-not-wired

Het **IN**-pootje van de regelaar moet naar de +rail.

## hint:ground-not-wired

Het **GND**-pootje van de regelaar moet naar de −rail.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:needs-led

Voeg een **led** toe na het **OUT**-pootje van de regelaar.

## hint:output-voltage

De uitgang van de regelaar klopt niet. Controleer of alle drie zijn pootjes zijn aangesloten.

## hint:output-low

Er komt bijna geen spanning uit. Controleer of **IN** op de +rail zit en **GND** op de −rail.

## hint:output-high

De uitgang is net zo hoog als de voeding. Controleer of **OUT** het pootje is dat de led voedt.

## hint:led-current

De stroom door de led klopt niet. Staat de weerstand op 1 kΩ?

## hint:led-dark

De led is donker. Zit hij de goede kant op en is hij aangesloten op het **OUT**-pootje?

## hint:needs-capacitors

Voeg twee **condensatoren** toe, één aan elke kant van de regelaar.

## hint:cap-not-wired

Het korte pootje van elke condensator gaat naar de −rail.

## deeper:wasted-heat

Een lineaire regelaar verbrandt wat hij niet gebruikt. Een 7805 op 18 V laat 13 V wegvallen. Bij een stroom van 100 mA is dat 13 × 0,1 = 1,3 W aan warmte. Daarom verspilt een grote daling energie en wordt hij heet.

## deeper:dropout

Een regelaar heeft een ingang nodig die iets boven de uitgang ligt om te werken. Een 7805 heeft ongeveer 7 V aan de ingang nodig. Regelaars met lage drop-out, zoals de LM2940, LP2950 en AMS1117, redden zich met veel minder.
