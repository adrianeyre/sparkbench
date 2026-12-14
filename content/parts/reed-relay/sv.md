<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **reedrelä** är ett reedrör inuti en liten spole, i ett chiphus med 8 ben.

Lägg 5 V över spolen, från COIL+ (Ben 1) till COIL− (Ben 8), så drar dess magnetfält ihop tungorna och sluter brytaren mellan Ben 4 och 5. De två sidorna hålls åtskilda, så det kan koppla en separat krets.

Dess spole behöver bara ungefär 10 mA och har en diod inuti, så ett Ben på en mikrokontroller kan driva det direkt. Dess kontakter klarar upp till 0,5 A.
