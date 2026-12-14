<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **PCF8574** geeft een bord acht extra pinnen, **P0** tot **P7**, via I2C. Het bord schrijft één byte om alle acht tegelijk in te stellen en leest één byte om ze allemaal te zien.

Een pin die op 0 staat, trekt hard naar massa, dus hij kan de stroom van een led opnemen die vanaf de voeding is aangesloten. Een pin die op 1 staat, is slechts een zwakke pull-up, dus een knop naar massa kan hem laag trekken, en het bord leest hem als ingang. Daarom begint elke pin op 1 en branden leds eraan als de pin 0 is.

**A0**, **A1** en **A2** stellen zijn adres in van 0x20 tot 0x27, dus acht kunnen een bus delen. **INT** gaat laag als een ingang verandert, tot het bord de pinnen leest. Hij werkt op 2,5 V tot 6 V.

Het is de chip op de backpack achter de meeste lcd's met tekens, en wordt gebruikt voor extra knoppen, leds en toetsenblokken.
