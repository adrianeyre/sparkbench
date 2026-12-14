<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300** leser EM4100-brikker på **125 kHz**, den eldre typen kort og nøkkelbrikker som brukes til dører og stemplingsur. Den trenger ikke noe bibliotek for å starte: Når en brikke kommer nær den flate antennespolen, sender den ID-en til brikken ut av **TX** på **9600 baud**, igjen og igjen så lenge brikken blir der.

Hver melding er 14 byte: **0x02** for start, **10 heksadesimale tegn** (en versjonsbyte og ID-en på 4 byte), **2 heksadesimale tegn** kontrollsum (alle fem byte XOR-et sammen) og **0x03** for slutt. Koble TX på den til RX på kortet; RX på den brukes ikke.

Den går bare på **5 V**. Brikkene dens er ikke de samme som MIFARE-kort på 13,56 MHz: En RC522 eller PN532 kan ikke lese dem, og den kan ikke lese deres. Bruk stimulusen **Brikke holdt mot leseren** for å velge en brikke. Den passer til dørinngang, stemplingsur og fôrautomater for kjæledyr som kjenner hver brikke.
