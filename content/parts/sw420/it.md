<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**SW-420** è un modulo sensore di vibrazione. Il suo sensore è un minuscolo barattolo con una molla dentro: quando il modulo è fermo, la molla tocca il contatto e l'interruttore è chiuso; quando trema, il contatto si interrompe più e più volte. Un comparatore sulla scheda lo confronta con il potenziometro blu della sensibilità.

Ha tre pin: VCC, GND e DO. Funziona da 3,3 V a 5 V. DO è basso mentre il modulo è fermo e va alto mentre viene scosso più forte di quanto imposti il potenziometro; la luce verde mostra quando DO è basso. Gira il potenziometro per renderlo più o meno sensibile.

Dice a una scheda che qualcosa ha tremato, non quanto forte. Va bene per allarmi di bussata, monitor per lavatrici e antifurto.
