<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **reflexsensor** har en infraröd LED och en fototransistor sida vid sida i ett svart block, båda vända åt samma håll. LED:ens ljus når transistorn bara genom att studsa mot något framför den. En vit yta några millimeter bort skickar tillbaka mycket ljus; en svart, eller en långt bort, skickar tillbaka mycket lite.

Den har fyra anslutningar: LED:ens anod (A) och katod (K), och transistorns kollektor (C) och emitter (E). Den har inga egna motstånd. Sätt ett motstånd i serie med LED:en (ungefär 220 Ω vid 5 V), och ett pull-up-motstånd från matningen till kollektorn. Kollektorns spänning är då låg över en vit yta och hög över en svart. Den fungerar bäst ungefär 2 till 3 mm från ytan.

Det är sensorn inuti de flesta linjeföljarmoduler, och den används för att följa en linje, räkna markeringar på ett hjul och upptäcka papper i en skrivare.
