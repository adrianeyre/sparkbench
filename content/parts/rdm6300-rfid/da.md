<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300** læser **125 kHz** EM4100-brikker, den ældre slags kort og nøglebrikker, der bruges til døre og stempelure. Den behøver intet bibliotek for at starte: Når en brik kommer tæt på dens flade antennespole, sender den brikkens id ud af **TX** ved **9600 baud**, igen og igen, så længe brikken bliver der.

Hver besked er 14 byte: **0x02** til start, **10 hex-tegn** (en versionsbyte og det 4 byte lange id), **2 hex-tegn** kontrolsum (alle fem byte XOR'et sammen) og **0x03** til slut. Forbind dens TX til boardets RX; dens RX bruges ikke.

Den kører kun på **5 V**. Dens brikker er ikke de samme som 13,56 MHz MIFARE-kort: En RC522 eller PN532 kan ikke læse dem, og den kan ikke læse deres. Brug stimulussen **Brik holdt mod læseren** til at vælge en brik. Den passer til døradgang, stempelure og foderautomater til kæledyr, der kender hver brik.
