<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **DFPlayer Mini** is een piepkleine MP3-speler. Hij speelt genummerde tracks af van een microSD-kaart en heeft een versterker van 3 W aan boord, dus een kleine luidspreker komt rechtstreeks tussen SPK_1 en SPK_2. Een bord bestuurt hem via serieel op 9600 baud, met commando's van 10 byte zoals "speel track 3" of "volume 20". De speler antwoordt, bijvoorbeeld als een track klaar is. BUSY is LOW terwijl een track speelt.

Hier staan de melodieën van de app op de kaart als track 1, 2, 3 enzovoort, en ze klinken als blokgolftonen door de luidspreker. Haal het vinkje bij **microSD-kaart erin** weg in de Instellingen om te zien wat een programma doet als de kaart ontbreekt. IO_1 en IO_2 springen naar de vorige en volgende track als je ze kort met GND verbindt.

Hij werkt op 3,2 V tot 5 V. Met een bord van 5 V zet je een weerstand van 1 kΩ in de lijn van de TX van het bord naar de RX van de speler. Zonder die weerstand kan de speler ruis van het bord oppikken, wat je hoort als gesis.
