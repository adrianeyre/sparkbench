<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **TSL2561** è un sensore di luce che misura in lux, l'unità che dice quanto la luce sembra forte alle persone. Dentro ha due fotodiodi: uno vede la luce visibile e quella infrarossa, l'altro solo l'infrarosso. Togliendo l'uno dall'altro resta la luce che vede l'occhio, così legge bene sotto la luce del sole, delle lampadine e dei LED.

La piccola scheda ha sei pin: VCC, GND, SCL, SDA, ADDR e INT. Non ha regolatore, quindi ha bisogno di **3,3 V**: i 5 V lo danneggiano. ADDR sceglie il suo indirizzo I2C: collegato a GND è 0x29, lasciato scollegato è 0x39, e collegato a VCC è 0x49, così fino a tre possono condividere un solo bus. INT va basso quando la luce esce da un intervallo che imposta la scheda.

Va bene per esposimetri, lampade che si accendono al tramonto e schermi che si abbassano al buio.
