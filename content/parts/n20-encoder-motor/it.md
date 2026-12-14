<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **motoriduttore N20 con encoder** è un minuscolo motore in corrente continua con un riduttore e un sensore che conta quanto gira. Un magnete sul motore passa davanti a due sensori Hall, dando impulsi sui canali A e B: 3 per ogni giro del motore, 300 per ogni giro dell'albero di uscita.

Contare gli impulsi dice quanto ha girato una ruota, e confrontare A con B dice in che verso. Il motore in sé ha bisogno di un driver come il TB6612FNG.

Si usa per ruote di robot che devono percorrere una distanza esatta.
