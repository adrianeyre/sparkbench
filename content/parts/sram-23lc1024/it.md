<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **23LC1024** è un chip di memoria: 1 Mbit di RAM statica, cioè 131072 byte. Una scheda ci salva dei byte e li rilegge via SPI. Come tutta la RAM, dimentica tutto quando si spegne l'alimentazione.

È un chip a 8 pin che funziona da 2,5 V a 5,5 V. CS, SCK, SI e SO sono i suoi pin SPI. **HOLD** deve essere collegato ad HIGH, altrimenti il chip si mette in pausa e ignora il clock. Per scrivere, porta CS a LOW e manda 0x02, un indirizzo di tre byte, poi i dati. Per leggere, manda 0x03 e l'indirizzo, poi continua a dare il clock per riavere i byte. Nella sua solita modalità sequenziale l'indirizzo aumenta da solo, così un lungo blocco di byte entra in un solo messaggio.

Dà a una piccola scheda molta più memoria di quella che ha dentro, per campioni audio, buffer dello schermo o un registro di letture.
