<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP2515-modulen** kopplar ett kort till en **CAN-buss**, nätverket som bilar och maskiner använder. MCP2515-styrkretsen pratar med kortet via **SPI** (SCK, SI, SO, CS och INT), och en TJA1050-transceiver driver bussparet, **CANH** och **CANL**, på skruvplinten.

Varje meddelande har en identifierare, och när två noder pratar samtidigt vinner den lägsta identifieraren utan att något av meddelandena förstörs. Alla andra noder bekräftar ett bra meddelande, så en nod som är ensam på bussen får inget svar.

Modulen har en **8 MHz-kristall** (vissa har 16 MHz). Programmet måste ange samma kristall (`MCP_8MHZ`), annars blir bithastigheten fel och ingen annan nod förstår den. Alla noder på en buss behöver samma bithastighet. Sätt en **120 Ω-terminering** mellan CANH och CANL i varje ände av bussen: **bygeln J1** sätter dit en, här Inställningen **120 Ω-terminering monterad**. Koppla CANH till CANH och CANL till CANL.

Den behöver **5 V** till sin transceiver. Den passar för bildiagnostik, robotar och maskiner vars styrenheter delar på ett ledningspar.
