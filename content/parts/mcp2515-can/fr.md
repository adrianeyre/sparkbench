<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **module MCP2515** relie une carte à un **bus CAN**, le réseau qu'utilisent les voitures et les machines. Le contrôleur MCP2515 parle à la carte en **SPI** (SCK, SI, SO, CS et INT), et un émetteur-récepteur TJA1050 pilote la paire du bus, **CANH** et **CANL**, sur le bornier à vis.

Chaque message a un identifiant, et quand deux nœuds parlent en même temps, l'identifiant le plus petit gagne sans qu'aucun des deux messages soit abîmé. Tous les autres nœuds confirment un message correct, donc un nœud seul sur le bus ne reçoit aucune réponse.

Le module a un **quartz de 8 MHz** (certains ont 16 MHz). Le programme doit indiquer le même quartz (`MCP_8MHZ`), sinon le débit est faux et aucun autre nœud ne le comprend. Tous les nœuds d'un bus ont besoin du même débit. Place une **terminaison de 120 Ω** entre CANH et CANL à chaque bout du bus : le **cavalier J1** en met une, ici le réglage **Terminaison 120 Ω en place**. Relie CANH à CANH et CANL à CANL.

Il a besoin de **5 V** pour son émetteur-récepteur. Il convient au diagnostic des voitures, aux robots et aux machines dont les contrôleurs partagent une seule paire de fils.
