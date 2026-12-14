<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **MOC3021** è un opto-TRIAC. Dentro il chip, un LED a infrarossi illumina un minuscolo TRIAC. Circa 15 mA nel LED innescano il TRIAC. Non c'è nessun filo tra le due metà, solo luce.

È un chip a 6 pin, con un punto che indica il pin 1. Il pin 1 è l'anodo del LED e il pin 2 il suo catodo. I pin 4 e 6 sono il TRIAC. I pin 3 e 5 non si usano. Il LED ha bisogno di una resistenza in serie.

Usalo per far innescare a un pin della scheda un TRIAC più grande, come un BT136, che comanda una lampada di rete. Lo spazio di luce tiene la scheda separata dalla rete elettrica.

Sul banco è una simulazione, quindi puoi provare senza pericolo. Non lavorare mai sulla vera rete elettrica. Può uccidere.
