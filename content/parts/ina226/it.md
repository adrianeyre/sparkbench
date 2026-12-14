<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**INA226** è un misuratore di corrente e di potenza. La corrente scorre da IN+ a IN− attraverso una resistenza di shunt da 0,1 Ω sulla scheda, e il chip misura la minuscola tensione ai suoi capi (2,5 µV per conteggio). Misura anche la tensione su VBUS, fino a 36 V (1,25 mV per conteggio), e le moltiplica per dare la potenza.

La scheda ha otto pin: VCC, GND, SCL, SDA, ALE (allarme), VBS, IN+ e IN−. Funziona da 2,7 V a 5,5 V e, così com'è, risponde all'indirizzo I2C 0x40; le piazzole da saldare A0 e A1 ne scelgono altri. Collega VBS a IN− per controllare l'alimentazione del carico stesso. ALE va a livello basso quando una lettura supera un limite impostato dalla scheda.

Va bene per misuratori di batteria, caricatori solari e per misurare quanta potenza consuma un progetto.
