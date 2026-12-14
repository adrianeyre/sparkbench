<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **pektangentbord** har 12 ytor, 0 till 11, som känner ditt finger utan rörliga delar. Ett chip av MPR121-typ mäter varje yta. Ett finger nära en yta ändrar hur mycket laddning den håller, och dess värde sjunker.

Chipet pratar via **I2C** på adress 0x5A, eller 0x5B till 0x5D om du ändrar den. Dess **IRQ**-Pinne går LÅG när en beröring börjar eller slutar. Den släpper när Programmet läser vilka ytor som berörs.

Den går på 3,3 V. Kopplar du den till 5 V kan den skadas.

På Arbetsbänken: rör vid en yta under en Körning för att hålla den.
