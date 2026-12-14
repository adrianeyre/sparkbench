## title

Een led meten met een INA219

## summary

Een INA219 zit in het voedingspad en meldt de spanning, de stroom en het vermogen aan een board. Meet er een led mee.

## complete

Je vermogensmeter werkt. De hele stroom van de led loopt door een piepkleine shuntweerstand in de INA219. De chip meet de kleine spanning erover en rekent de stroom uit. Hij meldt het board via I2C de volt, milliampère en milliwatt.

## step:add-meter

Voeg een **INA219 stroom- en spanningssensor** toe. Zijn VCC gaat naar de **5V**-pin van het board en zijn GND bij de zwarte draad. Zijn SDA gaat naar **A4** en zijn SCL naar **A5**. Zijn VIN+ gaat bij de rode draad en zijn VIN− naar de weerstand, zodat de stroom van de led erdoorheen loopt.

## step:read-power

Druk op **Start** en open de **Seriële monitor**. Het board print de volt, de milliampère en de milliwatt. De led neemt ongeveer 20 mA op.

## tip:read-power

Druk op **Start** en open de **Seriële monitor**.

## hint:needs-meter

Sleep een **INA219 stroom- en spanningssensor** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vcc-not-to-5v

De VCC van de meter moet een kolom delen met de **5V**-pin van het board.

## hint:gnd-not-to-minus

De GND van de meter moet een kolom delen met de zwarte draad.

## hint:sda-not-on-a4

De SDA van de meter moet een kolom delen met de **A4**-pin van het board.

## hint:scl-not-on-a5

De SCL van de meter moet een kolom delen met de **A5**-pin van het board.

## hint:vinp-not-to-plus

De VIN+ van de meter moet een kolom delen met de rode draad.

## hint:vinm-not-to-load

De VIN− van de meter moet een kolom delen met de weerstand van 330 Ω.

## hint:no-reading

Het board heeft geen meting geprint. Druk op **Start** en controleer de draden van de meter.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:led-not-fed

Er komt geen stroom bij de led. De meter moet tussen de rode draad en de weerstand zitten.

## deeper:shunt-resistor

De INA219 heeft een shuntweerstand van 0,1 Ω. 20 mA door 0,1 Ω laat maar 2 mV vallen. De versterker van de chip is gevoelig genoeg om dat te lezen, en stuurt het antwoord als getal via I2C. Omdat de meter in het voedingspad zit, moet hij de hele stroom van de belasting dragen.
