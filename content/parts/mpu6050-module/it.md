<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**MPU6050** è un sensore di movimento a sei assi: un accelerometro a tre assi, che sente da che parte tira la gravità e quindi quanto è inclinata la scheda, e un giroscopio a tre assi, che misura quanto velocemente ruota. Ha anche un sensore di temperatura, e invia tutto a una scheda via I2C.

Sta su una piccola scheda blu con un connettore a otto pin: VCC, GND, SCL, SDA, XDA, XCL, AD0 e INT. La scheda ha un proprio regolatore a 3,3 V e propri pull-up, quindi funziona a 3,3 V o 5 V. Lascia AD0 aperto o basso e risponde all'indirizzo 0x68; porta AD0 in alto e risponde a 0x69, così due possono condividere un bus. INT va alto quando il chip ha novità per la scheda, come un movimento improvviso. XDA e XCL servono per un secondo sensore che userai raramente.

Il chip si accende addormentato: il begin() di una libreria lo sveglia. Il suo accelerometro legge fino a ±2 g per impostazione predefinita, il suo giroscopio fino a ±250 °/s. Va bene per robot in equilibrio, livelle, controller a gesti e contapassi.
