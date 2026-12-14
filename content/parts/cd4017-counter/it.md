<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **CD4017** è un contatore decimale. Ha dieci uscite, da Q0 a Q9, e solo una è alta alla volta.

Ogni volta che CLK passa da basso ad alto, l'uscita alta avanza di uno. Dopo Q9 torna a Q0. Metti un LED su ogni uscita e la luce corre lungo la fila. È un LED chaser, una luce che corre.

Tieni CLK INH alto per fermarlo. Un livello alto su RST lo riporta a Q0. Collega Q5 a RST e conta solo fino a 4. CO è alto per i conteggi da 0 a 4, così può dare il clock a un secondo chip.

È un chip CMOS. Funziona da 3 V a 15 V ed è lento, circa 300 ns. Collega gli ingressi che non usi al + o al −.
