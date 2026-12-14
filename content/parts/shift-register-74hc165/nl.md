<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC165** is een schuifregister dat acht ingangen leest via drie pinnen van het bord. Als je SH/LD̄ laag trekt, worden de niveaus op A tot H op hetzelfde moment in de chip gekopieerd. Als SH/LD̄ weer hoog is, schuift elke stijgende flank op CLK elke bit één plaats op richting QH, zodat het bord ze na elkaar op één pin leest.

Het is een chip met 16 pinnen die op 2 tot 6 V werkt. CLK INH moet laag zijn om de klok te laten werken; Q̄H geeft dezelfde bit geïnverteerd. SER vult het register vanaf het andere uiteinde: verbind hem met QH van een tweede 74HC165 en het bord leest zestien ingangen in één keer.

Elke ingang heeft een vast niveau nodig, dus knoppen gaan met een pull-up- of pull-downweerstand. Hij is geschikt voor knoppenpanelen, DIP-schakelaarinstellingen en toetsenborden. In C leest `shiftIn` een byte; in MicroPython klok je hem met `machine.Pin`.
