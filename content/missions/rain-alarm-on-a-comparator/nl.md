## title

Regenalarm met een comparator

## summary

Een comparator houdt een regensensor in de gaten en laat een led branden als de sensor nat wordt. Twee chips kunnen deze klus doen.

## complete

Je regenalarm werkt. De comparator vraagt alleen welke ingang hoger is. Als de natte sensor de −-ingang boven de referentie van 4,5 V tilt, trekt de uitgang naar beneden en gaat de led branden. Een LM393 of een LM2903 kan deze klus doen.

## step:add-comparator

Een referentie van 4,5 V en een regensensor zijn klaar. Voeg een **dubbele comparator** toe. Een **LM393** is een goed begin. Een **LM2903** kan ook. Zijn voedingspin (**vcc**) gaat naar de rode draad en zijn **gnd**-pin naar de zwarte draad. Zijn +-ingang gaat bij de referentie. Zijn −-ingang gaat bij de regensensor.

## step:add-led

Voeg een **led** toe van de weerstand van 1 kΩ naar de uitgang van de comparator. Zijn lange pootje wijst naar de weerstand. Druk op **Start**. Het is droog, dus de led is uit. Selecteer de regensensor en schuif **Vocht** omhoog naar 80.

## hint:needs-comparator

Sleep een dubbele comparator uit de la **Onderdelen**. Een LM393 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:no-power

De **vcc**-pin van de comparator moet een kolom delen met de rode draad. Zijn **gnd**-pin gaat naar de zwarte draad.

## hint:minus-not-on-sensor

De −-ingang van de comparator moet een kolom delen met het onderste pootje van de regensensor, waar de weerstand van 10 kΩ zit.

## hint:reference-wrong

De +-ingang hoort op ongeveer 4,5 V te zitten. Controleer of hij een kolom deelt met de twee weerstanden van 10 kΩ die de referentie maken.

## hint:led-not-to-output

De weerstand en de led moeten een ketting vormen van de rode draad naar de uitgang van de comparator, met het korte pootje van de led bij de uitgang.

## hint:led-current

De led doet nog niet wat hij moet doen.

## hint:still-dry

De led is donker. Maak de sensor nat: selecteer hem en zet **Vocht** hoger terwijl de Schakeling draait.

## deeper:open-collector

Deze comparators hebben een open-collectoruitgang. Die kan alleen naar beneden trekken. Als − hoger is dan +, verbindt hij de uitgang met 0 V en gaat de led branden. Anders laat hij los en heeft de led geen pad. Droog is de sensor ongeveer 40 kΩ en zit − in de buurt van 1,8 V. Bij 80 % vocht zakt hij naar ongeveer 4 kΩ en stijgt − naar ongeveer 6,4 V.
