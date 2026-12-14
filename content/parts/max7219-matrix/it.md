<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Questa **matrice di LED** ha 64 LED rossi in un quadrato da 8 per 8. Un chip MAX7219 sulla scheda li accende, una riga alla volta, più in fretta di quanto l'occhio possa vedere.

Parla via SPI su DIN, CLK e CS. Il suo pin DOUT passa i dati al modulo successivo, quindi puoi collegarne a catena quattro o più in fila. I moduli collegati possono far scorrere un messaggio dall'uno all'altro.

Si usa per insegne scorrevoli, icone e semplici giochi.
