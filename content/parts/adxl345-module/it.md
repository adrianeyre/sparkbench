<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADXL345** è un accelerometro a tre assi. Sente da che parte tira la gravità, così una scheda capisce quanto è inclinato, e da solo può riconoscere un colpetto o un doppio colpetto e attivare un pin di interrupt.

Sta su una piccola scheda con un connettore a otto pin: GND, VCC, CS, INT1, INT2, SDO, SDA e SCL. Con CS alto (il modulo lo tiene alto con un pull-up) parla I2C: con SDO basso o aperto risponde all'indirizzo 0x53, con SDO alto a 0x1D. Porta CS in basso e parla invece SPI, con SDA come ingresso dati, SDO come uscita dati e SCL come clock.

Il suo intervallo è ±2 g, ±4 g, ±8 g o ±16 g e, in modalità a piena risoluzione, ogni passo vale circa 4 mg. Va bene per allarmi di inclinazione, comandi a tocco, livelle e rilevatori di caduta.
