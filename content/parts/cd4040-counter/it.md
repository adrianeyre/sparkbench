<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4040** è un contatore binario a 12 stadi. Conta ogni volta che CLK passa da alto a basso.

Q1 cambia a ogni conteggio, Q2 ogni due, Q3 ogni quattro, e così via fino a Q12. Leggi da Q1 a Q12 come un numero binario e ottieni il conteggio, fino a 4095.

Ogni uscita va a metà velocità di quella prima, quindi può anche rallentare un clock: Q4 è il clock ÷ 16.

Un livello alto su RST lo riporta a 0. È un chip CMOS che funziona da 3 V a 15 V. Collega gli ingressi che non usi al −.
