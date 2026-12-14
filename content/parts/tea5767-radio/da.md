<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TEA5767-modulet** er en **FM-radio**, som et board indstiller over **I2C** på adressen **0x60**. For at indstille den skriver programmet **5 byte** med frekvensen (som et PLL-tal) og indstillinger som lydløs og mono; der er ingen registre at pege på. Ved at læse 5 byte tilbage får det at vide, om radioen er indstillet, **signalniveauet** (0–15) og om stationen sender i **stereo**.

Her hører den nogle få foregivne stationer i FM-båndet, 87,5–108 MHz. Indstil tæt på en, og niveauet springer op; mellem stationerne er der kun svag støj. En søgning finder selv den næste station.

Det kører på **3,3 V eller 5 V**, med sin hovedtelefonforstærker og antennestik på printet. Det passer til bordradioer og modtagere med et display og knapper til at indstille.
