<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **telecomando IR** è un piccolo telecomando a mano con 21 tasti. Una pila a bottone dentro lo alimenta e un LED a infrarossi sulla punta manda la luce. Sta sul Banco accanto alla breadboard, senza niente da collegare.

Tieni premuto un tasto durante un'esecuzione e il telecomando manda il **messaggio IR** di quel tasto nel codice NEC. Il messaggio porta l'impostazione **Indirizzo** del telecomando (0 a meno che tu non la cambi) e il comando del tasto. Continua a tenere premuto e manda un breve codice di ripetizione ogni 108 ms, finché non lasci. Ogni ricevitore IR che non è coperto lo sente.

Puoi cliccare o toccare i tasti, oppure usare la tastiera mentre il telecomando è selezionato. Le cifre vanno da 0 a 9 e gli altri tasti hanno delle lettere: passa il mouse su un tasto per vedere la sua scorciatoia.

Ogni tasto manda il suo numero di comando, uguale a un comune telecomando da kit. Power è 0x45, Mode 0x46 e Mute 0x47. Volume giù è 0x44, Su 0x40 e Volume su 0x43. Sinistra è 0x07, OK 0x15 e Destra 0x09. Giù è 0x19 e Indietro 0x0D. Le cifre sono 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 e 9 = 0x4A.

Usalo per scegliere i colori di una lampada, guidare un robot o muoverti in un menu sullo schermo.
