<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **NEO-6M GPS-module** berekent waar hij is uit de signalen van satellieten boven hem. Eén keer per seconde stuurt hij wat hij weet als tekstregels, NMEA-zinnen genoemd, via serieel op 9600 baud: de tijd, de datum, de breedtegraad en lengtegraad, en hoeveel satellieten hij ziet. Elke zin begint met `$` en eindigt met een checksum, bijvoorbeeld `$GPRMC,093000.00,A,5130.04200,N,…`.

Hij zit op een klein printje met een vierkante, lichtbruine patchantenne, die naar de lucht moet wijzen. Verbind zijn TX met de RX van het bord (en zijn RX met de TX van het bord als je hem instellingen wilt sturen), en verbind de massa's. Een bibliotheek zoals TinyGPS++ in C of micropyGPS in Python leest de zinnen voor je.

In de simulator kies je waar hij is met de Stimuli **Breedtegraad** en **Lengtegraad**, en hoeveel satellieten hij ziet. Zolang **Satellietpositie** niet aan staat (en hij er minstens drie ziet), stuurt hij de tijd maar geen locatie, zoals een echte binnenshuis doet.

Hij is geschikt voor trackers, kaarten, snelheidsmeters en klokken die zichzelf via de satellieten instellen.
