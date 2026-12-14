<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **kristalloscillatormodul** är en kristall och kretsen som får den att svänga, inkapslade i en metallburk med fyra Ben i hörnen av fotavtrycket för ett chip med 14 ben.

Ge den 5 V på VCC och 0 V på GND så ger dess Ben OUT en fyrkantsvåg med dess frekvens. Inga kondensatorer eller motstånd behövs.

Koppla OUT till en mikrokontrollers XTAL1 för att klocka den, eller till ett logikchip som behöver en klocka. Dess Inställning **Frekvens** väljer 1 MHz till 20 MHz.
