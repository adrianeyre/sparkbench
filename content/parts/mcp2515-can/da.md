<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP2515-modulet** sætter et board på en **CAN-bus**, det netværk biler og maskiner bruger. MCP2515-controlleren taler med boardet over **SPI** (SCK, SI, SO, CS og INT), og en TJA1050-transceiver driver busparret, **CANH** og **CANL**, på skrueterminalen.

Hver besked har et id, og når to knudepunkter taler på samme tid, vinder det laveste id, uden at nogen af beskederne bliver ødelagt. Alle de andre knudepunkter bekræfter en god besked, så et knudepunkt, der er alene på bussen, får intet svar.

Modulet har en **8 MHz-krystal** (nogle har 16 MHz). Programmet skal angive den samme krystal (`MCP_8MHZ`), ellers bliver bithastigheden forkert, og intet andet knudepunkt forstår det. Alle knudepunkter på en bus skal have den samme bithastighed. Sæt en **120 Ω-terminering** mellem CANH og CANL i hver ende af bussen: **jumperen J1** sætter en i, her indstillingen **120 Ω-terminering monteret**. Forbind CANH til CANH og CANL til CANL.

Det skal have **5 V** til sin transceiver. Det passer til fejlsøgning på biler, robotter og maskiner, hvis controllere deler ét ledningspar.
