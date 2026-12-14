<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **DRV8833** è una piccola scheda con due ponti H. Può far girare due piccoli motori DC, o un motore passo-passo, da 2,7 V a 10,8 V.

Ogni motore ha due ingressi. Uno alto e uno basso fanno girare il motore in un verso. Scambiali e gira nell'altro verso. Entrambi bassi lo lasciano girare a vuoto, ed entrambi alti lo frenano.

Per la velocità, manda il PWM a un ingresso e tieni basso l'altro.

EEP deve essere alto, altrimenti il chip dorme. Ogni uscita dà fino a circa 1,5 A.
