<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TEA5767-modulen** er en **FM-radio** som et kort stiller inn over **I2C**, på adressen **0x60**. For å stille den inn skriver Programmet **5 byte** med frekvensen (som et PLL-tall) og innstillinger som demping og mono; det finnes ingen registre å peke på. Ved å lese 5 byte tilbake får det vite om radioen er innstilt, **signalnivået** (0–15) og om stasjonen sender i **stereo**.

Her hører den noen få late-som-stasjoner i FM-båndet, 87,5–108 MHz. Still inn nær en av dem, så hopper nivået opp; mellom stasjonene er det bare svak støy. Et søk finner neste stasjon av seg selv.

Den går på **3,3 V eller 5 V**, med hodetelefonforsterker og antennekontakt på kortet. Den passer til bordradioer og mottakere med skjerm og knapper for innstilling.
