<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **LM317** è un regolatore che puoi impostare. Mantiene 1,25 V tra i suoi piedini OUT e ADJ. Due resistenze stabiliscono la tensione che ottieni.

Metti R1, circa 240 Ω, da OUT ad ADJ. Metti R2 da ADJ alla massa. Allora OUT è 1,25 V per (1 + R2 / R1). Con R2 da 720 Ω ottieni 5 V.

L'ingresso deve essere circa 2 V più alto dell'uscita. Se non lo è, l'uscita si abbassa. Il chip limita anche la sua corrente a circa 2 A. Se diventa troppo caldo, si abbassa da solo finché non si raffredda.

I suoi piedini sono ADJ, OUT e IN, che non è l'ordine di un 7805. Lo userai per un alimentatore da banco che puoi alzare e abbassare.
