<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Un **display a 16 segmenti** mostra un carattere usando sedici LED a forma di barretta e un punto. Oltre al contorno di una cifra a 7 segmenti (con le barre in alto, in basso e al centro divise in due), ha sei tratti interni: tre che salgono dal centro e tre che scendono.

Con questi può disegnare lettere oltre ai numeri, come le lettere di un'insegna di una volta.

In questa versione a catodo comune, tutti i catodi dei LED sono collegati al pin COM. Collega COM a 0 V e porta alto ogni pin di segmento attraverso la sua resistenza. Puoi usarne diversi in multiplexing, un carattere alla volta, come un display a 4 cifre.

Si usa per mostrare lettere e parole brevi.
