<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RCWL-0516** är en mikrovågsradar för rörelse. Den sänder ut en svag radiosignal på cirka 3 GHz och lyssnar efter den lilla frekvensändring som en person i rörelse orsakar. Den ser genom tunna väggar, plast och trä, så den kan döljas i en låda.

Den sitter på ett långt grönt kort med fem stift: 3V3, GND, OUT, VIN och CDS. Mata den från VIN med 4 till 28 V; 3V3-stiftet ger ut kortets egna 3,3 V för en liten last. OUT går hög, på 3,3 V, när den ser rörelse, och förblir hög i cirka 2 s efter att rörelsen upphört. Dra CDS lågt för att stänga av avkänningen, som en ljussensor monterad där gör i dagsljus.

Den når cirka 7 m och kan inte säga hur långt bort rörelsen är. Den passar för dolda rörelsesensorer, automatiskt ljus och larm.
