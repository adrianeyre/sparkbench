<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**RDM6300** legge tag EM4100 a **125 kHz**, il tipo più vecchio di tessere e portachiavi usati per porte e marcatempo. Non ha bisogno di una libreria per partire: quando un tag si avvicina alla sua bobina d'antenna piatta, manda l'ID del tag dal **TX** a **9600 baud**, ancora e ancora finché il tag resta lì.

Ogni messaggio è di 14 byte: **0x02** per iniziare, **10 caratteri esadecimali** (un byte di versione e l'ID da 4 byte), **2 caratteri esadecimali** di checksum (tutti e cinque i byte combinati con XOR) e **0x03** per finire. Collega il suo TX all'RX della scheda; il suo RX non si usa.

Funziona solo a **5 V**. I suoi tag non sono gli stessi delle tessere MIFARE a 13,56 MHz: un RC522 o un PN532 non può leggerli, e lui non può leggere i loro. Usa lo stimolo **Tag davanti al lettore** per scegliere un tag. Va bene per ingressi di porte, marcatempo e mangiatoie per animali che riconoscono ogni tag.
