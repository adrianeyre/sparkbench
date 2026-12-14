<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **encoder rotativo** è una manopola che gira e gira senza fermo di fine corsa. Fa clic mentre gira. Ogni clic è uno **scatto**.

Dentro ci sono due contatti di interruttore. Quando giri di uno scatto, i pin CLK e DT vanno LOW e tornano HIGH, uno poco prima dell'altro. Quale cambia per primo dice al programma in che verso hai girato. Si chiama segnale in **quadratura**. La scheda ha pull-up da 10 kΩ su CLK e DT, quindi collega anche + e GND.

Premi la manopola e il pin SW viene collegato a GND. SW non ha un pull-up, quindi usa INPUT_PULLUP.

Sul Banco, trascina la manopola o scorri sopra di essa durante un'esecuzione per girarla uno scatto alla volta. La libreria Encoder conta quattro passi per ogni scatto.
