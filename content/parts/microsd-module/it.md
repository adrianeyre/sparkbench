<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **modulo scheda microSD** contiene una scheda microSD così una scheda può salvarci dei file, come un registro di letture ogni pochi secondi. La scheda parla con la microSD via SPI: SCK, MOSI, MISO e CS. I file che scrivi compaiono nel pannello **SD card** mentre l'esecuzione prosegue, dove puoi leggerli o scaricarli.

Sta su una piccola scheda blu con un connettore a sei pin: GND, VCC, MISO, MOSI, SCK e CS. Una scheda microSD ha bisogno di 3,3 V, quindi il modulo ha un regolatore e un convertitore di livello. Dai a VCC 5 V: a 3,3 V il regolatore non regge e la scheda resta muta. I pin d'ingresso accettano segnali a 5 V, e MISO risponde a 3,3 V, che le schede a 5 V leggono comunque come alto.

La scheda qui è finta: contiene un filesystem simile a FAT che vive nell'esecuzione. Premi **Reimposta** e la scheda torna vuota. Togliere la scheda o togliere l'alimentazione ne conserva i file. Una scheda viene scritta a blocchi di 512 byte, quindi il testo ci arriva quando il file viene svuotato (flush) o chiuso.
