<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo MCP2515** collega una scheda a un **bus CAN**, la rete che usano auto e macchinari. Il controller MCP2515 parla con la scheda via **SPI** (SCK, SI, SO, CS e INT), e un ricetrasmettitore TJA1050 pilota la coppia del bus, **CANH** e **CANL**, sul morsetto a vite.

Ogni messaggio ha un identificatore, e quando due nodi parlano insieme vince l'identificatore più basso senza che nessuno dei due messaggi si rovini. Tutti gli altri nodi confermano un messaggio buono, quindi un nodo da solo sul bus non riceve risposta.

Il modulo ha un **quarzo da 8 MHz** (alcuni ne hanno uno da 16 MHz). Il programma deve indicare lo stesso quarzo (`MCP_8MHZ`), altrimenti la velocità in bit risulta sbagliata e nessun altro nodo lo capisce. Tutti i nodi di un bus hanno bisogno della stessa velocità in bit. Metti una **terminazione da 120 Ω** tra CANH e CANL a ogni estremità del bus: il **ponticello J1** ne inserisce una, qui l'impostazione **Terminazione da 120 Ω montata**. Collega CANH a CANH e CANL a CANL.

Ha bisogno di **5 V** per il suo ricetrasmettitore. Va bene per la diagnosi delle auto, i robot e le macchine i cui controller condividono una sola coppia di fili.
