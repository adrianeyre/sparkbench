## title

Kleuren tellen met een TCS3200

## summary

Een TCS3200 maakt van elke lichtkleur een stroom pulsen. Een bord meet de tijd en laat de led van de sterkste kleur branden.

## complete

Je kleursensor werkt. De TCS3200 heeft vier kleurfilters. Het bord kiest er één met de pinnen S2 en S3 en meet hoe lang OUT laag blijft. Een kortere puls betekent meer van die kleur. Het bord laat de rode, groene of blauwe led branden voor de sterkste.

## step:add-sensor

Voeg een **TCS3200-kleursensor** toe. Zijn pinnen S0, S1, S2 en S3 gaan naar de pinnen **D4**, **D5**, **D6** en **D7** van het bord. Zijn OUT gaat naar **D8**. Zijn VCC gaat naar de **5V**-pin van het bord en zijn GND bij de zwarte draad.

## step:show-red

Druk op **Start**. Het bord print een pulslengte voor elke kleur. Selecteer dan de sensor en kies de voorinstelling **Rijpe tomaat** voor zijn **Kleur**. De rode led gaat branden.

## tip:show-red

Druk op **Start**, selecteer dan de sensor en kies de voorinstelling **Rijpe tomaat** voor **Kleur**.

## hint:needs-sensor

Sleep een **TCS3200-kleursensor** uit de lade **Onderdelen**.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:vcc-not-to-5v

De VCC van de sensor moet in dezelfde kolom zitten als de **5V**-pin van het bord.

## hint:gnd-not-to-minus

De GND van de sensor moet in dezelfde kolom zitten als de zwarte draad.

## hint:s0-not-on-d4

De S0 van de sensor moet in dezelfde kolom zitten als de **D4**-pin van het bord.

## hint:s3-not-on-d7

De S3 van de sensor moet in dezelfde kolom zitten als de **D7**-pin van het bord.

## hint:out-not-on-d8

De OUT van de sensor moet in dezelfde kolom zitten als de **D8**-pin van het bord.

## hint:no-reading

Het bord heeft geen kleurmeting geprint. Druk op **Start** en controleer de draden van de sensor.

## hint:red-lit

De stroom van de rode led klopt nog niet.

## hint:colour-not-red

De rode led is donker. Selecteer de sensor en kies de voorinstelling **Rijpe tomaat** voor **Kleur** terwijl de schakeling loopt.

## deeper:pulse-timing

De TCS3200 maakt van licht een blokgolf. Hoe meer licht van de gekozen kleur, hoe sneller de golf. De pinnen S0 en S1 schalen de golf omlaag, zodat een bord hem kan volgen. Het bord meet hoe lang OUT laag blijft: een korte puls is een snelle golf, en een snelle golf is een sterke kleur.
