<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC165** è un registro a scorrimento che legge otto ingressi attraverso tre pin della scheda. Portando SH/LD̄ in basso si copiano nello stesso istante nel chip i livelli su A–H. Con SH/LD̄ di nuovo alto, ogni fronte di salita su CLK sposta ogni bit di un posto verso QH, così la scheda li legge uno dopo l'altro su un solo pin.

È un chip a 16 pin alimentato da 2 a 6 V. CLK INH deve essere basso perché il clock funzioni; Q̄H dà lo stesso bit invertito. SER riempie il registro dall'altra estremità: collegalo a QH di un secondo 74HC165 e la scheda legge sedici ingressi in una volta sola.

Ogni ingresso ha bisogno di un livello definito, quindi i pulsanti vanno con un resistore di pull-up o pull-down. Va bene per pannelli di pulsanti, impostazioni con DIP switch e tastiere. In C, `shiftIn` legge un byte; in MicroPython lo si scandisce con `machine.Pin`.
