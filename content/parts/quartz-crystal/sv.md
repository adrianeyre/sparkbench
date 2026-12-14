<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **kvartskristall** är en tunn skiva kvarts i ett metallhölje. När den är en del av rätt krets ringer den som en pytteliten klocka med en exakt frekvens, miljontals gånger i sekunden.

Sätt den mellan en mikrokontrollers Ben XTAL1 och XTAL2, med en liten kondensator (ungefär 22 pF) från varje Ben till GND, så bestämmer den chipets klocka. Dess Inställning **Frekvens** väljer 4 MHz till 20 MHz: en Arduino Uno använder 16 MHz.

Dess två ben är likadana, så den kan sitta åt vilket håll som helst.
