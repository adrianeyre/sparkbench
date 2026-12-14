<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo TEA5767** è una **radio FM** che una scheda sintonizza via **I2C**, all'indirizzo **0x60**. Per sintonizzarla, il programma scrive **5 byte** che contengono la frequenza (come numero PLL) e impostazioni come muto e mono; non ci sono registri da indicare. Rileggendo 5 byte sa se è sintonizzata, il **livello del segnale** (0–15) e se la stazione è in **stereo**.

Qui sente alcune stazioni finte nella banda FM, 87,5–108 MHz. Sintonizzati vicino a una e il livello sale di colpo; tra una stazione e l'altra c'è solo un debole fruscio. Una ricerca trova da sola la stazione successiva.

Funziona a **3,3 V o 5 V**, con il suo amplificatore per cuffie e la presa d'antenna sulla scheda. Va bene per radio da scrivania e ricevitori con un display e pulsanti per sintonizzare.
