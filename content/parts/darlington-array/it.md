<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ULN2003** contiene sette interruttori Darlington in un solo chip. Ognuno permette a un debole segnale logico di comandare un carico molto più grande, e ognuno ha un diodo di ricircolo integrato per assorbire il picco di tensione delle bobine.

È un chip a 16 pin. I sette ingressi sono sui pin da 1 a 7, con ogni uscita proprio di fronte al suo ingresso dall'altra parte del chip. Il pin 8 va alla massa e il pin 9 all'alimentazione del carico, per i diodi. Ogni uscita commuta il lato di massa del suo carico.

Usalo per pilotare relè, piccoli motori passo-passo e file di LED da un microcontrollore o da un chip logico.
