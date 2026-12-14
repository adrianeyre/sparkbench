<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **fototransistor IR** è un transistor comandato dalla luce invece che da un filo di base. La luce infrarossa che lo colpisce lascia scorrere corrente dal collettore all'emettitore: più luce c'è, più corrente passa, fino a quando è completamente acceso. La sua lente scura blocca la maggior parte della luce normale, quindi vede soprattutto gli infrarossi.

Sembra un LED da 5 mm con due piedini. Il più corto, dal lato della parte piatta, è il collettore (C); il più lungo è l'emettitore (E). Metti una resistenza dall'alimentazione al collettore e l'emettitore a massa: la tensione del collettore allora scende quando la luce aumenta. Leggila con un pin analogico, oppure lascia che comandi un pin digitale.

Si usa per rilevare il fascio di un LED IR: nelle barriere a luce, nei contatori, nei ricevitori dei telecomandi e nei sensori di linea.
