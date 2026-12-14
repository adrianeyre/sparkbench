<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **CD4013** bevat twee D-flipflops. Elke flipflop onthoudt één bit.

Als CLK van laag naar hoog gaat, kopieert Q de waarde van D. Op elk ander moment houdt Q zijn waarde. Q̄ is altijd het tegenovergestelde van Q.

SET en RST werken meteen, zonder de klok. Een hoog op SET maakt Q hoog, en een hoog op RST maakt hem laag. Houd ze aan − als je ze niet gebruikt.

Verbind Q̄ met D, en elke klokpuls klapt Q om. Zo deel je de klok door 2, of maak je een drukknop die aan en uit schakelt. Het is een CMOS-chip die op 3 V tot 15 V werkt.
