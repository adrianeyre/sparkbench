<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **PCF8574** dà a una scheda otto pin in più, da **P0** a **P7**, via I2C. La scheda scrive un byte per impostarli tutti e otto insieme e legge un byte per vederli tutti.

Un pin impostato a 0 tira forte verso massa, quindi può assorbire la corrente di un LED collegato dall'alimentazione. Un pin impostato a 1 è solo un debole pull-up, quindi un pulsante verso massa può portarlo in basso, e la scheda lo legge come ingresso. Per questo ogni pin parte a 1 e i LED collegati si accendono quando il pin è a 0.

**A0**, **A1** e **A2** impostano il suo indirizzo da 0x20 a 0x27, quindi otto possono condividere un bus. **INT** va basso quando un ingresso cambia, finché la scheda non legge i pin. Funziona da 2,5 V a 6 V.

È il chip sullo zainetto dietro la maggior parte dei display LCD a caratteri, e si usa per pulsanti, LED e tastierini in più.
