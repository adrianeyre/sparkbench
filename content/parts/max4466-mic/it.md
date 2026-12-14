<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo microfono MAX4466** è un microfono a elettrete con un piccolo amplificatore il cui guadagno si regola con un trimmer, da 25× a 125× (l'impostazione **Guadagno**).

I suoi tre pin sono OUT, GND e VCC (2,4–5,5 V). OUT resta a metà dell'alimentazione e oscilla su e giù con il suono, fino ai limiti dell'alimentazione. Per misurare quanto è forte, leggi OUT su un pin analogico molte volte per circa 50 ms e togli la lettura più piccola dalla più grande: l'oscillazione da picco a picco.

Imposta il **Livello del suono** (dB) e l'**Altezza del suono** durante un'esecuzione. Il simulatore non usa mai il microfono del tuo computer.
