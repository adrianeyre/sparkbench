## title

Waterstroom tellen

## summary

Het wieltje van een waterstroomsensor maakt bij elke draai een puls. Een board telt de pulsen om de stroom te vinden.

## complete

Je stroommeter werkt. Water laat een wiel in de YF-S201 draaien, en een sensor erin maakt bij elke draai één puls. Het board telt de pulsen met een interrupt op pin 2. Het zijn 7,5 pulsen per seconde voor elke liter per minuut, dus het board deelt om de stroom af te drukken.

## step:add-led

De **waterstroomsensor (YF-S201)** staat al op de Werkbank, aangesloten op het board: OUT op **D2**. Voeg een rode **led** en een weerstand van 220 Ω toe om stromend water te laten zien. De weerstand gaat van pin **D13** van het board naar het lange pootje van de led. Het korte pootje gaat bij de zwarte draad.

## step:turn-on-the-tap

Druk op **Start** en open de **Seriële monitor**. Selecteer de sensor en zet de **Waterstroom** op 6 L/min. Het board drukt de stroom af en de led brandt zolang er water loopt.

## tip:turn-on-the-tap

Druk op **Start**, selecteer dan de sensor en verhoog de **Waterstroom**.

## hint:needs-led

Sleep een **led** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:out-not-on-d2

De OUT-draad van de sensor moet pin **D2** van het board bereiken. Hij zit er al aan: verplaats hem niet.

## hint:led-not-on-d13

De weerstand en de led moeten een keten vormen van pin **D13** van het bord naar de zwarte draad. Het lange pootje van de led wijst naar de weerstand.

## hint:no-flow

Het board heeft nog geen 6 L/min geteld. Druk op **Start** en wacht een paar seconden.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:tap-closed

De led is donker. Selecteer de sensor en verhoog de **Waterstroom** terwijl de schakeling draait.

## deeper:hall-wheel

Op het wiel in de sensor zit een magneet. Een Hall-chip voelt hem één keer per draai voorbijkomen en maakt een puls. Pulsen tellen is een klus voor een interrupt: het board stopt even met waar het mee bezig is om er één bij te tellen.
