<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uno **schermo TFT** mostra tutti i colori. Questo è largo 1,3 pollici, quadrato, con 240 per 240 pixel su un pannello IPS, quindi si vede nitido da qualsiasi angolo.

Comunica via SPI su SCL (il clock) e SDA (i dati). DC dice se è un comando o un dato, e RES lo fa ripartire. Questo modulo **non ha il pin CS**, quindi ascolta sempre: non può condividere i suoi fili SPI con un altro dispositivo. BLK spegne la retroilluminazione quando è portato basso; se è lasciato scollegato resta accesa.

Ogni pixel è un colore RGB565 a 16 bit. I pannelli IPS hanno bisogno del comando "invert" per mostrare i colori veri, che la libreria manda per te.

Si usa per indicatori luminosi, quadranti di orologi e immagini.
