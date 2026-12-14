<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **driver per motori passo-passo A4988** è una piccola scheda che pilota un motore passo-passo bipolare come il NEMA 17. Ogni impulso su STEP muove il motore di un passo, e DIR sceglie il verso.

MS1, MS2 e MS3 scelgono i micropassi: passo intero, mezzo, un quarto, un ottavo o un sedicesimo, per un movimento più fluido. Un piccolo regolatore imposta il limite di corrente per proteggere il motore. La logica si alimenta su VDD e il motore da VMOT, da 8 a 35 V. Accendere l'alimentazione del motore senza quella della logica è un errore.

È il driver di molte stampanti 3D e macchine CNC.
