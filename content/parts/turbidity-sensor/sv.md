<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **grumlighetssensor** talar om hur grumligt vatten är. Inuti dess genomskinliga givare lyser en infraröd lysdiod tvärs över en springa mot en fototransistor: lera och partiklar i vattnet blockerar ljuset, så mindre tar sig över.

Dess tre Pinnar är OUT, VCC (5 V) och GND. OUT är ungefär 4,2 V i klart vatten (0 NTU) och sjunker till ungefär 2,6 V vid 3000 NTU, längs kurvan NTU = −1120,4 V² + 5742,3 V − 4352,9. Koppla OUT till en analog Pinne. Med lägre matning sjunker spänningarna i samma takt.

Ställ in **Grumlighet (turbiditet)** i NTU under en Körning: sköljvatten från en diskmaskin och leriga dammar läser hundratals till tusentals.
