<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **LM339** indeholder fire komparatorer i én chip. En komparator tjekker, hvilken af dens to indgange der har den højeste spænding, og skifter sin udgang for at sige det.

Den er en chip med 14 ben, et hak eller en prik markerer ben 1. Ben 3 går til den positive forsyning og ben 12 til stel. Dens udgange er open-collector: De kan trække ned mod stel, men ikke skubbe op. Hver udgang skal have en pull-up-modstand til forsyningen for at give en høj.

Brug den til at bygge vinduesdetektorer, der opdager, når en spænding er for høj eller for lav, og LED-niveaumålere.
