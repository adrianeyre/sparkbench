<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**INA219** misura corrente e tensione e manda entrambe a una scheda via I2C. La corrente entra da **VIN+**, attraversa una resistenza shunt da 0,1 Ω ed esce da **VIN−**. Il chip misura la minuscola tensione ai capi dello shunt e ne ricava la corrente.

Misura anche la tensione su VIN−, quindi può calcolare anche la potenza. Legge fino a 3,2 A e 26 V. Dei ponticelli a saldare impostano il suo indirizzo su 0x40, 0x41, 0x44 o 0x45.

Si usa per vedere cosa assorbe un motore, una striscia LED o un pannello solare e nei monitor di batteria.
