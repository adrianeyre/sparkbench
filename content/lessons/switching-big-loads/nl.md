## title

Grote belastingen schakelen

## summary

Een klein signaal bedient een relais, en het relais schakelt een aparte belasting.

## overview

Een pin of een knop kan maar weinig stroom geven. Een lamp, een motor of een kachel heeft veel meer nodig. Daarom gebruiken we een **schakelaar die een ander circuit bedient**.

Er zijn twee hoofdmanieren.

- Een **transistor** heeft geen bewegende delen. Hij is snel en klein. Maar hij laat de stroom maar één kant op, en er valt een beetje spanning over weg.
- Een **relais** is een spoel die een metalen contact aantrekt. Er zit een echte schakelaar in. Het houdt de belasting gescheiden van het signaal. Het is trager, en het klikt.

Hier schakelt een transistor de spoel van het relais. De contacten van het relais schakelen dan de lampjes. Zo zie je beide ideeën samenwerken.

## components

- **Gelijkspanningsbron**: 5 V.
- **Drukknop**: het kleine signaal.
- **Basisweerstand**: 4,7 kΩ.
- **NPN-transistor**: schakelt de spoel van het relais.
- **Relais**: de spoel trekt een contact over. COM is het middelste contact. NC is in rust gesloten. NO sluit als de spoel aan staat.
- **Vrijloopdiode**: over de spoel, om de piek op te vangen.
- **Twee leds**: rood op NC en groen op NO. Elk heeft een weerstand van 330 Ω.

## circuit

Druk op **Start**. Het relais is in rust, dus het rode lampje brandt.

Houd de knop ingedrukt. De transistor gaat aan, de spoel krijgt stroom en het contact wisselt. Rood gaat uit en groen gaat branden.

Laat los. Het relais valt terug en rood komt terug. Misschien zie je de diode de piek opvangen.

## maths

De knop hoeft alleen de basisstroom te dragen:

$$ I_B = (V − 0.7) / R_B $$

Dat is ongeveer {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. De spoel neemt veel meer, ongeveer 70 mA. De transistor vult het verschil aan.

De contacten van het relais kunnen tot 10 A aan. Eén klein duwtje schakelt dus een belasting die vele malen groter is dan de knop zelf aankan. De belastingkring heeft ook zijn eigen pad, los van de spoel.

## deeper:thyristor

Een **thyristor** is een schakelaar die blijft hangen. Een kleine puls zet hem aan, en hij blijft aan tot de stroom stopt. Hij wordt gebruikt voor grote belastingen, zoals dimmers voor het lichtnet. Deze simulator heeft nog geen thyristor, dus hier doet een relais of een transistor het werk.
