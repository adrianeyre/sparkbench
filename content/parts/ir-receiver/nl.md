<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **IR-ontvanger** vangt het onzichtbare infrarode (IR) licht van een afstandsbediening op. Hij luistert alleen naar licht dat 38.000 keer per seconde knippert (38 kHz), dus zonlicht en lampen foppen hem niet. Hij haalt het geknipper weg en geeft je alleen het patroon van de uitbarstingen.

Het is een klein zwart koepeltje op drie pootjes. Met de koepel naar je toe zijn de pootjes OUT, GND en VCC, in die volgorde. Hij werkt op 2,7 V tot 5,5 V. OUT staat HOOG en gaat LAAG zolang elke uitbarsting duurt, dus hij is **actief laag**.

Een afstandsbediening stuurt een **IR-bericht** in NEC-code. Het begint met een uitbarsting van 9 ms en een pauze van 4,5 ms. Dan komen 32 bits: het adres, het omgekeerde adres, de opdracht en de omgekeerde opdracht. Korte pauzes tussen de uitbarstingen betekenen 0 en lange pauzes betekenen 1. Zolang een toets wordt ingedrukt gehouden, stuurt de afstandsbediening in plaats daarvan een korte herhaalcode.

Op de werkbank hoort elke IR-ontvanger die niet is afgedekt elk IR-bericht, dus je hoeft nergens op te richten. Vink zijn instelling **Afgedekt** aan om er een hand overheen te leggen: dan hoort hij niets.

Gebruik hem om lampen, robots en menu's met een afstandsbediening te bedienen, of om een board berichten naar een ander board te laten sturen met een infraroodled.
