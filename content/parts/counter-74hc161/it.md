<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **74HC161** è un contatore binario a 4 bit. Da Q0 a Q3 danno il conteggio, da 0 a 15.

Conta quando CP passa da basso ad alto, ma solo mentre CEP e CET sono entrambi alti. Tutti e quattro i bit cambiano nello stesso istante.

Un livello basso su MR̄ lo riporta subito a 0. Un livello basso su PĒ carica il numero presente su D0–D3 al clock successivo. TC va alto a 15, pronto a dare il clock al chip successivo.

Funziona da 2 V a 6 V. Collega gli ingressi che non usi al + o al −.
