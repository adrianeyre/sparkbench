<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Una **scheda in stile Pro Micro** è una piccola scheda a 5 V costruita attorno all'ATmega32U4. A differenza della maggior parte delle schede, il suo chip ha la USB integrata, quindi non ha bisogno di un chip USB-seriale.

Questo vuol dire che può fingersi una **tastiera o un mouse USB**. Con le librerie Keyboard e Mouse, un Programma può scrivere testo e premere tasti sul computer, o muovere il puntatore e cliccare. Guarda cosa scrive nel computer finto.

La sua porta Serial è la USB stessa; i pin TXO e RXI sono una seconda porta, Serial1. I suoi due LED mostrano il traffico USB; il LED RX sul pin 17 si accende quando il pin è LOW.
