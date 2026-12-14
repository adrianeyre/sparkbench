<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP2515-modulen** kobler et kort til en **CAN-buss**, nettverket som biler og maskiner bruker. MCP2515-kontrolleren snakker med kortet over **SPI** (SCK, SI, SO, CS og INT), og en TJA1050-transceiver driver busslederne, **CANH** og **CANL**, på skrueklemmen.

Hver melding har en ID, og når to noder snakker samtidig, vinner den laveste ID-en uten at noen av meldingene blir ødelagt. Alle de andre nodene bekrefter en god melding, så en node som er alene på bussen, får ikke noe svar.

Modulen har en **8 MHz-krystall** (noen har 16 MHz). Programmet må oppgi den samme krystallen (`MCP_8MHZ`), ellers blir bithastigheten feil, og ingen andre noder forstår den. Alle nodene på en buss trenger samme bithastighet. Sett en **120 Ω-terminering** mellom CANH og CANL i hver ende av bussen: **jumperen J1** setter inn én, her innstillingen **120 Ω-terminering montert**. Koble CANH til CANH og CANL til CANL.

Den trenger **5 V** til transceiveren. Den passer til feilsøking på biler, roboter og maskiner der kontrollerne deler ett ledningspar.
