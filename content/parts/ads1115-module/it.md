<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**ADS1115** è un convertitore analogico-digitale con risultati a 16 bit. Misura uno dei suoi quattro ingressi, da **A0** ad **A3**, rispetto a massa, oppure un ingresso rispetto a un altro, e invia il risultato a una scheda via I2C.

Un'impostazione di guadagno sceglie il fondo scala, da ±6,144 V fino a ±0,256 V, così anche le tensioni piccole si misurano con finezza. Un ingresso non può mai superare l'alimentazione né scendere sotto massa, qualunque sia il guadagno. Converte da 8 a 860 volte al secondo: più va piano, meno rumore c'è.

**ADDR** imposta il suo indirizzo: aperto o a GND dà 0x48, a VDD 0x49, a SDA 0x4A e a SCL 0x4B. **ALRT** può segnalare quando una lettura è pronta o supera un limite. Il modulo ha pull-up propri su SDA e SCL. Funziona da 2 V a 5,5 V.

Si usa per letture precise da sensori, batterie e ponti, e per dare ingressi analogici a schede che non ne hanno.
