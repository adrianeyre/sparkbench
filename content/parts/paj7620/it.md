<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **PAJ7620** è un sensore di gesti. Un LED a infrarossi illumina la tua mano e una minuscola fotocamera con il suo processore la guarda, a circa 5–15 cm di distanza. Riconosce nove gesti: su, giù, sinistra, destra, avvicinare, allontanare, un cerchio in senso orario, un cerchio in senso antiorario e un saluto con la mano.

La scheda ha cinque pin: VCC, GND, SCL, SDA e INT. Il suo regolatore la fa funzionare a 3,3 V o a 5 V. Risponde all'indirizzo I2C 0x73, e INT va basso ogni volta che vede un gesto, così la scheda può chiedere quale.

Va bene per interruttori senza contatto, lampade e lettori musicali che comandi con un movimento della mano.
