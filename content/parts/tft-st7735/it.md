<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uno **schermo TFT** mostra i colori pieni. Questo è da 1,8 pollici, con 128 per 160 pixel.

Comunica via SPI. CS lo sceglie, A0 (chiamato anche DC) dice comando o dati, e RESET lo riavvia. Il pin LED accende la retroilluminazione; senza di esso lo schermo resta buio.

Ogni pixel è un colore a 16 bit chiamato RGB565: 5 bit di rosso, 6 di verde e 5 di blu. Alcuni pannelli scambiano rosso e blu, ed è per questo che la libreria chiede che colore di linguetta ha il tuo schermo.

Si usa per icone a colori, indicatori e piccole immagini.
