<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**W5500-modulet** giver et board kablet **Ethernet**. W5500-chippen klarer selv det svære netværksarbejde; boardet taler med den over **SPI** (SCK, MOSI, MISO og chip select **SCS**), så hvert modul på bussen skal have sit eget CS-ben. Her forbinder kablet det til **det lade-som-om-netværk**, hvor et program kan bede om en adresse og sende webforespørgsler, der aldrig forlader din browser.

Chippen kører på **3,3 V**: Giv den strøm fra **3.3V**-benet eller fra **5V**, som dens egen regulator sænker. Sæt aldrig 5 V på 3.3V-benet. Dens signalben kan fint tåle et 5 V-board. Det bruger omkring 100 mA, mere end mange dele.

Brug stimulussen **Ethernet-kabel sat i** til at trække kablet ud: Forbindelsen går ned, og forespørgsler mislykkes. Det passer til vejrstationer, dataloggere og hjemmestyringer, der er sat i en router.
