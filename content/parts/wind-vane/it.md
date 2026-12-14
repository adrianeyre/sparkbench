<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **banderuola** dice da che parte soffia il vento. La sua coda gira un magnete sopra otto interruttori reed, ognuno con la sua resistenza; tra due interruttori si chiudono entrambi, quindi ha 16 posizioni, ognuna con la sua resistenza, da 688 Ω a 120 kΩ.

Ha due fili, A e B. Metti una resistenza da 10 kΩ da un filo a 5 V e l'altro filo a GND, e leggi il punto di mezzo su un pin analogico: ogni direzione dà la sua tensione. Confronta la lettura con il valore più vicino in una tabella delle 16 direzioni (nord è 33 kΩ, est 1 kΩ, sud 3,9 kΩ, ovest 120 kΩ).

Imposta la **Direzione del vento** a passi di 22,5° durante un'esecuzione; si aggancia alla più vicina delle sue 16 direzioni.
