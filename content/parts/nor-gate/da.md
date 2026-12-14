<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **NOR-port** betyder "ikke OR". Dens udgang er kun høj, når begge indgange er lave. Chippen 74HC02 indeholder fire af dem.

Den er en chip med 14 ben, et hak eller en prik markerer ben 1, plus ben til strøm og stel. Dens benplacering adskiller sig fra de fleste andre portchips, med udgange før indgange, så tjek benene omhyggeligt.

Ligesom NAND er NOR en universel port. To NOR-porte koblet sammen danner den klassiske set-reset-latch, der husker, hvilken indgang der blev trykket sidst.
