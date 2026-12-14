<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC161** is een 4-bits binaire teller. Q0 tot Q3 geven de telling, van 0 tot 15.

Hij telt als CP van laag naar hoog gaat, maar alleen zolang CEP en CET allebei hoog zijn. Alle vier de bits veranderen op hetzelfde moment.

Een laag op MR̄ zet hem meteen op 0. Een laag op PĒ laadt bij de volgende klokpuls het getal op D0 tot D3. TC wordt hoog bij 15, klaar om de volgende chip een klok te geven.

Hij werkt op 2 V tot 6 V. Verbind ingangen die je niet gebruikt met + of −.
