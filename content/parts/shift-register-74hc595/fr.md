<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **74HC595** est un registre à décalage qui transforme trois broches de la carte en huit sorties. La carte envoie un octet bit par bit : elle met SER à l'état haut ou bas, puis envoie une impulsion sur SRCLK, et chaque impulsion décale chaque bit d'une place. Quand les huit sont entrés, une impulsion sur RCLK les copie vers les sorties QA à QH en même temps, donc les LED ne scintillent jamais pendant que l'octet suivant entre.

C'est une puce à 16 broches. VCC et GND l'alimentent de 2 à 6 V. OĒ doit être à l'état bas pour que les sorties fonctionnent, et SRCLR̄ doit être à l'état haut, sinon le registre reste vide. QH' est le bit qui tombe au bout : relie-le à SER d'un deuxième 74HC595, cadence les deux ensemble, et trois broches pilotent seize sorties, ou plus avec plus de puces.

Chaque sortie peut piloter une LED à travers une résistance. Il convient aux rangées de LED, aux chiffres à 7 segments, aux barres de LED et aux cartes de relais. En C, `shiftOut` envoie un octet ; en MicroPython, c'est le pilote `sr_74hc595_bitbang` qui le fait.
