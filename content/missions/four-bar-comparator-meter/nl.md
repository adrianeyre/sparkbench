## title

Vierbalkenmeter met comparators

## summary

Een viervoudige comparator laat meer leds branden naarmate een knop hoger staat. Twee chips kunnen dit werk doen.

## complete

Je meter werkt. Elke comparator stelt één vraag: staat de knop boven mijn trede? Als dat zo is, trekt zijn uitgang omlaag en gaat zijn led branden. Een LM339 of een LM2901 zou dit werk kunnen doen.

## step:add-comparator

Een knop en een ladder van vijf weerstanden van 10 kΩ staan klaar. Voeg een **viervoudige comparator** toe. Een **LM339** is een goed begin. Een **LM2901** kan ook. Pin 3 gaat naar de rode draad en pin 12 naar de zwarte draad. De vier −-ingangen (pin 4, 6, 8 en 10) gaan allemaal naast het middelste pootje van de knop. De vier +-ingangen gaan naar de vier treden van de ladder.

## step:add-leds

Voeg vier **leds** toe, elk van één weerstand van 1 kΩ naar de uitgang van zijn comparator. Elk lang pootje wijst naar zijn weerstand. Druk op **Start**. De knop staat op 4,5 V, dus de eerste twee leds branden. Selecteer de knop en schuif de **Knopstand** omhoog om er meer te laten branden.

## hint:needs-comparator

Sleep een viervoudige comparator uit de lade **Onderdelen**. Een LM339 is een goede keuze.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:no-power

Pin 3 moet een kolom delen met de rode draad. Pin 12 moet een kolom delen met de zwarte draad.

## hint:input-not-on-knob

Pin 4, de −-ingang van de eerste comparator, moet een kolom delen met het middelste pootje van de knop.

## hint:step-wrong

Pin 5 hoort op de eerste trede van de ladder te zitten, ongeveer 1,8 V. Controleer of de chip in de juiste kolommen zit.

## hint:needs-four-leds

Voeg vier leds toe, één voor elke comparatoruitgang.

## hint:first-not-low

De eerste uitgang moet omlaag trekken. Controleer of het korte pootje van de led op de uitgang zit en of de knop op 4,5 V staat.

## hint:second-not-low

De tweede uitgang moet omlaag trekken. Controleer of het korte pootje van de led op de uitgang zit en of de knop op 4,5 V staat.

## hint:third-not-off

De derde uitgang moet uit zijn, want zijn trede ligt op 5,4 V, boven de knop. Controleer of de **Knopstand** in het midden staat.

## deeper:pull-low

Een comparatoruitgang kan alleen omlaag trekken. Zijn led hangt van de rode draad aan de uitgang, dus de led gaat branden als de uitgang omlaag trekt. Dat gebeurt als de knop (−) boven de trede (+) staat. De ladder geeft treden op 1,8, 3,6, 5,4 en 7,2 V. Bij 4,5 V zijn twee treden gepasseerd.
