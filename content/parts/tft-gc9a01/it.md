<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uno **schermo TFT rotondo** mostra tutti i colori in un cerchio largo 1,28 pollici. La sua memoria contiene comunque un'immagine quadrata di 240 per 240 pixel, ma si vede solo il cerchio al centro: qualsiasi cosa disegni negli angoli finisce fuori dal vetro.

Comunica via SPI su SCL (il clock) e SDA (i dati). CS lo sceglie, DC dice se è un comando o un dato, e RST lo fa ripartire. BL spegne la retroilluminazione quando è portato basso.

Disegna le cose rotonde centrate sul pixel (120, 120): quadranti, indicatori e lancette dell'orologio ci stanno alla perfezione.

Si usa per quadranti, indicatori e facce di smartwatch.
