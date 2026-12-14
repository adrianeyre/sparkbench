<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **diodo laser** fa un raggio rosso sottile. Questo è da 650 nm e 5 mW, in un piccolo contenitore di metallo con tre piedini.

Alimenta COM dal + tramite una resistenza, e collega LD al −. Sotto circa 20 mA si illumina soltanto. Sopra emette luce laser, e vedi il raggio. 30 mA va bene, quindi usa 100 Ω da 5 V. Non usarlo mai senza resistenza: sopra 40 mA si brucia.

PD è un minuscolo sensore di luce dentro il contenitore. La sua corrente segue il laser, così un driver può tenere stabile la potenza.

Non guardare mai dentro il raggio.
