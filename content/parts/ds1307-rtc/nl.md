<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DS1307** is een realtimeklok: een chip die seconden, minuten, uren, dagen, maanden en jaren telt, en een bord via I2C op adres 0x68 de datum en tijd vertelt. De klok van een bord begint elke keer dat het wordt ingeschakeld weer vanaf nul. Deze gaat door.

Hij zit op een klein blauw printje met een houder voor een CR2032-knoopcel. Zolang het bord stroom heeft, loopt de klok op VCC. Valt de stroom weg, dan gaat hij verder op de cel, zodat de tijd nog klopt als je weer inschakelt. Haal de cel eruit (zet **Knoopcel geplaatst** uit) en de tijd gaat bij elke stroomuitval verloren: de klok begint opnieuw, stilstaand, op 1 januari 2000, tot een programma hem instelt.

In de simulator begint de klok bij de echte datum en tijd als de run start, en telt hij op de snelheid van de run. Zijn SQW-pin kan een blokgolf geven, 1 Hz voor een tikkende dubbele punt op een wijzerplaat. Hij heeft ongeveer 5 V nodig: onder 1,25 keer zijn cel van 3 V (ongeveer 3,75 V) schakelt hij over op de cel en houdt hij op met antwoorden, dus een voeding van 3,3 V is niet genoeg.

Hij is geschikt voor klokken, timers en datalogger die de tijd moeten onthouden als de stekker eruit is.
