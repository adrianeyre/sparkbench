<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **MCP2515-module** zet een board op een **CAN-bus**, het netwerk dat auto's en machines gebruiken. De MCP2515-controller praat met het board via **SPI** (SCK, SI, SO, CS en INT), en een TJA1050-transceiver stuurt het buspaar, **CANH** en **CANL**, op de schroefklem aan.

Elk bericht heeft een identificatie, en als twee knooppunten tegelijk praten, wint de laagste identificatie zonder dat een van beide berichten kapotgaat. Alle andere knooppunten bevestigen een goed bericht, dus een knooppunt dat alleen op de bus zit, krijgt geen antwoord.

De module heeft een **kristal van 8 MHz** (sommige hebben 16 MHz). Het programma moet hetzelfde kristal opgeven (`MCP_8MHZ`), anders klopt de bitsnelheid niet en begrijpt geen ander knooppunt hem. Elk knooppunt op een bus heeft dezelfde bitsnelheid nodig. Zet aan elk uiteinde van de bus een **afsluiting van 120 Ω** tussen CANH en CANL: de **jumper J1** plaatst er een, hier de instelling **120 Ω-afsluiting geplaatst**. Verbind CANH met CANH en CANL met CANL.

Voor zijn transceiver heeft hij **5 V** nodig. Hij past bij autodiagnose, robots en machines waarvan de controllers één draadpaar delen.
