## title

Veeg over een gebarensensor

## summary

Een APDS-9960 ziet een hand voorbijvegen. Een bord maakt van elke veeg een brandende led.

## complete

Je gebarensensor werkt. De APDS-9960 heeft vier piepkleine lichtsensoren die een hand zien voorbijgaan. Het bord vraagt hem over I2C welke kant de hand op ging, drukt het antwoord af en laat die led branden. Hij werkt op 3,3 V, dus zijn VCC wordt verbonden met pin 3V3 van het bord.

## step:add-sensor

Voeg een **APDS-9960-gebarensensor** toe. Zijn VCC gaat naar pin **3V3** van het bord, **niet** naar de 5V-pin, die hem kan beschadigen. Zijn GND gaat bij de zwarte draad, zijn SDA naar **A4** en zijn SCL naar **A5**.

## step:swipe-left

Druk op **Start**. Selecteer de sensor en druk op **Naar links vegen**. Het bord drukt Left af en de gele led gaat branden.

## tip:swipe-left

Druk op **Start**, selecteer dan de sensor en druk op **Naar links vegen**.

## hint:needs-sensor

Sleep een **APDS-9960-gebarensensor** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:vcc-not-to-3v3

De VCC van de sensor moet een kolom delen met pin **3V3** van het bord.

## hint:gnd-not-to-minus

De GND van de sensor moet een kolom delen met de zwarte draad.

## hint:sda-not-on-a4

De SDA van de sensor moet een kolom delen met pin **A4** van het bord.

## hint:scl-not-on-a5

De SCL van de sensor moet een kolom delen met pin **A5** van het bord.

## hint:no-swipe

Het bord heeft geen veeg gezien. Druk op **Start** en druk dan op **Naar links vegen**.

## hint:left-lit

De stroom van de gele led klopt nog niet.

## hint:no-swipe-seen

De gele led is donker. Druk op **Start**, selecteer de sensor en druk op **Naar links vegen**.

## deeper:more-than-gestures

De APDS-9960 doet vier dingen. Hij leest gebaren, hoe dichtbij een hand is, de kleur ervoor en het kamerlicht. Elk is een aparte stimulus op het onderdeel. Deze missie gebruikt alleen de gebaren.
