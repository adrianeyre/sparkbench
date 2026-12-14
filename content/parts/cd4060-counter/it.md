<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4060** è un contatore con il suo clock. Aggiungi due resistenze e un condensatore e batte il tempo da solo.

Metti una resistenza da φŌ (pin 10) a un punto di giunzione, un condensatore da φO (pin 9) allo stesso punto, e una resistenza più grande da lì a φI (pin 11). Batte a circa 1 ÷ (2,2 × R × C).

Ogni uscita batte a metà velocità di quella prima. Q4 è il clock ÷ 16, e Q14 è ÷ 16.384. Così un battito veloce diventa un lampeggio lento, o un lungo timer.

Un livello alto su MR ferma il clock e riporta il conteggio a 0. È un chip CMOS che funziona da 3 V a 15 V.
