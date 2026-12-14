<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Uno **schermo e-paper** sembra carta stampata. Minuscoli granelli neri e bianchi si muovono quando lo schermo cambia, poi restano fermi. Mantiene la sua immagine anche con l'alimentazione spenta.

Questo è da 2,9 pollici, con 296 per 128 pixel. Parla via SPI. Un aggiornamento completo richiede circa 2 secondi e lo schermo lampeggia in bianco e nero mentre si cancella. Un aggiornamento parziale è più rapido. Mentre lavora, il pin BUSY è alto. Aspetta che BUSY vada basso prima di mandare altro.

Si usa per cartelli e tabelloni meteo che cambiano raramente.
